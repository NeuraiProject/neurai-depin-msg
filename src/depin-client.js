/** RPC 6 and RPC 7 flows: no legacy request/signature fallback and no implicit replay of writes.
 * Every flow takes a verified pool context; a PQ context (protocol 7, from
 * getDepinPoolInfo against a pool in the PQ mode) selects the PQ path. */
import { stringify } from 'lossless-json';
import { sha256 } from '@noble/hashes/sha256';
import { parsePublicKey } from './keys.js';
import { decodeDepinAddress, pubKeyMatchesAddress, depinDestinationId } from './address.js';
import { bytesToHex, hexToBytes, normalizeHex } from './bytes.js';
import {
  verifyDepinReply,
  decodePlainReply,
  openBoundReply,
  decodeDepinPoolInfo,
  verifyDepinReplyPQ,
  decodeDepinPoolInfoPQ,
} from './depin-reply.js';
import {
  createDepinRpcRequest,
  buildDepinRpcRequestPreimage,
  depinRequestHash,
  depinRequestBytes,
  createDepinRpcRequestPQ,
  depinRequestBytesPQ,
  depinRequestHashPQ,
  depinOuterHash,
  depinTransportKeys,
  DEPIN_Z32,
} from './rpc-codec.js';
import { recoverPublicKeyFromMessage, verifyDepinAddressMessage } from './signmessage.js';
import { assertIdentityCapabilities } from './identity.js';
import { wrapMessageForServer, decodeDepinReceiveResponse } from './receive.js';
import { parseDepinMessage, buildDepinMessage, buildDepinPreimage, assembleDepinMessage, verifyDepinReceivedMessage } from './message.js';
import { buildDepinMessagePQ } from './message-pq.js';
import { mlKemEncapsulate, gcmSeal, checkMlKemPublicKey, DEPIN_KEM_SUITE_NAME } from './pq-crypto.js';
import { DepinProtocolError, DepinRpcError, PoolPinMismatchError } from './errors.js';

const AUTHENTICATED_METHODS = ['depinchallenge', 'depinreceivemsg', 'depinreceiveseq', 'depinclearmsg', 'depinsubmitmsg'];
function isPqContext(context) {
  return context?.protocol === 7;
}

function buildDepinRequestPreimage(params) {
  return buildDepinRpcRequestPreimage(params);
}
function buildDepinGetPreimage(params) {
  return buildDepinRpcRequestPreimage(params);
}
function buildDepinClearPreimage(params) {
  return buildDepinRpcRequestPreimage(params);
}
function frozenCopy(value) {
  if (value === null || typeof value !== 'object') return value;
  return Object.freeze(
    Array.isArray(value) ? value.map(frozenCopy) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, frozenCopy(item)])),
  );
}
function assertRpc(rpc) {
  if (typeof rpc?.call !== 'function') throw new DepinProtocolError('rpc.call is required');
}

/** The protocol a pool asked for in an unsigned unsupported_protocol error, or null. */
function unsupportedProtocolHint(error) {
  const data = error?.data ?? error?.error?.data;
  if (!data || String(data.depin_error) !== 'unsupported_protocol') return null;
  const expected = Number(String(data.expected_protocol));
  return expected === 6 || expected === 7 ? expected : null;
}

function pinnedProtocol(trust) {
  if (trust?.mode === 'pinned') return trust.pin?.protocol === 7 || trust.pin?.poolAddress ? 7 : 6;
  if (trust?.mode === 'key') return 6;
  if (trust?.mode === 'address') return 7;
  return null;
}

async function bootstrap(protocol, { rpc, serviceId, trust, network, expectedNetworkHash, timestampMs, requestId }) {
  if (protocol === 7) {
    const request = createDepinRpcRequestPQ({ method: 'depingetmsginfo', timestampMs, requestId });
    const reply = await rpc.call('depingetmsginfo', [frozenCopy(request)]);
    const requestHash = depinRequestHashPQ('depingetmsginfo', request);
    return decodeDepinPoolInfoPQ({ reply, request, requestHash, trust, serviceId, network, expectedNetworkHash });
  }
  const request = createDepinRpcRequest({ method: 'depingetmsginfo', timestampMs, requestId });
  const reply = await rpc.call('depingetmsginfo', [frozenCopy(request)]);
  return decodeDepinPoolInfo({ reply, request, trust, serviceId, network, expectedNetworkHash });
}

