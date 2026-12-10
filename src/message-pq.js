/**
 * CDepinMessage with an envelope of format 4 (Neurai doc/depin-pq-mode.md §5):
 * build, hash and verify. The message fields and wire format are those of
 * format 3; the signature is the message signature of the sender address
 * (Legacy, strict ECDSA or strict PQ) over "DEPIN-MSG-v4|" ‖ hex(digest):
 *
 *   digest    = SHA256d( context ‖ var(encryptedPayload) )
 *   hash      = hex(reverse(digest))
 */
import { sha256 } from '@noble/hashes/sha256';
import { concatBytes, bytesToHex } from './bytes.js';
import { serializeString, serializeVector, serializeInt64 } from './serialize.js';
import { expectedDepinNetwork } from './envelope-context.js';
import { decodeDepinAddress, depinDestinationId } from './address.js';
import { validateDepinSectionToken } from './scope.js';
import { base64Decode, verifyDepinAddressMessage } from './signmessage.js';
import { requireMlKemPublicKey } from './pq-crypto.js';
import {
  MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ,
  MAX_DEPIN_SIGNATURE_BYTES_PQ,
  depinMessageContextPQ,
  sealDepinEnvelopePQ,
  compareBytes,
} from './envelope-pq.js';
import { DepinProtocolError } from './errors.js';

const MAX_PLAINTEXT = 10240;
const MAX_RECIPIENTS = 50;

function depinMessageDigestPQ(context, encryptedPayload) {
  return sha256(sha256(concatBytes(context, serializeVector(encryptedPayload))));
}

/** The text the sender address signs: "DEPIN-MSG-v4|" ‖ hex(digest). */
function depinMessageSigningTextPQ(digest) {
  return 'DEPIN-MSG-v4|' + bytesToHex(digest);
}

function messageTypeOf(value) {
  if (value === 'private' || value === 1) return { str: 'private', byte: 1 };
  if (value === 'group' || value === 2) return { str: 'group', byte: 2 };
  throw new DepinProtocolError('messageType must be "private" or "group"');
}

function wire(fields, signature) {
  return concatBytes(
    serializeString(fields.token),
    serializeString(fields.senderAddress),
    serializeInt64(fields.timestamp),
    Uint8Array.of(fields.messageTypeByte),
    serializeVector(fields.encryptedPayload),
    serializeVector(signature),
  );
}

/**
 * Builds and signs a message of format 4.
 *
 * params:
 *   token, senderAddress, timestamp (seconds), messageType ('private' | 'group'), message (text)
 *   recipients       [{ address, kemPublicKey }]: the confirmed reception keys
 *                    (depingetkemkeys). Include the sender to read your own
 *                    message later. 'private' allows two entries at most.
 *   signMessage      (text, info) → Base64 message signature of senderAddress
 *                    (identity.signMessage, or an external signer)
 *   network, expectedNetworkHash  network of the addresses and genesis hash
 *   maxMessageBytes, maxRecipients  pool limits (defaults 10240 and 50)
 *
 * The signature is verified locally before the message is returned.
 * Returns { hex, messageHash, messageHashBytes, encryptedSize, recipientCount, messageType, format }.
 */
