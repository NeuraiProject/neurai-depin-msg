import { expectedDepinNetwork, transportContext } from './envelope-context.js';
/** Authenticated RPC 6 replies. Shape -> request/identity binding -> signature -> opening. */
import { sha256 } from '@noble/hashes/sha256';
import { parseDepinJson } from './json.js';
import { bytesToHex, hexToBytes, concatBytes } from './bytes.js';
import { parsePublicKey, normalizePrivateKeyTo32Bytes } from './keys.js';
import { pubKeyMatchesAddress, decodeDepinAddress } from './address.js';
import { deserializeEciesMessage, eciesDecrypt } from './ecies.js';
import { base64Decode, recoverPublicKeyFromMessage } from './signmessage.js';
import { validateDepinSectionToken } from './scope.js';
import { depinRequestHash, buildDepinRpcResponsePreimage, buildDepinRpcResponsePreimagePQ, DEPIN_Z32 } from './rpc-codec.js';
import { verifyDepinAddressMessage } from './signmessage.js';
import { decodeStrictPqAddress } from './address.js';
import { checkMlKemPublicKey, gcmOpen, DEPIN_KEM_SUITE_NAME } from './pq-crypto.js';
import { DepinProtocolError, DepinReplyAuthenticationError, DepinReplyDecryptionError, PoolPinMismatchError } from './errors.js';

