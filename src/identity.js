/** Local identities for RPC 6 / RPC 7 and signed CDepinMessage digests.
 * Keys stay in closures. External signers implement the same capabilities.
 * Exact addresses determine authentication domains and recipient slots.
 */

import { secp256k1 } from '@noble/curves/secp256k1';
import { ml_dsa44 } from '@noble/post-quantum/ml-dsa';
import { bytesToHex, hexToBytes, timingSafeEqual } from './bytes.js';
import { hash160 } from './hash.js';
import { base58CheckEncode } from './base58.js';
import { P2PKH_PREFIX, normalizeNetwork, pubKeyMatchesAddress, encodeEcdsaAddress, encodePqAddress, serializePqPublicKey } from './address.js';
import { normalizeSigningKey, signRecoverableMessage, signPqMessage } from './signmessage.js';
import { deserializeEciesMessage, eciesDecrypt } from './ecies.js';
import { toBytes, deriveDepinReceiveKeys, mlKemDecapsulate, requireMlKemPublicKey } from './pq-crypto.js';
import { sha256 } from '@noble/hashes/sha256';
import { shake256 } from '@noble/hashes/sha3';
import { DepinProtocolError, DepinCapabilityError, DepinReplyDecryptionError } from './errors.js';

/**
 * Adds the ML-KEM-768 reception key capability to an identity (PQ mode):
 * `kemPublicKey` (hex ek), `kemKeyId` and `decapsulate(kemCiphertext)`.
 * `receive` is { mnemonic, passphrase } or { bip39Seed } (the receive/v1 key
 * of the identity's address is derived) or { kemSecretKey, kemPublicKey }.
 */
async function attachReceiveKeys(identity, receive, network, expectedNetworkHash) {
  let ek, dk, warning = null;
  if (receive.kemSecretKey !== undefined) {
    ek = requireMlKemPublicKey(receive.kemPublicKey);
    dk = toBytes(receive.kemSecretKey, 'kemSecretKey').slice();
    if (dk.length !== 2400) throw new DepinProtocolError('kemSecretKey must be 2400 bytes');
    // dk embeds ek (FIPS 203): the pair must belong together
    if (!timingSafeEqual(dk.subarray(1152, 2336), ek)) throw new DepinProtocolError('kemSecretKey does not match kemPublicKey');
  } else {
    const keys = await deriveDepinReceiveKeys({
      mnemonic: receive.mnemonic,
      passphrase: receive.passphrase,
      bip39Seed: receive.bip39Seed,
      address: identity.address,
      network,
      expectedNetworkHash,
    });
    ek = hexToBytes(keys.publicKey);
    dk = keys.secretKey;
    warning = keys.warning;
  }
  return Object.assign(identity, {
    kemPublicKey: bytesToHex(ek),
    kemKeyId: bytesToHex(sha256(ek)),
    receiveWarning: warning,
    decapsulate: (kemCiphertext) => mlKemDecapsulate(kemCiphertext, dk),
  });
}

/**
 * Builds an identity from a local key: WIF or 32-byte hex.
 * `network` is required ('mainnet' | 'test' | aliases). When `address` is
 * given it must match this key on that network;
 * otherwise it is derived.
 *
 * Returns { address, publicKey, network, signMessage, signDigest, openReply }.
 * The private key stays inside the closures.
 *
 * PQ mode (protocol 7):
 *   addressType 'pq'  a strict PQ address (`tpq1z…`): give `pqSeed` (the
 *                     32-byte ML-DSA-44 seed, neurai-key `seedKey`) or
 *                     `pqSecretKey` + `pqPublicKey`. It signs messages and
 *                     requests (signMessage) only.
 *   receive           any family: { mnemonic, passphrase } | { bip39Seed } |
 *                     { kemSecretKey, kemPublicKey } adds the ML-KEM-768
 *                     reception key of the address (receive/v1): kemPublicKey,
 *                     kemKeyId and decapsulate, needed to read format 4.
 *                     `expectedNetworkHash` is required on regtest.
 */