/**
 * Discovers and authenticates a pool. `protocol`: 6 (classic mode), 7 (PQ
 * mode) or 'auto'. By default it is the protocol of the pin (`trust.mode`
 * 'pinned'), 6 for `trust.mode` 'key', 7 for 'address', and 'auto' for 'tofu':
 * protocol 6 first, then the one an unsigned unsupported_protocol hint names
 * (one more round trip, on the first contact with a PQ pool only).
 * A pinned or explicit protocol never follows that hint: a pool that changed
 * mode fails with PoolPinMismatchError and needs a new pin confirmed by the
 * user.
 */
async function getDepinPoolInfo(params) {
  assertRpc(params.rpc);
  const protocol = params.protocol ?? pinnedProtocol(params.trust) ?? 'auto';
  if (protocol !== 6 && protocol !== 7 && protocol !== 'auto') throw new DepinProtocolError('protocol must be 6, 7 or auto');
  const first = protocol === 'auto' ? 6 : protocol;
  try {
    return await bootstrap(first, params);
  } catch (error) {
    const hint = unsupportedProtocolHint(error);
    if (hint === null || hint === first) throw error;
    if (protocol === 'auto') return bootstrap(hint, params);
    if (params.trust?.mode === 'pinned' || params.trust?.mode === 'key' || params.trust?.mode === 'address')
      throw new PoolPinMismatchError('The pool now serves protocol ' + hint + '; a new pin confirmed by the user is required', error);
    throw error;
  }
}

async function callDepinRpc(params) {
  if (isPqContext(params.context)) return callDepinRpcPQ(params);
  const { rpc, context, method, identity, token, address, challenge = '', args = {}, timestampMs, requestId } = params;
  assertRpc(rpc);
  if (!context) throw new DepinProtocolError('Verified pool context is required for RPC 6');
  const privateCall =
    ['depinchallenge', 'depinreceivemsg', 'depinreceiveseq', 'depinclearmsg', 'depinsubmitmsg'].includes(method) ||
    (method === 'depinlistsections' && !!identity);
  if (privateCall) assertIdentityCapabilities(identity, ['signMessage', 'openReply']);
  const request = createDepinRpcRequest({
    method,
    context,
    token,
    address: privateCall ? identity.address : (address ?? ''),
    challenge,
    args,
    timestampMs: timestampMs ?? Date.now() + (context.clockOffsetMs ?? 0),
    requestId,
  });
  if (privateCall) {
    const preimage = buildDepinRpcRequestPreimage({ method, request });
    request.signature = await identity.signMessage(preimage, {
      kind: 'rpc',
      method,
      request: frozenCopy(request),
      requestHash: depinRequestHash(method, request),
    });
    // A device must support the new domain and exact identity before any request is sent.
    const recovered = recoverPublicKeyFromMessage(preimage, request.signature, identity.address);
    if (!(await pubKeyMatchesAddress(parsePublicKey(recovered).bytes, identity.address)))
      throw new DepinProtocolError('signMessage returned a signature for another address/domain');
  }
  const reply = await rpc.call(method, [frozenCopy(request)]);
  const verified = verifyDepinReply({ reply, method, request, poolPublicKey: context.pool_pubkey });
  const servedContext = Object.freeze({ ...verified.context, clockOffsetMs: context.clockOffsetMs ?? 0 });
  const body = privateCall ? await openBoundReply(verified, identity.openReply) : decodePlainReply(verified);
  if (body?.error) throw new DepinRpcError(body.error, servedContext);
  return { body, context: servedContext, membershipChanged: servedContext.membership_revision !== context.membership_revision };
}