const MAX_DECODED_JSON_BYTES = 4 * 1024 * 1024;
const MAX_REPLY_HEX_CHARS = 2 * (114 + MAX_DECODED_JSON_BYTES + 94 * 50);
const VERIFIED_REPLIES = new WeakSet();
function isVerifiedDepinReply(value) {
  return !!value && VERIFIED_REPLIES.has(value);
}
function poolKeyFingerprint(pubKey) {
  const hash = bytesToHex(sha256(hexToBytes(parsePublicKey(pubKey).pointId)));
  return hash.slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
}
function buildDepinReplyPreimage({ method, reply, request }) {
  return buildDepinRpcResponsePreimage({ method, reply, requestHash: depinRequestHash(method, request) });
}
function verifyDepinReply({ reply, method, request, poolPublicKey, expectedNetworkHash }) {
  if (!reply || typeof reply !== 'object' || Array.isArray(reply)) throw new DepinProtocolError('Invalid reply object');
  const field = reply.body_kind === 1 ? 'encrypted' : 'body';
  const fields = [
    'protocol',
    'network',
    'pool_pubkey',
    'pool_root',
    'instance_id',
    'membership_revision',
    'membership_height',
    'membership_blockhash',
    'request_hash',
    'body_kind',
    field,
    'poolsig',
  ];
  if (Object.keys(reply).length !== fields.length || fields.some((k) => !Object.prototype.hasOwnProperty.call(reply, k)))
    throw new DepinProtocolError('Invalid RPC 6 reply fields');
  const requestHash = depinRequestHash(method, request);
  if (reply.request_hash !== requestHash) throw new DepinReplyAuthenticationError('Reply request hash mismatch');
  const expectedKey = parsePublicKey(poolPublicKey);
  if (expectedKey.bytes.length !== 33 || reply.pool_pubkey !== bytesToHex(expectedKey.bytes))
    throw new PoolPinMismatchError('Reply poolPublicKey mismatch');
  const bootstrap = method === 'depingetmsginfo';
  const bound =
    (!bootstrap && ['depinchallenge', 'depinreceivemsg', 'depinreceiveseq', 'depinclearmsg', 'depinsubmitmsg'].includes(method)) ||
    (method === 'depinlistsections' && !!request.address);
  if (reply.body_kind !== (bound ? 1 : 0)) throw new DepinReplyAuthenticationError('Reply confidentiality mismatch');
  if (bootstrap) {
    if (!expectedNetworkHash || reply.network !== expectedNetworkHash) throw new PoolPinMismatchError('Reply genesis/network mismatch');
  } else {
    for (const key of ['network', 'pool_pubkey', 'pool_root', 'instance_id'])
      if (reply[key] !== request[key]) throw new PoolPinMismatchError('Reply service identity mismatch: ' + key);
  }
  if (typeof reply.poolsig !== 'string' || reply.poolsig.length !== 88) throw new DepinProtocolError('Invalid poolsig length');
  const compact = base64Decode(reply.poolsig);
  if (compact.length !== 65 || compact[0] < 31 || compact[0] > 34)
    throw new DepinProtocolError('Pool signature requires a compressed compact key');
  const preimage = buildDepinReplyPreimage({ method, reply, request });
  let recovered;
  try {
    recovered = recoverPublicKeyFromMessage(preimage, reply.poolsig);
  } catch (cause) {
    throw new DepinReplyAuthenticationError('Invalid pool signature', cause);
  }
  if (recovered !== reply.pool_pubkey) throw new DepinReplyAuthenticationError('Pool signature does not verify');
  const context = Object.freeze(
    Object.fromEntries(
      ['network', 'pool_pubkey', 'pool_root', 'instance_id', 'membership_revision', 'membership_height', 'membership_blockhash'].map(
        (k) => [k, reply[k]],
      ),
    ),
  );
  const verified = Object.freeze({
    kind: bound ? 'bound' : 'plain',
    replyHex: reply[field],
    method,
    address: request.address ?? '',
    poolPublicKey: reply.pool_pubkey,
    context,
  });
  VERIFIED_REPLIES.add(verified);
  return verified;
}
function parseJsonBytes(bytes, context) {
  if (bytes.length > MAX_DECODED_JSON_BYTES) throw new DepinProtocolError('Decoded JSON exceeds reply budget');
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    // Cursor integers must remain exact across decode, storage and the next signature.
    const value = parseDepinJson(text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Reply JSON must be an object');
    return value;
  } catch (cause) {
    throw new DepinProtocolError(context + ': invalid JSON/UTF-8', cause);
  }
}
function decodePlainReply(verified) {
  if (!isVerifiedDepinReply(verified) || verified.kind !== 'plain') throw new DepinProtocolError('A verified plain reply is required');
  return parseJsonBytes(hexToBytes(verified.replyHex), verified.method);
}
async function openBoundReply(verified, opener) {
  if (!isVerifiedDepinReply(verified) || verified.kind !== 'bound') throw new DepinProtocolError('A verified bound reply is required');
  const message = deserializeEciesMessage(hexToBytes(verified.replyHex));
  // Replies are addressed to exactly this identity, including its address family.
  const recipient = await decodeDepinAddress(verified.address);
  if (message.recipientKeys.size !== 1 || !message.recipientKeys.has(recipient.recipientId))
    throw new DepinReplyDecryptionError('Reply recipient identity mismatch');
  const context = transportContext('reply', verified.context.network);
  let bytes;
  try {
    bytes =
      typeof opener === 'function'
        ? await opener(verified.replyHex, context)
        : await eciesDecrypt(message, await normalizePrivateKeyTo32Bytes(opener), context, verified.address);
    if (typeof bytes === 'string') bytes = new TextEncoder().encode(bytes);
    if (!(bytes instanceof Uint8Array)) throw new Error('Opener did not return plaintext bytes');
  } catch (cause) {
    throw new DepinReplyDecryptionError('Could not open authenticated reply', cause);
  }
  return parseJsonBytes(bytes, verified.method);
}
function supportsVersion(versions, required) {
  return Array.isArray(versions) && versions.every(Number.isSafeInteger) && versions.includes(required);
}

