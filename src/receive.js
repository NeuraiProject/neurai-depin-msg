import { parseDepinJson } from './json.js';
import { messageContext, transportContext, expectedDepinNetwork } from './envelope-context.js';
/**
 * Non-custodial reception: decode depinreceivemsg results (plain array,
 * paginated object, or {encrypted} privacy wrapper), validate each message
 * locally, and decrypt.
 *
 * The token filter of depinreceivemsg is not authentication and the response
 * wrapper does not authenticate the server. Everything is validated locally:
 * hash, signature (or explicit pre-authenticated policy), scope, sizes.
 * An absent recipient has no plaintext. A failed authentication invalidates the message.
 */

import { hexToBytes, bytesToHex, normalizeHex } from './bytes.js';
import { normalizePrivateKeyTo32Bytes, isWIF, wifToHex, parsePublicKey } from './keys.js';
import { eciesEncrypt, serializeEciesMessage, deserializeEciesMessage, eciesDecrypt } from './ecies.js';
import {
  MAX_DEPIN_RECIPIENTS,
  MAX_DEPIN_MESSAGE_SIZE,
  DEPIN_RECEIVE_MAX_LIMIT,
  normalizeReceivedMessage,
  verifyDepinReceivedMessage,
} from './message.js';
import { matchesDepinSection } from './scope.js';
import { depinDestinationId } from './address.js';
import {
  isDepinEnvelopePQ,
  parseDepinEnvelopePQ,
  openDepinEnvelopePQ,
  depinMessageContextPQ,
  depinEnvelopeWireLimitPQ,
} from './envelope-pq.js';

const DEFAULT_LIMITS = {
  maxMessages: DEPIN_RECEIVE_MAX_LIMIT,
  maxPayloadBytes: 114 + MAX_DEPIN_MESSAGE_SIZE + 94 * MAX_DEPIN_RECIPIENTS,
};

/**
 * Decrypts `encrypted_payload_hex` from Neurai RPC `depinreceivemsg`.
 * Returns the decrypted plaintext (UTF-8) or null if the payload is not
 * intended for the provided private key. Failed authentication throws.
 * Both public key forms (compressed and uncompressed) are tried.
 */
async function decryptDepinReceiveEncryptedPayload(encryptedPayloadHex, recipientPrivateKey, context) {
  const normalized = normalizeHex(encryptedPayloadHex);
  if (!normalized) throw new Error('Invalid encryptedPayloadHex');

  const msg = deserializeEciesMessage(hexToBytes(normalized));
  const privKeyBytes = await normalizePrivateKeyTo32Bytes(recipientPrivateKey);

  const plaintextBytes = await eciesDecrypt(msg, privKeyBytes, context);
  if (plaintextBytes === null) return null;
  return new TextDecoder().decode(plaintextBytes);
}

/**
 * Decrypts one received message's payload. Accepts the RPC message shape or
 * the parsed shape. Returns { plaintext } (null when not addressed to this
 * key) — decryption only, no validation.
 */
async function decryptDepinReceivedMessage(message, privateKey, options) {
  const norm = normalizeReceivedMessage(message);
  const privKeyBytes = await normalizePrivateKeyTo32Bytes(privateKey);
  const ecies = deserializeEciesMessage(norm.encryptedPayload, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE });
  const plaintextBytes = await eciesDecrypt(ecies, privKeyBytes, messageContext(norm, expectedDepinNetwork(options.network, options.expectedNetworkHash)));
  return {
    plaintext: plaintextBytes === null ? null : new TextDecoder().decode(plaintextBytes),
  };
}

/**
 * Full local pipeline for one received message: shape and size checks, hash,
 * scope, signature (or pre-authenticated policy), then decryption.
 *
 * options:
 *   network            required for signature verification
 *   privateKey         optional; when given the payload is decrypted
 *   openPayload        optional callback `(payloadBytes, context) => bytes|string|null`
 *                      for external decryptors (hardware); alternative to
 *                      privateKey — `null` means "not for this recipient"
 *   requestedToken     optional; the message token must be in this scope
 *   limits             { maxPayloadBytes }
 *   senderPubKey / resolveSenderPubKey  optional verification fast path
 *
 * Returns { ok, reason, hash, message, signatureValid, authentication,
 * senderPubKey, plaintext }. `ok: false` means the message failed validation
 * and must not be displayed. `plaintext` is null when the key was not among
 * the recipients (that alone does not make ok false).
 *
 * Protocol 2: the protocol-1 pre-authenticated gateway sentinel (65 zero
 * bytes in place of the signature) is ALWAYS rejected — no policy option.
 *
 * Format 4 (PQ mode): the signature is checked against the sender address
 * alone, and the envelope opens with `receiver` = { address, kemPublicKey,
 * decapsulate(kemCiphertext) } (a PQ identity) or with `openPayload`.
 */