async function decodeDepinRecipientDirectory(body, { token, poolRoot, network, requireComplete = true }) {
  if (
    !body ||
    body.token !== token ||
    body.stop_at !== poolRoot ||
    typeof body.truncated !== 'boolean' ||
    (requireComplete && body.truncated) ||
    !Array.isArray(body.recipients) ||
    !Array.isArray(body.ancestors) ||
    body.ancestors[0] !== token ||
    body.recipients.length > 10000
  )
    throw new DepinProtocolError('Recipient directory is incomplete or has a different scope');
  if (body.returned != null && body.returned !== body.recipients.length) throw new DepinProtocolError('Recipient count mismatch');
  const recipients = new Map();
  for (const entry of body.recipients) {
    if (typeof entry?.address !== 'string' || typeof entry?.pubkey !== 'string') throw new DepinProtocolError('Malformed recipient');
    const key = parsePublicKey(entry.pubkey);
    if (!(await pubKeyMatchesAddress(key.bytes, entry.address, network)))
      throw new DepinProtocolError('Recipient pubkey does not match its address');
    const id = (await decodeDepinAddress(entry.address, network)).recipientId;
    if (!recipients.has(id)) recipients.set(id, { address: entry.address, publicKey: bytesToHex(key.bytes) });
  }
  return [...recipients.values()];
}
async function decodeDepinRecipients(body, { token, poolRoot, maxRecipients, senderPubKey, senderAddress, network, selectedAddresses }) {
  if (!Number.isInteger(maxRecipients) || maxRecipients < 1 || maxRecipients > 50) throw new DepinProtocolError('Invalid recipient budget');
  if (
    selectedAddresses !== undefined &&
    (!Array.isArray(selectedAddresses) ||
      !selectedAddresses.length ||
      selectedAddresses.length > maxRecipients ||
      selectedAddresses.some((a) => typeof a !== 'string'))
  )
    throw new DepinProtocolError('Invalid selected addresses');
  const available = await decodeDepinRecipientDirectory(body, {
    token,
    poolRoot,
    network,
    requireComplete: selectedAddresses === undefined,
  });
  const selected =
    selectedAddresses === undefined
      ? available
      : selectedAddresses.map((address) => {
          const entry = available.find((r) => r.address === address);
          if (!entry) throw new DepinProtocolError('Selected address is not an eligible recipient: ' + address);
          return entry;
        });
  const recipients = new Map();
  for (const entry of selected) recipients.set((await decodeDepinAddress(entry.address, network)).recipientId, entry);
  if (!senderAddress) throw new DepinProtocolError('senderAddress is required to preserve exact recipient identity');
  if (!(await pubKeyMatchesAddress(parsePublicKey(senderPubKey).bytes, senderAddress, network)))
    throw new DepinProtocolError('Sender key/address mismatch');
  const senderId = (await decodeDepinAddress(senderAddress, network)).recipientId;
  const senderIncludedInHolders = recipients.has(senderId);
  const finalCount = recipients.size + (senderIncludedInHolders ? 0 : 1);
  if (finalCount > maxRecipients) throw new DepinProtocolError('Final recipient map exceeds pool limit');
  return {
    recipients: [...recipients.values()],
    recipientPubKeys: [...recipients.values()],
    recipientCount: finalCount,
    senderIncludedInHolders,
    ancestors: body.ancestors,
    maxRecipients,
    skipped: {
      noPubKey: body.skipped_no_pubkey ?? null,
      noPubKeyComplete: body.skipped_no_pubkey_complete ?? null,
      restricted: body.skipped_restricted ?? null,
      restrictedComplete: body.skipped_restricted_complete ?? null,
    },
  };
}
async function resolveDepinRecipients(params) {
  if (isPqContext(params.context)) return resolveDepinRecipientsPQ(params);
  if (!Number.isInteger(params.maxRecipients) || params.maxRecipients < 1 || params.maxRecipients > 50)
    throw new DepinProtocolError('Invalid pool recipient limit');
  const { body, context, membershipChanged } = await callDepinRpc({
    ...params,
    method: 'depingetancestorrecipients',
    args: {
      max_results: params.selectedAddresses ? 10000 : params.maxRecipients + 1,
      stop_at: params.poolRoot ?? params.context?.pool_root,
    },
  });
  const resolution = await decodeDepinRecipients(body, params);
  return { ...resolution, body, context, membershipChanged };
}
async function buildDepinMessageForPool(params) {
  if (isPqContext(params.context)) return buildDepinMessageForPoolPQ(params);
  const { identity, rpc, context, ...buildParams } = params;
  let senderPubKey = params.senderPubKey,
    senderAddress = params.senderAddress;
  if (identity) {
    assertIdentityCapabilities(identity, ['signDigest']);
    if (params.privateKey !== undefined) throw new DepinProtocolError('Provide identity or privateKey, not both');
    if (senderAddress && senderAddress !== identity.address) throw new DepinProtocolError('Sender identity mismatch');
    senderAddress = identity.address;
    senderPubKey = identity.publicKey;
    if (!(await pubKeyMatchesAddress(parsePublicKey(senderPubKey).bytes, senderAddress, params.network)))
      throw new DepinProtocolError('Identity key/address mismatch');
  }
  const resolution = await resolveDepinRecipients({ ...params, senderPubKey, senderAddress });
  const fields = { ...buildParams, expectedNetworkHash: context.network, senderPubKey, senderAddress, recipientPubKeys: resolution.recipientPubKeys };
  let built;
  if (identity) {
    const preimage = await buildDepinPreimage(fields);
    const signature = await identity.signDigest(preimage.messageDigest.slice(), {
      kind: 'message',
      expectedNetworkHash: context.network,
      token: params.token,
      senderAddress,
      timestamp: params.timestamp,
      messageType: preimage.messageTypeByte,
      encryptedPayloadHex: preimage.encryptedPayloadHex,
    });
    built = await assembleDepinMessage({ ...fields, encryptedPayloadHex: preimage.encryptedPayloadHex }, signature);
    const verification = await verifyDepinReceivedMessage(await parseDepinMessage(built.hex, fields), { network: params.network, expectedNetworkHash: context.network, senderPubKey });
    if (!verification.signatureValid) throw new DepinProtocolError('signDigest returned an invalid message signature');
    built.recipientCount = preimage.recipientCount;
  } else built = await buildDepinMessage(fields);
  return { ...built, resolution, context: resolution.context };
}
function decodeChallengeResult(body, type) {
  if (!/^[0-9a-f]{64}$/.test(body?.challenge) || body.type !== type || !Number.isInteger(body.expires_in) || body.expires_in <= 0)
    throw new DepinProtocolError('Invalid challenge reply');
  return { challenge: body.challenge, expiresIn: body.expires_in, type };
}
async function requestDepinChallenge(params) {
  const type = params.type ?? 'receive';
  const { body, context } = await callDepinRpc({ ...params, method: 'depinchallenge', args: { type } });
  return { ...decodeChallengeResult(body, type), context };
}
/**
 * How a PQ reader opens format 4: with its reception key (`decapsulate`), or,
 * for a device that keeps the whole open on chip, with
 * `openPayload(payloadBytes, context, header)`.
 */