async function createSoftwareIdentity({
  privateKey,
  pqSeed,
  pqSecretKey,
  pqPublicKey,
  network,
  address,
  addressType = 'legacy',
  receive,
  expectedNetworkHash,
} = {}) {
  if (!network) {
    throw new DepinProtocolError("network is required ('mainnet' or 'test')");
  }
  if (addressType === 'pq') {
    const identity = createPqIdentity({ pqSeed, pqSecretKey, pqPublicKey, network, address, privateKey });
    return receive ? attachReceiveKeys(identity, receive, network, expectedNetworkHash) : identity;
  }
  if (!privateKey) {
    throw new DepinProtocolError('privateKey (compressed WIF or 64-hex) is required');
  }
  const net = normalizeNetwork(network);
  const { privateKey: keyBytes, network: wifNetwork, compressed } = normalizeSigningKey(privateKey);
  if (wifNetwork !== null && wifNetwork !== net) {
    throw new DepinProtocolError('WIF network (' + wifNetwork + ') does not match the requested network (' + net + ')');
  }

  const publicKeyBytes = secp256k1.getPublicKey(keyBytes, compressed);
  const publicKey = bytesToHex(publicKeyBytes);
  const keyHash = await hash160(publicKeyBytes);

  let finalAddress;
  if (address !== undefined && address !== null) {
    if (!(await pubKeyMatchesAddress(publicKeyBytes, address, net))) {
      throw new DepinProtocolError('address does not correspond to this public key');
    }
    finalAddress = address;
  } else {
    if (!['legacy', 'ecdsa'].includes(addressType)) throw new DepinProtocolError('Unsupported address type');
    finalAddress = addressType === 'ecdsa' ? encodeEcdsaAddress(publicKeyBytes, net) : await base58CheckEncode(P2PKH_PREFIX[net], keyHash);
  }

  const identity = {
    address: finalAddress,
    addressType: finalAddress.startsWith('nq1') || finalAddress.startsWith('tnq1') ? 'ecdsa' : 'legacy',
    publicKey,
    network: net,
    signMessage: (preimage) => signRecoverableMessage(preimage, bytesToHex(keyBytes), { address: finalAddress, compressed }),
    signDigest: (digest) => {
      if (!(digest instanceof Uint8Array) || digest.length !== 32) {
        throw new DepinProtocolError('signDigest expects a 32-byte digest');
      }
      return secp256k1.sign(digest, keyBytes).toDERRawBytes();
    },
    openReply: async (encryptedHex, context) => {
      let message;
      try {
        message = deserializeEciesMessage(hexToBytes(encryptedHex));
      } catch (e) {
        throw new DepinReplyDecryptionError('envelope does not deserialize', e);
      }
      return eciesDecrypt(message, keyBytes, context, finalAddress);
    },
  };
  return receive ? attachReceiveKeys(identity, receive, network, expectedNetworkHash) : identity;
}

function createPqIdentity({ pqSeed, pqSecretKey, pqPublicKey, network, address, privateKey }) {
  if (privateKey !== undefined) throw new DepinProtocolError('A PQ identity takes pqSeed or pqSecretKey/pqPublicKey, not privateKey');
  const net = normalizeNetwork(network);
  let secretKey, publicKey;
  if (pqSeed !== undefined) {
    if (pqSecretKey !== undefined || pqPublicKey !== undefined) throw new DepinProtocolError('Give pqSeed or pqSecretKey/pqPublicKey, not both');
    const seed = toBytes(pqSeed, 'pqSeed');
    if (seed.length !== 32) throw new DepinProtocolError('pqSeed must be 32 bytes');
    ({ secretKey, publicKey } = ml_dsa44.keygen(seed));
  } else {
    if (pqSecretKey === undefined || pqPublicKey === undefined) throw new DepinProtocolError('pqSeed or pqSecretKey and pqPublicKey are required');
    secretKey = toBytes(pqSecretKey, 'pqSecretKey').slice();
    publicKey = serializePqPublicKey(toBytes(pqPublicKey, 'pqPublicKey')).slice(1);
    if (secretKey.length !== 2560) throw new DepinProtocolError('pqSecretKey must be 2560 bytes');
    // FIPS 204: sk = rho ‖ K ‖ tr ‖ …, with rho the start of pk and tr = SHAKE256(pk, 64)
    if (
      !timingSafeEqual(secretKey.subarray(0, 32), publicKey.subarray(0, 32)) ||
      !timingSafeEqual(secretKey.subarray(64, 128), shake256(publicKey, { dkLen: 64 }))
    )
      throw new DepinProtocolError('pqSecretKey does not match pqPublicKey');
  }
  const derived = encodePqAddress(publicKey, net);
  if (address !== undefined && address !== null && address !== derived) throw new DepinProtocolError('address is not the strict PQ address of this key');
  return {
    address: derived,
    addressType: 'pq',
    publicKey: bytesToHex(publicKey),
    network: net,
    signMessage: (text) => signPqMessage(text, secretKey, publicKey, derived),
  };
}

/**
 * Asserts an identity object provides the listed capabilities
 * ('signMessage' | 'signDigest' | 'openReply' | 'decapsulate' | 'openPayload') plus a valid
 * address. 'decapsulate' also requires `kemPublicKey`.
 * Throws DepinCapabilityError BEFORE any network use otherwise.
 */
function assertIdentityCapabilities(identity, capabilities) {
  if (!identity || typeof identity !== 'object') {
    throw new DepinCapabilityError('identity object is required');
  }
  if (typeof identity.address !== 'string' || identity.address.length === 0) {
    throw new DepinCapabilityError('identity.address is required');
  }
  for (const capability of capabilities) {
    if (typeof identity[capability] !== 'function') {
      throw new DepinCapabilityError('identity is missing the ' + capability + ' capability required by this flow');
    }
  }
  if (capabilities.includes('decapsulate') && (typeof identity.kemPublicKey !== 'string' || !/^[0-9a-f]{2368}$/.test(identity.kemPublicKey))) {
    throw new DepinCapabilityError('identity.kemPublicKey (hex ML-KEM-768 key) is required by this flow');
  }
}

export { createSoftwareIdentity, assertIdentityCapabilities };