async function validateAndDecryptDepinMessage(message, options = {}) {
  const {
    network,
    privateKey = null,
    openPayload = null,
    receiver = null,
    requestedToken = null,
    limits = {},
    senderPubKey = null,
    resolveSenderPubKey = null,
  } = options;

  const effLimits = { ...DEFAULT_LIMITS, ...limits };

  const result = {
    ok: false,
    reason: null,
    hash: null,
    message: null,
    signatureValid: false,
    authentication: 'invalid',
    senderPubKey: null,
    plaintext: null,
  };

  let norm;
  try {
    norm = normalizeReceivedMessage(message);
  } catch (e) {
    result.reason = e.message;
    return result;
  }
  result.message = {
    token: norm.token,
    sender: norm.senderAddress,
    timestamp: norm.timestamp,
    messageType: norm.messageTypeStr,
  };

  if (norm.encryptedPayload.length === 0) {
    result.reason = 'empty encrypted payload';
    return result;
  }
  if (isDepinEnvelopePQ(norm.encryptedPayload)) return validateAndDecryptPQ(message, norm, result, options);
  if (norm.encryptedPayload.length > effLimits.maxPayloadBytes) {
    result.reason = 'encrypted payload exceeds limit of ' + effLimits.maxPayloadBytes + ' bytes';
    return result;
  }

  if (requestedToken !== null && !matchesDepinSection(norm.token, requestedToken)) {
    result.reason = "message token '" + norm.token + "' is outside requested scope '" + requestedToken + "'";
    return result;
  }

  try {
    deserializeEciesMessage(norm.encryptedPayload, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE });
  } catch (error) {
    result.reason = error.message;
    return result;
  }
  const verification = await verifyDepinReceivedMessage(message, {
    expectedNetworkHash: options.expectedNetworkHash, network,
    senderPubKey,
    resolveSenderPubKey,
  });
  result.hash = verification.hash;
  result.signatureValid = verification.signatureValid;
  result.authentication = verification.authentication;
  result.senderPubKey = verification.senderPubKey;

  if (verification.authentication === 'gateway-preauthenticated') {
    // Protocol 1 leftover: cryptographically unverifiable, always rejected.
    result.authentication = 'invalid';
    result.reason = 'protocol-1-preauthenticated';
    return result;
  }
  if (!verification.signatureValid) {
    result.reason = verification.reason || 'signature verification failed';
    return result;
  }

  result.ok = true;

  if (privateKey !== null || openPayload !== null) {
    if (privateKey === null && typeof openPayload !== 'function') {
      throw new Error('options.openPayload must be a function');
    }
    let envelope;
    try {
      envelope = deserializeEciesMessage(norm.encryptedPayload, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE });
    } catch (e) {
      result.ok = false;
      result.reason = 'encrypted payload is malformed: ' + e.message;
      return result;
    }
    let ctx, key;
    try {
      ctx = messageContext(norm, expectedDepinNetwork(network, options.expectedNetworkHash));
      key = privateKey === null ? null : await normalizePrivateKeyTo32Bytes(privateKey);
    } catch (e) {
      result.ok = false;
      result.reason = 'Invalid decryption parameters: ' + e.message;
      return result;
    }
    try {
      const out = key === null
        ? await openPayload(norm.encryptedPayload, ctx, headerOf(norm))
        : await eciesDecrypt(envelope, key, ctx);
      if (out !== null && out !== undefined) {
        result.plaintext = typeof out === 'string' ? out : new TextDecoder().decode(out);
      }
    } catch {
      result.ok = false;
      result.reason = 'Envelope authentication failed';
    }
  }

  return result;
}

/** The signed header an external opener needs to derive the envelope context itself. */
function headerOf(norm) {
  return Object.freeze({
    token: norm.token,
    senderAddress: norm.senderAddress,
    timestamp: norm.timestamp,
    messageType: norm.messageTypeByte,
  });
}