function pqOpenerOf(identity) {
  return typeof identity?.decapsulate !== 'function' && typeof identity?.openPayload === 'function' ? 'openPayload' : 'decapsulate';
}
async function receiveDepinMessages(params) {
  if (isPqContext(params.context)) assertIdentityCapabilities(params.identity, ['signMessage', pqOpenerOf(params.identity)]);
  const sequence = params.mode !== 'timestamp';
  const method = sequence ? 'depinreceiveseq' : 'depinreceivemsg';
  const args = sequence
    ? {
        cursor: params.cursor ?? null,
        limit: params.limit ?? 100,
        from_timestamp: params.fromTimestamp ?? params.cursor?.from_timestamp ?? 0,
      }
    : { timestamp: params.timestamp ?? 0, after_hash: params.afterHash ?? '', limit: params.limit ?? 100 };
  const { body, context, membershipChanged } = await callDepinRpc({ ...params, method, args });
  if (sequence) {
    if (!body.cursor || typeof body.has_more !== 'boolean') throw new DepinProtocolError('Sequence reply missing cursor');
    // Reuse request validation to bind all six cursor fields without lossy conversion.
    // (A PQ request is validated with a placeholder outer hash: only the cursor matters here.)
    const cursorRequest = { ...params, method, context, address: params.identity.address, args: { ...args, cursor: body.cursor } };
    if (isPqContext(context)) createDepinRpcRequestPQ({ ...cursorRequest, outerHash: '01'.repeat(32) });
    else depinRequestBytes(method, createDepinRpcRequest(cursorRequest));
    if (
      params.cursor &&
      (body.cursor.stream_id !== params.cursor.stream_id || BigInt(body.cursor.after_seq) < BigInt(params.cursor.after_seq))
    )
      throw new DepinProtocolError('Sequence cursor changed stream or regressed');
    let previous = BigInt(params.cursor?.after_seq ?? 0);
    for (const item of body.messages ?? []) {
      if (
        (typeof item.sequence !== 'bigint' && !Number.isSafeInteger(item.sequence)) ||
        BigInt(item.sequence) <= previous ||
        BigInt(item.sequence) > BigInt(body.cursor.after_seq)
      )
        throw new DepinProtocolError('Invalid message admission sequence');
      previous = BigInt(item.sequence);
    }
  }
  const delivered = Array.isArray(body) ? body : body.messages;
  const pq = isPqContext(context);
  if (!Array.isArray(delivered)) throw new DepinProtocolError('Invalid message list');
  // RPC 6 serves the key the pool verified with; format 4 signatures need only the address
  if (!pq && delivered.some(message => typeof message?.sender_pubkey_hex !== 'string' || !message.sender_pubkey_hex))
    throw new DepinProtocolError('RPC 6 messages must include sender_pubkey_hex');
  const decoded = await decodeDepinReceiveResponse(body, {
    network: params.network,
    expectedNetworkHash: context.network,
    ...(pq
      ? pqOpenerOf(params.identity) === 'decapsulate'
        ? { receiver: params.identity }
        : { openPayload: (bytes, envelopeContext, header) => params.identity.openPayload(bytes, envelopeContext, header) }
      : { openPayload: (bytes, envelopeContext) => params.identity.openReply(bytesToHex(bytes), envelopeContext) }),
    requestedToken: params.requestedToken ?? params.token,
    resolveSenderPubKey: params.resolveSenderPubKey,
    limits: params.limits,
  });
  if (pq) for (const entry of decoded.messages) if (entry.ok && entry.format !== 4) Object.assign(entry, { ok: false, plaintext: null, reason: 'A PQ pool serves format 4 only' });
  return { ...decoded, cursor: sequence ? Object.freeze({ ...body.cursor }) : null, context, membershipChanged, raw: body };
}
async function listDepinSectionsPublic(params) {
  const result = await callDepinRpc({ ...params, method: 'depinlistsections' });
  if (!Array.isArray(result.body?.sections)) throw new DepinProtocolError('Invalid section list');
  return { ...result.body, context: result.context };
}
async function listDepinSectionsPrivate(params) {
  const result = await callDepinRpc({ ...params, token: params.scope, method: 'depinlistsections' });
  if (!Array.isArray(result.body?.sections)) throw new DepinProtocolError('Invalid section list');
  return {
    ...result.body,
    nextChallenge: result.body.next_challenge ?? null,
    nextExpiresIn: result.body.next_expires_in ?? null,
    context: result.context,
  };
}
async function clearDepinMessages(params) {
  const args =
    typeof params.mode === 'number' || typeof params.mode === 'bigint'
      ? { mode: 'hours', hours: params.mode }
      : { mode: params.mode ?? 'expired' };
  const result = await callDepinRpc({ ...params, token: params.scope || params.context?.pool_root, method: 'depinclearmsg', args });
  return { ...result.body, context: result.context };
}
function decodeSubmitResult(body) {
  if (body?.result !== 'success' || !/^[0-9a-f]{64}$/.test(body.hash)) throw new DepinProtocolError('Submit did not confirm success');
  return body;
}
async function submitDepinMessage(params) {
  if (isPqContext(params.context)) return submitDepinMessagePQ(params);
  if (!params.context) throw new DepinProtocolError('Verified pool context is required for RPC 6');
  assertIdentityCapabilities(params.identity, ['signMessage', 'openReply']);
  const parsed = await parseDepinMessage(params.messageHex, { expectedNetworkHash: params.context.network });
  if (parsed.senderAddress !== params.identity.address) throw new DepinProtocolError('Message sender identity mismatch');
  const envelope = await wrapMessageForServer(params.messageHex, params.context?.pool_pubkey, params.identity.address, params.context.network);
  const { body, context } = await callDepinRpc({ ...params, token: '', method: 'depinsubmitmsg', args: { encrypted: envelope.encrypted } });
  return { ...decodeSubmitResult(body), context };
}
// --- Protocol 7 (Neurai doc/depin-pq-mode.md §6) ----------------------------------