async function decodeDepinPoolInfo({ reply, request, trust, serviceId, network, expectedNetworkHash }) {
  if (!trust || !['pinned', 'key', 'tofu'].includes(trust.mode) || typeof serviceId !== 'string' || !serviceId)
    throw new DepinProtocolError('Explicit service identity and trust mode required');
  const pin = trust.mode === 'pinned' ? trust.pin : null;
  if (pin && pin.serviceId !== serviceId) throw new PoolPinMismatchError('Pinned service mismatch');
  // A pool pinned in the PQ mode is never followed back to the classic mode
  if (pin && (pin.protocol === 7 || pin.poolAddress))
    throw new PoolPinMismatchError('The pinned pool is in the PQ mode; a new pin confirmed by the user is required');
  const expectedGenesis = expectedDepinNetwork(network, expectedNetworkHash ?? (network === undefined ? pin?.network : undefined));
  if (pin?.network && pin.network !== expectedGenesis) throw new PoolPinMismatchError('Pinned genesis/network mismatch');
  const poolPublicKey = pin?.poolPublicKey ?? (trust.mode === 'key' ? trust.poolPublicKey : reply.pool_pubkey);
  const verified = verifyDepinReply({ reply, method: 'depingetmsginfo', request, poolPublicKey, expectedNetworkHash: expectedGenesis });
  const info = decodePlainReply(verified);
  if (
    info?.protocol !== 6 ||
    !supportsVersion(info.accepted_protocols, 6) ||
    !supportsVersion(info.ecies_formats, 3) ||
    info.token !== reply.pool_root ||
    info.depinpoolpkey !== reply.pool_pubkey ||
    info.network !== reply.network ||
    info.instance_id !== reply.instance_id
  )
    throw new DepinProtocolError('Bootstrap body/identity mismatch or unsupported protocol');
  for (const key of ['membership_revision', 'membership_height', 'membership_blockhash'])
    if (info[key] !== reply[key]) throw new DepinProtocolError('Bootstrap membership mismatch');
  if (pin && info.token !== pin.poolRoot) throw new PoolPinMismatchError('Pinned pool root mismatch');
  if (
    !validateDepinSectionToken(info.token).valid ||
    !Number.isInteger(info.maxmessagesize) ||
    info.maxmessagesize < 1 ||
    info.maxmessagesize > 10240
  )
    throw new DepinProtocolError('Invalid pool token/plaintext limit');
  if (
    !Number.isSafeInteger(info.server_time_ms) ||
    !Number.isInteger(info.maxrecipients) ||
    info.maxrecipients < 1 ||
    info.maxrecipients > 50
  )
    throw new DepinProtocolError('Invalid pool limits/clock');
  if (info.depinpoolkeyaddress && !(await pubKeyMatchesAddress(hexToBytes(poolPublicKey), info.depinpoolkeyaddress, network)))
    throw new PoolPinMismatchError('Pool address/key mismatch');
  const context = Object.freeze({ ...verified.context, clockOffsetMs: info.server_time_ms - Date.now() });
  return {
    protocol: 6,
    info,
    context,
    pin: { serviceId, protocol: 6, mode: 'classic', poolRoot: info.token, poolPublicKey, network: expectedGenesis },
    trust: trust.mode,
    fingerprint: poolKeyFingerprint(poolPublicKey),
  };
}
// --- Protocol 7 (Neurai doc/depin-pq-mode.md §6) ----------------------------------

const PQ_SIGNATURE_MAX_CHARS = 5000;

/** Short display fingerprint of a PQ pool: SHA256 of the pool address text, 16 hex digits. */
function poolAddressFingerprint(address) {
  decodeStrictPqAddress(address);
  return bytesToHex(sha256(new TextEncoder().encode(address)))
    .slice(0, 16)
    .replace(/(.{4})(?=.)/g, '$1 ');
}

/**
 * Verifies and opens a protocol 7 response, in this order: shape, the pinned
 * pool address and service identity, the outer hash of the request (Z32 for a
 * public one), the request hash (its own, or Z32 for an error), the
 * confidentiality class, the pool signature (ML-DSA-44 of the pool address)
 * and, for a sealed request, the body with K_resp. Returns { body, context,
 * requestHash }: `body` is the parsed JSON, which may be {error}; a Z32 request
 * hash with anything else than an error is refused.
 *
 * params: { reply, method, requestHash, outerHash (hex, Z32 when public),
 *   responseKey (bytes, sealed requests only), poolAddress (pinned),
 *   request (the request object; its service identity is compared unless the
 *   method is the bootstrap), expectedNetworkHash (bootstrap), transportKeyId }
 */