async function validateAndDecryptPQ(message, norm, result, options) {
  const { network, openPayload = null, receiver = null, requestedToken = null, limits = {} } = options;
  const maxPayloadBytes = limits.maxPayloadBytes ?? depinEnvelopeWireLimitPQ(MAX_DEPIN_MESSAGE_SIZE, MAX_DEPIN_RECIPIENTS);
  if (norm.encryptedPayload.length > maxPayloadBytes) {
    result.reason = 'encrypted payload exceeds limit of ' + maxPayloadBytes + ' bytes';
    return result;
  }
  if (requestedToken !== null && !matchesDepinSection(norm.token, requestedToken)) {
    result.reason = "message token '" + norm.token + "' is outside requested scope '" + requestedToken + "'";
    return result;
  }
  let envelope;
  try {
    envelope = parseDepinEnvelopePQ(norm.encryptedPayload, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE, maxRecipients: MAX_DEPIN_RECIPIENTS });
  } catch (error) {
    result.reason = error.message;
    return result;
  }
  // The pool does not serve sender_pubkey_hex for format 4: the signature carries or recovers the key.
  const verification = await verifyDepinReceivedMessage(message, { expectedNetworkHash: options.expectedNetworkHash, network });
  result.hash = verification.hash;
  result.signatureValid = verification.signatureValid;
  result.authentication = verification.authentication;
  result.senderPubKey = null;
  result.format = 4;
  if (!verification.signatureValid) {
    result.reason = verification.reason || 'signature verification failed';
    return result;
  }
  result.ok = true;
  if (receiver === null && openPayload === null) {
    if (options.privateKey) throw new Error('A format 4 envelope opens with options.receiver (an ML-KEM-768 reception key), not privateKey');
    return result;
  }
  if (receiver === null && typeof openPayload !== 'function') throw new Error('options.openPayload must be a function');
  let context;
  try {
    context = depinMessageContextPQ(norm, expectedDepinNetwork(network, options.expectedNetworkHash));
  } catch (e) {
    result.ok = false;
    result.reason = 'Invalid decryption parameters: ' + e.message;
    return result;
  }
  try {
    let out;
    if (receiver !== null) {
      const destId = await depinDestinationId(receiver.address, network);
      out = await openDepinEnvelopePQ(envelope, { destId, publicKey: receiver.kemPublicKey, decapsulate: receiver.decapsulate, secretKey: receiver.kemSecretKey }, context);
    } else out = await openPayload(norm.encryptedPayload, context, headerOf(norm));
    if (out !== null && out !== undefined) result.plaintext = typeof out === 'string' ? out : new TextDecoder().decode(out);
  } catch (error) {
    // An external opener (a device) fails a message only with the decryption
    // error code; anything else (link lost, session ended, rate limit) aborts
    // the receive, so a cursor never moves past messages that were not read.
    if (receiver === null && error?.code !== 'DEPIN_REPLY_DECRYPT') throw error;
    result.ok = false;
    result.reason = 'Envelope authentication failed';
  }
  return result;
}

/**
 * Decodes a complete depinreceivemsg result already extracted from JSON-RPC.
 * Handles the three formats: plain array (limit 0), paginated
 * {messages, has_more}, and either wrapped as {encrypted}.
 *
 * options: everything validateAndDecryptDepinMessage takes, plus
 *   limits.maxMessages (default 1000).
 * privateKey is required when the response is {encrypted}.
 *
 * Returns { messages, hasMore, wasEncrypted } where each entry is a
 * validateAndDecryptDepinMessage result (duplicated hashes are rejected).
 */