/**
 * One encapsulation to the transport key of the pool, for one request:
 * { kemCiphertext, outerHash (hex), requestKey, responseKey }.
 */
function encapsulateDepinRequest(method, context) {
  const { kemCiphertext, sharedSecret } = mlKemEncapsulate(context.transport_kem_pubkey);
  const outer = depinOuterHash(method, context, kemCiphertext);
  const keys = depinTransportKeys(sharedSecret, outer);
  sharedSecret.fill(0);
  return { kemCiphertext, outerHash: bytesToHex(outer), ...keys };
}

/** The outer object of a sealed request: all a proxy sees. */
function sealDepinRpcRequest(encapsulation, context, request) {
  const inner = new TextEncoder().encode(stringify(request));
  return {
    protocol: 7,
    network: context.network,
    pool_address: context.pool_address,
    instance_id: context.instance_id,
    transport_key_id: context.transport_key_id,
    kem_ct: bytesToHex(encapsulation.kemCiphertext),
    sealed: bytesToHex(gcmSeal(encapsulation.requestKey, inner, hexToBytes(encapsulation.outerHash))),
  };
}

async function callDepinRpcPQ({ rpc, context, method, identity, token, address, challenge = '', args = {}, timestampMs, requestId }) {
  assertRpc(rpc);
  if (!context?.transport_kem_pubkey) throw new DepinProtocolError('A verified RPC 7 context (getDepinPoolInfo) is required');
  const privateCall = AUTHENTICATED_METHODS.includes(method) || (method === 'depinlistsections' && !!identity);
  if (privateCall) assertIdentityCapabilities(identity, ['signMessage']);
  const encapsulation = privateCall ? encapsulateDepinRequest(method, context) : null;
  const request = createDepinRpcRequestPQ({
    method,
    context,
    token,
    address: privateCall ? identity.address : (address ?? ''),
    challenge,
    args,
    outerHash: encapsulation ? encapsulation.outerHash : DEPIN_Z32,
    timestampMs: timestampMs ?? Date.now() + (context.clockOffsetMs ?? 0),
    requestId,
  });
  const requestHash = depinRequestHashPQ(method, request);
  if (privateCall) {
    const preimage = 'DEPIN-RPC-REQUEST-v7|' + requestHash;
    request.signature = await identity.signMessage(preimage, {
      kind: 'rpc',
      protocol: 7,
      method,
      request: frozenCopy(request),
      requestHash,
    });
    // A device must sign for exactly this address and domain before anything is sent
    if (typeof request.signature !== 'string' || !(await verifyDepinAddressMessage(preimage, request.signature, identity.address)))
      throw new DepinProtocolError('signMessage returned a signature for another address/domain');
    depinRequestBytesPQ(method, request);
  }
  const reply = await rpc.call(method, [privateCall ? sealDepinRpcRequest(encapsulation, context, request) : frozenCopy(request)]);
  const verified = await verifyDepinReplyPQ({
    reply,
    method,
    request,
    requestHash,
    outerHash: encapsulation ? encapsulation.outerHash : DEPIN_Z32,
    responseKey: encapsulation ? encapsulation.responseKey : null,
    poolAddress: context.pool_address,
    transportKeyId: context.transport_key_id,
  });
  const servedContext = Object.freeze({
    ...verified.context,
    transport_kem_pubkey: context.transport_kem_pubkey,
    clockOffsetMs: context.clockOffsetMs ?? 0,
  });
  const body = verified.body;
  if (body?.error) throw new DepinRpcError(body.error, servedContext);
  return { body, context: servedContext, membershipChanged: servedContext.membership_revision !== context.membership_revision };
}