async function verifyDepinReplyPQ({ reply, method, request, requestHash, outerHash = DEPIN_Z32, responseKey = null, poolAddress, expectedNetworkHash, transportKeyId }) {
  if (!reply || typeof reply !== 'object' || Array.isArray(reply)) throw new DepinProtocolError('Invalid reply object');
  const preimage = buildDepinRpcResponsePreimagePQ({ method, reply });
  if (typeof poolAddress !== 'string' || reply.pool_address !== poolAddress) throw new PoolPinMismatchError('Reply pool address mismatch');
  const sealed = responseKey !== null;
  if (reply.outer_hash !== (sealed ? outerHash : DEPIN_Z32)) throw new DepinReplyAuthenticationError('Reply outer hash mismatch');
  const errorOnly = sealed && reply.request_hash === DEPIN_Z32;
  if (reply.request_hash !== requestHash && !errorOnly) throw new DepinReplyAuthenticationError('Reply request hash mismatch');
  if (reply.body_kind !== (sealed ? 1 : 0)) throw new DepinReplyAuthenticationError('Reply confidentiality mismatch');
  if (method === 'depingetmsginfo') {
    if (!expectedNetworkHash || reply.network !== expectedNetworkHash) throw new PoolPinMismatchError('Reply genesis/network mismatch');
  } else {
    for (const key of ['network', 'pool_address', 'pool_root', 'instance_id'])
      if (reply[key] !== request[key]) throw new PoolPinMismatchError('Reply service identity mismatch: ' + key);
    if (reply.transport_key_id !== transportKeyId) throw new PoolPinMismatchError('Reply service identity mismatch: transport_key_id');
  }
  if (typeof reply.poolsig !== 'string' || reply.poolsig.length > PQ_SIGNATURE_MAX_CHARS) throw new DepinProtocolError('Invalid poolsig length');
  if (!(await verifyDepinAddressMessage(preimage, reply.poolsig, reply.pool_address)))
    throw new DepinReplyAuthenticationError('Pool signature does not verify');
  let bytes = hexToBytes(sealed ? reply.encrypted : reply.body);
  if (sealed) {
    bytes = gcmOpen(responseKey, bytes, concatBytes(hexToBytes(outerHash), hexToBytes(reply.request_hash)));
    if (!bytes) throw new DepinReplyDecryptionError('Could not open the response with K_resp');
  }
  const body = parseJsonBytes(bytes, method);
  if (errorOnly && !(body.error && typeof body.error === 'object'))
    throw new DepinReplyAuthenticationError('A response without request hash may carry an error only');
  const context = Object.freeze({
    protocol: 7,
    mode: 'pq',
    ...Object.fromEntries(
      [
        'network',
        'pool_address',
        'pool_root',
        'instance_id',
        'transport_key_id',
        'membership_revision',
        'membership_height',
        'membership_blockhash',
      ].map((k) => [k, reply[k]]),
    ),
  });
  return { body, context, requestHash: reply.request_hash };
}

function supportsValue(values, required) {
  return Array.isArray(values) && values.includes(required);
}

/**
 * Decodes and checks a protocol 7 bootstrap reply (the PQ descriptor).
 * trust.mode: 'pinned' (trust.pin from an earlier contact), 'address' (the
 * pool address learned out of band, trust.poolAddress) or 'tofu' (pin the
 * first answer). A pin of the classic mode is never followed into the PQ
 * mode: re-pin after the user confirms the change.
 */