async function decodeDepinReceiveResponse(rpcResult, options = {}) {
  const { privateKey = null, limits = {} } = options;
  const effLimits = { ...DEFAULT_LIMITS, ...limits };

  let wasEncrypted = false;
  let payload = rpcResult;

  if (payload && typeof payload === 'object' && !Array.isArray(payload) && typeof payload.encrypted === 'string') {
    if (!privateKey) {
      throw new Error('privateKey is required to unwrap an { encrypted } response');
    }
    const plaintext = await decryptDepinReceiveEncryptedPayload(payload.encrypted, privateKey, transportContext('reply', expectedDepinNetwork(options.network, options.expectedNetworkHash)));
    if (plaintext === null) {
      throw new Error('Could not decrypt { encrypted } response with the provided key');
    }
    try {
      payload = parseDepinJson(plaintext);
    } catch {
      throw new Error('Decrypted response wrapper is not valid JSON');
    }
    wasEncrypted = true;
  }

  let rawMessages;
  let hasMore = null;
  if (Array.isArray(payload)) {
    rawMessages = payload;
  } else if (payload && typeof payload === 'object' && Array.isArray(payload.messages)) {
    rawMessages = payload.messages;
    if (typeof payload.has_more === 'boolean') hasMore = payload.has_more;
    else if (typeof payload.hasMore === 'boolean') hasMore = payload.hasMore;
    else throw new Error('Paginated response missing has_more');
  } else {
    throw new Error('Unrecognized depinreceivemsg result shape');
  }

  if (rawMessages.length > effLimits.maxMessages) {
    throw new Error('Response has ' + rawMessages.length + ' messages, above the limit of ' + effLimits.maxMessages);
  }

  const seenHashes = new Set();
  const messages = [];
  for (const raw of rawMessages) {
    const entry = await validateAndDecryptDepinMessage(raw, options);
    if (entry.ok && entry.hash) {
      if (seenHashes.has(entry.hash)) {
        entry.ok = false;
        entry.reason = 'duplicate message hash in response';
        entry.plaintext = null;
      } else {
        seenHashes.add(entry.hash);
      }
    }
    messages.push(entry);
  }

  // Protocol 2 challenge chaining (§7.3), when the reply carries it.
  let nextChallenge = null;
  let nextExpiresIn = null;
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    if (typeof payload.next_challenge === 'string' && /^[0-9a-f]{64}$/.test(payload.next_challenge)) {
      nextChallenge = payload.next_challenge;
      if (typeof payload.next_expires_in === 'number') {
        nextExpiresIn = payload.next_expires_in;
      }
    }
  }

  return { messages, hasMore, wasEncrypted, nextChallenge, nextExpiresIn };
}

/**
 * wrapMessageForServer
 * Encrypts a serialized CDepinMessage hex for the server's pool public key.
 * This hides the content from the transport only; it does not authenticate
 * the node's identity.
 */
async function wrapMessageForServer(messageHex, serverPubKeyHex, senderAddress, genesis) {
  if (!messageHex || !serverPubKeyHex || !senderAddress) {
    throw new Error('messageHex, serverPubKeyHex, and senderAddress are required');
  }

  const normalizedMsg = normalizeHex(messageHex);
  if (!normalizedMsg) throw new Error('Invalid messageHex');

  // Core's ECIES accepts both secp256k1 serializations; parse validates
  // 33/65 bytes and that the point is on the curve.
  let serverPubKey;
  try {
    serverPubKey = parsePublicKey(serverPubKeyHex).bytes;
  } catch (e) {
    throw new Error('Invalid serverPubKeyHex: ' + e.message);
  }

  // The server decrypts this and expects to find a HEX STRING (IsHex() in the
  // node), so the hex string itself is encrypted as UTF-8 bytes, not the raw
  // binary message.
  const messageBytes = new TextEncoder().encode(normalizedMsg);
  const eciesMsg = await eciesEncrypt(messageBytes, [serverPubKey], transportContext('submit', genesis));

  return {
    sender: senderAddress,
    encrypted: bytesToHex(serializeEciesMessage(eciesMsg)),
  };
}

/**
 * unwrapMessageFromServer
 * Decrypts a privacy-wrapped response from depinreceivemsg. Returns the
 * decrypted string (2.2.1-compatible), or the parsed value when
 * options.parseJson is true. Returns null when the key does not match.
 */
async function unwrapMessageFromServer(encryptedHex, recipientPrivateKeyWifOrHex, options = {}) {
  if (!encryptedHex || !recipientPrivateKeyWifOrHex) {
    throw new Error('encryptedHex and recipientPrivateKey are required');
  }

  let privKeyHex = recipientPrivateKeyWifOrHex;
  if (isWIF(privKeyHex)) {
    privKeyHex = await wifToHex(privKeyHex);
  }

  const decrypted = await decryptDepinReceiveEncryptedPayload(encryptedHex, privKeyHex, transportContext('reply', expectedDepinNetwork(options.network, options.expectedNetworkHash)));
  if (decrypted === null || !options.parseJson) return decrypted;

  try {
    return parseDepinJson(decrypted);
  } catch {
    throw new Error('Decrypted server response is not valid JSON');
  }
}

export {
  decryptDepinReceiveEncryptedPayload,
  decryptDepinReceivedMessage,
  validateAndDecryptDepinMessage,
  decodeDepinReceiveResponse,
  wrapMessageForServer,
  unwrapMessageFromServer,
};
