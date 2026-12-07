/**
 * Primitives of the DePIN PQ mode (Neurai doc/depin-pq-mode.md §1, §3, §4):
 * ML-KEM-768 (FIPS 203) with the public key modulus check, HKDF-SHA512,
 * AES-256-GCM in the `nonce ‖ ciphertext ‖ tag` layout, the `receive/v1`
 * reception keys and the on-chain `NKEM` registration script.
 *
 * Pure noble code: runs in Node, browsers and React Native.
 */
import { ml_kem768 } from '@noble/post-quantum/ml-kem';
import { gcm } from '@noble/ciphers/aes';
import { hkdf } from '@noble/hashes/hkdf';
import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { sha512 } from '@noble/hashes/sha512';
import { bytesToHex, concatBytes, hexToBytes, normalizeHex } from './bytes.js';
import { randomBytes } from './ecies.js';
import { depinDestinationId } from './address.js';
import { expectedDepinNetwork } from './envelope-context.js';
import { DepinProtocolError } from './errors.js';

const DEPIN_KEM_SUITE = 2;
const DEPIN_KEM_SUITE_NAME = 'ML-KEM-768';
const ML_KEM_768 = Object.freeze({
  publicKeyBytes: 1184,
  secretKeyBytes: 2400,
  seedBytes: 64,
  ciphertextBytes: 1088,
  sharedSecretBytes: 32,
});
const GCM_NONCE_BYTES = 12;
const GCM_TAG_BYTES = 16;
const GCM_OVERHEAD = GCM_NONCE_BYTES + GCM_TAG_BYTES;
const RECEIVE_SALT = new TextEncoder().encode('Neurai/DePIN/' + DEPIN_KEM_SUITE_NAME + '/receive/v1');
const NKEM_MAGIC = new TextEncoder().encode('NKEM');
const NKEM_VERSION = 1;
// OP_RETURN OP_PUSHDATA2 1190: "NKEM" ‖ version ‖ suite ‖ ek
const NKEM_SCRIPT_PREFIX = Uint8Array.of(0x6a, 0x4d, 0xa6, 0x04);
const NKEM_SCRIPT_BYTES = NKEM_SCRIPT_PREFIX.length + NKEM_MAGIC.length + 2 + ML_KEM_768.publicKeyBytes;

function toBytes(value, name) {
  if (value instanceof Uint8Array) return value;
  const hex = normalizeHex(value);
  if (hex === null) throw new DepinProtocolError(name + ' must be bytes or hex');
  return hexToBytes(hex);
}

/**
 * FIPS 203 §7.2 modulus check of an ML-KEM-768 encapsulation key: every
 * 12-bit coefficient of the first 1152 bytes is below q = 3329.
 */
function checkMlKemPublicKey(publicKey) {
  let ek;
  try {
    ek = toBytes(publicKey, 'ML-KEM-768 public key');
  } catch {
    return false;
  }
  if (ek.length !== ML_KEM_768.publicKeyBytes) return false;
  for (let i = 0; i < 1152; i += 3) {
    const c0 = ek[i] | ((ek[i + 1] & 0x0f) << 8);
    const c1 = (ek[i + 1] >> 4) | (ek[i + 2] << 4);
    if (c0 >= 3329 || c1 >= 3329) return false;
  }
  return true;
}

function requireMlKemPublicKey(publicKey) {
  const ek = toBytes(publicKey, 'ML-KEM-768 public key');
  if (!checkMlKemPublicKey(ek)) throw new DepinProtocolError('Invalid ML-KEM-768 public key');
  return ek;
}

/** key_id of a reception or transport key: hex of SHA256(ek). */
function mlKemKeyId(publicKey) {
  return bytesToHex(sha256(requireMlKemPublicKey(publicKey)));
}

/** (kem_ct, ss) = ML-KEM-768.Encaps(ek), after the modulus check. */
function mlKemEncapsulate(publicKey) {
  const ek = requireMlKemPublicKey(publicKey);
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(ek, randomBytes(32));
  return { kemCiphertext: cipherText, sharedSecret };
}

/** ss = ML-KEM-768.Decaps(dk, kem_ct). Implicit rejection: a wrong ciphertext gives a wrong secret. */
function mlKemDecapsulate(kemCiphertext, secretKey) {
  const ct = toBytes(kemCiphertext, 'kem_ct');
  const dk = toBytes(secretKey, 'ML-KEM-768 secret key');
  if (ct.length !== ML_KEM_768.ciphertextBytes) throw new DepinProtocolError('kem_ct must be 1088 bytes');
  if (dk.length !== ML_KEM_768.secretKeyBytes) throw new DepinProtocolError('ML-KEM-768 secret key must be 2400 bytes');
  return ml_kem768.decapsulate(ct, dk);
}

/** HKDF-SHA512 (RFC 5869). */
function hkdfSha512(ikm, salt, info, length) {
  return hkdf(sha512, ikm, salt, info, length);
}

/** nonce (12) ‖ AES-256-GCM(key, nonce, plaintext, aad) ‖ tag (16), with a fresh nonce. */
function gcmSeal(key, plaintext, aad) {
  if (!(key instanceof Uint8Array) || key.length !== 32) throw new DepinProtocolError('AES-256-GCM key must be 32 bytes');
  const nonce = randomBytes(GCM_NONCE_BYTES);
  return concatBytes(nonce, gcm(key, nonce, aad).encrypt(plaintext));
}