async function decodeDepinPoolInfoPQ({ reply, request, requestHash, trust, serviceId, network, expectedNetworkHash }) {
  if (!trust || !['pinned', 'address', 'tofu'].includes(trust.mode) || typeof serviceId !== 'string' || !serviceId)
    throw new DepinProtocolError('Explicit service identity and trust mode required');
  const pin = trust.mode === 'pinned' ? trust.pin : null;
  if (pin && pin.serviceId !== serviceId) throw new PoolPinMismatchError('Pinned service mismatch');
  if (pin && (pin.protocol !== 7 || !pin.poolAddress))
    throw new PoolPinMismatchError('The pinned pool is not in the PQ mode; a new pin confirmed by the user is required');
  const expectedGenesis = expectedDepinNetwork(network, expectedNetworkHash ?? (network === undefined ? pin?.network : undefined));
  if (pin?.network && pin.network !== expectedGenesis) throw new PoolPinMismatchError('Pinned genesis/network mismatch');
  const poolAddress = pin?.poolAddress ?? (trust.mode === 'address' ? trust.poolAddress : reply?.pool_address);
  try {
    decodeStrictPqAddress(poolAddress, network);
  } catch (cause) {
    throw new PoolPinMismatchError('The pool address is not a strict PQ address of this network', cause);
  }
  const { body: info, context: replyContext } = await verifyDepinReplyPQ({
    reply,
    method: 'depingetmsginfo',
    request,
    requestHash,
    poolAddress,
    expectedNetworkHash: expectedGenesis,
  });
  if (info?.error) throw new DepinProtocolError('Bootstrap answered with an error');
  if (
    info.protocol !== 7 ||
    info.mode !== 'pq' ||
    !supportsValue(info.accepted_protocols, 7) ||
    !supportsValue(info.content_formats, 4) ||
    info.transport_kem_suite !== DEPIN_KEM_SUITE_NAME ||
    info.pool_address !== reply.pool_address ||
    (info.depinpooladdress !== undefined && info.depinpooladdress !== reply.pool_address) ||
    info.pool_root !== reply.pool_root ||
    (info.token !== undefined && info.token !== reply.pool_root) ||
    info.network !== reply.network ||
    info.instance_id !== reply.instance_id ||
    info.transport_key_id !== reply.transport_key_id
  )
    throw new DepinProtocolError('Bootstrap body/identity mismatch or unsupported protocol');
  for (const key of ['membership_revision', 'membership_height', 'membership_blockhash'])
    if (info[key] !== reply[key]) throw new DepinProtocolError('Bootstrap membership mismatch');
  if (
    typeof info.transport_kem_pubkey !== 'string' ||
    !/^[0-9a-f]{2368}$/.test(info.transport_kem_pubkey) ||
    !checkMlKemPublicKey(info.transport_kem_pubkey) ||
    bytesToHex(sha256(hexToBytes(info.transport_kem_pubkey))) !== info.transport_key_id
  )
    throw new DepinProtocolError('Invalid transport key or key id');
  if (pin && info.pool_root !== pin.poolRoot) throw new PoolPinMismatchError('Pinned pool root mismatch');
  if (
    !validateDepinSectionToken(info.pool_root).valid ||
    !Number.isInteger(info.maxmessagesize) ||
    info.maxmessagesize < 1 ||
    info.maxmessagesize > 10240
  )
    throw new DepinProtocolError('Invalid pool token/plaintext limit');
  if (
    !Number.isSafeInteger(info.server_time_ms) ||
    !Number.isInteger(info.maxrecipients) ||
    info.maxrecipients < 1 ||
    info.maxrecipients > 50 ||
    (info.max_message_wire_bytes !== undefined && !(Number.isInteger(info.max_message_wire_bytes) && info.max_message_wire_bytes <= 81920)) ||
    (info.max_signature_bytes !== undefined && !(Number.isInteger(info.max_signature_bytes) && info.max_signature_bytes <= 4000))
  )
    throw new DepinProtocolError('Invalid pool limits/clock');
  const context = Object.freeze({
    ...replyContext,
    transport_kem_pubkey: info.transport_kem_pubkey,
    clockOffsetMs: info.server_time_ms - Date.now(),
  });
  return {
    protocol: 7,
    info,
    context,
    pin: { serviceId, protocol: 7, mode: 'pq', poolRoot: info.pool_root, poolAddress, network: expectedGenesis },
    trust: trust.mode,
    fingerprint: poolAddressFingerprint(poolAddress),
  };
}

export {
  verifyDepinReplyPQ,
  decodeDepinPoolInfoPQ,
  poolAddressFingerprint,
  MAX_REPLY_HEX_CHARS,
  MAX_DECODED_JSON_BYTES,
  isVerifiedDepinReply,
  buildDepinReplyPreimage,
  verifyDepinReply,
  decodePlainReply,
  openBoundReply,
  decodeDepinPoolInfo,
  poolKeyFingerprint,
  expectedDepinNetwork,
};
