/**
 * DePIN message envelope format 4 (Neurai doc/depin-pq-mode.md §5):
 * AES-256-GCM content, one ML-KEM-768 wrap of the content key per recipient,
 * a key commitment, all bound to the message context.
 *
 *   envelope := 00 04 ‖ U8(suite = 02) ‖ commitment (32) ‖ var(payload) ‖ CompactSize(n) ‖ n × entry
 *   payload  := nonce (12) ‖ ciphertext ‖ tag (16)
 *   entry    := var(dest_id) ‖ kem_ct (1088) ‖ wrap (60)
 */
import { sha256 } from '@noble/hashes/sha256';
import { concatBytes, hexToBytes, timingSafeEqual } from './bytes.js';
import { serializeString, serializeVector, serializeInt64, writeCompactSize, readCompactSize } from './serialize.js';
import { expectedDepinNetwork } from './envelope-context.js';
import { randomBytes } from './ecies.js';
import {
  DEPIN_KEM_SUITE,
  ML_KEM_768,
  GCM_OVERHEAD,
  toBytes,
  requireMlKemPublicKey,
  mlKemDecapsulate,
  hkdfSha512,
  gcmSeal,
  gcmOpen,
} from './pq-crypto.js';
import { ml_kem768 } from '@noble/post-quantum/ml-kem';
import { DepinProtocolError, DepinReplyDecryptionError } from './errors.js';

const DEPIN_ENVELOPE_FORMAT_PQ = 4;
const WRAP_BYTES = 60;
const ENTRY_MAX_BYTES = 1 + 33 + ML_KEM_768.ciphertextBytes + WRAP_BYTES;
const MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ = 81920;
const MAX_DEPIN_SIGNATURE_BYTES_PQ = 4000;
const MAX_PLAINTEXT = 10240;
const MAX_RECIPIENTS = 50;

/** Largest envelope for a plaintext and recipient limit (DepinKemWireLimit). */
function depinEnvelopeWireLimitPQ(maxPlaintext = MAX_PLAINTEXT, maxRecipients = MAX_RECIPIENTS) {
  return 3 + 32 + 9 + GCM_OVERHEAD + maxPlaintext + 9 + maxRecipients * ENTRY_MAX_BYTES;
}

/**
 * context = SHA256( str("Neurai/DePIN/message/v4") ‖ net ‖ str(token) ‖ str(senderAddress)
 *                   ‖ I64(timestamp) ‖ U8(messageType) ‖ U8(suite) )
 */
function depinMessageContextPQ(fields, genesis) {
  return sha256(
    concatBytes(
      serializeString('Neurai/DePIN/message/v4'),
      hexToBytes(expectedDepinNetwork(undefined, genesis)),
      serializeString(fields.token),
      serializeString(fields.senderAddress),
      serializeInt64(fields.timestamp),
      Uint8Array.of(fields.messageTypeByte, DEPIN_KEM_SUITE),
    ),
  );
}

function commitmentOf(context, contentKey) {
  return sha256(concatBytes(serializeString('Neurai/DePIN/commit/v4'), context, contentKey));
}

function wrapKey(sharedSecret, context, destId, ek, commitment, kemCiphertext) {
  const info = concatBytes(serializeString('Neurai/DePIN/wrap/v4'), serializeVector(destId), sha256(ek), commitment, sha256(kemCiphertext));
  return hkdfSha512(sharedSecret, context, info, 32);
}