/** The plaintext of nonce ‖ ciphertext ‖ tag, or null if it does not authenticate. */
function gcmOpen(key, sealed, aad) {
  if (!(sealed instanceof Uint8Array) || sealed.length <= GCM_OVERHEAD) return null;
  try {
    return gcm(key, sealed.subarray(0, GCM_NONCE_BYTES), aad).decrypt(sealed.subarray(GCM_NONCE_BYTES));
  } catch {
    return null;
  }
}

function normalizeMnemonic(mnemonic) {
  if (typeof mnemonic !== 'string' || !mnemonic.trim()) throw new DepinProtocolError('mnemonic is required');
  return mnemonic.normalize('NFKD').trim().split(/\s+/).join(' ');
}

/** BIP39 seed: PBKDF2-HMAC-SHA512(NFKD(mnemonic), "mnemonic" ‖ NFKD(passphrase), 2048, 64). */
function bip39Seed(mnemonic, passphrase = '') {
  if (typeof passphrase !== 'string') throw new DepinProtocolError('passphrase must be a string');
  return pbkdf2(sha512, normalizeMnemonic(mnemonic), 'mnemonic' + passphrase.normalize('NFKD'), { c: 2048, dkLen: 64 });
}

/**
 * The `receive/v1` ML-KEM-768 reception key pair of one address (§3):
 *   kem_seed = HKDF-SHA512(bip39_seed, salt = "Neurai/DePIN/ML-KEM-768/receive/v1",
 *                          info = net ‖ dest_id, 64)
 *   (ek, dk) = KeyGen_internal(kem_seed[0:32], kem_seed[32:64])
 *
 * Give `mnemonic` (and `passphrase`) or the 64-byte `bip39Seed`. `net` is the
 * genesis hash: `expectedNetworkHash`, or the built-in one of `network`
 * ('mainnet' or 'testnet'; regtest needs `expectedNetworkHash`).
 *
 * Returns { suite, address, destId, keyId, publicKey, secretKey, warning }.
 * `secretKey` (dk) is secret: keep it in memory only, as long as needed.
 * A 12-word mnemonic gives a key of at most 128 bits against a search of the
 * seed; `warning` says so.
 */
async function deriveDepinReceiveKeys({ mnemonic, passphrase = '', bip39Seed: givenSeed, address, network, expectedNetworkHash } = {}) {
  if ((mnemonic === undefined) === (givenSeed === undefined)) throw new DepinProtocolError('Give a mnemonic or a bip39Seed, not both');
  const seed = givenSeed === undefined ? bip39Seed(mnemonic, passphrase) : toBytes(givenSeed, 'bip39Seed');
  if (seed.length !== 64) throw new DepinProtocolError('bip39Seed must be 64 bytes');
  const genesis = expectedDepinNetwork(network, expectedNetworkHash);
  const destId = await depinDestinationId(address, network);
  const kemSeed = hkdfSha512(seed, RECEIVE_SALT, concatBytes(hexToBytes(genesis), destId), ML_KEM_768.seedBytes);
  const { publicKey, secretKey } = ml_kem768.keygen(kemSeed);
  kemSeed.fill(0);
  const words = mnemonic === undefined ? null : normalizeMnemonic(mnemonic).split(' ').length;
  return {
    suite: DEPIN_KEM_SUITE_NAME,
    address,
    destId: bytesToHex(destId),
    keyId: bytesToHex(sha256(publicKey)),
    publicKey: bytesToHex(publicKey),
    secretKey,
    warning:
      words !== null && words < 24
        ? 'A ' + words + '-word mnemonic gives reception keys of at most ' + Math.floor((words * 11 * 32) / 33) + ' bits against a search of the seed; prefer 24 words'
        : null,
  };
}

/** The `NKEM` registration output script (§4.1): `6a 4d a604 ‖ "NKEM" ‖ 01 ‖ 02 ‖ ek`, hex. */
function buildNkemScript(publicKey) {
  const ek = requireMlKemPublicKey(publicKey);
  return bytesToHex(concatBytes(NKEM_SCRIPT_PREFIX, NKEM_MAGIC, Uint8Array.of(NKEM_VERSION, DEPIN_KEM_SUITE), ek));
}

/** The key of an `NKEM` output script (template v1), or null for any other script. */
function parseNkemScript(script) {
  let bytes;
  try {
    bytes = toBytes(script, 'script');
  } catch {
    return null;
  }
  if (bytes.length !== NKEM_SCRIPT_BYTES) return null;
  const header = concatBytes(NKEM_SCRIPT_PREFIX, NKEM_MAGIC, Uint8Array.of(NKEM_VERSION, DEPIN_KEM_SUITE));
  for (let i = 0; i < header.length; i++) if (bytes[i] !== header[i]) return null;
  const ek = bytes.slice(header.length);
  if (!checkMlKemPublicKey(ek)) return null;
  return { suite: DEPIN_KEM_SUITE_NAME, publicKey: bytesToHex(ek), keyId: bytesToHex(sha256(ek)) };
}

export {
  DEPIN_KEM_SUITE,
  DEPIN_KEM_SUITE_NAME,
  ML_KEM_768,
  GCM_OVERHEAD,
  toBytes,
  checkMlKemPublicKey,
  requireMlKemPublicKey,
  mlKemKeyId,
  mlKemEncapsulate,
  mlKemDecapsulate,
  hkdfSha512,
  gcmSeal,
  gcmOpen,
  bip39Seed,
  deriveDepinReceiveKeys,
  buildNkemScript,
  parseNkemScript,
};