/** Checks one registration record of depingetkemkeys (or getpubkey kem_keys). */
function decodeKemKey(record) {
  if (
    !record ||
    record.suite !== DEPIN_KEM_SUITE_NAME ||
    typeof record.pubkey !== 'string' ||
    !/^[0-9a-f]{2368}$/.test(record.pubkey) ||
    !checkMlKemPublicKey(record.pubkey) ||
    bytesToHex(sha256(hexToBytes(record.pubkey))) !== record.key_id ||
    !Number.isInteger(record.height) ||
    record.height < 0 ||
    !/^[0-9a-f]{64}$/.test(record.blockhash) ||
    !/^[0-9a-f]{64}$/.test(record.txid)
  )
    throw new DepinProtocolError('Invalid ML-KEM-768 registration record');
  return Object.freeze({
    suite: record.suite,
    publicKey: record.pubkey,
    keyId: record.key_id,
    height: record.height,
    blockhash: record.blockhash,
    txid: record.txid,
  });
}

/** Checks a depingetkemkeys body against the addresses asked for, in order. */
function decodeDepinKemKeys(body, addresses) {
  if (!Array.isArray(body?.keys) || body.keys.length !== addresses.length) throw new DepinProtocolError('Invalid depingetkemkeys reply');
  return body.keys.map((entry, i) => {
    if (entry?.address !== addresses[i] || !Object.prototype.hasOwnProperty.call(entry, 'kem_key'))
      throw new DepinProtocolError('depingetkemkeys reply does not match the addresses asked for');
    return { address: entry.address, kemKey: entry.kem_key === null ? null : decodeKemKey(entry.kem_key) };
  });
}