function compareBytes(a, b) {
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

function checkDestId(destId) {
  const valid = (destId.length === 21 && destId[0] === 0) || (destId.length === 33 && (destId[0] === 2 || destId[0] === 3));
  if (!valid) throw new DepinProtocolError('Unsupported DePIN recipient id');
  return destId;
}

/**
 * Encrypts `plaintext` (bytes) for `recipients` ([{ destId, publicKey }]:
 * dest_id and registered ML-KEM-768 key, bytes or hex) under `context`.
 * Entries are sorted by dest_id; a repeated dest_id is an error. Returns the
 * envelope bytes.
 */
function sealDepinEnvelopePQ(plaintext, recipients, context) {
  if (!(plaintext instanceof Uint8Array) || plaintext.length === 0) throw new DepinProtocolError('Plaintext is empty');
  if (!(context instanceof Uint8Array) || context.length !== 32) throw new DepinProtocolError('Context must be 32 bytes');
  if (!Array.isArray(recipients) || recipients.length === 0) throw new DepinProtocolError('No recipients provided');
  const sorted = recipients
    .map((r) => ({ destId: checkDestId(toBytes(r.destId, 'destId')), ek: requireMlKemPublicKey(r.publicKey) }))
    .sort((a, b) => compareBytes(a.destId, b.destId));
  for (let i = 1; i < sorted.length; i++)
    if (compareBytes(sorted[i - 1].destId, sorted[i].destId) === 0) throw new DepinProtocolError('Duplicate recipient');
  const contentKey = randomBytes(32);
  try {
    const payload = gcmSeal(contentKey, plaintext, context);
    const commitment = commitmentOf(context, contentKey);
    const entries = sorted.map(({ destId, ek }) => {
      const { cipherText, sharedSecret } = ml_kem768.encapsulate(ek, randomBytes(32));
      const key = wrapKey(sharedSecret, context, destId, ek, commitment, cipherText);
      sharedSecret.fill(0);
      const wrap = gcmSeal(key, contentKey, concatBytes(context, serializeVector(destId)));
      key.fill(0);
      return concatBytes(serializeVector(destId), cipherText, wrap);
    });
    return concatBytes(
      Uint8Array.of(0, DEPIN_ENVELOPE_FORMAT_PQ, DEPIN_KEM_SUITE),
      commitment,
      serializeVector(payload),
      writeCompactSize(entries.length),
      ...entries,
    );
  } finally {
    contentKey.fill(0);
  }
}

function isDepinEnvelopePQ(bytes) {
  return bytes instanceof Uint8Array && bytes.length >= 2 && bytes[0] === 0 && bytes[1] === DEPIN_ENVELOPE_FORMAT_PQ;
}

/**
 * Strict decoder (§5.2): prefix and suite, a non-empty ciphertext within
 * `maxPlaintext`, 1 to `maxRecipients` entries in ascending, unique dest_id
 * order, minimal CompactSizes, no trailing bytes. Returns
 * { commitment, payload, entries: [{ destId, kemCiphertext, wrap }] }.
 */
function parseDepinEnvelopePQ(envelope, { maxPlaintext = MAX_PLAINTEXT, maxRecipients = MAX_RECIPIENTS } = {}) {
  const bytes = toBytes(envelope, 'envelope');
  const fail = (reason) => {
    throw new DepinProtocolError('Invalid KEM message payload: ' + reason);
  };
  if (bytes.length > depinEnvelopeWireLimitPQ(maxPlaintext, maxRecipients)) fail('wire size exceeds budget');
  if (!isDepinEnvelopePQ(bytes)) fail('unsupported envelope format');
  let offset = 2;
  const need = (size) => {
    if (offset + size > bytes.length) fail('truncated');
  };
  need(1);
  if (bytes[offset++] !== DEPIN_KEM_SUITE) fail('unsupported KEM suite');
  need(32);
  const commitment = bytes.slice(offset, offset + 32);
  offset += 32;
  const readBytes = (maximum, minimum) => {
    let size;
    try {
      ({ value: size, offset } = readCompactSize(bytes, offset));
    } catch (e) {
      fail(e.message);
    }
    if (size < minimum || size > maximum) fail('byte length out of range');
    need(size);
    const out = bytes.slice(offset, offset + size);
    offset += size;
    return out;
  };
  const payload = readBytes(maxPlaintext + GCM_OVERHEAD, GCM_OVERHEAD + 1);
  let count;
  try {
    ({ value: count, offset } = readCompactSize(bytes, offset));
  } catch (e) {
    fail(e.message);
  }
  if (!count || count > maxRecipients) fail('number of recipients out of range');
  const entries = [];
  for (let i = 0; i < count; i++) {
    const destId = readBytes(33, 21);
    try {
      checkDestId(destId);
    } catch {
      fail('unsupported DePIN recipient type');
    }
    if (i && compareBytes(entries[i - 1].destId, destId) >= 0) fail('duplicate or unordered recipient');
    need(ML_KEM_768.ciphertextBytes + WRAP_BYTES);
    const kemCiphertext = bytes.slice(offset, offset + ML_KEM_768.ciphertextBytes);
    offset += ML_KEM_768.ciphertextBytes;
    const wrap = bytes.slice(offset, offset + WRAP_BYTES);
    offset += WRAP_BYTES;
    entries.push({ destId, kemCiphertext, wrap });
  }
  if (offset !== bytes.length) fail('trailing bytes');
  return { commitment, payload, entries };
}

/**
 * Opens a format 4 envelope for one recipient (§5.3). `receiver` is
 * { destId, publicKey, decapsulate } (decapsulate(kemCiphertext) → shared
 * secret, possibly async; a hardware device keeps dk) or { destId, publicKey,
 * secretKey }. Returns the plaintext bytes, or null when the envelope has no
 * entry for `destId`. Every failure after that is reported uniformly as a
 * DepinReplyDecryptionError: the envelope is not authentic.
 */
async function openDepinEnvelopePQ(envelope, receiver, context, limits) {
  const parsed = Array.isArray(envelope?.entries) ? envelope : parseDepinEnvelopePQ(envelope, limits);
  const destId = toBytes(receiver?.destId, 'destId');
  const ek = requireMlKemPublicKey(receiver?.publicKey);
  const entry = parsed.entries.find((e) => compareBytes(e.destId, destId) === 0);
  if (!entry) return null;
  const decapsulate =
    typeof receiver.decapsulate === 'function' ? receiver.decapsulate : (ct) => mlKemDecapsulate(ct, receiver.secretKey);
  let sharedSecret, key, contentKey;
  try {
    sharedSecret = await decapsulate(entry.kemCiphertext.slice());
    if (!(sharedSecret instanceof Uint8Array) || sharedSecret.length !== 32) throw new Error('decapsulate must return 32 bytes');
    key = wrapKey(sharedSecret, context, destId, ek, parsed.commitment, entry.kemCiphertext);
    contentKey = gcmOpen(key, entry.wrap, concatBytes(context, serializeVector(destId)));
    if (!contentKey || contentKey.length !== 32 || !timingSafeEqual(commitmentOf(context, contentKey), parsed.commitment))
      throw new Error('not authentic');
    const plaintext = gcmOpen(contentKey, parsed.payload, context);
    if (!plaintext) throw new Error('not authentic');
    return plaintext;
  } catch (cause) {
    throw new DepinReplyDecryptionError('Envelope authentication failed', cause);
  } finally {
    sharedSecret?.fill?.(0);
    key?.fill(0);
    contentKey?.fill(0);
  }
}

export {
  DEPIN_ENVELOPE_FORMAT_PQ,
  MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ,
  MAX_DEPIN_SIGNATURE_BYTES_PQ,
  depinEnvelopeWireLimitPQ,
  depinMessageContextPQ,
  sealDepinEnvelopePQ,
  isDepinEnvelopePQ,
  parseDepinEnvelopePQ,
  openDepinEnvelopePQ,
  compareBytes,
};