async function buildDepinMessagePQ(params) {
  const { token, senderAddress, timestamp, message, recipients, signMessage, network } = params;
  if (!token || !validateDepinSectionToken(token).valid) throw new DepinProtocolError('Invalid DePIN token');
  await decodeDepinAddress(senderAddress, network, { allowPQ: true });
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0) throw new DepinProtocolError('Timestamp must be a positive integer');
  const type = messageTypeOf(params.messageType);
  if (typeof message !== 'string' || !message.length) throw new DepinProtocolError('Message is required');
  const text = new TextEncoder().encode(message);
  const maxBytes = params.maxMessageBytes ?? MAX_PLAINTEXT;
  if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > MAX_PLAINTEXT) throw new DepinProtocolError('Invalid plaintext size limit');
  if (text.length > maxBytes) throw new DepinProtocolError('Message exceeds plaintext size limit');
  const maxRecipients = params.maxRecipients ?? MAX_RECIPIENTS;
  if (!Number.isInteger(maxRecipients) || maxRecipients < 1 || maxRecipients > MAX_RECIPIENTS)
    throw new DepinProtocolError('Invalid recipient limit');
  if (!Array.isArray(recipients) || recipients.length === 0) throw new DepinProtocolError('At least one recipient is required');
  if (typeof signMessage !== 'function') throw new DepinProtocolError('signMessage is required');

  const byId = new Map();
  for (const recipient of recipients) {
    const destId = await depinDestinationId(recipient?.address, network);
    const ek = requireMlKemPublicKey(recipient.kemPublicKey);
    const id = bytesToHex(destId);
    const known = byId.get(id);
    if (known && compareBytes(known.publicKey, ek) !== 0) throw new DepinProtocolError('Two reception keys for one recipient');
    if (!known) byId.set(id, { destId, publicKey: ek });
  }
  if (type.byte === 1 && byId.size > 2) throw new DepinProtocolError('messageType "private" allows only one recipient plus the sender');
  if (byId.size > maxRecipients) throw new DepinProtocolError('Recipient list exceeds the pool limit');

  const genesis = expectedDepinNetwork(network, params.expectedNetworkHash);
  const fields = { token, senderAddress, timestamp, messageTypeByte: type.byte };
  const context = depinMessageContextPQ(fields, genesis);
  const encryptedPayload = sealDepinEnvelopePQ(text, [...byId.values()], context);
  const digest = depinMessageDigestPQ(context, encryptedPayload);
  const signingText = depinMessageSigningTextPQ(digest);
  const signatureBase64 = await signMessage(signingText, {
    kind: 'message',
    protocol: 7,
    format: 4,
    expectedNetworkHash: genesis,
    token,
    senderAddress,
    timestamp,
    messageType: type.byte,
    digest: bytesToHex(digest),
    // A device rebuilds the digest from the header and this payload before it signs
    encryptedPayload: bytesToHex(encryptedPayload),
  });
  if (!(await verifyDepinAddressMessage(signingText, signatureBase64, senderAddress, network)))
    throw new DepinProtocolError('signMessage returned an invalid message signature for the sender address');
  const signature = base64Decode(signatureBase64);
  if (signature.length > MAX_DEPIN_SIGNATURE_BYTES_PQ) throw new DepinProtocolError('Message signature exceeds 4000 bytes');
  const serialized = wire({ ...fields, encryptedPayload }, signature);
  if (serialized.length > MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ) throw new DepinProtocolError('Message exceeds the wire limit');
  return {
    hex: bytesToHex(serialized),
    messageHash: bytesToHex(digest.slice().reverse()),
    messageHashBytes: bytesToHex(digest),
    encryptedSize: encryptedPayload.length,
    recipientCount: byId.size,
    messageType: type.str,
    format: 4,
  };
}

/**
 * Verifies the signature of a received format 4 message (normalized fields:
 * token, senderAddress, timestamp, messageTypeByte, encryptedPayload,
 * signature, claimedHash). No key lookup: the address is enough.
 */
async function verifyDepinMessageSignaturePQ(norm, options) {
  const context = depinMessageContextPQ(norm, expectedDepinNetwork(options.network, options.expectedNetworkHash));
  const digest = depinMessageDigestPQ(context, norm.encryptedPayload);
  const hash = bytesToHex(digest.slice().reverse());
  const result = { signatureValid: false, authentication: 'invalid', hash, senderPubKey: null, reason: null, format: 4 };
  if (norm.claimedHash && norm.claimedHash !== hash) {
    result.reason = 'hash field does not match computed message hash';
    return result;
  }
  if (norm.signature.length === 0 || norm.signature.length > MAX_DEPIN_SIGNATURE_BYTES_PQ) {
    result.reason = 'signature size out of range';
    return result;
  }
  try {
    await decodeDepinAddress(norm.senderAddress, options.network, { allowPQ: true });
  } catch (e) {
    result.reason = 'sender address invalid: ' + e.message;
    return result;
  }
  if (!(await verifyDepinAddressMessage(depinMessageSigningTextPQ(digest), norm.signature, norm.senderAddress, options.network))) {
    result.reason = 'message signature does not verify for the sender address';
    return result;
  }
  result.signatureValid = true;
  result.authentication = 'signature';
  return result;
}

export { depinMessageDigestPQ, depinMessageSigningTextPQ, buildDepinMessagePQ, verifyDepinMessageSignaturePQ };