/**
 * The registered ML-KEM-768 reception keys of up to 50 addresses per call
 * (PQ mode, public). `addresses` may be longer: it is asked in batches.
 * Returns [{ address, kemKey: null | { suite, publicKey, keyId, height, blockhash, txid } }].
 * A malicious pool can lie about registrations: compare `keyId`s with
 * another RPC service (getpubkey) before encrypting when that matters.
 */
async function getDepinKemKeys({ rpc, context, addresses, timestampMs }) {
  if (!isPqContext(context)) throw new DepinProtocolError('depingetkemkeys is a method of protocol 7');
  if (!Array.isArray(addresses) || addresses.length === 0 || addresses.some((a) => typeof a !== 'string'))
    throw new DepinProtocolError('addresses must be a non-empty array of addresses');
  const out = [];
  for (let i = 0; i < addresses.length; i += 50) {
    const batch = addresses.slice(i, i + 50);
    const { body } = await callDepinRpcPQ({ rpc, context, method: 'depingetkemkeys', args: { addresses: batch }, timestampMs });
    out.push(...decodeDepinKemKeys(body, batch));
  }
  return out;
}

/** The PQ directory: holders with a confirmed registration, with their key_id. */
async function decodeDepinRecipientDirectoryPQ(body, { token, poolRoot, network, requireComplete = true }) {
  if (
    !body ||
    body.token !== token ||
    body.stop_at !== poolRoot ||
    typeof body.truncated !== 'boolean' ||
    (requireComplete && body.truncated) ||
    !Array.isArray(body.recipients) ||
    !Array.isArray(body.ancestors) ||
    body.ancestors[0] !== token ||
    body.recipients.length > 10000
  )
    throw new DepinProtocolError('Recipient directory is incomplete or has a different scope');
  if (body.returned != null && body.returned !== body.recipients.length) throw new DepinProtocolError('Recipient count mismatch');
  const recipients = new Map();
  for (const entry of body.recipients) {
    if (typeof entry?.address !== 'string' || typeof entry?.key_id !== 'string' || !/^[0-9a-f]{64}$/.test(entry.key_id))
      throw new DepinProtocolError('Malformed recipient');
    const id = bytesToHex(await depinDestinationId(entry.address, network));
    if (!recipients.has(id)) recipients.set(id, { address: entry.address, keyId: entry.key_id, destId: id });
  }
  return [...recipients.values()];
}

/**
 * Recipients of a group message in the PQ mode: the directory (holders with a
 * confirmed registration) or `selectedAddresses`, plus the sender when it has
 * a registration, with their reception keys from depingetkemkeys. Each key
 * must hash to the directory's key_id. `verifyKemKey(address, kemKey)`, when
 * given, cross-checks each key against an independent source.
 */
