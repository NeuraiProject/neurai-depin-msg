/** DePIN envelope format 3. Content, recipient wraps and key commitment are bound to the supplied context. */
import { secp256k1 } from '@noble/curves/secp256k1';
import { gcm } from '@noble/ciphers/aes';
import { hkdf } from '@noble/hashes/hkdf';
import { sha256 as sha256Sync } from '@noble/hashes/sha256';
import { sha256, hash160 } from './hash.js';
import { concatBytes, hexToBytes, bytesToHex, timingSafeEqual } from './bytes.js';
import { readCompactSize, readVector, writeCompactSize, serializeVector, serializeString } from './serialize.js';
import { parsePublicKey, derivePublicKeyForms } from './keys.js';
import { decodeDepinAddress, pubKeyMatchesAddress, strictEcdsaCommitment } from './address.js';

// Injectable RNG, for deterministic tests ONLY. Production always uses
// crypto.getRandomValues; never call _setDepinTestRng outside a test harness.
let _rng = null;

function _setDepinTestRng(fn) {
  _rng = typeof fn === 'function' ? fn : null;
}

function randomBytes(length) {
  if (_rng) {
    const out = _rng(length);
    if (!(out instanceof Uint8Array) || out.length !== length) {
      throw new Error('Test RNG returned invalid bytes');
    }
    return out;
  }
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

/**
 * AES-256-GCM encryption (noble; runs under Hermes/React Native).
 * noble returns ciphertext||tag with a 16-byte tag at the end, same as WebCrypto.
 */
async function aes256GcmEncrypt(plaintext, key, nonce, aad) {
  if (key.length !== 32) throw new Error('Key must be 32 bytes');
  if (nonce.length !== 12) throw new Error('Nonce must be 12 bytes');

  const out = gcm(key, nonce, aad).encrypt(plaintext);
  return { ciphertext: out.slice(0, -16), tag: out.slice(-16) };
}

/**
 * AES-256-GCM decryption. noble throws on authentication failure.
 */
async function aes256GcmDecrypt(ciphertext, key, nonce, tag, aad) {
  if (key.length !== 32) throw new Error('Key must be 32 bytes');
  if (nonce.length !== 12) throw new Error('Nonce must be 12 bytes');
  if (tag.length !== 16) throw new Error('Tag must be 16 bytes');

  return gcm(key, nonce, aad).decrypt(concatBytes(ciphertext, tag));
}

/**
 * Encrypts plaintext for a set of recipient public keys (33 or 65 bytes each,
 * kept in their given serialization: the ECIES map key is hash160 of those
 * exact bytes, matching Core's CKeyID). Duplicate hash160 entries are
 * rejected; deduplicate exact destination identities before calling.
 */
function requireContext(context) {
  if (!(context instanceof Uint8Array) || context.length !== 32) throw new Error('A 32-byte envelope context is required');
}

function keyCommitment(context, key) {
  return sha256Sync(concatBytes(serializeString('Neurai/DePIN/commit/v3'), context, key));
}

function wrapKey(secret, context, ephemeralPubKey, id) {
  const info = concatBytes(serializeString('Neurai/DePIN/wrap/v3'), serializeVector(ephemeralPubKey), serializeVector(recipientWireId(id)));
  return hkdf(sha256Sync, secret, context, info, 32);
}

async function eciesEncrypt(plaintext, recipientPubKeys, context) {
  requireContext(context);
  let ephemeralPrivKey;
  for (let attempt = 0; attempt < 128; attempt++) {
    ephemeralPrivKey = randomBytes(32);
    if (secp256k1.utils.isValidPrivateKey(ephemeralPrivKey)) break;
    if (attempt === 127) throw new Error('Random source did not produce a valid ephemeral key');
  }
  if (!(plaintext instanceof Uint8Array) || plaintext.length === 0 || plaintext.length > 4 * 1024 * 1024)
    throw new Error('Invalid ECIES plaintext budget');
  if (!Array.isArray(recipientPubKeys) || recipientPubKeys.length < 1 || recipientPubKeys.length > 50)
    throw new Error('Invalid ECIES recipient count');
  const ephemeralPubKey = secp256k1.getPublicKey(ephemeralPrivKey, true);

  const aesKey = randomBytes(32);
  const commitment = keyCommitment(context, aesKey);

  const nonce = randomBytes(12);
  const { ciphertext, tag } = await aes256GcmEncrypt(plaintext, aesKey, nonce, context);
  const payload = concatBytes(nonce, ciphertext, tag);

  const recipientKeys = new Map();

  for (const recipientPubKey of recipientPubKeys) {
    const descriptor =
      recipientPubKey && typeof recipientPubKey === 'object' && !(recipientPubKey instanceof Uint8Array) ? recipientPubKey : null;
    const { bytes: keyBytes } = parsePublicKey(descriptor ? descriptor.publicKey : recipientPubKey);
    let recipientId = bytesToHex(await hash160(keyBytes));
    if (descriptor) {
      if (!(await pubKeyMatchesAddress(keyBytes, descriptor.address, descriptor.network)))
        throw new Error('Recipient public key does not match address');
      recipientId = (await decodeDepinAddress(descriptor.address, descriptor.network)).recipientId;
    }

    // ECDH secret must match libsecp256k1's default: SHA256(compressed(shared_point))
    const sharedPointCompressed = secp256k1.getSharedSecret(ephemeralPrivKey, keyBytes, true);
    const sharedSecret = await sha256(sharedPointCompressed);
    const encKey = wrapKey(sharedSecret, context, ephemeralPubKey, recipientId);

    const recipientNonce = randomBytes(12);
    const { ciphertext: encryptedAESKey, tag: recipientTag } = await aes256GcmEncrypt(aesKey, encKey, recipientNonce);
    const recipientPackage = concatBytes(recipientNonce, encryptedAESKey, recipientTag);

    // Map key is CKeyID: Hash160 of the pubkey bytes as serialized
    const keyHashHex = recipientId;
    if (recipientKeys.has(keyHashHex)) {
      throw new Error('Duplicate recipient key (same hash160): ' + keyHashHex);
    }
    recipientKeys.set(keyHashHex, recipientPackage);
  }

  return { version: 3, commitment, ephemeralPubKey, encryptedPayload: payload, recipientKeys };
}

/** Core base_blob compares raw bytes lexicographically, not numeric endian order. */
function compareUint160(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

function recipientWireId(id) {
  if (/^[0-9a-f]{40}$/.test(id)) return hexToBytes('00' + id);
  if (/^03[0-9a-f]{64}$/.test(id)) return hexToBytes(id);
  throw new Error('Invalid typed recipient id');
}

function serializeEciesMessage(msg) {
  if (msg.commitment?.length !== 32) throw new Error('Invalid key commitment');
  const entries = [...msg.recipientKeys].map(([id, pkg]) => ({ id: recipientWireId(id), pkg }));
  entries.sort((a, b) => compareUint160(a.id, b.id));
  const parts = [Uint8Array.of(0, 3)];
  parts.push(serializeVector(msg.ephemeralPubKey), msg.commitment, serializeVector(msg.encryptedPayload), writeCompactSize(entries.length));
  for (const { id, pkg } of entries) {
    parts.push(id, serializeVector(pkg));
  }
  const result = concatBytes(...parts);
  // Use the same strict parser for locally constructed and received frames.
  deserializeEciesMessage(result);
  return result;
}

function deserializeEciesMessage(serialized, options = {}) {
  const maxPlaintext = options.maxPlaintext ?? 4 * 1024 * 1024;
  const maxRecipients = options.maxRecipients ?? 50;
  const maxBytes = options.maxBytes ?? 114 + maxPlaintext + 94 * maxRecipients;
  if (
    !Number.isInteger(maxPlaintext) ||
    maxPlaintext < 1 ||
    maxPlaintext > 4 * 1024 * 1024 ||
    !Number.isInteger(maxRecipients) ||
    maxRecipients < 1 ||
    maxRecipients > 50 ||
    !Number.isSafeInteger(maxBytes) ||
    maxBytes < 1 ||
    maxBytes > 114 + 4 * 1024 * 1024 + 94 * 50
  )
    throw new Error('Invalid ECIES parser limits');
  if (!(serialized instanceof Uint8Array) || serialized.length > maxBytes) throw new Error('Invalid ECIES wire budget');
  if (options.allowTrailing) throw new Error('Trailing ECIES bytes are not permitted');
  if (serialized[0] !== 0 || serialized[1] !== 3) throw new Error('Unsupported ECIES version');
  let offset = 2;
  const ephem = readVector(serialized, offset, 33);
  offset = ephem.offset;
  if (ephem.data.length !== 33) throw new Error('ECIES ephemeral key must be compressed');
  parsePublicKey(ephem.data);
  const commitment = serialized.slice(offset, offset + 32);
  if (commitment.length !== 32) throw new Error('Truncated key commitment');
  offset += 32;
  const payload = readVector(serialized, offset, maxPlaintext + 28);
  offset = payload.offset;
  if (payload.data.length < 29) throw new Error('ECIES payload is empty or truncated');
  const count = readCompactSize(serialized, offset);
  offset = count.offset;
  if (count.value < 1 || count.value > maxRecipients) throw new Error('Invalid ECIES recipient count');
  const recipientKeys = new Map();
  let previous = null;
  for (let i = 0; i < count.value; i++) {
    const start = offset;
    const type = serialized[offset++];
    if (type !== 0 && type !== 3) throw new Error('Unknown ECIES recipient type');
    const length = type === 3 ? 32 : 20;
    if (offset + length > serialized.length) throw new Error('Truncated ECIES recipient id');
    const payloadId = serialized.slice(offset, offset + length);
    offset += length;
    const wireId = serialized.slice(start, offset);
    if (previous && compareUint160(previous, wireId) >= 0) throw new Error('Duplicate or unsorted ECIES recipient ids');
    previous = wireId;
    const pkg = readVector(serialized, offset, 60);
    offset = pkg.offset;
    if (pkg.data.length !== 60) throw new Error('ECIES wrapped key must be 60 bytes');
    recipientKeys.set((type === 3 ? '03' : '') + bytesToHex(payloadId), pkg.data);
  }
  if (offset !== serialized.length) throw new Error('ECIES trailing bytes');
  return { version: 3, commitment, ephemeralPubKey: ephem.data, encryptedPayload: payload.data, recipientKeys };
}

/**
 * Decrypts a parsed ECIES message with a 32-byte private key. Both public key
 * serializations of the private key are derived and both hash160 ids are
 * looked up, so recipients revealed with an uncompressed key still find their
 * package. Returns null for an absent recipient. Failed authentication throws.
 */
async function eciesDecrypt(msg, privKeyBytes, context, address) {
  requireContext(context);
  const forms = derivePublicKeyForms(privKeyBytes);
  let candidateIds = [
    bytesToHex(await hash160(forms.compressed)),
    bytesToHex(await hash160(forms.uncompressed)),
    '03' + bytesToHex(strictEcdsaCommitment(forms.compressed)),
  ];

  if (address !== undefined) {
    const decoded = await decodeDepinAddress(address);
    const form = (await pubKeyMatchesAddress(forms.compressed, address)) ? forms.compressed : forms.uncompressed;
    if (!(await pubKeyMatchesAddress(form, address))) throw new Error('Decryption key does not match identity address');
    candidateIds = [decoded.recipientId];
  }
  const id = candidateIds.find(candidate => msg.recipientKeys.has(candidate));
  return decryptForRecipientId(msg, privKeyBytes, context, id);
}

// The node supplies the authorized recipient id separately from the ECDH key.
export async function decryptForRecipientId(msg, privKeyBytes, context, id) {
  requireContext(context);
  if (!msg.recipientKeys.has(id)) return null;
  const pkg = msg.recipientKeys.get(id);
  const shared = await sha256(secp256k1.getSharedSecret(privKeyBytes, msg.ephemeralPubKey, true));
  const wrappingKey = wrapKey(shared, context, msg.ephemeralPubKey, id);
  const key = await aes256GcmDecrypt(pkg.slice(12, -16), wrappingKey, pkg.slice(0, 12), pkg.slice(-16));
  if (!timingSafeEqual(keyCommitment(context, key), msg.commitment)) throw new Error('Envelope key commitment mismatch');
  const payload = msg.encryptedPayload;
  return aes256GcmDecrypt(payload.slice(12, -16), key, payload.slice(0, 12), payload.slice(-16), context);
}

export {
  _setDepinTestRng,
  randomBytes,
  aes256GcmEncrypt,
  aes256GcmDecrypt,
  eciesEncrypt,
  serializeEciesMessage,
  deserializeEciesMessage,
  eciesDecrypt,
  compareUint160,
};