async function resolveDepinRecipientsPQ(params) {
  const { maxRecipients, selectedAddresses, senderAddress, network, verifyKemKey } = params;
  if (!Number.isInteger(maxRecipients) || maxRecipients < 1 || maxRecipients > 50) throw new DepinProtocolError('Invalid pool recipient limit');
  if (
    selectedAddresses !== undefined &&
    (!Array.isArray(selectedAddresses) ||
      !selectedAddresses.length ||
      selectedAddresses.length > maxRecipients ||
      selectedAddresses.some((a) => typeof a !== 'string'))
  )
    throw new DepinProtocolError('Invalid selected addresses');
  if (!senderAddress) throw new DepinProtocolError('senderAddress is required to preserve exact recipient identity');
  const poolRoot = params.poolRoot ?? params.context.pool_root;
  const { body, context, membershipChanged } = await callDepinRpcPQ({
    ...params,
    identity: undefined,
    address: '',
    method: 'depingetancestorrecipients',
    args: { max_results: selectedAddresses ? 10000 : maxRecipients + 1, stop_at: poolRoot },
  });
  const available = await decodeDepinRecipientDirectoryPQ(body, {
    token: params.token,
    poolRoot,
    network,
    requireComplete: selectedAddresses === undefined,
  });
  const selected =
    selectedAddresses === undefined
      ? available
      : selectedAddresses.map((address) => {
          const entry = available.find((r) => r.address === address);
          if (!entry) throw new DepinProtocolError('Selected address is not an eligible recipient: ' + address);
          return entry;
        });
  const senderId = bytesToHex(await depinDestinationId(senderAddress, network));
  const byId = new Map(selected.map((entry) => [entry.destId, entry]));
  const senderIncludedInHolders = byId.has(senderId);
  const asked = [...byId.values()].map((entry) => entry.address);
  if (!senderIncludedInHolders) asked.push(senderAddress);
  const keys = await getDepinKemKeys({ rpc: params.rpc, context: params.context, addresses: asked });
  const recipients = [];
  let senderIncluded = senderIncludedInHolders;
  for (const { address, kemKey } of keys) {
    const entry = [...byId.values()].find((r) => r.address === address);
    if (!entry) {
      // The sender, outside the listed holders: included when registered
      if (kemKey === null) continue;
      senderIncluded = true;
    } else if (kemKey === null || kemKey.keyId !== entry.keyId)
      throw new DepinProtocolError('The pool directory and depingetkemkeys disagree for ' + address);
    if (typeof verifyKemKey === 'function' && !(await verifyKemKey(address, kemKey)))
      throw new DepinProtocolError('Reception key rejected by verifyKemKey for ' + address);
    recipients.push({ address, kemPublicKey: kemKey.publicKey, keyId: kemKey.keyId });
  }
  if (recipients.length > maxRecipients) throw new DepinProtocolError('Final recipient map exceeds pool limit');
  return {
    recipients,
    recipientCount: recipients.length,
    senderIncluded,
    senderIncludedInHolders,
    ancestors: body.ancestors,
    maxRecipients,
    skipped: {
      noKey: body.skipped_no_pubkey ?? null,
      noKeyComplete: body.skipped_no_pubkey_complete ?? null,
      restricted: body.skipped_restricted ?? null,
      restrictedComplete: body.skipped_restricted_complete ?? null,
    },
    body,
    context,
    membershipChanged,
  };
}

async function buildDepinMessageForPoolPQ(params) {
  const { identity, context } = params;
  assertIdentityCapabilities(identity, ['signMessage']);
  if (params.privateKey !== undefined) throw new DepinProtocolError('The PQ mode signs with identity.signMessage');
  if (params.senderAddress && params.senderAddress !== identity.address) throw new DepinProtocolError('Sender identity mismatch');
  const resolution = await resolveDepinRecipientsPQ({ ...params, senderAddress: identity.address });
  const built = await buildDepinMessagePQ({
    token: params.token,
    senderAddress: identity.address,
    timestamp: params.timestamp,
    messageType: params.messageType,
    message: params.message,
    recipients: resolution.recipients,
    signMessage: identity.signMessage,
    network: params.network,
    expectedNetworkHash: context.network,
    maxMessageBytes: params.maxMessageBytes,
    maxRecipients: params.maxRecipients,
  });
  return { ...built, resolution, context: resolution.context };
}

async function submitDepinMessagePQ(params) {
  assertIdentityCapabilities(params.identity, ['signMessage']);
  const parsed = await parseDepinMessage(params.messageHex, { expectedNetworkHash: params.context.network });
  if (parsed.format !== 4) throw new DepinProtocolError('A PQ pool takes envelope format 4 only');
  if (parsed.senderAddress !== params.identity.address) throw new DepinProtocolError('Message sender identity mismatch');
  const message = normalizeHex(params.messageHex);
  const { body, context } = await callDepinRpcPQ({ ...params, token: '', method: 'depinsubmitmsg', args: { message } });
  return { ...decodeSubmitResult(body), context };
}

export {
  callDepinRpcPQ,
  encapsulateDepinRequest,
  sealDepinRpcRequest,
  getDepinKemKeys,
  decodeDepinKemKeys,
  decodeDepinRecipientDirectoryPQ,
  resolveDepinRecipientsPQ,
  unsupportedProtocolHint,
  buildDepinRequestPreimage,
  buildDepinGetPreimage,
  buildDepinClearPreimage,
  getDepinPoolInfo,
  callDepinRpc,
  decodeDepinRecipientDirectory,
  decodeDepinRecipients,
  resolveDepinRecipients,
  buildDepinMessageForPool,
  requestDepinChallenge,
  decodeChallengeResult,
  receiveDepinMessages,
  listDepinSectionsPublic,
  listDepinSectionsPrivate,
  clearDepinMessages,
  submitDepinMessage,
  decodeSubmitResult,
};
