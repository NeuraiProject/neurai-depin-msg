var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  DEPIN_ENVELOPE_FORMAT_PQ: () => DEPIN_ENVELOPE_FORMAT_PQ,
  DEPIN_KEM_SUITE_NAME: () => DEPIN_KEM_SUITE_NAME,
  DEPIN_RECEIVE_MAX_LIMIT: () => DEPIN_RECEIVE_MAX_LIMIT,
  DEPIN_RPC_PROTOCOL: () => DEPIN_RPC_PROTOCOL,
  DEPIN_RPC_PROTOCOLS: () => DEPIN_RPC_PROTOCOLS,
  DEPIN_RPC_PROTOCOL_PQ: () => DEPIN_RPC_PROTOCOL_PQ,
  DepinCapabilityError: () => DepinCapabilityError,
  DepinError: () => DepinError,
  DepinProtocolError: () => DepinProtocolError,
  DepinReplyAuthenticationError: () => DepinReplyAuthenticationError,
  DepinReplyDecryptionError: () => DepinReplyDecryptionError,
  DepinRpcError: () => DepinRpcError,
  MAX_DEPIN_MESSAGE_SIZE: () => MAX_DEPIN_MESSAGE_SIZE,
  MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ: () => MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ,
  MAX_DEPIN_RECIPIENTS: () => MAX_DEPIN_RECIPIENTS,
  MAX_DEPIN_SIGNATURE_BYTES_PQ: () => MAX_DEPIN_SIGNATURE_BYTES_PQ,
  MAX_DEPIN_TOKEN_LENGTH: () => MAX_DEPIN_TOKEN_LENGTH,
  ML_KEM_768: () => ML_KEM_768,
  NEURAI_MESSAGE_MAGIC: () => NEURAI_MESSAGE_MAGIC,
  P2PKH_PREFIX: () => P2PKH_PREFIX,
  PoolPinMismatchError: () => PoolPinMismatchError,
  _setDepinTestRng: () => _setDepinTestRng,
  assembleDepinMessage: () => assembleDepinMessage,
  assertIdentityCapabilities: () => assertIdentityCapabilities,
  base58CheckDecode: () => base58CheckDecode,
  base58CheckEncode: () => base58CheckEncode,
  base58Decode: () => base58Decode,
  base58Encode: () => base58Encode,
  base64Decode: () => base64Decode,
  base64Encode: () => base64Encode,
  bip39Seed: () => bip39Seed,
  buildDepinClearPreimage: () => buildDepinClearPreimage,
  buildDepinGetPreimage: () => buildDepinGetPreimage,
  buildDepinMessage: () => buildDepinMessage,
  buildDepinMessageForPool: () => buildDepinMessageForPool,
  buildDepinMessagePQ: () => buildDepinMessagePQ,
  buildDepinPreimage: () => buildDepinPreimage,
  buildDepinReplyPreimage: () => buildDepinReplyPreimage,
  buildDepinRequestPreimage: () => buildDepinRequestPreimage,
  buildDepinRpcRequestPreimage: () => buildDepinRpcRequestPreimage,
  buildDepinRpcRequestPreimagePQ: () => buildDepinRpcRequestPreimagePQ,
  buildDepinRpcResponsePreimage: () => buildDepinRpcResponsePreimage,
  buildDepinRpcResponsePreimagePQ: () => buildDepinRpcResponsePreimagePQ,
  buildNkemScript: () => buildNkemScript,
  bytesToHex: () => bytesToHex,
  callDepinRpc: () => callDepinRpc,
  callDepinRpcPQ: () => callDepinRpcPQ,
  checkMlKemPublicKey: () => checkMlKemPublicKey,
  clearDepinMessages: () => clearDepinMessages,
  concatBytes: () => concatBytes,
  createDepinRpcRequest: () => createDepinRpcRequest,
  createDepinRpcRequestPQ: () => createDepinRpcRequestPQ,
  createSoftwareIdentity: () => createSoftwareIdentity,
  decodeChallengeResult: () => decodeChallengeResult,
  decodeDepinAddress: () => decodeDepinAddress,
  decodeDepinKemKeys: () => decodeDepinKemKeys,
  decodeDepinPoolInfo: () => decodeDepinPoolInfo,
  decodeDepinPoolInfoPQ: () => decodeDepinPoolInfoPQ,
  decodeDepinReceiveResponse: () => decodeDepinReceiveResponse,
  decodeDepinRecipientDirectory: () => decodeDepinRecipientDirectory,
  decodeDepinRecipientDirectoryPQ: () => decodeDepinRecipientDirectoryPQ,
  decodeDepinRecipients: () => decodeDepinRecipients,
  decodeP2PKHAddress: () => decodeP2PKHAddress,
  decodePlainReply: () => decodePlainReply,
  decodeStrictPqAddress: () => decodeStrictPqAddress,
  decodeSubmitResult: () => decodeSubmitResult,
  decodeWIF: () => decodeWIF,
  decryptDepinReceiveEncryptedPayload: () => decryptDepinReceiveEncryptedPayload,
  decryptDepinReceivedMessage: () => decryptDepinReceivedMessage,
  depinDestinationId: () => depinDestinationId,
  depinEnvelopeWireLimitPQ: () => depinEnvelopeWireLimitPQ,
  depinMessageContextPQ: () => depinMessageContextPQ,
  depinMessageDigestPQ: () => depinMessageDigestPQ,
  depinMessageSigningTextPQ: () => depinMessageSigningTextPQ,
  depinOuterHash: () => depinOuterHash,
  depinRequestBytes: () => depinRequestBytes,
  depinRequestBytesPQ: () => depinRequestBytesPQ,
  depinRequestHash: () => depinRequestHash,
  depinRequestHashPQ: () => depinRequestHashPQ,
  depinRequestKindPQ: () => depinRequestKindPQ,
  depinTransportKeys: () => depinTransportKeys,
  deriveDepinReceiveKeys: () => deriveDepinReceiveKeys,
  derivePublicKeyForms: () => derivePublicKeyForms,
  deserializeEciesMessage: () => deserializeEciesMessage,
  doubleSha256: () => doubleSha256,
  eciesDecrypt: () => eciesDecrypt,
  eciesEncrypt: () => eciesEncrypt,
  encapsulateDepinRequest: () => encapsulateDepinRequest,
  encodeEcdsaAddress: () => encodeEcdsaAddress,
  encodePqAddress: () => encodePqAddress,
  getDepinKemKeys: () => getDepinKemKeys,
  getDepinPoolInfo: () => getDepinPoolInfo,
  getDepinTokenAncestors: () => getDepinTokenAncestors,
  hash160: () => hash160,
  hexToBytes: () => hexToBytes,
  hkdfSha512: () => hkdfSha512,
  isDepinTokenInScope: () => isDepinTokenInScope,
  isVerifiedDepinReply: () => isVerifiedDepinReply,
  isWIF: () => isWIF,
  listDepinSectionsPrivate: () => listDepinSectionsPrivate,
  listDepinSectionsPublic: () => listDepinSectionsPublic,
  messageContext: () => messageContext,
  mlKemDecapsulate: () => mlKemDecapsulate,
  mlKemEncapsulate: () => mlKemEncapsulate,
  mlKemKeyId: () => mlKemKeyId,
  neuraiSignedMessageHash: () => neuraiSignedMessageHash,
  normalizeHex: () => normalizeHex,
  normalizeNetwork: () => normalizeNetwork,
  normalizePrivateKeyTo32Bytes: () => normalizePrivateKeyTo32Bytes,
  openBoundReply: () => openBoundReply,
  openDepinEnvelopePQ: () => openDepinEnvelopePQ,
  parseDepinEnvelopePQ: () => parseDepinEnvelopePQ,
  parseDepinMessage: () => parseDepinMessage,
  parseNkemScript: () => parseNkemScript,
  parsePublicKey: () => parsePublicKey,
  poolAddressFingerprint: () => poolAddressFingerprint,
  poolKeyFingerprint: () => poolKeyFingerprint,
  privateKeyMatchesPublicKey: () => privateKeyMatchesPublicKey,
  pubKeyMatchesAddress: () => pubKeyMatchesAddress,
  receiveDepinMessages: () => receiveDepinMessages,
  recoverPublicKeyFromMessage: () => recoverPublicKeyFromMessage,
  requestDepinChallenge: () => requestDepinChallenge,
  resolveDepinRecipients: () => resolveDepinRecipients,
  resolveDepinRecipientsPQ: () => resolveDepinRecipientsPQ,
  ripemd160: () => ripemd160,
  sealDepinEnvelopePQ: () => sealDepinEnvelopePQ,
  sealDepinRpcRequest: () => sealDepinRpcRequest,
  serializeEciesMessage: () => serializeEciesMessage,
  sha256: () => sha256,
  signPqMessage: () => signPqMessage,
  signRecoverableMessage: () => signRecoverableMessage,
  strictEcdsaCommitment: () => strictEcdsaCommitment,
  strictPqCommitment: () => strictPqCommitment,
  submitDepinMessage: () => submitDepinMessage,
  timingSafeEqual: () => timingSafeEqual,
  transportContext: () => transportContext,
  unwrapMessageFromServer: () => unwrapMessageFromServer,
  validateAndDecryptDepinMessage: () => validateAndDecryptDepinMessage,
  validateDepinSectionToken: () => validateDepinSectionToken,
  verifyDepinAddressMessage: () => verifyDepinAddressMessage,
  verifyDepinReceivedMessage: () => verifyDepinReceivedMessage,
  verifyDepinReply: () => verifyDepinReply,
  verifyDepinReplyPQ: () => verifyDepinReplyPQ,
  verifyRecoverableMessage: () => verifyRecoverableMessage,
  wifToHex: () => wifToHex,
  wrapMessageForServer: () => wrapMessageForServer
});
module.exports = __toCommonJS(index_exports);

// src/envelope-context.js
var import_sha2563 = require("@noble/hashes/sha256");

// src/bytes.js
function concatBytes(...arrays) {
  const totalLength = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }
  return result;
}
function hexToBytes(hex2) {
  if (typeof hex2 !== "string") throw new Error("Hex must be a string");
  if (hex2.length % 2 !== 0) throw new Error("Hex must have even length");
  if (!/^[0-9a-fA-F]*$/.test(hex2)) throw new Error("Invalid hex characters");
  const bytes = new Uint8Array(hex2.length / 2);
  for (let i = 0; i < hex2.length; i += 2) {
    bytes[i / 2] = parseInt(hex2.substr(i, 2), 16);
  }
  return bytes;
}
function bytesToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function normalizeHex(hex2) {
  if (typeof hex2 !== "string") return null;
  const trimmed = hex2.trim().toLowerCase();
  const noPrefix = trimmed.startsWith("0x") ? trimmed.slice(2) : trimmed;
  if (noPrefix.length === 0) return null;
  if (!/^[0-9a-f]+$/.test(noPrefix)) return null;
  if (noPrefix.length % 2 !== 0) return null;
  return noPrefix;
}
function timingSafeEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

// src/serialize.js
function writeCompactSize(value) {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error("CompactSize must be a non-negative integer");
  }
  if (value < 253) {
    return new Uint8Array([value]);
  } else if (value <= 65535) {
    const buf = new Uint8Array(3);
    buf[0] = 253;
    buf[1] = value & 255;
    buf[2] = value >> 8 & 255;
    return buf;
  } else if (value <= 4294967295) {
    const buf = new Uint8Array(5);
    buf[0] = 254;
    buf[1] = value & 255;
    buf[2] = value >> 8 & 255;
    buf[3] = value >> 16 & 255;
    buf[4] = value >> 24 & 255;
    return buf;
  } else {
    const buf = new Uint8Array(9);
    buf[0] = 255;
    const low = value >>> 0;
    const high = Math.floor(value / 4294967296) >>> 0;
    buf[1] = low & 255;
    buf[2] = low >> 8 & 255;
    buf[3] = low >> 16 & 255;
    buf[4] = low >> 24 & 255;
    buf[5] = high & 255;
    buf[6] = high >> 8 & 255;
    buf[7] = high >> 16 & 255;
    buf[8] = high >> 24 & 255;
    return buf;
  }
}
function readCompactSize(buf, offset) {
  if (offset >= buf.length) throw new Error("CompactSize: out of bounds");
  const first = buf[offset];
  if (first < 253) return { value: first, offset: offset + 1 };
  if (first === 253) {
    if (offset + 3 > buf.length) throw new Error("CompactSize: truncated uint16");
    const value2 = buf[offset + 1] | buf[offset + 2] << 8;
    if (value2 < 253) throw new Error("CompactSize: non-canonical encoding");
    return { value: value2, offset: offset + 3 };
  }
  if (first === 254) {
    if (offset + 5 > buf.length) throw new Error("CompactSize: truncated uint32");
    const value2 = (buf[offset + 1] | buf[offset + 2] << 8 | buf[offset + 3] << 16 | buf[offset + 4] << 24) >>> 0;
    if (value2 < 65536) throw new Error("CompactSize: non-canonical encoding");
    return { value: value2, offset: offset + 5 };
  }
  if (offset + 9 > buf.length) throw new Error("CompactSize: truncated uint64");
  let value = 0n;
  for (let i = 0; i < 8; i++) {
    value |= BigInt(buf[offset + 1 + i]) << 8n * BigInt(i);
  }
  if (value < 0x100000000n) throw new Error("CompactSize: non-canonical encoding");
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("CompactSize: value too large");
  }
  return { value: Number(value), offset: offset + 9 };
}
function serializeString(str) {
  const strBytes = new TextEncoder().encode(str);
  return concatBytes(writeCompactSize(strBytes.length), strBytes);
}
function serializeVector(data) {
  return concatBytes(writeCompactSize(data.length), data);
}
function serializeInt64(value) {
  if (!Number.isSafeInteger(value)) throw new Error("int64 must be a safe integer");
  const buf = new Uint8Array(8);
  const low = value >>> 0;
  const high = Math.floor(value / 4294967296) >>> 0;
  buf[0] = low & 255;
  buf[1] = low >> 8 & 255;
  buf[2] = low >> 16 & 255;
  buf[3] = low >> 24 & 255;
  buf[4] = high & 255;
  buf[5] = high >> 8 & 255;
  buf[6] = high >> 16 & 255;
  buf[7] = high >> 24 & 255;
  return buf;
}
function readVector(buf, offset, maxLength = Infinity) {
  const { value: len, offset: afterLen } = readCompactSize(buf, offset);
  if (len > maxLength) throw new Error("Vector: length exceeds limit");
  if (afterLen + len > buf.length) throw new Error("Vector: truncated");
  const data = buf.slice(afterLen, afterLen + len);
  return { data, offset: afterLen + len };
}
function readString(buf, offset, maxLength = Infinity) {
  const { data, offset: after } = readVector(buf, offset, maxLength);
  return { value: new TextDecoder().decode(data), offset: after };
}
function readInt64(buf, offset) {
  if (offset + 8 > buf.length) throw new Error("int64: truncated");
  let value = 0n;
  for (let i = 0; i < 8; i++) {
    value |= BigInt(buf[offset + i]) << 8n * BigInt(i);
  }
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("int64: value too large");
  }
  return { value: Number(value), offset: offset + 8 };
}

// src/hash.js
var import_sha256 = require("@noble/hashes/sha256");
var import_ripemd160 = require("@noble/hashes/ripemd160");
async function sha256(data) {
  return (0, import_sha256.sha256)(data);
}
async function doubleSha256(data) {
  return (0, import_sha256.sha256)((0, import_sha256.sha256)(data));
}
function ripemd160(data) {
  return (0, import_ripemd160.ripemd160)(data);
}
async function hash160(data) {
  return (0, import_ripemd160.ripemd160)((0, import_sha256.sha256)(data));
}

// src/base58.js
var BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function base58Encode(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new Error("base58Encode expects Uint8Array");
  if (bytes.length === 0) return "";
  let leadingZeroes = 0;
  while (leadingZeroes < bytes.length && bytes[leadingZeroes] === 0) leadingZeroes++;
  if (leadingZeroes === bytes.length) return "1".repeat(leadingZeroes);
  const digits = [0];
  for (let i = leadingZeroes; i < bytes.length; i++) {
    const byte = bytes[i];
    let carry = byte;
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8;
      digits[j] = carry % 58;
      carry = carry / 58 | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = carry / 58 | 0;
    }
  }
  let out = "1".repeat(leadingZeroes);
  for (let i = digits.length - 1; i >= 0; i--) out += BASE58_ALPHABET[digits[i]];
  return out;
}
async function base58CheckEncode(version, payload) {
  const data = concatBytes(new Uint8Array([version]), payload);
  const checksum = (await doubleSha256(data)).slice(0, 4);
  return base58Encode(concatBytes(data, checksum));
}
function base58Decode(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    const charIndex = BASE58_ALPHABET.indexOf(str[i]);
    if (charIndex === -1) throw new Error("Invalid Base58 character: " + str[i]);
    let carry = charIndex;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 255;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 255);
      carry >>= 8;
    }
  }
  for (let i = 0; i < str.length && str[i] === "1"; i++) {
    bytes.push(0);
  }
  return new Uint8Array(bytes.reverse());
}
async function base58CheckDecode(str) {
  const decoded = base58Decode(str);
  if (decoded.length < 5) throw new Error("Base58Check: too short");
  const payload = decoded.slice(0, -4);
  const checksum = decoded.slice(-4);
  const hash = await doubleSha256(payload);
  for (let i = 0; i < 4; i++) {
    if (checksum[i] !== hash[i]) throw new Error("Base58Check: checksum mismatch");
  }
  return { version: payload[0], payload: payload.slice(1) };
}

// src/address.js
var import_sha2562 = require("@noble/hashes/sha256");
var import_ripemd1602 = require("@noble/hashes/ripemd160");
var P2PKH_PREFIX = {
  mainnet: 53,
  test: 127
};
var WITNESS_ADDRESS_ERROR = "This decoder requires a Legacy P2PKH address; use decodeDepinAddress for Legacy or strict ECDSA (strict PQ with allowPQ, protocol 7 only). Generic AuthScript is unsupported";
var BECH32_CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
var BECH32_CONST = 1;
var BECH32M_CONST = 734539939;
var WITNESS_HRPS = ["nc", "tnc", "pq", "tpq", "nq", "tnq"];
function bech32Polymod(values) {
  const GEN = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let chk = 1;
  for (const v of values) {
    const top = chk >>> 25;
    chk = (chk & 33554431) << 5 ^ v;
    for (let i = 0; i < 5; i++) {
      if (top >>> i & 1) chk ^= GEN[i];
    }
  }
  return chk >>> 0;
}
function inspectWitnessAddress(address) {
  if (address !== address.toLowerCase() && address !== address.toUpperCase()) return null;
  const str = address.toLowerCase();
  const sep = str.lastIndexOf("1");
  if (sep < 1 || str.length - sep - 1 < 7) return null;
  const hrp = str.slice(0, sep);
  if (!WITNESS_HRPS.includes(hrp)) return null;
  const data = [];
  for (const ch of str.slice(sep + 1)) {
    const v = BECH32_CHARSET.indexOf(ch);
    if (v === -1) return null;
    data.push(v);
  }
  const expanded = [];
  for (let i = 0; i < hrp.length; i++) expanded.push(hrp.charCodeAt(i) >> 5);
  expanded.push(0);
  for (let i = 0; i < hrp.length; i++) expanded.push(hrp.charCodeAt(i) & 31);
  const check = bech32Polymod(expanded.concat(data));
  return {
    hrp,
    witnessVersion: data[0],
    checksumValid: check === BECH32_CONST || check === BECH32M_CONST
  };
}
function normalizeNetwork(network) {
  if (network === "mainnet") return "mainnet";
  if (network === "test" || network === "testnet" || network === "regtest") return "test";
  throw new Error("network must be 'mainnet' or 'test' (aliases: 'testnet', 'regtest'); got: " + network);
}
async function decodeP2PKHAddress(address, network) {
  if (typeof address !== "string" || address.length === 0) {
    throw new Error("Address is required");
  }
  let decoded;
  try {
    decoded = await base58CheckDecode(address);
  } catch (err) {
    const witness = inspectWitnessAddress(address);
    if (witness === null) throw err;
    if (!witness.checksumValid) {
      throw new Error("Address looks like a Bech32m witness address but its checksum is invalid; " + WITNESS_ADDRESS_ERROR);
    }
    throw new Error("Unsupported witness v" + witness.witnessVersion + " address ('" + witness.hrp + "1\u2026'): " + WITNESS_ADDRESS_ERROR);
  }
  const { version, payload } = decoded;
  if (payload.length !== 20) {
    throw new Error("Address payload must be 20 bytes (P2PKH)");
  }
  let addressNetwork = null;
  if (version === P2PKH_PREFIX.mainnet) addressNetwork = "mainnet";
  else if (version === P2PKH_PREFIX.test) addressNetwork = "test";
  if (network !== void 0 && network !== null) {
    const expected = P2PKH_PREFIX[normalizeNetwork(network)];
    if (version !== expected) {
      throw new Error("Address version byte " + version + " does not match network prefix " + expected);
    }
  } else if (addressNetwork === null) {
    throw new Error("Unknown address version byte: " + version);
  }
  return { version, payload, network: addressNetwork };
}
async function pubKeyMatchesAddress(pubKeyBytes, address, network) {
  const { type, payload } = await decodeDepinAddress(address, network);
  if (type === "ecdsa" && pubKeyBytes.length !== 33) return false;
  const keyHash = type === "ecdsa" ? strictEcdsaCommitment(pubKeyBytes) : await hash160(pubKeyBytes);
  return timingSafeEqual(keyHash, payload);
}
function convertBits(data, from, to, pad) {
  let acc = 0, bits = 0;
  const out = [], mask = (1 << to) - 1;
  for (const value of data) {
    if (value < 0 || value >>> from) throw new Error("Invalid witness data");
    acc = (acc << from | value) & (1 << from + to - 1) - 1;
    bits += from;
    while (bits >= to) {
      bits -= to;
      out.push(acc >>> bits & mask);
    }
  }
  if (pad) {
    if (bits) out.push(acc << to - bits & mask);
  } else if (bits >= from || acc << to - bits & mask) throw new Error("Noncanonical witness padding");
  return new Uint8Array(out);
}
var AUTHSCRIPT_TAG = (0, import_sha2562.sha256)(new TextEncoder().encode("NeuraiAuthScript"));
var OP_TRUE_HASH = (0, import_sha2562.sha256)(new Uint8Array([81]));
var PQ_PUBLIC_KEY_BYTES = 1312;
var PQ_SERIALIZED_KEY_PREFIX = 5;
function authScriptCommitment(version, authType, serializedKey) {
  return (0, import_sha2562.sha256)(
    concatBytes(AUTHSCRIPT_TAG, AUTHSCRIPT_TAG, new Uint8Array([version, authType]), (0, import_ripemd1602.ripemd160)((0, import_sha2562.sha256)(serializedKey)), OP_TRUE_HASH)
  );
}
function strictEcdsaCommitment(publicKey) {
  if (!(publicKey instanceof Uint8Array) || publicKey.length !== 33 || ![2, 3].includes(publicKey[0])) {
    throw new Error("Strict ECDSA requires a compressed public key");
  }
  return authScriptCommitment(3, 2, publicKey);
}
function serializePqPublicKey(publicKey) {
  if (!(publicKey instanceof Uint8Array)) throw new Error("PQ public key must be bytes");
  if (publicKey.length === PQ_PUBLIC_KEY_BYTES) return concatBytes(new Uint8Array([PQ_SERIALIZED_KEY_PREFIX]), publicKey);
  if (publicKey.length === PQ_PUBLIC_KEY_BYTES + 1 && publicKey[0] === PQ_SERIALIZED_KEY_PREFIX) return publicKey;
  throw new Error("PQ public key must be the 1312-byte ML-DSA-44 key, optionally prefixed by 0x05");
}
function strictPqCommitment(publicKey) {
  return authScriptCommitment(2, 1, serializePqPublicKey(publicKey));
}
function encodeWitnessAddress(hrp, version, program) {
  const data = [version, ...convertBits(program, 8, 5, true)];
  const expanded = [...hrp].map((c) => c.charCodeAt(0) >>> 5).concat(
    [0],
    [...hrp].map((c) => c.charCodeAt(0) & 31)
  );
  const mod = (bech32Polymod(expanded.concat(data, [0, 0, 0, 0, 0, 0])) ^ BECH32M_CONST) >>> 0;
  for (let i = 0; i < 6; i++) data.push(mod >>> 5 * (5 - i) & 31);
  return hrp + "1" + data.map((v) => BECH32_CHARSET[v]).join("");
}
function encodeEcdsaAddress(publicKey, network) {
  return encodeWitnessAddress(normalizeNetwork(network) === "mainnet" ? "nq" : "tnq", 3, strictEcdsaCommitment(publicKey));
}
function encodePqAddress(publicKey, network) {
  return encodeWitnessAddress(normalizeNetwork(network) === "mainnet" ? "pq" : "tpq", 2, strictPqCommitment(publicKey));
}
async function decodeDepinAddress(address, network, options = {}) {
  try {
    const decoded = await decodeP2PKHAddress(address, network);
    return { ...decoded, type: "legacy", recipientId: bytesToHex(decoded.payload) };
  } catch (legacyError) {
    try {
      return decodeStrictEcdsaAddress(address, network);
    } catch {
      if (options.allowPQ) {
        try {
          return decodeStrictPqAddress(address, network);
        } catch {
          throw legacyError;
        }
      }
      throw legacyError;
    }
  }
}
function decodeStrictAddress(address, network, family) {
  const unsupported = family.version === 3 ? "Unsupported DePIN address; use Legacy or strict ECDSA" : "Not a strict PQ address";
  if (typeof address !== "string" || address !== address.toLowerCase() || address.length > 64) throw new Error(unsupported);
  const witness = inspectWitnessAddress(address);
  if (!witness || !family.hrps.includes(witness.hrp) || witness.witnessVersion !== family.version || !witness.checksumValid)
    throw new Error(unsupported);
  const hrp = witness.hrp;
  const raw = [...address.slice(hrp.length + 1)].map((c) => BECH32_CHARSET.indexOf(c));
  const expanded = [...hrp].map((c) => c.charCodeAt(0) >>> 5).concat(
    [0],
    [...hrp].map((c) => c.charCodeAt(0) & 31)
  );
  if (bech32Polymod(expanded.concat(raw)) !== BECH32M_CONST) throw new Error(family.name + " requires Bech32m");
  const payload = convertBits(raw.slice(1, -6), 5, 8, false);
  if (payload.length !== 32) throw new Error(family.name + " commitment must be 32 bytes");
  const net = hrp === family.hrps[0] ? "mainnet" : "test";
  if (network != null && normalizeNetwork(network) !== net) throw new Error("Address network mismatch");
  return { type: family.type, payload, network: net, recipientId: bytesToHex(new Uint8Array([family.version])) + bytesToHex(payload) };
}
function decodeStrictEcdsaAddress(address, network) {
  return decodeStrictAddress(address, network, { type: "ecdsa", name: "Strict ECDSA", version: 3, hrps: ["nq", "tnq"] });
}
function decodeStrictPqAddress(address, network) {
  return decodeStrictAddress(address, network, { type: "pq", name: "Strict PQ", version: 2, hrps: ["pq", "tpq"] });
}
async function depinDestinationId(address, network) {
  const decoded = await decodeDepinAddress(address, network, { allowPQ: true });
  return concatBytes(new Uint8Array([decoded.type === "legacy" ? 0 : decoded.type === "pq" ? 2 : 3]), decoded.payload);
}

// src/errors.js
var DepinError = class extends Error {
  constructor(message, code, cause) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    if (cause !== void 0) this.cause = cause;
  }
};
var DepinProtocolError = class extends DepinError {
  constructor(message, cause) {
    super(message, "DEPIN_PROTOCOL", cause);
  }
};
var DepinReplyAuthenticationError = class extends DepinError {
  constructor(message, cause) {
    super(message, "DEPIN_REPLY_AUTH", cause);
  }
};
var DepinReplyDecryptionError = class extends DepinError {
  constructor(message, cause) {
    super(message, "DEPIN_REPLY_DECRYPT", cause);
  }
};
var PoolPinMismatchError = class extends DepinError {
  constructor(message, cause) {
    super(message, "DEPIN_PIN_MISMATCH", cause);
  }
};
var DepinCapabilityError = class extends DepinError {
  constructor(message, cause) {
    super(message, "DEPIN_CAPABILITY", cause);
  }
};
var DepinRpcError = class extends Error {
  constructor(error, context) {
    super(error.message || "DePIN RPC failed");
    this.name = "DepinRpcError";
    this.code = error.code;
    this.data = error.data ?? {};
    this.depinError = this.data.depin_error ?? null;
    this.context = context;
  }
};

// src/envelope-context.js
var MAIN_GENESIS = "00000044d33c0c0ba019be5c0249730424a69cb4c222153322f68c6104484806";
var TEST_GENESIS = "000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d";
function expectedDepinNetwork(network, expectedNetworkHash) {
  if (expectedNetworkHash !== void 0) {
    if (!/^[0-9a-f]{64}$/.test(expectedNetworkHash)) throw new DepinProtocolError("Invalid expected genesis");
    return expectedNetworkHash;
  }
  if (network === "regtest") throw new DepinProtocolError("regtest requires expectedNetworkHash");
  return normalizeNetwork(network) === "mainnet" ? MAIN_GENESIS : TEST_GENESIS;
}
function transportContext(use, genesis) {
  if (use !== "reply" && use !== "submit") throw new Error("Invalid transport context");
  return (0, import_sha2563.sha256)(concatBytes(serializeString("Neurai/DePIN/" + use + "/v3"), hexToBytes(expectedDepinNetwork(void 0, genesis))));
}
function messageContext(fields, genesis) {
  return (0, import_sha2563.sha256)(concatBytes(
    serializeString("Neurai/DePIN/message/v3"),
    hexToBytes(expectedDepinNetwork(void 0, genesis)),
    serializeString(fields.token),
    serializeString(fields.senderAddress),
    serializeInt64(fields.timestamp),
    Uint8Array.of(fields.messageTypeByte)
  ));
}

// src/keys.js
var import_secp256k1 = require("@noble/curves/secp256k1");
function isWIF(str) {
  return typeof str === "string" && /^[59KLcT][1-9A-HJ-NP-Za-km-z]{50,51}$/.test(str);
}
async function wifToHex(wif) {
  const decoded = base58Decode(wif);
  if (decoded.length < 37) {
    throw new Error("Invalid WIF: too short");
  }
  const payload = decoded.slice(0, -4);
  const checksum = decoded.slice(-4);
  const hash = await doubleSha256(payload);
  for (let i = 0; i < 4; i++) {
    if (checksum[i] !== hash[i]) {
      throw new Error("Invalid WIF: checksum mismatch");
    }
  }
  let privateKeyBytes;
  if (payload.length === 34) {
    privateKeyBytes = payload.slice(1, 33);
  } else if (payload.length === 33) {
    privateKeyBytes = payload.slice(1, 33);
  } else {
    throw new Error("Invalid WIF: unexpected length " + payload.length);
  }
  return bytesToHex(privateKeyBytes);
}
async function normalizePrivateKeyTo32Bytes(wifOrHex) {
  if (typeof wifOrHex !== "string" || wifOrHex.length === 0) {
    throw new Error("Private key is required");
  }
  if (isWIF(wifOrHex)) {
    return hexToBytes(await wifToHex(wifOrHex));
  }
  const norm = normalizeHex(wifOrHex);
  if (!norm) throw new Error("Private key must be WIF or 64-hex");
  if (norm.length !== 64) throw new Error("Private key must be 32 bytes (64 hex chars)");
  return hexToBytes(norm);
}
function parsePublicKey(pubKeyHexOrBytes) {
  let bytes;
  if (pubKeyHexOrBytes instanceof Uint8Array) {
    bytes = pubKeyHexOrBytes;
  } else {
    const norm = normalizeHex(pubKeyHexOrBytes);
    if (!norm) throw new Error("Public key must be hex or bytes");
    bytes = hexToBytes(norm);
  }
  if (bytes.length !== 33 && bytes.length !== 65) {
    throw new Error("Public key must be 33 or 65 bytes; got " + bytes.length);
  }
  let point;
  try {
    point = import_secp256k1.secp256k1.ProjectivePoint.fromHex(bytes);
  } catch (e) {
    throw new Error("Invalid secp256k1 public key: " + (e && e.message ? e.message : e));
  }
  return {
    bytes,
    pointId: bytesToHex(point.toRawBytes(true))
  };
}
function derivePublicKeyForms(privKeyBytes) {
  return {
    compressed: import_secp256k1.secp256k1.getPublicKey(privKeyBytes, true),
    uncompressed: import_secp256k1.secp256k1.getPublicKey(privKeyBytes, false)
  };
}
function privateKeyMatchesPublicKey(privKeyBytes, pubKeyHexOrBytes) {
  const parsed = parsePublicKey(pubKeyHexOrBytes);
  const derived = bytesToHex(import_secp256k1.secp256k1.getPublicKey(privKeyBytes, true));
  return parsed.pointId === derived;
}

// src/ecies.js
var import_secp256k12 = require("@noble/curves/secp256k1");
var import_aes = require("@noble/ciphers/aes");
var import_hkdf = require("@noble/hashes/hkdf");
var import_sha2564 = require("@noble/hashes/sha256");
var _rng = null;
function _setDepinTestRng(fn) {
  _rng = typeof fn === "function" ? fn : null;
}
function randomBytes(length) {
  if (_rng) {
    const out = _rng(length);
    if (!(out instanceof Uint8Array) || out.length !== length) {
      throw new Error("Test RNG returned invalid bytes");
    }
    return out;
  }
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}
async function aes256GcmEncrypt(plaintext, key, nonce, aad) {
  if (key.length !== 32) throw new Error("Key must be 32 bytes");
  if (nonce.length !== 12) throw new Error("Nonce must be 12 bytes");
  const out = (0, import_aes.gcm)(key, nonce, aad).encrypt(plaintext);
  return { ciphertext: out.slice(0, -16), tag: out.slice(-16) };
}
async function aes256GcmDecrypt(ciphertext, key, nonce, tag, aad) {
  if (key.length !== 32) throw new Error("Key must be 32 bytes");
  if (nonce.length !== 12) throw new Error("Nonce must be 12 bytes");
  if (tag.length !== 16) throw new Error("Tag must be 16 bytes");
  return (0, import_aes.gcm)(key, nonce, aad).decrypt(concatBytes(ciphertext, tag));
}
function requireContext(context) {
  if (!(context instanceof Uint8Array) || context.length !== 32) throw new Error("A 32-byte envelope context is required");
}
function keyCommitment(context, key) {
  return (0, import_sha2564.sha256)(concatBytes(serializeString("Neurai/DePIN/commit/v3"), context, key));
}
function wrapKey(secret, context, ephemeralPubKey, id) {
  const info = concatBytes(serializeString("Neurai/DePIN/wrap/v3"), serializeVector(ephemeralPubKey), serializeVector(recipientWireId(id)));
  return (0, import_hkdf.hkdf)(import_sha2564.sha256, secret, context, info, 32);
}
async function eciesEncrypt(plaintext, recipientPubKeys, context) {
  requireContext(context);
  let ephemeralPrivKey;
  for (let attempt = 0; attempt < 128; attempt++) {
    ephemeralPrivKey = randomBytes(32);
    if (import_secp256k12.secp256k1.utils.isValidPrivateKey(ephemeralPrivKey)) break;
    if (attempt === 127) throw new Error("Random source did not produce a valid ephemeral key");
  }
  if (!(plaintext instanceof Uint8Array) || plaintext.length === 0 || plaintext.length > 4 * 1024 * 1024)
    throw new Error("Invalid ECIES plaintext budget");
  if (!Array.isArray(recipientPubKeys) || recipientPubKeys.length < 1 || recipientPubKeys.length > 50)
    throw new Error("Invalid ECIES recipient count");
  const ephemeralPubKey = import_secp256k12.secp256k1.getPublicKey(ephemeralPrivKey, true);
  const aesKey = randomBytes(32);
  const commitment = keyCommitment(context, aesKey);
  const nonce = randomBytes(12);
  const { ciphertext, tag } = await aes256GcmEncrypt(plaintext, aesKey, nonce, context);
  const payload = concatBytes(nonce, ciphertext, tag);
  const recipientKeys = /* @__PURE__ */ new Map();
  for (const recipientPubKey of recipientPubKeys) {
    const descriptor = recipientPubKey && typeof recipientPubKey === "object" && !(recipientPubKey instanceof Uint8Array) ? recipientPubKey : null;
    const { bytes: keyBytes } = parsePublicKey(descriptor ? descriptor.publicKey : recipientPubKey);
    let recipientId = bytesToHex(await hash160(keyBytes));
    if (descriptor) {
      if (!await pubKeyMatchesAddress(keyBytes, descriptor.address, descriptor.network))
        throw new Error("Recipient public key does not match address");
      recipientId = (await decodeDepinAddress(descriptor.address, descriptor.network)).recipientId;
    }
    const sharedPointCompressed = import_secp256k12.secp256k1.getSharedSecret(ephemeralPrivKey, keyBytes, true);
    const sharedSecret = await sha256(sharedPointCompressed);
    const encKey = wrapKey(sharedSecret, context, ephemeralPubKey, recipientId);
    const recipientNonce = randomBytes(12);
    const { ciphertext: encryptedAESKey, tag: recipientTag } = await aes256GcmEncrypt(aesKey, encKey, recipientNonce);
    const recipientPackage = concatBytes(recipientNonce, encryptedAESKey, recipientTag);
    const keyHashHex = recipientId;
    if (recipientKeys.has(keyHashHex)) {
      throw new Error("Duplicate recipient key (same hash160): " + keyHashHex);
    }
    recipientKeys.set(keyHashHex, recipientPackage);
  }
  return { version: 3, commitment, ephemeralPubKey, encryptedPayload: payload, recipientKeys };
}
function compareUint160(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}
function recipientWireId(id) {
  if (/^[0-9a-f]{40}$/.test(id)) return hexToBytes("00" + id);
  if (/^03[0-9a-f]{64}$/.test(id)) return hexToBytes(id);
  throw new Error("Invalid typed recipient id");
}
function serializeEciesMessage(msg) {
  if (msg.commitment?.length !== 32) throw new Error("Invalid key commitment");
  const entries = [...msg.recipientKeys].map(([id, pkg]) => ({ id: recipientWireId(id), pkg }));
  entries.sort((a, b) => compareUint160(a.id, b.id));
  const parts = [Uint8Array.of(0, 3)];
  parts.push(serializeVector(msg.ephemeralPubKey), msg.commitment, serializeVector(msg.encryptedPayload), writeCompactSize(entries.length));
  for (const { id, pkg } of entries) {
    parts.push(id, serializeVector(pkg));
  }
  const result = concatBytes(...parts);
  deserializeEciesMessage(result);
  return result;
}
function deserializeEciesMessage(serialized, options = {}) {
  const maxPlaintext = options.maxPlaintext ?? 4 * 1024 * 1024;
  const maxRecipients = options.maxRecipients ?? 50;
  const maxBytes = options.maxBytes ?? 114 + maxPlaintext + 94 * maxRecipients;
  if (!Number.isInteger(maxPlaintext) || maxPlaintext < 1 || maxPlaintext > 4 * 1024 * 1024 || !Number.isInteger(maxRecipients) || maxRecipients < 1 || maxRecipients > 50 || !Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > 114 + 4 * 1024 * 1024 + 94 * 50)
    throw new Error("Invalid ECIES parser limits");
  if (!(serialized instanceof Uint8Array) || serialized.length > maxBytes) throw new Error("Invalid ECIES wire budget");
  if (options.allowTrailing) throw new Error("Trailing ECIES bytes are not permitted");
  if (serialized[0] !== 0 || serialized[1] !== 3) throw new Error("Unsupported ECIES version");
  let offset = 2;
  const ephem = readVector(serialized, offset, 33);
  offset = ephem.offset;
  if (ephem.data.length !== 33) throw new Error("ECIES ephemeral key must be compressed");
  parsePublicKey(ephem.data);
  const commitment = serialized.slice(offset, offset + 32);
  if (commitment.length !== 32) throw new Error("Truncated key commitment");
  offset += 32;
  const payload = readVector(serialized, offset, maxPlaintext + 28);
  offset = payload.offset;
  if (payload.data.length < 29) throw new Error("ECIES payload is empty or truncated");
  const count = readCompactSize(serialized, offset);
  offset = count.offset;
  if (count.value < 1 || count.value > maxRecipients) throw new Error("Invalid ECIES recipient count");
  const recipientKeys = /* @__PURE__ */ new Map();
  let previous = null;
  for (let i = 0; i < count.value; i++) {
    const start = offset;
    const type = serialized[offset++];
    if (type !== 0 && type !== 3) throw new Error("Unknown ECIES recipient type");
    const length = type === 3 ? 32 : 20;
    if (offset + length > serialized.length) throw new Error("Truncated ECIES recipient id");
    const payloadId = serialized.slice(offset, offset + length);
    offset += length;
    const wireId = serialized.slice(start, offset);
    if (previous && compareUint160(previous, wireId) >= 0) throw new Error("Duplicate or unsorted ECIES recipient ids");
    previous = wireId;
    const pkg = readVector(serialized, offset, 60);
    offset = pkg.offset;
    if (pkg.data.length !== 60) throw new Error("ECIES wrapped key must be 60 bytes");
    recipientKeys.set((type === 3 ? "03" : "") + bytesToHex(payloadId), pkg.data);
  }
  if (offset !== serialized.length) throw new Error("ECIES trailing bytes");
  return { version: 3, commitment, ephemeralPubKey: ephem.data, encryptedPayload: payload.data, recipientKeys };
}
async function eciesDecrypt(msg, privKeyBytes, context, address) {
  requireContext(context);
  const forms = derivePublicKeyForms(privKeyBytes);
  let candidateIds = [
    bytesToHex(await hash160(forms.compressed)),
    bytesToHex(await hash160(forms.uncompressed)),
    "03" + bytesToHex(strictEcdsaCommitment(forms.compressed))
  ];
  if (address !== void 0) {
    const decoded = await decodeDepinAddress(address);
    const form = await pubKeyMatchesAddress(forms.compressed, address) ? forms.compressed : forms.uncompressed;
    if (!await pubKeyMatchesAddress(form, address)) throw new Error("Decryption key does not match identity address");
    candidateIds = [decoded.recipientId];
  }
  const id = candidateIds.find((candidate) => msg.recipientKeys.has(candidate));
  return decryptForRecipientId(msg, privKeyBytes, context, id);
}
async function decryptForRecipientId(msg, privKeyBytes, context, id) {
  requireContext(context);
  if (!msg.recipientKeys.has(id)) return null;
  const pkg = msg.recipientKeys.get(id);
  const shared = await sha256(import_secp256k12.secp256k1.getSharedSecret(privKeyBytes, msg.ephemeralPubKey, true));
  const wrappingKey = wrapKey(shared, context, msg.ephemeralPubKey, id);
  const key = await aes256GcmDecrypt(pkg.slice(12, -16), wrappingKey, pkg.slice(0, 12), pkg.slice(-16));
  if (!timingSafeEqual(keyCommitment(context, key), msg.commitment)) throw new Error("Envelope key commitment mismatch");
  const payload = msg.encryptedPayload;
  return aes256GcmDecrypt(payload.slice(12, -16), key, payload.slice(0, 12), payload.slice(-16), context);
}

// src/message.js
var import_secp256k14 = require("@noble/curves/secp256k1");

// src/scope.js
var DEPIN_ROOT_RE = /^&[A-Z0-9._]{3,}$/;
var DEPIN_SUB_RE = /^&[A-Z0-9._]+\/[A-Z0-9._/]+$/;
var MAX_DEPIN_TOKEN_LENGTH = 120;
function validateDepinSectionToken(token, options = {}) {
  const maxLength = Number.isFinite(options.maxLength) ? Math.min(options.maxLength, MAX_DEPIN_TOKEN_LENGTH) : MAX_DEPIN_TOKEN_LENGTH;
  if (typeof token !== "string" || token.length === 0) {
    return { valid: false, error: "Token is required", parts: null };
  }
  if (token.length > maxLength) {
    return { valid: false, error: "Token exceeds maximum length of " + maxLength, parts: null };
  }
  if (token[0] !== "&") {
    return { valid: false, error: "DePIN token must start with '&'", parts: null };
  }
  if (token.includes("/")) {
    if (!DEPIN_SUB_RE.test(token)) {
      return { valid: false, error: "Invalid DePIN section token characters", parts: null };
    }
    const parts = token.split("/");
    for (const part of parts) {
      if (part.length < 3) {
        return { valid: false, error: "Each token part must be at least 3 characters", parts: null };
      }
    }
    return { valid: true, error: null, parts };
  }
  if (!DEPIN_ROOT_RE.test(token)) {
    return { valid: false, error: "Invalid DePIN root token (need &, then 3+ of A-Z 0-9 . _)", parts: null };
  }
  return { valid: true, error: null, parts: [token] };
}
function isDepinTokenInScope(messageToken, requestedRootOrSection) {
  const msg = validateDepinSectionToken(messageToken);
  const scope = validateDepinSectionToken(requestedRootOrSection);
  if (!msg.valid || !scope.valid) return false;
  return matchesDepinSection(messageToken, requestedRootOrSection);
}
function matchesDepinSection(token, scope) {
  return typeof scope === "string" && scope.length > 0 && (token === scope || token.startsWith(scope + "/"));
}
function getDepinTokenAncestors(token, stopAt) {
  const v = validateDepinSectionToken(token);
  if (!v.valid) throw new Error(v.error);
  const ancestors = [];
  let current = token;
  for (; ; ) {
    ancestors.push(current);
    if (stopAt !== void 0 && stopAt !== null && current === stopAt) return ancestors;
    const idx = current.lastIndexOf("/");
    if (idx === -1) break;
    current = current.slice(0, idx);
  }
  if (stopAt !== void 0 && stopAt !== null) {
    throw new Error("stop_at '" + stopAt + "' is not '" + token + "' or one of its ancestors");
  }
  return ancestors;
}

// src/envelope-pq.js
var import_sha2566 = require("@noble/hashes/sha256");

// src/pq-crypto.js
var import_ml_kem = require("@noble/post-quantum/ml-kem");
var import_aes2 = require("@noble/ciphers/aes");
var import_hkdf2 = require("@noble/hashes/hkdf");
var import_pbkdf2 = require("@noble/hashes/pbkdf2");
var import_sha2565 = require("@noble/hashes/sha256");
var import_sha512 = require("@noble/hashes/sha512");
var DEPIN_KEM_SUITE = 2;
var DEPIN_KEM_SUITE_NAME = "ML-KEM-768";
var ML_KEM_768 = Object.freeze({
  publicKeyBytes: 1184,
  secretKeyBytes: 2400,
  seedBytes: 64,
  ciphertextBytes: 1088,
  sharedSecretBytes: 32
});
var GCM_NONCE_BYTES = 12;
var GCM_TAG_BYTES = 16;
var GCM_OVERHEAD = GCM_NONCE_BYTES + GCM_TAG_BYTES;
var RECEIVE_SALT = new TextEncoder().encode("Neurai/DePIN/" + DEPIN_KEM_SUITE_NAME + "/receive/v1");
var NKEM_MAGIC = new TextEncoder().encode("NKEM");
var NKEM_VERSION = 1;
var NKEM_SCRIPT_PREFIX = Uint8Array.of(106, 77, 166, 4);
var NKEM_SCRIPT_BYTES = NKEM_SCRIPT_PREFIX.length + NKEM_MAGIC.length + 2 + ML_KEM_768.publicKeyBytes;
function toBytes(value, name) {
  if (value instanceof Uint8Array) return value;
  const hex2 = normalizeHex(value);
  if (hex2 === null) throw new DepinProtocolError(name + " must be bytes or hex");
  return hexToBytes(hex2);
}
function checkMlKemPublicKey(publicKey) {
  let ek;
  try {
    ek = toBytes(publicKey, "ML-KEM-768 public key");
  } catch {
    return false;
  }
  if (ek.length !== ML_KEM_768.publicKeyBytes) return false;
  for (let i = 0; i < 1152; i += 3) {
    const c0 = ek[i] | (ek[i + 1] & 15) << 8;
    const c1 = ek[i + 1] >> 4 | ek[i + 2] << 4;
    if (c0 >= 3329 || c1 >= 3329) return false;
  }
  return true;
}
function requireMlKemPublicKey(publicKey) {
  const ek = toBytes(publicKey, "ML-KEM-768 public key");
  if (!checkMlKemPublicKey(ek)) throw new DepinProtocolError("Invalid ML-KEM-768 public key");
  return ek;
}
function mlKemKeyId(publicKey) {
  return bytesToHex((0, import_sha2565.sha256)(requireMlKemPublicKey(publicKey)));
}
function mlKemEncapsulate(publicKey) {
  const ek = requireMlKemPublicKey(publicKey);
  const { cipherText, sharedSecret } = import_ml_kem.ml_kem768.encapsulate(ek, randomBytes(32));
  return { kemCiphertext: cipherText, sharedSecret };
}
function mlKemDecapsulate(kemCiphertext, secretKey) {
  const ct = toBytes(kemCiphertext, "kem_ct");
  const dk = toBytes(secretKey, "ML-KEM-768 secret key");
  if (ct.length !== ML_KEM_768.ciphertextBytes) throw new DepinProtocolError("kem_ct must be 1088 bytes");
  if (dk.length !== ML_KEM_768.secretKeyBytes) throw new DepinProtocolError("ML-KEM-768 secret key must be 2400 bytes");
  return import_ml_kem.ml_kem768.decapsulate(ct, dk);
}
function hkdfSha512(ikm, salt, info, length) {
  return (0, import_hkdf2.hkdf)(import_sha512.sha512, ikm, salt, info, length);
}
function gcmSeal(key, plaintext, aad) {
  if (!(key instanceof Uint8Array) || key.length !== 32) throw new DepinProtocolError("AES-256-GCM key must be 32 bytes");
  const nonce = randomBytes(GCM_NONCE_BYTES);
  return concatBytes(nonce, (0, import_aes2.gcm)(key, nonce, aad).encrypt(plaintext));
}
function gcmOpen(key, sealed, aad) {
  if (!(sealed instanceof Uint8Array) || sealed.length <= GCM_OVERHEAD) return null;
  try {
    return (0, import_aes2.gcm)(key, sealed.subarray(0, GCM_NONCE_BYTES), aad).decrypt(sealed.subarray(GCM_NONCE_BYTES));
  } catch {
    return null;
  }
}
function normalizeMnemonic(mnemonic) {
  if (typeof mnemonic !== "string" || !mnemonic.trim()) throw new DepinProtocolError("mnemonic is required");
  return mnemonic.normalize("NFKD").trim().split(/\s+/).join(" ");
}
function bip39Seed(mnemonic, passphrase = "") {
  if (typeof passphrase !== "string") throw new DepinProtocolError("passphrase must be a string");
  return (0, import_pbkdf2.pbkdf2)(import_sha512.sha512, normalizeMnemonic(mnemonic), "mnemonic" + passphrase.normalize("NFKD"), { c: 2048, dkLen: 64 });
}
async function deriveDepinReceiveKeys({ mnemonic, passphrase = "", bip39Seed: givenSeed, address, network, expectedNetworkHash } = {}) {
  if (mnemonic === void 0 === (givenSeed === void 0)) throw new DepinProtocolError("Give a mnemonic or a bip39Seed, not both");
  const seed = givenSeed === void 0 ? bip39Seed(mnemonic, passphrase) : toBytes(givenSeed, "bip39Seed");
  if (seed.length !== 64) throw new DepinProtocolError("bip39Seed must be 64 bytes");
  const genesis = expectedDepinNetwork(network, expectedNetworkHash);
  const destId = await depinDestinationId(address, network);
  const kemSeed = hkdfSha512(seed, RECEIVE_SALT, concatBytes(hexToBytes(genesis), destId), ML_KEM_768.seedBytes);
  const { publicKey, secretKey } = import_ml_kem.ml_kem768.keygen(kemSeed);
  kemSeed.fill(0);
  const words = mnemonic === void 0 ? null : normalizeMnemonic(mnemonic).split(" ").length;
  return {
    suite: DEPIN_KEM_SUITE_NAME,
    address,
    destId: bytesToHex(destId),
    keyId: bytesToHex((0, import_sha2565.sha256)(publicKey)),
    publicKey: bytesToHex(publicKey),
    secretKey,
    warning: words !== null && words < 24 ? "A " + words + "-word mnemonic gives reception keys of at most " + Math.floor(words * 11 * 32 / 33) + " bits against a search of the seed; prefer 24 words" : null
  };
}
function buildNkemScript(publicKey) {
  const ek = requireMlKemPublicKey(publicKey);
  return bytesToHex(concatBytes(NKEM_SCRIPT_PREFIX, NKEM_MAGIC, Uint8Array.of(NKEM_VERSION, DEPIN_KEM_SUITE), ek));
}
function parseNkemScript(script) {
  let bytes;
  try {
    bytes = toBytes(script, "script");
  } catch {
    return null;
  }
  if (bytes.length !== NKEM_SCRIPT_BYTES) return null;
  const header = concatBytes(NKEM_SCRIPT_PREFIX, NKEM_MAGIC, Uint8Array.of(NKEM_VERSION, DEPIN_KEM_SUITE));
  for (let i = 0; i < header.length; i++) if (bytes[i] !== header[i]) return null;
  const ek = bytes.slice(header.length);
  if (!checkMlKemPublicKey(ek)) return null;
  return { suite: DEPIN_KEM_SUITE_NAME, publicKey: bytesToHex(ek), keyId: bytesToHex((0, import_sha2565.sha256)(ek)) };
}

// src/envelope-pq.js
var import_ml_kem2 = require("@noble/post-quantum/ml-kem");
var DEPIN_ENVELOPE_FORMAT_PQ = 4;
var WRAP_BYTES = 60;
var ENTRY_MAX_BYTES = 1 + 33 + ML_KEM_768.ciphertextBytes + WRAP_BYTES;
var MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ = 81920;
var MAX_DEPIN_SIGNATURE_BYTES_PQ = 4e3;
var MAX_PLAINTEXT = 10240;
var MAX_RECIPIENTS = 50;
function depinEnvelopeWireLimitPQ(maxPlaintext = MAX_PLAINTEXT, maxRecipients = MAX_RECIPIENTS) {
  return 3 + 32 + 9 + GCM_OVERHEAD + maxPlaintext + 9 + maxRecipients * ENTRY_MAX_BYTES;
}
function depinMessageContextPQ(fields, genesis) {
  return (0, import_sha2566.sha256)(
    concatBytes(
      serializeString("Neurai/DePIN/message/v4"),
      hexToBytes(expectedDepinNetwork(void 0, genesis)),
      serializeString(fields.token),
      serializeString(fields.senderAddress),
      serializeInt64(fields.timestamp),
      Uint8Array.of(fields.messageTypeByte, DEPIN_KEM_SUITE)
    )
  );
}
function commitmentOf(context, contentKey) {
  return (0, import_sha2566.sha256)(concatBytes(serializeString("Neurai/DePIN/commit/v4"), context, contentKey));
}
function wrapKey2(sharedSecret, context, destId, ek, commitment, kemCiphertext) {
  const info = concatBytes(serializeString("Neurai/DePIN/wrap/v4"), serializeVector(destId), (0, import_sha2566.sha256)(ek), commitment, (0, import_sha2566.sha256)(kemCiphertext));
  return hkdfSha512(sharedSecret, context, info, 32);
}
function compareBytes(a, b) {
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}
function checkDestId(destId) {
  const valid = destId.length === 21 && destId[0] === 0 || destId.length === 33 && (destId[0] === 2 || destId[0] === 3);
  if (!valid) throw new DepinProtocolError("Unsupported DePIN recipient id");
  return destId;
}
function sealDepinEnvelopePQ(plaintext, recipients, context) {
  if (!(plaintext instanceof Uint8Array) || plaintext.length === 0) throw new DepinProtocolError("Plaintext is empty");
  if (!(context instanceof Uint8Array) || context.length !== 32) throw new DepinProtocolError("Context must be 32 bytes");
  if (!Array.isArray(recipients) || recipients.length === 0) throw new DepinProtocolError("No recipients provided");
  const sorted = recipients.map((r) => ({ destId: checkDestId(toBytes(r.destId, "destId")), ek: requireMlKemPublicKey(r.publicKey) })).sort((a, b) => compareBytes(a.destId, b.destId));
  for (let i = 1; i < sorted.length; i++)
    if (compareBytes(sorted[i - 1].destId, sorted[i].destId) === 0) throw new DepinProtocolError("Duplicate recipient");
  const contentKey = randomBytes(32);
  try {
    const payload = gcmSeal(contentKey, plaintext, context);
    const commitment = commitmentOf(context, contentKey);
    const entries = sorted.map(({ destId, ek }) => {
      const { cipherText, sharedSecret } = import_ml_kem2.ml_kem768.encapsulate(ek, randomBytes(32));
      const key = wrapKey2(sharedSecret, context, destId, ek, commitment, cipherText);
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
      ...entries
    );
  } finally {
    contentKey.fill(0);
  }
}
function isDepinEnvelopePQ(bytes) {
  return bytes instanceof Uint8Array && bytes.length >= 2 && bytes[0] === 0 && bytes[1] === DEPIN_ENVELOPE_FORMAT_PQ;
}
function parseDepinEnvelopePQ(envelope, { maxPlaintext = MAX_PLAINTEXT, maxRecipients = MAX_RECIPIENTS } = {}) {
  const bytes = toBytes(envelope, "envelope");
  const fail2 = (reason) => {
    throw new DepinProtocolError("Invalid KEM message payload: " + reason);
  };
  if (bytes.length > depinEnvelopeWireLimitPQ(maxPlaintext, maxRecipients)) fail2("wire size exceeds budget");
  if (!isDepinEnvelopePQ(bytes)) fail2("unsupported envelope format");
  let offset = 2;
  const need = (size) => {
    if (offset + size > bytes.length) fail2("truncated");
  };
  need(1);
  if (bytes[offset++] !== DEPIN_KEM_SUITE) fail2("unsupported KEM suite");
  need(32);
  const commitment = bytes.slice(offset, offset + 32);
  offset += 32;
  const readBytes = (maximum, minimum) => {
    let size;
    try {
      ({ value: size, offset } = readCompactSize(bytes, offset));
    } catch (e) {
      fail2(e.message);
    }
    if (size < minimum || size > maximum) fail2("byte length out of range");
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
    fail2(e.message);
  }
  if (!count || count > maxRecipients) fail2("number of recipients out of range");
  const entries = [];
  for (let i = 0; i < count; i++) {
    const destId = readBytes(33, 21);
    try {
      checkDestId(destId);
    } catch {
      fail2("unsupported DePIN recipient type");
    }
    if (i && compareBytes(entries[i - 1].destId, destId) >= 0) fail2("duplicate or unordered recipient");
    need(ML_KEM_768.ciphertextBytes + WRAP_BYTES);
    const kemCiphertext = bytes.slice(offset, offset + ML_KEM_768.ciphertextBytes);
    offset += ML_KEM_768.ciphertextBytes;
    const wrap = bytes.slice(offset, offset + WRAP_BYTES);
    offset += WRAP_BYTES;
    entries.push({ destId, kemCiphertext, wrap });
  }
  if (offset !== bytes.length) fail2("trailing bytes");
  return { commitment, payload, entries };
}
async function openDepinEnvelopePQ(envelope, receiver, context, limits) {
  const parsed = Array.isArray(envelope?.entries) ? envelope : parseDepinEnvelopePQ(envelope, limits);
  const destId = toBytes(receiver?.destId, "destId");
  const ek = requireMlKemPublicKey(receiver?.publicKey);
  const entry = parsed.entries.find((e) => compareBytes(e.destId, destId) === 0);
  if (!entry) return null;
  const decapsulate = typeof receiver.decapsulate === "function" ? receiver.decapsulate : (ct) => mlKemDecapsulate(ct, receiver.secretKey);
  let sharedSecret, key, contentKey;
  try {
    sharedSecret = await decapsulate(entry.kemCiphertext.slice());
    if (!(sharedSecret instanceof Uint8Array) || sharedSecret.length !== 32) throw new Error("decapsulate must return 32 bytes");
    key = wrapKey2(sharedSecret, context, destId, ek, parsed.commitment, entry.kemCiphertext);
    contentKey = gcmOpen(key, entry.wrap, concatBytes(context, serializeVector(destId)));
    if (!contentKey || contentKey.length !== 32 || !timingSafeEqual(commitmentOf(context, contentKey), parsed.commitment))
      throw new Error("not authentic");
    const plaintext = gcmOpen(contentKey, parsed.payload, context);
    if (!plaintext) throw new Error("not authentic");
    return plaintext;
  } catch (cause) {
    throw new DepinReplyDecryptionError("Envelope authentication failed", cause);
  } finally {
    sharedSecret?.fill?.(0);
    key?.fill(0);
    contentKey?.fill(0);
  }
}

// src/message-pq.js
var import_sha2568 = require("@noble/hashes/sha256");

// src/signmessage.js
var import_secp256k13 = require("@noble/curves/secp256k1");
var import_sha2567 = require("@noble/hashes/sha256");
var import_ml_dsa = require("@noble/post-quantum/ml-dsa");
var NEURAI_MESSAGE_MAGIC = "Neurai Signed Message:\n";
var WIF_PREFIX = { mainnet: 128, test: 239 };
var B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var B64_LOOKUP = (() => {
  const table = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64_ALPHABET.length; i++) table[B64_ALPHABET.charCodeAt(i)] = i;
  return table;
})();
function base64Encode(bytes) {
  if (!(bytes instanceof Uint8Array)) {
    throw new DepinProtocolError("base64Encode expects Uint8Array");
  }
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_ALPHABET[b0 >> 2];
    out += B64_ALPHABET[(b0 & 3) << 4 | b1 >> 4];
    out += i + 1 < bytes.length ? B64_ALPHABET[(b1 & 15) << 2 | b2 >> 6] : "=";
    out += i + 2 < bytes.length ? B64_ALPHABET[b2 & 63] : "=";
  }
  return out;
}
function base64Decode(str) {
  if (typeof str !== "string" || str.length === 0 || str.length % 4 !== 0) {
    throw new DepinProtocolError("Invalid Base64: length must be a positive multiple of 4");
  }
  let padding = 0;
  if (str.endsWith("==")) padding = 2;
  else if (str.endsWith("=")) padding = 1;
  const body = str.slice(0, str.length - padding);
  if (body.includes("=")) {
    throw new DepinProtocolError("Invalid Base64: padding inside the data");
  }
  const out = new Uint8Array(str.length / 4 * 3 - padding);
  let outPos = 0;
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < body.length; i++) {
    const code = body.charCodeAt(i);
    const value = code < 128 ? B64_LOOKUP[code] : -1;
    if (value < 0) {
      throw new DepinProtocolError("Invalid Base64 character at position " + i);
    }
    buffer = buffer << 6 | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[outPos++] = buffer >> bits & 255;
    }
  }
  if (padding > 0 && (buffer & (1 << bits) - 1) !== 0) {
    throw new DepinProtocolError("Invalid Base64: non-canonical trailing bits");
  }
  return out;
}
function decodeWIF(wif) {
  if (typeof wif !== "string" || wif.length < 50) {
    throw new DepinProtocolError("Invalid WIF: not a WIF string");
  }
  const decoded = base58Decode(wif);
  if (decoded.length < 37) throw new DepinProtocolError("Invalid WIF: too short");
  const payload = decoded.slice(0, -4);
  const checksum = decoded.slice(-4);
  const hash = (0, import_sha2567.sha256)((0, import_sha2567.sha256)(payload));
  for (let i = 0; i < 4; i++) {
    if (checksum[i] !== hash[i]) {
      throw new DepinProtocolError("Invalid WIF: checksum mismatch");
    }
  }
  const version = payload[0];
  let network = null;
  if (version === WIF_PREFIX.mainnet) network = "mainnet";
  else if (version === WIF_PREFIX.test) network = "test";
  else throw new DepinProtocolError("Invalid WIF: unknown version byte " + version);
  let compressed;
  if (payload.length === 34 && payload[33] === 1) compressed = true;
  else if (payload.length === 33) compressed = false;
  else throw new DepinProtocolError("Invalid WIF: unexpected payload length " + payload.length);
  return { privateKey: payload.slice(1, 33), compressed, network };
}
function normalizeSigningKey(privateKeyOrWif) {
  if (typeof privateKeyOrWif !== "string" || privateKeyOrWif.length === 0) {
    throw new DepinProtocolError("Private key is required (compressed WIF or 64-hex)");
  }
  const asHex = normalizeHex(privateKeyOrWif);
  if (asHex && asHex.length === 64) {
    return { privateKey: hexToBytes(asHex), network: null, compressed: true };
  }
  const decoded = decodeWIF(privateKeyOrWif);
  return { privateKey: decoded.privateKey, network: decoded.network, compressed: decoded.compressed };
}
function neuraiSignedMessageHash(message, address) {
  if (typeof message !== "string") {
    throw new DepinProtocolError("Message to hash must be a string");
  }
  const data = concatBytes(serializeString(NEURAI_MESSAGE_MAGIC), serializeString(message));
  const original = (0, import_sha2567.sha256)((0, import_sha2567.sha256)(data));
  const strict = address && /^(nq|tnq)1/.test(address) ? [3, decodeStrictEcdsaAddress(address).payload] : address && /^(pq|tpq)1/.test(address) ? [2, decodeStrictPqAddress(address).payload] : null;
  if (strict) {
    return (0, import_sha2567.sha256)(
      (0, import_sha2567.sha256)(concatBytes(serializeString("Neurai Strict AuthScript Message"), new Uint8Array([strict[0]]), strict[1], original))
    );
  }
  return original;
}
function signRecoverableMessage(message, privateKeyOrCompressedWif, options = {}) {
  const { privateKey, compressed } = normalizeSigningKey(privateKeyOrCompressedWif);
  const hash = neuraiSignedMessageHash(message, options.address);
  const signature = import_secp256k13.secp256k1.sign(hash, privateKey);
  if (typeof signature.recovery !== "number") {
    throw new DepinProtocolError("Signature recovery id unavailable");
  }
  const compact = signature.toCompactRawBytes();
  const header = 27 + signature.recovery + (options.compressed ?? compressed ? 4 : 0);
  const out = new Uint8Array(65);
  out[0] = header;
  out.set(compact, 1);
  return base64Encode(out);
}
function decodeRecoverableSignature(signatureBase64) {
  const bytes = base64Decode(signatureBase64);
  if (bytes.length !== 65) {
    throw new DepinProtocolError("Recoverable signature must be 65 bytes; got " + bytes.length);
  }
  const header = bytes[0];
  if (header < 27 || header > 34) {
    throw new DepinProtocolError("Invalid recoverable signature header: " + header);
  }
  return {
    recovery: header - 27 & 3,
    compressed: header >= 31,
    compact: bytes.slice(1)
  };
}
function recoverPublicKeyFromMessage(message, signatureBase64, address) {
  const { recovery, compressed, compact } = decodeRecoverableSignature(signatureBase64);
  if (address && /^(nq|tnq)1/.test(address) && !compressed)
    throw new DepinProtocolError("Strict ECDSA signatures require a compressed key");
  const hash = neuraiSignedMessageHash(message, address);
  let point;
  try {
    const sig = import_secp256k13.secp256k1.Signature.fromCompact(compact).addRecoveryBit(recovery);
    point = sig.recoverPublicKey(hash);
  } catch (e) {
    throw new DepinProtocolError("Public key recovery failed: " + (e && e.message ? e.message : e), e);
  }
  return bytesToHex(point.toRawBytes(compressed));
}
function verifyRecoverableMessage(message, signatureBase64, expectedPublicKey, address) {
  const expected = parsePublicKey(expectedPublicKey);
  let recoveredHex;
  try {
    recoveredHex = recoverPublicKeyFromMessage(message, signatureBase64, address);
  } catch (e) {
    if (e instanceof DepinProtocolError && /recovery failed/i.test(e.message)) {
      return false;
    }
    throw e;
  }
  return parsePublicKey(recoveredHex).pointId === expected.pointId;
}
var PQ_MESSAGE_SIGNATURE_PREFIX = 53;
var PQ_SIGNATURE_BYTES = 2420;
var PQ_SECRET_KEY_BYTES = 2560;
function signatureBytes(signature) {
  if (signature instanceof Uint8Array) return signature;
  return base64Decode(signature);
}
function decodePqMessageSignature(payload) {
  try {
    if (payload[0] !== PQ_MESSAGE_SIGNATURE_PREFIX) return null;
    const key = readCompactSize(payload, 1);
    if (key.value !== 1313 || key.offset + key.value > payload.length) return null;
    const serializedKey = payload.subarray(key.offset, key.offset + key.value);
    const sig = readCompactSize(payload, key.offset + key.value);
    if (sig.value !== PQ_SIGNATURE_BYTES || sig.offset + sig.value !== payload.length) return null;
    if (serializedKey[0] !== 5) return null;
    return { serializedKey, signature: payload.subarray(sig.offset) };
  } catch {
    return null;
  }
}
function signPqMessage(message, secretKey, publicKey, address) {
  const sk = secretKey instanceof Uint8Array ? secretKey : hexToBytes(normalizeHex(secretKey) ?? "");
  const pk = publicKey instanceof Uint8Array ? publicKey : hexToBytes(normalizeHex(publicKey) ?? "");
  if (sk.length !== PQ_SECRET_KEY_BYTES) throw new DepinProtocolError("ML-DSA-44 secret key must be 2560 bytes");
  const serializedKey = serializePqPublicKey(pk);
  const { payload } = decodeStrictPqAddress(address);
  if (bytesToHex(strictPqCommitment(serializedKey)) !== bytesToHex(payload))
    throw new DepinProtocolError("Address is not the strict PQ address of this key");
  const signature = import_ml_dsa.ml_dsa44.sign(sk, neuraiSignedMessageHash(message, address), void 0, randomBytes(32));
  return base64Encode(
    concatBytes(
      new Uint8Array([PQ_MESSAGE_SIGNATURE_PREFIX]),
      writeCompactSize(serializedKey.length),
      serializedKey,
      writeCompactSize(signature.length),
      signature
    )
  );
}
async function verifyDepinAddressMessage(message, signature, address, network) {
  try {
    const decoded = await decodeDepinAddress(address, network, { allowPQ: true });
    const bytes = signatureBytes(signature);
    if (decoded.type === "pq") {
      const parsed = decodePqMessageSignature(bytes);
      if (!parsed) return false;
      if (bytesToHex(strictPqCommitment(parsed.serializedKey)) !== bytesToHex(decoded.payload)) return false;
      return import_ml_dsa.ml_dsa44.verify(parsed.serializedKey.subarray(1), neuraiSignedMessageHash(message, address), parsed.signature);
    }
    if (bytes.length !== 65) return false;
    const recovered = parsePublicKey(recoverPublicKeyFromMessage(message, base64Encode(bytes), decoded.type === "ecdsa" ? address : void 0)).bytes;
    const id = decoded.type === "ecdsa" ? strictEcdsaCommitment(recovered) : await hash160(recovered);
    return bytesToHex(id) === bytesToHex(decoded.payload);
  } catch {
    return false;
  }
}

// src/message-pq.js
var MAX_PLAINTEXT2 = 10240;
var MAX_RECIPIENTS2 = 50;
function depinMessageDigestPQ(context, encryptedPayload) {
  return (0, import_sha2568.sha256)((0, import_sha2568.sha256)(concatBytes(context, serializeVector(encryptedPayload))));
}
function depinMessageSigningTextPQ(digest) {
  return "DEPIN-MSG-v4|" + bytesToHex(digest);
}
function messageTypeOf(value) {
  if (value === "private" || value === 1) return { str: "private", byte: 1 };
  if (value === "group" || value === 2) return { str: "group", byte: 2 };
  throw new DepinProtocolError('messageType must be "private" or "group"');
}
function wire(fields, signature) {
  return concatBytes(
    serializeString(fields.token),
    serializeString(fields.senderAddress),
    serializeInt64(fields.timestamp),
    Uint8Array.of(fields.messageTypeByte),
    serializeVector(fields.encryptedPayload),
    serializeVector(signature)
  );
}
async function buildDepinMessagePQ(params) {
  const { token, senderAddress, timestamp, message, recipients, signMessage, network } = params;
  if (!token || !validateDepinSectionToken(token).valid) throw new DepinProtocolError("Invalid DePIN token");
  await decodeDepinAddress(senderAddress, network, { allowPQ: true });
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0) throw new DepinProtocolError("Timestamp must be a positive integer");
  const type = messageTypeOf(params.messageType);
  if (typeof message !== "string" || !message.length) throw new DepinProtocolError("Message is required");
  const text2 = new TextEncoder().encode(message);
  const maxBytes = params.maxMessageBytes ?? MAX_PLAINTEXT2;
  if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > MAX_PLAINTEXT2) throw new DepinProtocolError("Invalid plaintext size limit");
  if (text2.length > maxBytes) throw new DepinProtocolError("Message exceeds plaintext size limit");
  const maxRecipients = params.maxRecipients ?? MAX_RECIPIENTS2;
  if (!Number.isInteger(maxRecipients) || maxRecipients < 1 || maxRecipients > MAX_RECIPIENTS2)
    throw new DepinProtocolError("Invalid recipient limit");
  if (!Array.isArray(recipients) || recipients.length === 0) throw new DepinProtocolError("At least one recipient is required");
  if (typeof signMessage !== "function") throw new DepinProtocolError("signMessage is required");
  const byId = /* @__PURE__ */ new Map();
  for (const recipient of recipients) {
    const destId = await depinDestinationId(recipient?.address, network);
    const ek = requireMlKemPublicKey(recipient.kemPublicKey);
    const id = bytesToHex(destId);
    const known = byId.get(id);
    if (known && compareBytes(known.publicKey, ek) !== 0) throw new DepinProtocolError("Two reception keys for one recipient");
    if (!known) byId.set(id, { destId, publicKey: ek });
  }
  if (type.byte === 1 && byId.size > 2) throw new DepinProtocolError('messageType "private" allows only one recipient plus the sender');
  if (byId.size > maxRecipients) throw new DepinProtocolError("Recipient list exceeds the pool limit");
  const genesis = expectedDepinNetwork(network, params.expectedNetworkHash);
  const fields = { token, senderAddress, timestamp, messageTypeByte: type.byte };
  const context = depinMessageContextPQ(fields, genesis);
  const encryptedPayload = sealDepinEnvelopePQ(text2, [...byId.values()], context);
  const digest = depinMessageDigestPQ(context, encryptedPayload);
  const signingText = depinMessageSigningTextPQ(digest);
  const signatureBase64 = await signMessage(signingText, {
    kind: "message",
    protocol: 7,
    format: 4,
    expectedNetworkHash: genesis,
    token,
    senderAddress,
    timestamp,
    messageType: type.byte,
    digest: bytesToHex(digest),
    // A device rebuilds the digest from the header and this payload before it signs
    encryptedPayload: bytesToHex(encryptedPayload)
  });
  if (!await verifyDepinAddressMessage(signingText, signatureBase64, senderAddress, network))
    throw new DepinProtocolError("signMessage returned an invalid message signature for the sender address");
  const signature = base64Decode(signatureBase64);
  if (signature.length > MAX_DEPIN_SIGNATURE_BYTES_PQ) throw new DepinProtocolError("Message signature exceeds 4000 bytes");
  const serialized = wire({ ...fields, encryptedPayload }, signature);
  if (serialized.length > MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ) throw new DepinProtocolError("Message exceeds the wire limit");
  return {
    hex: bytesToHex(serialized),
    messageHash: bytesToHex(digest.slice().reverse()),
    messageHashBytes: bytesToHex(digest),
    encryptedSize: encryptedPayload.length,
    recipientCount: byId.size,
    messageType: type.str,
    format: 4
  };
}
async function verifyDepinMessageSignaturePQ(norm, options) {
  const context = depinMessageContextPQ(norm, expectedDepinNetwork(options.network, options.expectedNetworkHash));
  const digest = depinMessageDigestPQ(context, norm.encryptedPayload);
  const hash = bytesToHex(digest.slice().reverse());
  const result = { signatureValid: false, authentication: "invalid", hash, senderPubKey: null, reason: null, format: 4 };
  if (norm.claimedHash && norm.claimedHash !== hash) {
    result.reason = "hash field does not match computed message hash";
    return result;
  }
  if (norm.signature.length === 0 || norm.signature.length > MAX_DEPIN_SIGNATURE_BYTES_PQ) {
    result.reason = "signature size out of range";
    return result;
  }
  try {
    await decodeDepinAddress(norm.senderAddress, options.network, { allowPQ: true });
  } catch (e) {
    result.reason = "sender address invalid: " + e.message;
    return result;
  }
  if (!await verifyDepinAddressMessage(depinMessageSigningTextPQ(digest), norm.signature, norm.senderAddress, options.network)) {
    result.reason = "message signature does not verify for the sender address";
    return result;
  }
  result.signatureValid = true;
  result.authentication = "signature";
  return result;
}

// src/message.js
var MAX_DEPIN_RECIPIENTS = 50;
var MAX_DEPIN_MESSAGE_SIZE = 10240;
var DEPIN_RECEIVE_MAX_LIMIT = 1e3;
var PRE_AUTH_SENTINEL_LENGTH = 65;
function isPreAuthenticatedSentinel(signatureBytes2) {
  if (!(signatureBytes2 instanceof Uint8Array)) return false;
  if (signatureBytes2.length !== PRE_AUTH_SENTINEL_LENGTH) return false;
  for (let i = 0; i < signatureBytes2.length; i++) {
    if (signatureBytes2[i] !== 0) return false;
  }
  return true;
}
function normalizeMessageType(value) {
  if (value === "private" || value === 1 || value === "0x01") {
    return { str: "private", byte: 1 };
  }
  if (value === "group" || value === 2 || value === "0x02") {
    return { str: "group", byte: 2 };
  }
  throw new Error('messageType must be "private" or "group"');
}
function buildPreimageBytes({ token, senderAddress, timestamp, messageTypeByte, encryptedPayload }) {
  return concatBytes(
    serializeString(token),
    serializeString(senderAddress),
    serializeInt64(timestamp),
    new Uint8Array([messageTypeByte]),
    serializeVector(encryptedPayload)
  );
}
async function computeDepinMessageHashBytes(fields, options) {
  const genesis = expectedDepinNetwork(options.network, options.expectedNetworkHash);
  if (isDepinEnvelopePQ(fields.encryptedPayload))
    return depinMessageDigestPQ(depinMessageContextPQ(fields, genesis), fields.encryptedPayload);
  const context = messageContext(fields, genesis);
  return doubleSha256(concatBytes(context, serializeVector(fields.encryptedPayload)));
}
function assertBuildToken(token) {
  if (!token) throw new Error("Token is required");
  const check = validateDepinSectionToken(token);
  if (!check.valid) throw new Error("Invalid DePIN token: " + check.error);
}
async function prepareBuildInputs(params) {
  assertBuildToken(params.token);
  if (!params.senderAddress) throw new Error("Sender address is required");
  if (!params.senderPubKey) throw new Error("Sender public key is required");
  const senderKey = parsePublicKey(params.senderPubKey);
  if (!await pubKeyMatchesAddress(senderKey.bytes, params.senderAddress, params.network))
    throw new Error("senderPubKey does not correspond to senderAddress");
  const messageType = normalizeMessageType(params.messageType);
  if (typeof params.message !== "string" || !params.message.length) throw new Error("Message is required");
  if (!params.recipientPubKeys || params.recipientPubKeys.length === 0) {
    throw new Error("At least one recipient is required");
  }
  if (!Number.isSafeInteger(params.timestamp) || params.timestamp <= 0) {
    throw new Error("Timestamp must be a positive integer");
  }
  const byIdentity = /* @__PURE__ */ new Map();
  for (const recipient of params.recipientPubKeys) {
    const descriptor = recipient && typeof recipient === "object" && !(recipient instanceof Uint8Array) ? recipient : null;
    const parsed = parsePublicKey(descriptor ? descriptor.publicKey : recipient);
    let id = bytesToHex(await hash160(parsed.bytes));
    if (descriptor) {
      if (!await pubKeyMatchesAddress(parsed.bytes, descriptor.address, params.network))
        throw new Error("Recipient public key does not match address");
      id = (await decodeDepinAddress(descriptor.address, params.network)).recipientId;
    }
    if (!byIdentity.has(id)) byIdentity.set(id, descriptor ?? parsed.bytes);
  }
  const senderId = (await decodeDepinAddress(params.senderAddress, params.network)).recipientId;
  if (!byIdentity.has(senderId)) byIdentity.set(senderId, { address: params.senderAddress, publicKey: senderKey.bytes });
  if (messageType.byte === 1 && byIdentity.size > 2) throw new Error('messageType "private" allows only one recipient plus the sender');
  if (byIdentity.size > MAX_DEPIN_RECIPIENTS) throw new Error("Final recipient map exceeds " + MAX_DEPIN_RECIPIENTS);
  const length = new TextEncoder().encode(params.message).length;
  const maximum = params.maxMessageBytes ?? MAX_DEPIN_MESSAGE_SIZE;
  if (!Number.isInteger(maximum) || maximum < 1 || maximum > MAX_DEPIN_MESSAGE_SIZE) throw new Error("Invalid plaintext size limit");
  if (length > maximum) throw new Error("Message exceeds plaintext size limit");
  return {
    messageType,
    senderKey,
    recipientKeyBytes: Array.from(byIdentity.values())
  };
}
async function buildDepinMessage(params) {
  const { messageType, senderKey, recipientKeyBytes } = await prepareBuildInputs(params);
  let privateKeyHex = params.privateKey;
  if (!privateKeyHex) throw new Error("Private key is required");
  if (isWIF(privateKeyHex)) privateKeyHex = await wifToHex(privateKeyHex);
  if (privateKeyHex.length !== 64) {
    throw new Error("Private key must be 64 hex characters (or WIF format)");
  }
  const privateKey = hexToBytes(privateKeyHex);
  if (!privateKeyMatchesPublicKey(privateKey, senderKey.bytes)) {
    throw new Error("privateKey does not correspond to senderPubKey; Core would reject the signature");
  }
  const messageBytes = new TextEncoder().encode(params.message);
  const eciesMsg = await eciesEncrypt(
    messageBytes,
    recipientKeyBytes,
    messageContext({ ...params, messageTypeByte: messageType.byte }, expectedDepinNetwork(params.network, params.expectedNetworkHash))
  );
  const encryptedPayload = serializeEciesMessage(eciesMsg);
  const fields = {
    token: params.token,
    senderAddress: params.senderAddress,
    timestamp: params.timestamp,
    messageTypeByte: messageType.byte,
    encryptedPayload
  };
  const messageHashBytes = await computeDepinMessageHashBytes(fields, params);
  const messageHash = bytesToHex(messageHashBytes.slice().reverse());
  const signature = import_secp256k14.secp256k1.sign(messageHashBytes, privateKey).toDERRawBytes();
  const serialized = concatBytes(buildPreimageBytes(fields), serializeVector(signature));
  return {
    hex: bytesToHex(serialized),
    messageHash,
    messageHashBytes: bytesToHex(messageHashBytes),
    encryptedSize: encryptedPayload.length,
    recipientCount: recipientKeyBytes.length,
    messageType: messageType.str
  };
}
async function buildDepinPreimage(params) {
  const { messageType, recipientKeyBytes } = await prepareBuildInputs(params);
  const messageBytes = new TextEncoder().encode(params.message);
  const eciesMsg = await eciesEncrypt(
    messageBytes,
    recipientKeyBytes,
    messageContext({ ...params, messageTypeByte: messageType.byte }, expectedDepinNetwork(params.network, params.expectedNetworkHash))
  );
  const encryptedPayload = serializeEciesMessage(eciesMsg);
  const fields = {
    token: params.token,
    senderAddress: params.senderAddress,
    timestamp: params.timestamp,
    messageTypeByte: messageType.byte,
    encryptedPayload
  };
  const messageDigest = await computeDepinMessageHashBytes(fields, params);
  return {
    encryptedPayloadHex: bytesToHex(encryptedPayload),
    messageDigest: messageDigest.slice(),
    messageDigestHex: bytesToHex(messageDigest),
    messageType: messageType.str,
    messageTypeByte: messageType.byte,
    encryptedSize: encryptedPayload.length,
    recipientCount: recipientKeyBytes.length
  };
}
async function assembleDepinMessage(params, signatureHexOrBytes) {
  assertBuildToken(params.token);
  if (!params.senderAddress) throw new Error("Sender address is required");
  if (!params.encryptedPayloadHex) throw new Error("encryptedPayloadHex is required");
  const messageType = normalizeMessageType(params.messageType);
  if (!Number.isSafeInteger(params.timestamp) || params.timestamp <= 0) {
    throw new Error("Timestamp must be a positive integer");
  }
  if (!signatureHexOrBytes) throw new Error("signature is required");
  const normalizedPayload = normalizeHex(params.encryptedPayloadHex);
  if (!normalizedPayload) throw new Error("Invalid encryptedPayloadHex");
  const encryptedPayload = hexToBytes(normalizedPayload);
  let signature;
  if (typeof signatureHexOrBytes === "string") {
    const norm = normalizeHex(signatureHexOrBytes);
    if (!norm) throw new Error("Invalid signature hex");
    signature = hexToBytes(norm);
  } else {
    signature = signatureHexOrBytes;
  }
  if (signature.length === 64) {
    signature = import_secp256k14.secp256k1.Signature.fromCompact(signature).toDERRawBytes();
  } else {
    try {
      import_secp256k14.secp256k1.Signature.fromDER(signature);
    } catch (e) {
      throw new Error("Signature is not valid DER: " + (e && e.message ? e.message : e));
    }
  }
  const fields = {
    token: params.token,
    senderAddress: params.senderAddress,
    timestamp: params.timestamp,
    messageTypeByte: messageType.byte,
    encryptedPayload
  };
  const messageHashBytes = await computeDepinMessageHashBytes(fields, params);
  const messageHash = bytesToHex(messageHashBytes.slice().reverse());
  const serialized = concatBytes(buildPreimageBytes(fields), serializeVector(signature));
  return {
    hex: bytesToHex(serialized),
    messageHash,
    messageHashBytes: bytesToHex(messageHashBytes),
    encryptedSize: encryptedPayload.length,
    messageType: messageType.str
  };
}
async function parseDepinMessage(hexOrBytes, options = {}) {
  const classicPayloadLimit = options.maxPayloadBytes ?? 114 + MAX_DEPIN_MESSAGE_SIZE + 94 * MAX_DEPIN_RECIPIENTS;
  let bytes;
  if (hexOrBytes instanceof Uint8Array) {
    bytes = hexOrBytes;
  } else {
    const norm = normalizeHex(hexOrBytes);
    if (!norm) throw new Error("Invalid message hex");
    bytes = hexToBytes(norm);
  }
  if (bytes.length > MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ) throw new Error("Message exceeds wire limit");
  let offset = 0;
  const tokenRes = readString(bytes, offset, 128);
  offset = tokenRes.offset;
  const senderRes = readString(bytes, offset, 64);
  offset = senderRes.offset;
  const tsRes = readInt64(bytes, offset);
  offset = tsRes.offset;
  if (offset >= bytes.length) throw new Error("CDepinMessage: truncated messageType");
  const messageTypeByte = bytes[offset];
  offset += 1;
  if (messageTypeByte !== 1 && messageTypeByte !== 2) {
    throw new Error("Invalid messageType: 0x" + messageTypeByte.toString(16).padStart(2, "0"));
  }
  const payloadRes = readVector(bytes, offset, MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ);
  offset = payloadRes.offset;
  const format = isDepinEnvelopePQ(payloadRes.data) ? 4 : 3;
  if (format === 3 && bytes.length > 16384) throw new Error("Message exceeds wire limit");
  if (format === 3 && payloadRes.data.length > classicPayloadLimit) throw new Error("Vector: length exceeds limit");
  const sigRes = readVector(bytes, offset, format === 4 ? MAX_DEPIN_SIGNATURE_BYTES_PQ : 80);
  offset = sigRes.offset;
  if (offset !== bytes.length) throw new Error("CDepinMessage: trailing bytes after message");
  const fields = {
    token: tokenRes.value,
    senderAddress: senderRes.value,
    timestamp: tsRes.value,
    messageTypeByte,
    encryptedPayload: payloadRes.data
  };
  if (format === 4) parseDepinEnvelopePQ(payloadRes.data, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE, maxRecipients: MAX_DEPIN_RECIPIENTS });
  else deserializeEciesMessage(payloadRes.data, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE });
  const hashBytes = await computeDepinMessageHashBytes(fields, options);
  return {
    format,
    token: fields.token,
    senderAddress: fields.senderAddress,
    timestamp: fields.timestamp,
    messageType: messageTypeByte === 1 ? "private" : "group",
    messageTypeByte,
    encryptedPayloadHex: bytesToHex(payloadRes.data),
    signatureHex: bytesToHex(sigRes.data),
    isPreAuthenticated: isPreAuthenticatedSentinel(sigRes.data),
    hash: bytesToHex(hashBytes.slice().reverse()),
    hashBytes: bytesToHex(hashBytes),
    size: bytes.length
  };
}
function normalizeReceivedMessage(message) {
  if (!message || typeof message !== "object") {
    throw new Error("Message object is required");
  }
  const token = message.token;
  const senderAddress = message.senderAddress ?? message.sender;
  const timestamp = message.timestamp;
  const rawType = message.messageTypeByte ?? message.messageType ?? message.message_type;
  const payloadHex = message.encryptedPayloadHex ?? message.encrypted_payload_hex;
  const signatureHex = message.signatureHex ?? message.signature_hex;
  const claimedHash = message.hash ?? null;
  if (typeof token !== "string" || token.length === 0) throw new Error("Message token missing");
  if (typeof senderAddress !== "string" || senderAddress.length === 0) {
    throw new Error("Message sender missing");
  }
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0) throw new Error("Message timestamp invalid");
  const messageType = normalizeMessageType(rawType);
  const normPayload = normalizeHex(payloadHex);
  if (!normPayload) throw new Error("Message encrypted payload hex invalid");
  const normSig = normalizeHex(signatureHex);
  if (!normSig) throw new Error("Message signature hex invalid");
  let normClaimedHash = null;
  if (claimedHash !== null && claimedHash !== void 0) {
    normClaimedHash = normalizeHex(claimedHash);
    if (!normClaimedHash || normClaimedHash.length !== 64) {
      throw new Error("Message hash field invalid");
    }
  }
  return {
    token,
    senderAddress,
    timestamp,
    messageTypeStr: messageType.str,
    messageTypeByte: messageType.byte,
    encryptedPayload: hexToBytes(normPayload),
    signature: hexToBytes(normSig),
    claimedHash: normClaimedHash
  };
}
async function verifyDepinReceivedMessage(message, options = {}) {
  const { network, senderPubKey = null, resolveSenderPubKey = null } = options;
  if (!network) {
    throw new Error("options.network is required ('mainnet' or 'test'/'testnet'/'regtest')");
  }
  let norm;
  try {
    norm = normalizeReceivedMessage(message);
  } catch (e) {
    return {
      signatureValid: false,
      authentication: "invalid",
      hash: null,
      senderPubKey: null,
      reason: e.message
    };
  }
  const hashBytes = await computeDepinMessageHashBytes(norm, options);
  const hash = bytesToHex(hashBytes.slice().reverse());
  const result = { signatureValid: false, authentication: "invalid", hash, senderPubKey: null, reason: null };
  if (norm.claimedHash && norm.claimedHash !== hash) {
    result.reason = "hash field does not match computed message hash";
    return result;
  }
  if (isDepinEnvelopePQ(norm.encryptedPayload)) return verifyDepinMessageSignaturePQ(norm, options);
  if (isPreAuthenticatedSentinel(norm.signature)) {
    result.authentication = "gateway-preauthenticated";
    result.reason = "pre-authenticated gateway sentinel; not cryptographically verifiable";
    return result;
  }
  try {
    await decodeDepinAddress(norm.senderAddress, network);
  } catch (e) {
    result.reason = "sender address invalid: " + e.message;
    return result;
  }
  let sig;
  try {
    sig = import_secp256k14.secp256k1.Signature.fromDER(norm.signature);
  } catch (e) {
    result.reason = "signature is not valid DER";
    return result;
  }
  if ("sender_pubkey_hex" in message && (typeof message.sender_pubkey_hex !== "string" || !message.sender_pubkey_hex)) {
    result.reason = "invalid sender_pubkey_hex";
    return result;
  }
  let suppliedKey = message.sender_pubkey_hex ?? senderPubKey;
  if (!suppliedKey && typeof resolveSenderPubKey === "function") {
    suppliedKey = await resolveSenderPubKey(norm.senderAddress);
  }
  if (suppliedKey) {
    let parsed;
    try {
      parsed = parsePublicKey(suppliedKey);
    } catch (e) {
      result.reason = "supplied sender public key invalid: " + e.message;
      return result;
    }
    if (!await pubKeyMatchesAddress(parsed.bytes, norm.senderAddress, network)) {
      result.reason = "supplied sender public key does not match sender address";
      return result;
    }
    if (import_secp256k14.secp256k1.verify(sig, hashBytes, parsed.bytes, { lowS: false })) {
      result.signatureValid = true;
      result.authentication = "signature";
      result.senderPubKey = bytesToHex(parsed.bytes);
      return result;
    }
    result.reason = "signature verification failed for supplied sender public key";
    return result;
  }
  for (let bit = 0; bit < 4; bit++) {
    let point;
    try {
      point = sig.addRecoveryBit(bit).recoverPublicKey(hashBytes);
    } catch {
      continue;
    }
    for (const compressed of [true, false]) {
      const candidate = point.toRawBytes(compressed);
      if (await pubKeyMatchesAddress(candidate, norm.senderAddress, network)) {
        result.signatureValid = true;
        result.authentication = "signature";
        result.senderPubKey = bytesToHex(candidate);
        return result;
      }
    }
  }
  result.reason = "no recovered public key matches the sender address";
  return result;
}

// src/json.js
var import_lossless_json = require("lossless-json");
function assertNoDuplicateJsonKeys(text2) {
  const stack = [];
  for (let i = 0; i < text2.length; i++) {
    const ch = text2[i];
    if (ch === '"') {
      const start = i++;
      while (i < text2.length && text2[i] !== '"') {
        if (text2[i] === "\\") i++;
        i++;
      }
      if (i >= text2.length) throw new SyntaxError("Unterminated JSON string");
      const top = stack[stack.length - 1];
      if (top?.keys && top.expectKey) {
        const key = JSON.parse(text2.slice(start, i + 1));
        if (top.keys.has(key)) throw new SyntaxError("Duplicate JSON key");
        top.keys.add(key);
        top.expectKey = false;
      }
    } else if (ch === "{" || ch === "[") {
      if (stack.length >= 128) throw new SyntaxError("JSON nesting limit exceeded");
      stack.push(ch === "{" ? { keys: /* @__PURE__ */ new Set(), expectKey: true, close: "}" } : { close: "]" });
    } else if (ch === "}" || ch === "]") {
      if (stack.pop()?.close !== ch) throw new SyntaxError("Invalid JSON nesting");
    } else if (ch === "," && stack[stack.length - 1]?.keys) stack[stack.length - 1].expectKey = true;
  }
}
function parseDepinJson(text2) {
  assertNoDuplicateJsonKeys(text2);
  return (0, import_lossless_json.parse)(text2, null, (token) => /^-?\d+$/.test(token) && !Number.isSafeInteger(Number(token)) ? BigInt(token) : Number(token));
}

// src/receive.js
var DEFAULT_LIMITS = {
  maxMessages: DEPIN_RECEIVE_MAX_LIMIT,
  maxPayloadBytes: 114 + MAX_DEPIN_MESSAGE_SIZE + 94 * MAX_DEPIN_RECIPIENTS
};
async function decryptDepinReceiveEncryptedPayload(encryptedPayloadHex, recipientPrivateKey, context) {
  const normalized = normalizeHex(encryptedPayloadHex);
  if (!normalized) throw new Error("Invalid encryptedPayloadHex");
  const msg = deserializeEciesMessage(hexToBytes(normalized));
  const privKeyBytes = await normalizePrivateKeyTo32Bytes(recipientPrivateKey);
  const plaintextBytes = await eciesDecrypt(msg, privKeyBytes, context);
  if (plaintextBytes === null) return null;
  return new TextDecoder().decode(plaintextBytes);
}
async function decryptDepinReceivedMessage(message, privateKey, options) {
  const norm = normalizeReceivedMessage(message);
  const privKeyBytes = await normalizePrivateKeyTo32Bytes(privateKey);
  const ecies = deserializeEciesMessage(norm.encryptedPayload, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE });
  const plaintextBytes = await eciesDecrypt(ecies, privKeyBytes, messageContext(norm, expectedDepinNetwork(options.network, options.expectedNetworkHash)));
  return {
    plaintext: plaintextBytes === null ? null : new TextDecoder().decode(plaintextBytes)
  };
}
async function validateAndDecryptDepinMessage(message, options = {}) {
  const {
    network,
    privateKey = null,
    openPayload = null,
    receiver = null,
    requestedToken = null,
    limits = {},
    senderPubKey = null,
    resolveSenderPubKey = null
  } = options;
  const effLimits = { ...DEFAULT_LIMITS, ...limits };
  const result = {
    ok: false,
    reason: null,
    hash: null,
    message: null,
    signatureValid: false,
    authentication: "invalid",
    senderPubKey: null,
    plaintext: null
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
    messageType: norm.messageTypeStr
  };
  if (norm.encryptedPayload.length === 0) {
    result.reason = "empty encrypted payload";
    return result;
  }
  if (isDepinEnvelopePQ(norm.encryptedPayload)) return validateAndDecryptPQ(message, norm, result, options);
  if (norm.encryptedPayload.length > effLimits.maxPayloadBytes) {
    result.reason = "encrypted payload exceeds limit of " + effLimits.maxPayloadBytes + " bytes";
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
    expectedNetworkHash: options.expectedNetworkHash,
    network,
    senderPubKey,
    resolveSenderPubKey
  });
  result.hash = verification.hash;
  result.signatureValid = verification.signatureValid;
  result.authentication = verification.authentication;
  result.senderPubKey = verification.senderPubKey;
  if (verification.authentication === "gateway-preauthenticated") {
    result.authentication = "invalid";
    result.reason = "protocol-1-preauthenticated";
    return result;
  }
  if (!verification.signatureValid) {
    result.reason = verification.reason || "signature verification failed";
    return result;
  }
  result.ok = true;
  if (privateKey !== null || openPayload !== null) {
    if (privateKey === null && typeof openPayload !== "function") {
      throw new Error("options.openPayload must be a function");
    }
    let envelope;
    try {
      envelope = deserializeEciesMessage(norm.encryptedPayload, { maxPlaintext: MAX_DEPIN_MESSAGE_SIZE });
    } catch (e) {
      result.ok = false;
      result.reason = "encrypted payload is malformed: " + e.message;
      return result;
    }
    let ctx, key;
    try {
      ctx = messageContext(norm, expectedDepinNetwork(network, options.expectedNetworkHash));
      key = privateKey === null ? null : await normalizePrivateKeyTo32Bytes(privateKey);
    } catch (e) {
      result.ok = false;
      result.reason = "Invalid decryption parameters: " + e.message;
      return result;
    }
    try {
      const out = key === null ? await openPayload(norm.encryptedPayload, ctx, headerOf(norm)) : await eciesDecrypt(envelope, key, ctx);
      if (out !== null && out !== void 0) {
        result.plaintext = typeof out === "string" ? out : new TextDecoder().decode(out);
      }
    } catch {
      result.ok = false;
      result.reason = "Envelope authentication failed";
    }
  }
  return result;
}
function headerOf(norm) {
  return Object.freeze({
    token: norm.token,
    senderAddress: norm.senderAddress,
    timestamp: norm.timestamp,
    messageType: norm.messageTypeByte
  });
}
async function validateAndDecryptPQ(message, norm, result, options) {
  const { network, openPayload = null, receiver = null, requestedToken = null, limits = {} } = options;
  const maxPayloadBytes = limits.maxPayloadBytes ?? depinEnvelopeWireLimitPQ(MAX_DEPIN_MESSAGE_SIZE, MAX_DEPIN_RECIPIENTS);
  if (norm.encryptedPayload.length > maxPayloadBytes) {
    result.reason = "encrypted payload exceeds limit of " + maxPayloadBytes + " bytes";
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
  const verification = await verifyDepinReceivedMessage(message, { expectedNetworkHash: options.expectedNetworkHash, network });
  result.hash = verification.hash;
  result.signatureValid = verification.signatureValid;
  result.authentication = verification.authentication;
  result.senderPubKey = null;
  result.format = 4;
  if (!verification.signatureValid) {
    result.reason = verification.reason || "signature verification failed";
    return result;
  }
  result.ok = true;
  if (receiver === null && openPayload === null) {
    if (options.privateKey) throw new Error("A format 4 envelope opens with options.receiver (an ML-KEM-768 reception key), not privateKey");
    return result;
  }
  if (receiver === null && typeof openPayload !== "function") throw new Error("options.openPayload must be a function");
  let context;
  try {
    context = depinMessageContextPQ(norm, expectedDepinNetwork(network, options.expectedNetworkHash));
  } catch (e) {
    result.ok = false;
    result.reason = "Invalid decryption parameters: " + e.message;
    return result;
  }
  try {
    let out;
    if (receiver !== null) {
      const destId = await depinDestinationId(receiver.address, network);
      out = await openDepinEnvelopePQ(envelope, { destId, publicKey: receiver.kemPublicKey, decapsulate: receiver.decapsulate, secretKey: receiver.kemSecretKey }, context);
    } else out = await openPayload(norm.encryptedPayload, context, headerOf(norm));
    if (out !== null && out !== void 0) result.plaintext = typeof out === "string" ? out : new TextDecoder().decode(out);
  } catch (error) {
    if (receiver === null && error?.code !== "DEPIN_REPLY_DECRYPT") throw error;
    result.ok = false;
    result.reason = "Envelope authentication failed";
  }
  return result;
}
async function decodeDepinReceiveResponse(rpcResult, options = {}) {
  const { privateKey = null, limits = {} } = options;
  const effLimits = { ...DEFAULT_LIMITS, ...limits };
  let wasEncrypted = false;
  let payload = rpcResult;
  if (payload && typeof payload === "object" && !Array.isArray(payload) && typeof payload.encrypted === "string") {
    if (!privateKey) {
      throw new Error("privateKey is required to unwrap an { encrypted } response");
    }
    const plaintext = await decryptDepinReceiveEncryptedPayload(payload.encrypted, privateKey, transportContext("reply", expectedDepinNetwork(options.network, options.expectedNetworkHash)));
    if (plaintext === null) {
      throw new Error("Could not decrypt { encrypted } response with the provided key");
    }
    try {
      payload = parseDepinJson(plaintext);
    } catch {
      throw new Error("Decrypted response wrapper is not valid JSON");
    }
    wasEncrypted = true;
  }
  let rawMessages;
  let hasMore = null;
  if (Array.isArray(payload)) {
    rawMessages = payload;
  } else if (payload && typeof payload === "object" && Array.isArray(payload.messages)) {
    rawMessages = payload.messages;
    if (typeof payload.has_more === "boolean") hasMore = payload.has_more;
    else if (typeof payload.hasMore === "boolean") hasMore = payload.hasMore;
    else throw new Error("Paginated response missing has_more");
  } else {
    throw new Error("Unrecognized depinreceivemsg result shape");
  }
  if (rawMessages.length > effLimits.maxMessages) {
    throw new Error("Response has " + rawMessages.length + " messages, above the limit of " + effLimits.maxMessages);
  }
  const seenHashes = /* @__PURE__ */ new Set();
  const messages = [];
  for (const raw of rawMessages) {
    const entry = await validateAndDecryptDepinMessage(raw, options);
    if (entry.ok && entry.hash) {
      if (seenHashes.has(entry.hash)) {
        entry.ok = false;
        entry.reason = "duplicate message hash in response";
        entry.plaintext = null;
      } else {
        seenHashes.add(entry.hash);
      }
    }
    messages.push(entry);
  }
  let nextChallenge = null;
  let nextExpiresIn = null;
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    if (typeof payload.next_challenge === "string" && /^[0-9a-f]{64}$/.test(payload.next_challenge)) {
      nextChallenge = payload.next_challenge;
      if (typeof payload.next_expires_in === "number") {
        nextExpiresIn = payload.next_expires_in;
      }
    }
  }
  return { messages, hasMore, wasEncrypted, nextChallenge, nextExpiresIn };
}
async function wrapMessageForServer(messageHex, serverPubKeyHex, senderAddress, genesis) {
  if (!messageHex || !serverPubKeyHex || !senderAddress) {
    throw new Error("messageHex, serverPubKeyHex, and senderAddress are required");
  }
  const normalizedMsg = normalizeHex(messageHex);
  if (!normalizedMsg) throw new Error("Invalid messageHex");
  let serverPubKey;
  try {
    serverPubKey = parsePublicKey(serverPubKeyHex).bytes;
  } catch (e) {
    throw new Error("Invalid serverPubKeyHex: " + e.message);
  }
  const messageBytes = new TextEncoder().encode(normalizedMsg);
  const eciesMsg = await eciesEncrypt(messageBytes, [serverPubKey], transportContext("submit", genesis));
  return {
    sender: senderAddress,
    encrypted: bytesToHex(serializeEciesMessage(eciesMsg))
  };
}
async function unwrapMessageFromServer(encryptedHex, recipientPrivateKeyWifOrHex, options = {}) {
  if (!encryptedHex || !recipientPrivateKeyWifOrHex) {
    throw new Error("encryptedHex and recipientPrivateKey are required");
  }
  let privKeyHex = recipientPrivateKeyWifOrHex;
  if (isWIF(privKeyHex)) {
    privKeyHex = await wifToHex(privKeyHex);
  }
  const decrypted = await decryptDepinReceiveEncryptedPayload(encryptedHex, privKeyHex, transportContext("reply", expectedDepinNetwork(options.network, options.expectedNetworkHash)));
  if (decrypted === null || !options.parseJson) return decrypted;
  try {
    return parseDepinJson(decrypted);
  } catch {
    throw new Error("Decrypted server response is not valid JSON");
  }
}

// src/depin-reply.js
var import_sha25610 = require("@noble/hashes/sha256");

// src/rpc-codec.js
var import_sha2569 = require("@noble/hashes/sha256");
var DEPIN_RPC_PROTOCOL = 6;
var DEPIN_RPC_PROTOCOL_PQ = 7;
var DEPIN_RPC_PROTOCOLS = Object.freeze([DEPIN_RPC_PROTOCOL, DEPIN_RPC_PROTOCOL_PQ]);
var MAX_SUBMIT_MESSAGE_BYTES_PQ = 81920;
var MAX_REQUEST_SIGNATURE_CHARS_PQ = 5e3;
var ZERO = "00".repeat(32);
var MAX_I64 = (1n << 63n) - 1n;
function fail(message) {
  throw new DepinProtocolError(message);
}
function keys(value, allowed, required = []) {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail("Expected object");
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail("Unknown field: " + key);
  for (const key of required) if (value[key] == null) fail("Required field: " + key);
}
function ascii(value, maximum = 128) {
  if (typeof value !== "string" || value.length > maximum || /[^\x20-\x7e]/.test(value)) fail("Invalid ASCII string");
  return value;
}
function hex(value, size, empty = false) {
  if (empty && value === "") return value;
  if (typeof value !== "string" || value.length !== size * 2 || !/^[0-9a-f]+$/.test(value)) fail("Expected fixed lowercase hex");
  return value;
}
function integer(value, minimum = 0n, maximum = MAX_I64) {
  if (typeof value !== "bigint" && !Number.isSafeInteger(value)) fail("Expected an exact integer (number or bigint)");
  const n = BigInt(value);
  if (n < minimum || n > maximum) fail("Integer outside allowed range");
  return n;
}
function number(value, width) {
  let n = BigInt(value);
  const out = new Uint8Array(width);
  for (let i = 0; i < width; i++) {
    out[i] = Number(n & 255n);
    n >>= 8n;
  }
  return out;
}
function blob(bytes) {
  return concatBytes(number(bytes.length, 4), bytes);
}
function text(value) {
  return blob(new TextEncoder().encode(value));
}
function fixed(value) {
  return hexToBytes(value);
}
function optionalInt(a, key, fallback, max = MAX_I64, min = 0n) {
  return integer(a[key] ?? fallback, min, max);
}
function depinRequestBytes(method, request) {
  const r = request;
  if (r?.protocol !== 6) fail("RPC protocol 6 required; no legacy fallback");
  let network = ZERO, pool = "", root = "", instance = ZERO, revision = ZERO;
  let token = "", address = "", nonce = "", kind = 0, args = new Uint8Array();
  if (method === "depingetmsginfo") {
    keys(r, ["protocol", "request_id", "timestamp_ms"], ["protocol", "request_id", "timestamp_ms"]);
  } else {
    const fields = [
      "protocol",
      "network",
      "pool_pubkey",
      "pool_root",
      "instance_id",
      "membership_revision",
      "request_id",
      "timestamp_ms",
      "token",
      "address",
      "challenge",
      "args",
      "signature"
    ];
    keys(r, fields, fields);
    network = hex(r.network, 32);
    pool = hex(r.pool_pubkey, 33);
    if (parsePublicKey(pool).bytes.length !== 33) fail("Pool key must be compressed");
    root = ascii(r.pool_root);
    instance = hex(r.instance_id, 32);
    revision = hex(r.membership_revision, 32);
    token = ascii(r.token);
    address = ascii(r.address, 64);
    nonce = hex(r.challenge, 32, true);
    ascii(r.signature, 128);
    ({ kind, args, token } = methodArguments(method, r, { token, address, root, pq: false }));
    if (kind === 0) {
      if (address || nonce || r.signature || method !== "depingetancestorrecipients" && token !== root)
        fail("Invalid public authentication fields");
    } else {
      if (!address || (kind >= 2 ? !nonce : nonce !== "")) fail("Invalid private authentication fields");
      if (method !== "depinsubmitmsg" && !isDepinTokenInScope(token, root)) fail("Token outside pool scope");
    }
  }
  hex(r.request_id, 32);
  integer(r.timestamp_ms);
  return concatBytes(
    text("Neurai/DePIN/RPC/request"),
    number(6, 2),
    text(method),
    number(kind, 1),
    fixed(network),
    blob(fixed(pool)),
    text(root),
    fixed(instance),
    fixed(revision),
    fixed(r.request_id),
    number(r.timestamp_ms, 8),
    text(token),
    text(address),
    blob(fixed(nonce)),
    blob(args)
  );
}
function methodArguments(method, r, { token, address, root, pq }) {
  let kind = 0, args = new Uint8Array();
  {
    const a = r.args;
    keys(a, [
      "type",
      "timestamp",
      "after_hash",
      "limit",
      "cursor",
      "from_timestamp",
      "mode",
      "hours",
      "encrypted",
      "message",
      "addresses",
      "max_results",
      "stop_at"
    ]);
    switch (method) {
      case "depinchallenge": {
        keys(a, ["type"]);
        kind = 1;
        const type = a.type ?? "receive";
        if (type !== "receive" && type !== "admin") fail("Invalid challenge type");
        args = number(type === "admin" ? 1 : 0, 1);
        break;
      }
      case "depinreceivemsg":
        keys(a, ["timestamp", "after_hash", "limit"]);
        kind = 2;
        args = concatBytes(
          number(optionalInt(a, "timestamp", 0), 8),
          blob(fixed(hex(a.after_hash ?? "", 32, true))),
          number(optionalInt(a, "limit", 0, 1000n), 8)
        );
        break;
      case "depinreceiveseq": {
        keys(a, ["cursor", "limit", "from_timestamp"]);
        kind = 2;
        const from = optionalInt(a, "from_timestamp", 0), c = a.cursor;
        let stream = ZERO, after = 0n;
        if (c != null) {
          const fields = ["version", "stream_id", "after_seq", "scope", "address", "from_timestamp"];
          keys(c, fields, fields);
          if (integer(c.version) !== 1n || c.scope !== token || c.address !== address || integer(c.from_timestamp) !== from)
            fail("Cursor identity/filter mismatch");
          stream = hex(c.stream_id, 32);
          after = integer(c.after_seq);
        }
        args = concatBytes(
          number(c != null ? 1 : 0, 1),
          fixed(stream),
          number(after, 8),
          number(optionalInt(a, "limit", 100, 1000n, 1n), 8),
          number(from, 8)
        );
        break;
      }
      case "depinclearmsg": {
        keys(a, ["mode", "hours"]);
        kind = 3;
        const mode = a.mode ?? "expired";
        if (!["expired", "all", "hours"].includes(mode)) fail("Invalid clear mode");
        if (mode !== "hours" && a.hours != null) fail("hours requires hours mode");
        if (mode === "hours" && a.hours == null) fail("hours required");
        const hours = mode === "hours" ? integer(a.hours, 0n, MAX_I64 / 3600n) : 0n;
        token ||= root;
        args = concatBytes(number(mode === "hours" ? 2 : mode === "all" ? 1 : 0, 1), number(hours, 8));
        break;
      }
      case "depinsubmitmsg":
        if (pq) {
          keys(a, ["message"], ["message"]);
          kind = 1;
          if (token !== "" || typeof a.message !== "string" || !/^(?:[0-9a-f]{2})+$/.test(a.message) || a.message.length > 2 * MAX_SUBMIT_MESSAGE_BYTES_PQ)
            fail("Invalid submit message");
          args = blob(fixed(a.message));
          break;
        }
        keys(a, ["encrypted"], ["encrypted"]);
        kind = 1;
        if (token !== "" || typeof a.encrypted !== "string" || !/^(?:[0-9a-f]{2})+$/.test(a.encrypted) || a.encrypted.length > 2 * (114 + 32768 + 94))
          fail("Invalid submit envelope");
        args = blob(fixed(a.encrypted));
        break;
      case "depingetkemkeys": {
        if (!pq) fail("depingetkemkeys is a method of protocol 7");
        keys(a, ["addresses"], ["addresses"]);
        const list = a.addresses;
        if (!Array.isArray(list) || list.length < 1 || list.length > 50) fail("addresses must be an array of 1 to 50 addresses");
        args = concatBytes(number(list.length, 4), ...list.map((item) => text(ascii(item, 64))));
        break;
      }
      case "depingetancestorrecipients":
        keys(a, ["max_results", "stop_at"]);
        args = concatBytes(number(optionalInt(a, "max_results", 1e3, 10000n, 1n), 8), text(ascii(a.stop_at ?? root) || root));
        break;
      case "depinlistsections":
        keys(a, []);
        kind = address ? 2 : 0;
        break;
      case "depinpoolstats":
      case "depinmcpstatus":
        keys(a, []);
        break;
      default:
        fail("Unsupported DePIN RPC method");
    }
  }
  return { kind, args, token };
}
function depinRequestHash(method, request) {
  return bytesToHex((0, import_sha2569.sha256)(depinRequestBytes(method, request)));
}
function buildDepinRpcRequestPreimage({ method, request }) {
  return "DEPIN-RPC-REQUEST-v6|" + depinRequestHash(method, request);
}
function createDepinRpcRequest({
  method,
  context,
  token,
  address = "",
  challenge = "",
  args = {},
  requestId,
  timestampMs,
  clock = Date.now
}) {
  const request = { protocol: 6, request_id: requestId ?? bytesToHex(randomBytes(32)), timestamp_ms: timestampMs ?? clock() };
  if (method !== "depingetmsginfo") {
    if (!context) fail("A verified RPC 6 context is required");
    Object.assign(request, {
      network: context.network,
      pool_pubkey: context.pool_pubkey,
      pool_root: context.pool_root,
      instance_id: context.instance_id,
      membership_revision: context.membership_revision,
      token: token ?? context.pool_root,
      address,
      challenge,
      args,
      signature: ""
    });
  }
  depinRequestBytes(method, request);
  return request;
}
function buildDepinRpcResponsePreimage({ method, reply, requestHash }) {
  const r = reply;
  hex(r.network, 32);
  hex(r.pool_pubkey, 33);
  ascii(r.pool_root);
  hex(r.instance_id, 32);
  hex(r.membership_revision, 32);
  hex(r.membership_blockhash, 32);
  hex(requestHash, 32);
  integer(r.membership_height, -1n, 2147483647n);
  if (r.protocol !== 6 || r.body_kind !== 0 && r.body_kind !== 1) fail("Invalid RPC 6 response");
  const content = r.body_kind ? r.encrypted : r.body;
  if (typeof content !== "string" || !/^(?:[0-9a-f]{2})+$/.test(content) || content.length > 2 * (114 + 4194304 + 94 * 50))
    fail("Invalid response body budget/hex");
  const bytes = concatBytes(
    text("Neurai/DePIN/RPC/response"),
    number(6, 2),
    text(method),
    fixed(r.network),
    blob(fixed(r.pool_pubkey)),
    text(r.pool_root),
    fixed(r.instance_id),
    fixed(r.membership_revision),
    number(r.membership_height, 8),
    fixed(r.membership_blockhash),
    fixed(requestHash),
    number(r.body_kind, 1),
    blob(fixed(content))
  );
  return "DEPIN-RPC-RESPONSE-v6|" + bytesToHex((0, import_sha2569.sha256)(bytes));
}
var PQ_REQUEST_FIELDS = [
  "protocol",
  "network",
  "pool_address",
  "pool_root",
  "instance_id",
  "outer_hash",
  "membership_revision",
  "request_id",
  "timestamp_ms",
  "token",
  "address",
  "challenge",
  "args",
  "signature"
];
function poolAddress(value) {
  ascii(value, 90);
  try {
    decodeStrictPqAddress(value);
  } catch {
    fail("pool_address must be a canonical strict PQ address");
  }
  return value;
}
function depinRequestBytesPQ(method, request) {
  const r = request;
  if (r?.protocol !== DEPIN_RPC_PROTOCOL_PQ) fail("RPC protocol 7 required");
  let network = ZERO, pool = "", root = "", instance = ZERO, outer = ZERO, revision = ZERO;
  let token = "", address = "", nonce = "", kind = 0, args = new Uint8Array();
  if (method === "depingetmsginfo") {
    keys(r, ["protocol", "request_id", "timestamp_ms"], ["protocol", "request_id", "timestamp_ms"]);
  } else {
    keys(r, PQ_REQUEST_FIELDS, PQ_REQUEST_FIELDS);
    network = hex(r.network, 32);
    pool = poolAddress(r.pool_address);
    root = ascii(r.pool_root);
    instance = hex(r.instance_id, 32);
    outer = hex(r.outer_hash, 32);
    revision = hex(r.membership_revision, 32);
    token = ascii(r.token);
    address = ascii(r.address, 64);
    nonce = hex(r.challenge, 32, true);
    ascii(r.signature, MAX_REQUEST_SIGNATURE_CHARS_PQ);
    ({ kind, args, token } = methodArguments(method, r, { token, address, root, pq: true }));
    if (kind === 0) {
      if (address || nonce || r.signature || method !== "depingetancestorrecipients" && token !== root)
        fail("Invalid public authentication fields");
      if (outer !== ZERO) fail("A public request has no encapsulation: outer_hash must be zero");
    } else {
      if (!address || (kind >= 2 ? !nonce : nonce !== "")) fail("Invalid private authentication fields");
      if (method !== "depinsubmitmsg" && !isDepinTokenInScope(token, root)) fail("Token outside pool scope");
      if (outer === ZERO) fail("An authenticated request is bound to its encapsulation: outer_hash required");
    }
  }
  hex(r.request_id, 32);
  integer(r.timestamp_ms);
  return concatBytes(
    text("Neurai/DePIN/RPC/request"),
    number(DEPIN_RPC_PROTOCOL_PQ, 2),
    text(method),
    number(kind, 1),
    fixed(network),
    text(pool),
    text(root),
    fixed(instance),
    fixed(outer),
    fixed(revision),
    fixed(r.request_id),
    number(r.timestamp_ms, 8),
    text(token),
    text(address),
    blob(fixed(nonce)),
    blob(args)
  );
}
function depinRequestHashPQ(method, request) {
  return bytesToHex((0, import_sha2569.sha256)(depinRequestBytesPQ(method, request)));
}
function buildDepinRpcRequestPreimagePQ({ method, request }) {
  return "DEPIN-RPC-REQUEST-v7|" + depinRequestHashPQ(method, request);
}
function depinRequestKindPQ(method, request) {
  const bytes = depinRequestBytesPQ(method, request);
  return bytes[4 + "Neurai/DePIN/RPC/request".length + 2 + 4 + method.length];
}
function depinOuterHash(method, { network, pool_address, instance_id, transport_key_id }, kemCiphertext) {
  if (!(kemCiphertext instanceof Uint8Array) || kemCiphertext.length !== 1088) fail("kem_ct must be 1088 bytes");
  return (0, import_sha2569.sha256)(
    concatBytes(
      text("Neurai/DePIN/RPC/outer"),
      number(DEPIN_RPC_PROTOCOL_PQ, 2),
      text(ascii(method)),
      fixed(hex(network, 32)),
      text(poolAddress(pool_address)),
      fixed(hex(instance_id, 32)),
      fixed(hex(transport_key_id, 32)),
      (0, import_sha2569.sha256)(kemCiphertext)
    )
  );
}
function depinTransportKeys(sharedSecret, outerHash) {
  return {
    requestKey: hkdfSha512(sharedSecret, outerHash, text("Neurai/DePIN/RPC/request-key"), 32),
    responseKey: hkdfSha512(sharedSecret, outerHash, text("Neurai/DePIN/RPC/response-key"), 32)
  };
}
function createDepinRpcRequestPQ({
  method,
  context,
  token,
  address = "",
  challenge = "",
  args = {},
  outerHash = ZERO,
  requestId,
  timestampMs,
  clock = Date.now
}) {
  const request = {
    protocol: DEPIN_RPC_PROTOCOL_PQ,
    request_id: requestId ?? bytesToHex(randomBytes(32)),
    timestamp_ms: timestampMs ?? clock()
  };
  if (method !== "depingetmsginfo") {
    if (!context || context.protocol !== DEPIN_RPC_PROTOCOL_PQ) fail("A verified RPC 7 context is required");
    Object.assign(request, {
      network: context.network,
      pool_address: context.pool_address,
      pool_root: context.pool_root,
      instance_id: context.instance_id,
      outer_hash: outerHash,
      membership_revision: context.membership_revision,
      token: token ?? context.pool_root,
      address,
      challenge,
      args,
      signature: ""
    });
  }
  depinRequestBytesPQ(method, request);
  return request;
}
var PQ_RESPONSE_FIELDS = [
  "protocol",
  "network",
  "pool_address",
  "pool_root",
  "instance_id",
  "transport_key_id",
  "outer_hash",
  "membership_revision",
  "membership_height",
  "membership_blockhash",
  "request_hash",
  "body_kind",
  "poolsig"
];
var MAX_REPLY_PLAINTEXT = 4 * 1024 * 1024;
function buildDepinRpcResponsePreimagePQ({ method, reply }) {
  const r = reply;
  if (!r || typeof r !== "object" || Array.isArray(r)) fail("Invalid RPC 7 response");
  if (r.protocol !== DEPIN_RPC_PROTOCOL_PQ || r.body_kind !== 0 && r.body_kind !== 1) fail("Invalid RPC 7 response");
  const field = r.body_kind ? "encrypted" : "body";
  const fields = [...PQ_RESPONSE_FIELDS, field];
  if (Object.keys(r).length !== fields.length || fields.some((k) => !Object.prototype.hasOwnProperty.call(r, k)))
    fail("Invalid RPC 7 response fields");
  hex(r.network, 32);
  poolAddress(r.pool_address);
  ascii(r.pool_root);
  hex(r.instance_id, 32);
  hex(r.transport_key_id, 32);
  hex(r.outer_hash, 32);
  hex(r.membership_revision, 32);
  hex(r.membership_blockhash, 32);
  hex(r.request_hash, 32);
  integer(r.membership_height, -1n, 2147483647n);
  const content = r[field];
  if (typeof content !== "string" || !/^(?:[0-9a-f]{2})+$/.test(content) || content.length > 2 * (MAX_REPLY_PLAINTEXT + 28))
    fail("Invalid response body budget/hex");
  const bytes = concatBytes(
    text("Neurai/DePIN/RPC/response"),
    number(DEPIN_RPC_PROTOCOL_PQ, 2),
    text(method),
    fixed(r.network),
    text(r.pool_address),
    text(r.pool_root),
    fixed(r.instance_id),
    fixed(r.transport_key_id),
    fixed(r.outer_hash),
    fixed(r.membership_revision),
    number(r.membership_height, 8),
    fixed(r.membership_blockhash),
    fixed(r.request_hash),
    number(r.body_kind, 1),
    blob(fixed(content))
  );
  return "DEPIN-RPC-RESPONSE-v7|" + bytesToHex((0, import_sha2569.sha256)(bytes));
}

// src/depin-reply.js
var MAX_DECODED_JSON_BYTES = 4 * 1024 * 1024;
var MAX_REPLY_HEX_CHARS = 2 * (114 + MAX_DECODED_JSON_BYTES + 94 * 50);
var VERIFIED_REPLIES = /* @__PURE__ */ new WeakSet();
function isVerifiedDepinReply(value) {
  return !!value && VERIFIED_REPLIES.has(value);
}
function poolKeyFingerprint(pubKey) {
  const hash = bytesToHex((0, import_sha25610.sha256)(hexToBytes(parsePublicKey(pubKey).pointId)));
  return hash.slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ");
}
function buildDepinReplyPreimage({ method, reply, request }) {
  return buildDepinRpcResponsePreimage({ method, reply, requestHash: depinRequestHash(method, request) });
}
function verifyDepinReply({ reply, method, request, poolPublicKey, expectedNetworkHash }) {
  if (!reply || typeof reply !== "object" || Array.isArray(reply)) throw new DepinProtocolError("Invalid reply object");
  const field = reply.body_kind === 1 ? "encrypted" : "body";
  const fields = [
    "protocol",
    "network",
    "pool_pubkey",
    "pool_root",
    "instance_id",
    "membership_revision",
    "membership_height",
    "membership_blockhash",
    "request_hash",
    "body_kind",
    field,
    "poolsig"
  ];
  if (Object.keys(reply).length !== fields.length || fields.some((k) => !Object.prototype.hasOwnProperty.call(reply, k)))
    throw new DepinProtocolError("Invalid RPC 6 reply fields");
  const requestHash = depinRequestHash(method, request);
  if (reply.request_hash !== requestHash) throw new DepinReplyAuthenticationError("Reply request hash mismatch");
  const expectedKey = parsePublicKey(poolPublicKey);
  if (expectedKey.bytes.length !== 33 || reply.pool_pubkey !== bytesToHex(expectedKey.bytes))
    throw new PoolPinMismatchError("Reply poolPublicKey mismatch");
  const bootstrap2 = method === "depingetmsginfo";
  const bound = !bootstrap2 && ["depinchallenge", "depinreceivemsg", "depinreceiveseq", "depinclearmsg", "depinsubmitmsg"].includes(method) || method === "depinlistsections" && !!request.address;
  if (reply.body_kind !== (bound ? 1 : 0)) throw new DepinReplyAuthenticationError("Reply confidentiality mismatch");
  if (bootstrap2) {
    if (!expectedNetworkHash || reply.network !== expectedNetworkHash) throw new PoolPinMismatchError("Reply genesis/network mismatch");
  } else {
    for (const key of ["network", "pool_pubkey", "pool_root", "instance_id"])
      if (reply[key] !== request[key]) throw new PoolPinMismatchError("Reply service identity mismatch: " + key);
  }
  if (typeof reply.poolsig !== "string" || reply.poolsig.length !== 88) throw new DepinProtocolError("Invalid poolsig length");
  const compact = base64Decode(reply.poolsig);
  if (compact.length !== 65 || compact[0] < 31 || compact[0] > 34)
    throw new DepinProtocolError("Pool signature requires a compressed compact key");
  const preimage = buildDepinReplyPreimage({ method, reply, request });
  let recovered;
  try {
    recovered = recoverPublicKeyFromMessage(preimage, reply.poolsig);
  } catch (cause) {
    throw new DepinReplyAuthenticationError("Invalid pool signature", cause);
  }
  if (recovered !== reply.pool_pubkey) throw new DepinReplyAuthenticationError("Pool signature does not verify");
  const context = Object.freeze(
    Object.fromEntries(
      ["network", "pool_pubkey", "pool_root", "instance_id", "membership_revision", "membership_height", "membership_blockhash"].map(
        (k) => [k, reply[k]]
      )
    )
  );
  const verified = Object.freeze({
    kind: bound ? "bound" : "plain",
    replyHex: reply[field],
    method,
    address: request.address ?? "",
    poolPublicKey: reply.pool_pubkey,
    context
  });
  VERIFIED_REPLIES.add(verified);
  return verified;
}
function parseJsonBytes(bytes, context) {
  if (bytes.length > MAX_DECODED_JSON_BYTES) throw new DepinProtocolError("Decoded JSON exceeds reply budget");
  try {
    const text2 = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const value = parseDepinJson(text2);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Reply JSON must be an object");
    return value;
  } catch (cause) {
    throw new DepinProtocolError(context + ": invalid JSON/UTF-8", cause);
  }
}
function decodePlainReply(verified) {
  if (!isVerifiedDepinReply(verified) || verified.kind !== "plain") throw new DepinProtocolError("A verified plain reply is required");
  return parseJsonBytes(hexToBytes(verified.replyHex), verified.method);
}
async function openBoundReply(verified, opener) {
  if (!isVerifiedDepinReply(verified) || verified.kind !== "bound") throw new DepinProtocolError("A verified bound reply is required");
  const message = deserializeEciesMessage(hexToBytes(verified.replyHex));
  const recipient = await decodeDepinAddress(verified.address);
  if (message.recipientKeys.size !== 1 || !message.recipientKeys.has(recipient.recipientId))
    throw new DepinReplyDecryptionError("Reply recipient identity mismatch");
  const context = transportContext("reply", verified.context.network);
  let bytes;
  try {
    bytes = typeof opener === "function" ? await opener(verified.replyHex, context) : await eciesDecrypt(message, await normalizePrivateKeyTo32Bytes(opener), context, verified.address);
    if (typeof bytes === "string") bytes = new TextEncoder().encode(bytes);
    if (!(bytes instanceof Uint8Array)) throw new Error("Opener did not return plaintext bytes");
  } catch (cause) {
    throw new DepinReplyDecryptionError("Could not open authenticated reply", cause);
  }
  return parseJsonBytes(bytes, verified.method);
}
function supportsVersion(versions, required) {
  return Array.isArray(versions) && versions.every(Number.isSafeInteger) && versions.includes(required);
}
async function decodeDepinPoolInfo({ reply, request, trust, serviceId, network, expectedNetworkHash }) {
  if (!trust || !["pinned", "key", "tofu"].includes(trust.mode) || typeof serviceId !== "string" || !serviceId)
    throw new DepinProtocolError("Explicit service identity and trust mode required");
  const pin = trust.mode === "pinned" ? trust.pin : null;
  if (pin && pin.serviceId !== serviceId) throw new PoolPinMismatchError("Pinned service mismatch");
  if (pin && (pin.protocol === 7 || pin.poolAddress))
    throw new PoolPinMismatchError("The pinned pool is in the PQ mode; a new pin confirmed by the user is required");
  const expectedGenesis = expectedDepinNetwork(network, expectedNetworkHash ?? (network === void 0 ? pin?.network : void 0));
  if (pin?.network && pin.network !== expectedGenesis) throw new PoolPinMismatchError("Pinned genesis/network mismatch");
  const poolPublicKey = pin?.poolPublicKey ?? (trust.mode === "key" ? trust.poolPublicKey : reply.pool_pubkey);
  const verified = verifyDepinReply({ reply, method: "depingetmsginfo", request, poolPublicKey, expectedNetworkHash: expectedGenesis });
  const info = decodePlainReply(verified);
  if (info?.protocol !== 6 || !supportsVersion(info.accepted_protocols, 6) || !supportsVersion(info.ecies_formats, 3) || info.token !== reply.pool_root || info.depinpoolpkey !== reply.pool_pubkey || info.network !== reply.network || info.instance_id !== reply.instance_id)
    throw new DepinProtocolError("Bootstrap body/identity mismatch or unsupported protocol");
  for (const key of ["membership_revision", "membership_height", "membership_blockhash"])
    if (info[key] !== reply[key]) throw new DepinProtocolError("Bootstrap membership mismatch");
  if (pin && info.token !== pin.poolRoot) throw new PoolPinMismatchError("Pinned pool root mismatch");
  if (!validateDepinSectionToken(info.token).valid || !Number.isInteger(info.maxmessagesize) || info.maxmessagesize < 1 || info.maxmessagesize > 10240)
    throw new DepinProtocolError("Invalid pool token/plaintext limit");
  if (!Number.isSafeInteger(info.server_time_ms) || !Number.isInteger(info.maxrecipients) || info.maxrecipients < 1 || info.maxrecipients > 50)
    throw new DepinProtocolError("Invalid pool limits/clock");
  if (info.depinpoolkeyaddress && !await pubKeyMatchesAddress(hexToBytes(poolPublicKey), info.depinpoolkeyaddress, network))
    throw new PoolPinMismatchError("Pool address/key mismatch");
  const context = Object.freeze({ ...verified.context, clockOffsetMs: info.server_time_ms - Date.now() });
  return {
    protocol: 6,
    info,
    context,
    pin: { serviceId, protocol: 6, mode: "classic", poolRoot: info.token, poolPublicKey, network: expectedGenesis },
    trust: trust.mode,
    fingerprint: poolKeyFingerprint(poolPublicKey)
  };
}
var PQ_SIGNATURE_MAX_CHARS = 5e3;
function poolAddressFingerprint(address) {
  decodeStrictPqAddress(address);
  return bytesToHex((0, import_sha25610.sha256)(new TextEncoder().encode(address))).slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ");
}
async function verifyDepinReplyPQ({ reply, method, request, requestHash, outerHash = ZERO, responseKey = null, poolAddress: poolAddress2, expectedNetworkHash, transportKeyId }) {
  if (!reply || typeof reply !== "object" || Array.isArray(reply)) throw new DepinProtocolError("Invalid reply object");
  const preimage = buildDepinRpcResponsePreimagePQ({ method, reply });
  if (typeof poolAddress2 !== "string" || reply.pool_address !== poolAddress2) throw new PoolPinMismatchError("Reply pool address mismatch");
  const sealed = responseKey !== null;
  if (reply.outer_hash !== (sealed ? outerHash : ZERO)) throw new DepinReplyAuthenticationError("Reply outer hash mismatch");
  const errorOnly = sealed && reply.request_hash === ZERO;
  if (reply.request_hash !== requestHash && !errorOnly) throw new DepinReplyAuthenticationError("Reply request hash mismatch");
  if (reply.body_kind !== (sealed ? 1 : 0)) throw new DepinReplyAuthenticationError("Reply confidentiality mismatch");
  if (method === "depingetmsginfo") {
    if (!expectedNetworkHash || reply.network !== expectedNetworkHash) throw new PoolPinMismatchError("Reply genesis/network mismatch");
  } else {
    for (const key of ["network", "pool_address", "pool_root", "instance_id"])
      if (reply[key] !== request[key]) throw new PoolPinMismatchError("Reply service identity mismatch: " + key);
    if (reply.transport_key_id !== transportKeyId) throw new PoolPinMismatchError("Reply service identity mismatch: transport_key_id");
  }
  if (typeof reply.poolsig !== "string" || reply.poolsig.length > PQ_SIGNATURE_MAX_CHARS) throw new DepinProtocolError("Invalid poolsig length");
  if (!await verifyDepinAddressMessage(preimage, reply.poolsig, reply.pool_address))
    throw new DepinReplyAuthenticationError("Pool signature does not verify");
  let bytes = hexToBytes(sealed ? reply.encrypted : reply.body);
  if (sealed) {
    bytes = gcmOpen(responseKey, bytes, concatBytes(hexToBytes(outerHash), hexToBytes(reply.request_hash)));
    if (!bytes) throw new DepinReplyDecryptionError("Could not open the response with K_resp");
  }
  const body = parseJsonBytes(bytes, method);
  if (errorOnly && !(body.error && typeof body.error === "object"))
    throw new DepinReplyAuthenticationError("A response without request hash may carry an error only");
  const context = Object.freeze({
    protocol: 7,
    mode: "pq",
    ...Object.fromEntries(
      [
        "network",
        "pool_address",
        "pool_root",
        "instance_id",
        "transport_key_id",
        "membership_revision",
        "membership_height",
        "membership_blockhash"
      ].map((k) => [k, reply[k]])
    )
  });
  return { body, context, requestHash: reply.request_hash };
}
function supportsValue(values, required) {
  return Array.isArray(values) && values.includes(required);
}
async function decodeDepinPoolInfoPQ({ reply, request, requestHash, trust, serviceId, network, expectedNetworkHash }) {
  if (!trust || !["pinned", "address", "tofu"].includes(trust.mode) || typeof serviceId !== "string" || !serviceId)
    throw new DepinProtocolError("Explicit service identity and trust mode required");
  const pin = trust.mode === "pinned" ? trust.pin : null;
  if (pin && pin.serviceId !== serviceId) throw new PoolPinMismatchError("Pinned service mismatch");
  if (pin && (pin.protocol !== 7 || !pin.poolAddress))
    throw new PoolPinMismatchError("The pinned pool is not in the PQ mode; a new pin confirmed by the user is required");
  const expectedGenesis = expectedDepinNetwork(network, expectedNetworkHash ?? (network === void 0 ? pin?.network : void 0));
  if (pin?.network && pin.network !== expectedGenesis) throw new PoolPinMismatchError("Pinned genesis/network mismatch");
  const poolAddress2 = pin?.poolAddress ?? (trust.mode === "address" ? trust.poolAddress : reply?.pool_address);
  try {
    decodeStrictPqAddress(poolAddress2, network);
  } catch (cause) {
    throw new PoolPinMismatchError("The pool address is not a strict PQ address of this network", cause);
  }
  const { body: info, context: replyContext } = await verifyDepinReplyPQ({
    reply,
    method: "depingetmsginfo",
    request,
    requestHash,
    poolAddress: poolAddress2,
    expectedNetworkHash: expectedGenesis
  });
  if (info?.error) throw new DepinProtocolError("Bootstrap answered with an error");
  if (info.protocol !== 7 || info.mode !== "pq" || !supportsValue(info.accepted_protocols, 7) || !supportsValue(info.content_formats, 4) || info.transport_kem_suite !== DEPIN_KEM_SUITE_NAME || info.pool_address !== reply.pool_address || info.depinpooladdress !== void 0 && info.depinpooladdress !== reply.pool_address || info.pool_root !== reply.pool_root || info.token !== void 0 && info.token !== reply.pool_root || info.network !== reply.network || info.instance_id !== reply.instance_id || info.transport_key_id !== reply.transport_key_id)
    throw new DepinProtocolError("Bootstrap body/identity mismatch or unsupported protocol");
  for (const key of ["membership_revision", "membership_height", "membership_blockhash"])
    if (info[key] !== reply[key]) throw new DepinProtocolError("Bootstrap membership mismatch");
  if (typeof info.transport_kem_pubkey !== "string" || !/^[0-9a-f]{2368}$/.test(info.transport_kem_pubkey) || !checkMlKemPublicKey(info.transport_kem_pubkey) || bytesToHex((0, import_sha25610.sha256)(hexToBytes(info.transport_kem_pubkey))) !== info.transport_key_id)
    throw new DepinProtocolError("Invalid transport key or key id");
  if (pin && info.pool_root !== pin.poolRoot) throw new PoolPinMismatchError("Pinned pool root mismatch");
  if (!validateDepinSectionToken(info.pool_root).valid || !Number.isInteger(info.maxmessagesize) || info.maxmessagesize < 1 || info.maxmessagesize > 10240)
    throw new DepinProtocolError("Invalid pool token/plaintext limit");
  if (!Number.isSafeInteger(info.server_time_ms) || !Number.isInteger(info.maxrecipients) || info.maxrecipients < 1 || info.maxrecipients > 50 || info.max_message_wire_bytes !== void 0 && !(Number.isInteger(info.max_message_wire_bytes) && info.max_message_wire_bytes <= 81920) || info.max_signature_bytes !== void 0 && !(Number.isInteger(info.max_signature_bytes) && info.max_signature_bytes <= 4e3))
    throw new DepinProtocolError("Invalid pool limits/clock");
  const context = Object.freeze({
    ...replyContext,
    transport_kem_pubkey: info.transport_kem_pubkey,
    clockOffsetMs: info.server_time_ms - Date.now()
  });
  return {
    protocol: 7,
    info,
    context,
    pin: { serviceId, protocol: 7, mode: "pq", poolRoot: info.pool_root, poolAddress: poolAddress2, network: expectedGenesis },
    trust: trust.mode,
    fingerprint: poolAddressFingerprint(poolAddress2)
  };
}

// src/identity.js
var import_secp256k15 = require("@noble/curves/secp256k1");
var import_ml_dsa2 = require("@noble/post-quantum/ml-dsa");
var import_sha25611 = require("@noble/hashes/sha256");
var import_sha3 = require("@noble/hashes/sha3");
async function attachReceiveKeys(identity, receive, network, expectedNetworkHash) {
  let ek, dk, warning = null;
  if (receive.kemSecretKey !== void 0) {
    ek = requireMlKemPublicKey(receive.kemPublicKey);
    dk = toBytes(receive.kemSecretKey, "kemSecretKey").slice();
    if (dk.length !== 2400) throw new DepinProtocolError("kemSecretKey must be 2400 bytes");
    if (!timingSafeEqual(dk.subarray(1152, 2336), ek)) throw new DepinProtocolError("kemSecretKey does not match kemPublicKey");
  } else {
    const keys2 = await deriveDepinReceiveKeys({
      mnemonic: receive.mnemonic,
      passphrase: receive.passphrase,
      bip39Seed: receive.bip39Seed,
      address: identity.address,
      network,
      expectedNetworkHash
    });
    ek = hexToBytes(keys2.publicKey);
    dk = keys2.secretKey;
    warning = keys2.warning;
  }
  return Object.assign(identity, {
    kemPublicKey: bytesToHex(ek),
    kemKeyId: bytesToHex((0, import_sha25611.sha256)(ek)),
    receiveWarning: warning,
    decapsulate: (kemCiphertext) => mlKemDecapsulate(kemCiphertext, dk)
  });
}
async function createSoftwareIdentity({
  privateKey,
  pqSeed,
  pqSecretKey,
  pqPublicKey,
  network,
  address,
  addressType = "legacy",
  receive,
  expectedNetworkHash
} = {}) {
  if (!network) {
    throw new DepinProtocolError("network is required ('mainnet' or 'test')");
  }
  if (addressType === "pq") {
    const identity2 = createPqIdentity({ pqSeed, pqSecretKey, pqPublicKey, network, address, privateKey });
    return receive ? attachReceiveKeys(identity2, receive, network, expectedNetworkHash) : identity2;
  }
  if (!privateKey) {
    throw new DepinProtocolError("privateKey (compressed WIF or 64-hex) is required");
  }
  const net = normalizeNetwork(network);
  const { privateKey: keyBytes, network: wifNetwork, compressed } = normalizeSigningKey(privateKey);
  if (wifNetwork !== null && wifNetwork !== net) {
    throw new DepinProtocolError("WIF network (" + wifNetwork + ") does not match the requested network (" + net + ")");
  }
  const publicKeyBytes = import_secp256k15.secp256k1.getPublicKey(keyBytes, compressed);
  const publicKey = bytesToHex(publicKeyBytes);
  const keyHash = await hash160(publicKeyBytes);
  let finalAddress;
  if (address !== void 0 && address !== null) {
    if (!await pubKeyMatchesAddress(publicKeyBytes, address, net)) {
      throw new DepinProtocolError("address does not correspond to this public key");
    }
    finalAddress = address;
  } else {
    if (!["legacy", "ecdsa"].includes(addressType)) throw new DepinProtocolError("Unsupported address type");
    finalAddress = addressType === "ecdsa" ? encodeEcdsaAddress(publicKeyBytes, net) : await base58CheckEncode(P2PKH_PREFIX[net], keyHash);
  }
  const identity = {
    address: finalAddress,
    addressType: finalAddress.startsWith("nq1") || finalAddress.startsWith("tnq1") ? "ecdsa" : "legacy",
    publicKey,
    network: net,
    signMessage: (preimage) => signRecoverableMessage(preimage, bytesToHex(keyBytes), { address: finalAddress, compressed }),
    signDigest: (digest) => {
      if (!(digest instanceof Uint8Array) || digest.length !== 32) {
        throw new DepinProtocolError("signDigest expects a 32-byte digest");
      }
      return import_secp256k15.secp256k1.sign(digest, keyBytes).toDERRawBytes();
    },
    openReply: async (encryptedHex, context) => {
      let message;
      try {
        message = deserializeEciesMessage(hexToBytes(encryptedHex));
      } catch (e) {
        throw new DepinReplyDecryptionError("envelope does not deserialize", e);
      }
      return eciesDecrypt(message, keyBytes, context, finalAddress);
    }
  };
  return receive ? attachReceiveKeys(identity, receive, network, expectedNetworkHash) : identity;
}
function createPqIdentity({ pqSeed, pqSecretKey, pqPublicKey, network, address, privateKey }) {
  if (privateKey !== void 0) throw new DepinProtocolError("A PQ identity takes pqSeed or pqSecretKey/pqPublicKey, not privateKey");
  const net = normalizeNetwork(network);
  let secretKey, publicKey;
  if (pqSeed !== void 0) {
    if (pqSecretKey !== void 0 || pqPublicKey !== void 0) throw new DepinProtocolError("Give pqSeed or pqSecretKey/pqPublicKey, not both");
    const seed = toBytes(pqSeed, "pqSeed");
    if (seed.length !== 32) throw new DepinProtocolError("pqSeed must be 32 bytes");
    ({ secretKey, publicKey } = import_ml_dsa2.ml_dsa44.keygen(seed));
  } else {
    if (pqSecretKey === void 0 || pqPublicKey === void 0) throw new DepinProtocolError("pqSeed or pqSecretKey and pqPublicKey are required");
    secretKey = toBytes(pqSecretKey, "pqSecretKey").slice();
    publicKey = serializePqPublicKey(toBytes(pqPublicKey, "pqPublicKey")).slice(1);
    if (secretKey.length !== 2560) throw new DepinProtocolError("pqSecretKey must be 2560 bytes");
    if (!timingSafeEqual(secretKey.subarray(0, 32), publicKey.subarray(0, 32)) || !timingSafeEqual(secretKey.subarray(64, 128), (0, import_sha3.shake256)(publicKey, { dkLen: 64 })))
      throw new DepinProtocolError("pqSecretKey does not match pqPublicKey");
  }
  const derived = encodePqAddress(publicKey, net);
  if (address !== void 0 && address !== null && address !== derived) throw new DepinProtocolError("address is not the strict PQ address of this key");
  return {
    address: derived,
    addressType: "pq",
    publicKey: bytesToHex(publicKey),
    network: net,
    signMessage: (text2) => signPqMessage(text2, secretKey, publicKey, derived)
  };
}
function assertIdentityCapabilities(identity, capabilities) {
  if (!identity || typeof identity !== "object") {
    throw new DepinCapabilityError("identity object is required");
  }
  if (typeof identity.address !== "string" || identity.address.length === 0) {
    throw new DepinCapabilityError("identity.address is required");
  }
  for (const capability of capabilities) {
    if (typeof identity[capability] !== "function") {
      throw new DepinCapabilityError("identity is missing the " + capability + " capability required by this flow");
    }
  }
  if (capabilities.includes("decapsulate") && (typeof identity.kemPublicKey !== "string" || !/^[0-9a-f]{2368}$/.test(identity.kemPublicKey))) {
    throw new DepinCapabilityError("identity.kemPublicKey (hex ML-KEM-768 key) is required by this flow");
  }
}

// src/depin-client.js
var import_lossless_json2 = require("lossless-json");
var import_sha25612 = require("@noble/hashes/sha256");
var AUTHENTICATED_METHODS = ["depinchallenge", "depinreceivemsg", "depinreceiveseq", "depinclearmsg", "depinsubmitmsg"];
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
  if (value === null || typeof value !== "object") return value;
  return Object.freeze(
    Array.isArray(value) ? value.map(frozenCopy) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, frozenCopy(item)]))
  );
}
function assertRpc(rpc) {
  if (typeof rpc?.call !== "function") throw new DepinProtocolError("rpc.call is required");
}
function unsupportedProtocolHint(error) {
  const data = error?.data ?? error?.error?.data;
  if (!data || String(data.depin_error) !== "unsupported_protocol") return null;
  const expected = Number(String(data.expected_protocol));
  return expected === 6 || expected === 7 ? expected : null;
}
function pinnedProtocol(trust) {
  if (trust?.mode === "pinned") return trust.pin?.protocol === 7 || trust.pin?.poolAddress ? 7 : 6;
  if (trust?.mode === "key") return 6;
  if (trust?.mode === "address") return 7;
  return null;
}
async function bootstrap(protocol, { rpc, serviceId, trust, network, expectedNetworkHash, timestampMs, requestId }) {
  if (protocol === 7) {
    const request2 = createDepinRpcRequestPQ({ method: "depingetmsginfo", timestampMs, requestId });
    const reply2 = await rpc.call("depingetmsginfo", [frozenCopy(request2)]);
    const requestHash = depinRequestHashPQ("depingetmsginfo", request2);
    return decodeDepinPoolInfoPQ({ reply: reply2, request: request2, requestHash, trust, serviceId, network, expectedNetworkHash });
  }
  const request = createDepinRpcRequest({ method: "depingetmsginfo", timestampMs, requestId });
  const reply = await rpc.call("depingetmsginfo", [frozenCopy(request)]);
  return decodeDepinPoolInfo({ reply, request, trust, serviceId, network, expectedNetworkHash });
}
async function getDepinPoolInfo(params) {
  assertRpc(params.rpc);
  const protocol = params.protocol ?? pinnedProtocol(params.trust) ?? "auto";
  if (protocol !== 6 && protocol !== 7 && protocol !== "auto") throw new DepinProtocolError("protocol must be 6, 7 or auto");
  const first = protocol === "auto" ? 6 : protocol;
  try {
    return await bootstrap(first, params);
  } catch (error) {
    const hint = unsupportedProtocolHint(error);
    if (hint === null || hint === first) throw error;
    if (protocol === "auto") return bootstrap(hint, params);
    if (params.trust?.mode === "pinned" || params.trust?.mode === "key" || params.trust?.mode === "address")
      throw new PoolPinMismatchError("The pool now serves protocol " + hint + "; a new pin confirmed by the user is required", error);
    throw error;
  }
}
async function callDepinRpc(params) {
  if (isPqContext(params.context)) return callDepinRpcPQ(params);
  const { rpc, context, method, identity, token, address, challenge = "", args = {}, timestampMs, requestId } = params;
  assertRpc(rpc);
  if (!context) throw new DepinProtocolError("Verified pool context is required for RPC 6");
  const privateCall = ["depinchallenge", "depinreceivemsg", "depinreceiveseq", "depinclearmsg", "depinsubmitmsg"].includes(method) || method === "depinlistsections" && !!identity;
  if (privateCall) assertIdentityCapabilities(identity, ["signMessage", "openReply"]);
  const request = createDepinRpcRequest({
    method,
    context,
    token,
    address: privateCall ? identity.address : address ?? "",
    challenge,
    args,
    timestampMs: timestampMs ?? Date.now() + (context.clockOffsetMs ?? 0),
    requestId
  });
  if (privateCall) {
    const preimage = buildDepinRpcRequestPreimage({ method, request });
    request.signature = await identity.signMessage(preimage, {
      kind: "rpc",
      method,
      request: frozenCopy(request),
      requestHash: depinRequestHash(method, request)
    });
    const recovered = recoverPublicKeyFromMessage(preimage, request.signature, identity.address);
    if (!await pubKeyMatchesAddress(parsePublicKey(recovered).bytes, identity.address))
      throw new DepinProtocolError("signMessage returned a signature for another address/domain");
  }
  const reply = await rpc.call(method, [frozenCopy(request)]);
  const verified = verifyDepinReply({ reply, method, request, poolPublicKey: context.pool_pubkey });
  const servedContext = Object.freeze({ ...verified.context, clockOffsetMs: context.clockOffsetMs ?? 0 });
  const body = privateCall ? await openBoundReply(verified, identity.openReply) : decodePlainReply(verified);
  if (body?.error) throw new DepinRpcError(body.error, servedContext);
  return { body, context: servedContext, membershipChanged: servedContext.membership_revision !== context.membership_revision };
}
async function decodeDepinRecipientDirectory(body, { token, poolRoot, network, requireComplete = true }) {
  if (!body || body.token !== token || body.stop_at !== poolRoot || typeof body.truncated !== "boolean" || requireComplete && body.truncated || !Array.isArray(body.recipients) || !Array.isArray(body.ancestors) || body.ancestors[0] !== token || body.recipients.length > 1e4)
    throw new DepinProtocolError("Recipient directory is incomplete or has a different scope");
  if (body.returned != null && body.returned !== body.recipients.length) throw new DepinProtocolError("Recipient count mismatch");
  const recipients = /* @__PURE__ */ new Map();
  for (const entry of body.recipients) {
    if (typeof entry?.address !== "string" || typeof entry?.pubkey !== "string") throw new DepinProtocolError("Malformed recipient");
    const key = parsePublicKey(entry.pubkey);
    if (!await pubKeyMatchesAddress(key.bytes, entry.address, network))
      throw new DepinProtocolError("Recipient pubkey does not match its address");
    const id = (await decodeDepinAddress(entry.address, network)).recipientId;
    if (!recipients.has(id)) recipients.set(id, { address: entry.address, publicKey: bytesToHex(key.bytes) });
  }
  return [...recipients.values()];
}
async function decodeDepinRecipients(body, { token, poolRoot, maxRecipients, senderPubKey, senderAddress, network, selectedAddresses }) {
  if (!Number.isInteger(maxRecipients) || maxRecipients < 1 || maxRecipients > 50) throw new DepinProtocolError("Invalid recipient budget");
  if (selectedAddresses !== void 0 && (!Array.isArray(selectedAddresses) || !selectedAddresses.length || selectedAddresses.length > maxRecipients || selectedAddresses.some((a) => typeof a !== "string")))
    throw new DepinProtocolError("Invalid selected addresses");
  const available = await decodeDepinRecipientDirectory(body, {
    token,
    poolRoot,
    network,
    requireComplete: selectedAddresses === void 0
  });
  const selected = selectedAddresses === void 0 ? available : selectedAddresses.map((address) => {
    const entry = available.find((r) => r.address === address);
    if (!entry) throw new DepinProtocolError("Selected address is not an eligible recipient: " + address);
    return entry;
  });
  const recipients = /* @__PURE__ */ new Map();
  for (const entry of selected) recipients.set((await decodeDepinAddress(entry.address, network)).recipientId, entry);
  if (!senderAddress) throw new DepinProtocolError("senderAddress is required to preserve exact recipient identity");
  if (!await pubKeyMatchesAddress(parsePublicKey(senderPubKey).bytes, senderAddress, network))
    throw new DepinProtocolError("Sender key/address mismatch");
  const senderId = (await decodeDepinAddress(senderAddress, network)).recipientId;
  const senderIncludedInHolders = recipients.has(senderId);
  const finalCount = recipients.size + (senderIncludedInHolders ? 0 : 1);
  if (finalCount > maxRecipients) throw new DepinProtocolError("Final recipient map exceeds pool limit");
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
      restrictedComplete: body.skipped_restricted_complete ?? null
    }
  };
}
async function resolveDepinRecipients(params) {
  if (isPqContext(params.context)) return resolveDepinRecipientsPQ(params);
  if (!Number.isInteger(params.maxRecipients) || params.maxRecipients < 1 || params.maxRecipients > 50)
    throw new DepinProtocolError("Invalid pool recipient limit");
  const { body, context, membershipChanged } = await callDepinRpc({
    ...params,
    method: "depingetancestorrecipients",
    args: {
      max_results: params.selectedAddresses ? 1e4 : params.maxRecipients + 1,
      stop_at: params.poolRoot ?? params.context?.pool_root
    }
  });
  const resolution = await decodeDepinRecipients(body, params);
  return { ...resolution, body, context, membershipChanged };
}
async function buildDepinMessageForPool(params) {
  if (isPqContext(params.context)) return buildDepinMessageForPoolPQ(params);
  const { identity, rpc, context, ...buildParams } = params;
  let senderPubKey = params.senderPubKey, senderAddress = params.senderAddress;
  if (identity) {
    assertIdentityCapabilities(identity, ["signDigest"]);
    if (params.privateKey !== void 0) throw new DepinProtocolError("Provide identity or privateKey, not both");
    if (senderAddress && senderAddress !== identity.address) throw new DepinProtocolError("Sender identity mismatch");
    senderAddress = identity.address;
    senderPubKey = identity.publicKey;
    if (!await pubKeyMatchesAddress(parsePublicKey(senderPubKey).bytes, senderAddress, params.network))
      throw new DepinProtocolError("Identity key/address mismatch");
  }
  const resolution = await resolveDepinRecipients({ ...params, senderPubKey, senderAddress });
  const fields = { ...buildParams, expectedNetworkHash: context.network, senderPubKey, senderAddress, recipientPubKeys: resolution.recipientPubKeys };
  let built;
  if (identity) {
    const preimage = await buildDepinPreimage(fields);
    const signature = await identity.signDigest(preimage.messageDigest.slice(), {
      kind: "message",
      expectedNetworkHash: context.network,
      token: params.token,
      senderAddress,
      timestamp: params.timestamp,
      messageType: preimage.messageTypeByte,
      encryptedPayloadHex: preimage.encryptedPayloadHex
    });
    built = await assembleDepinMessage({ ...fields, encryptedPayloadHex: preimage.encryptedPayloadHex }, signature);
    const verification = await verifyDepinReceivedMessage(await parseDepinMessage(built.hex, fields), { network: params.network, expectedNetworkHash: context.network, senderPubKey });
    if (!verification.signatureValid) throw new DepinProtocolError("signDigest returned an invalid message signature");
    built.recipientCount = preimage.recipientCount;
  } else built = await buildDepinMessage(fields);
  return { ...built, resolution, context: resolution.context };
}
function decodeChallengeResult(body, type) {
  if (!/^[0-9a-f]{64}$/.test(body?.challenge) || body.type !== type || !Number.isInteger(body.expires_in) || body.expires_in <= 0)
    throw new DepinProtocolError("Invalid challenge reply");
  return { challenge: body.challenge, expiresIn: body.expires_in, type };
}
async function requestDepinChallenge(params) {
  const type = params.type ?? "receive";
  const { body, context } = await callDepinRpc({ ...params, method: "depinchallenge", args: { type } });
  return { ...decodeChallengeResult(body, type), context };
}
function pqOpenerOf(identity) {
  return typeof identity?.decapsulate !== "function" && typeof identity?.openPayload === "function" ? "openPayload" : "decapsulate";
}
async function receiveDepinMessages(params) {
  if (isPqContext(params.context)) assertIdentityCapabilities(params.identity, ["signMessage", pqOpenerOf(params.identity)]);
  const sequence = params.mode !== "timestamp";
  const method = sequence ? "depinreceiveseq" : "depinreceivemsg";
  const args = sequence ? {
    cursor: params.cursor ?? null,
    limit: params.limit ?? 100,
    from_timestamp: params.fromTimestamp ?? params.cursor?.from_timestamp ?? 0
  } : { timestamp: params.timestamp ?? 0, after_hash: params.afterHash ?? "", limit: params.limit ?? 100 };
  const { body, context, membershipChanged } = await callDepinRpc({ ...params, method, args });
  if (sequence) {
    if (!body.cursor || typeof body.has_more !== "boolean") throw new DepinProtocolError("Sequence reply missing cursor");
    const cursorRequest = { ...params, method, context, address: params.identity.address, args: { ...args, cursor: body.cursor } };
    if (isPqContext(context)) createDepinRpcRequestPQ({ ...cursorRequest, outerHash: "01".repeat(32) });
    else depinRequestBytes(method, createDepinRpcRequest(cursorRequest));
    if (params.cursor && (body.cursor.stream_id !== params.cursor.stream_id || BigInt(body.cursor.after_seq) < BigInt(params.cursor.after_seq)))
      throw new DepinProtocolError("Sequence cursor changed stream or regressed");
    let previous = BigInt(params.cursor?.after_seq ?? 0);
    for (const item of body.messages ?? []) {
      if (typeof item.sequence !== "bigint" && !Number.isSafeInteger(item.sequence) || BigInt(item.sequence) <= previous || BigInt(item.sequence) > BigInt(body.cursor.after_seq))
        throw new DepinProtocolError("Invalid message admission sequence");
      previous = BigInt(item.sequence);
    }
  }
  const delivered = Array.isArray(body) ? body : body.messages;
  const pq = isPqContext(context);
  if (!Array.isArray(delivered)) throw new DepinProtocolError("Invalid message list");
  if (!pq && delivered.some((message) => typeof message?.sender_pubkey_hex !== "string" || !message.sender_pubkey_hex))
    throw new DepinProtocolError("RPC 6 messages must include sender_pubkey_hex");
  const decoded = await decodeDepinReceiveResponse(body, {
    network: params.network,
    expectedNetworkHash: context.network,
    ...pq ? pqOpenerOf(params.identity) === "decapsulate" ? { receiver: params.identity } : { openPayload: (bytes, envelopeContext, header) => params.identity.openPayload(bytes, envelopeContext, header) } : { openPayload: (bytes, envelopeContext) => params.identity.openReply(bytesToHex(bytes), envelopeContext) },
    requestedToken: params.requestedToken ?? params.token,
    resolveSenderPubKey: params.resolveSenderPubKey,
    limits: params.limits
  });
  if (pq) {
    for (const entry of decoded.messages) if (entry.ok && entry.format !== 4) Object.assign(entry, { ok: false, plaintext: null, reason: "A PQ pool serves format 4 only" });
  }
  return { ...decoded, cursor: sequence ? Object.freeze({ ...body.cursor }) : null, context, membershipChanged, raw: body };
}
async function listDepinSectionsPublic(params) {
  const result = await callDepinRpc({ ...params, method: "depinlistsections" });
  if (!Array.isArray(result.body?.sections)) throw new DepinProtocolError("Invalid section list");
  return { ...result.body, context: result.context };
}
async function listDepinSectionsPrivate(params) {
  const result = await callDepinRpc({ ...params, token: params.scope, method: "depinlistsections" });
  if (!Array.isArray(result.body?.sections)) throw new DepinProtocolError("Invalid section list");
  return {
    ...result.body,
    nextChallenge: result.body.next_challenge ?? null,
    nextExpiresIn: result.body.next_expires_in ?? null,
    context: result.context
  };
}
async function clearDepinMessages(params) {
  const args = typeof params.mode === "number" || typeof params.mode === "bigint" ? { mode: "hours", hours: params.mode } : { mode: params.mode ?? "expired" };
  const result = await callDepinRpc({ ...params, token: params.scope || params.context?.pool_root, method: "depinclearmsg", args });
  return { ...result.body, context: result.context };
}
function decodeSubmitResult(body) {
  if (body?.result !== "success" || !/^[0-9a-f]{64}$/.test(body.hash)) throw new DepinProtocolError("Submit did not confirm success");
  return body;
}
async function submitDepinMessage(params) {
  if (isPqContext(params.context)) return submitDepinMessagePQ(params);
  if (!params.context) throw new DepinProtocolError("Verified pool context is required for RPC 6");
  assertIdentityCapabilities(params.identity, ["signMessage", "openReply"]);
  const parsed = await parseDepinMessage(params.messageHex, { expectedNetworkHash: params.context.network });
  if (parsed.senderAddress !== params.identity.address) throw new DepinProtocolError("Message sender identity mismatch");
  const envelope = await wrapMessageForServer(params.messageHex, params.context?.pool_pubkey, params.identity.address, params.context.network);
  const { body, context } = await callDepinRpc({ ...params, token: "", method: "depinsubmitmsg", args: { encrypted: envelope.encrypted } });
  return { ...decodeSubmitResult(body), context };
}
function encapsulateDepinRequest(method, context) {
  const { kemCiphertext, sharedSecret } = mlKemEncapsulate(context.transport_kem_pubkey);
  const outer = depinOuterHash(method, context, kemCiphertext);
  const keys2 = depinTransportKeys(sharedSecret, outer);
  sharedSecret.fill(0);
  return { kemCiphertext, outerHash: bytesToHex(outer), ...keys2 };
}
function sealDepinRpcRequest(encapsulation, context, request) {
  const inner = new TextEncoder().encode((0, import_lossless_json2.stringify)(request));
  return {
    protocol: 7,
    network: context.network,
    pool_address: context.pool_address,
    instance_id: context.instance_id,
    transport_key_id: context.transport_key_id,
    kem_ct: bytesToHex(encapsulation.kemCiphertext),
    sealed: bytesToHex(gcmSeal(encapsulation.requestKey, inner, hexToBytes(encapsulation.outerHash)))
  };
}
async function callDepinRpcPQ({ rpc, context, method, identity, token, address, challenge = "", args = {}, timestampMs, requestId }) {
  assertRpc(rpc);
  if (!context?.transport_kem_pubkey) throw new DepinProtocolError("A verified RPC 7 context (getDepinPoolInfo) is required");
  const privateCall = AUTHENTICATED_METHODS.includes(method) || method === "depinlistsections" && !!identity;
  if (privateCall) assertIdentityCapabilities(identity, ["signMessage"]);
  const encapsulation = privateCall ? encapsulateDepinRequest(method, context) : null;
  const request = createDepinRpcRequestPQ({
    method,
    context,
    token,
    address: privateCall ? identity.address : address ?? "",
    challenge,
    args,
    outerHash: encapsulation ? encapsulation.outerHash : ZERO,
    timestampMs: timestampMs ?? Date.now() + (context.clockOffsetMs ?? 0),
    requestId
  });
  const requestHash = depinRequestHashPQ(method, request);
  if (privateCall) {
    const preimage = "DEPIN-RPC-REQUEST-v7|" + requestHash;
    request.signature = await identity.signMessage(preimage, {
      kind: "rpc",
      protocol: 7,
      method,
      request: frozenCopy(request),
      requestHash
    });
    if (typeof request.signature !== "string" || !await verifyDepinAddressMessage(preimage, request.signature, identity.address))
      throw new DepinProtocolError("signMessage returned a signature for another address/domain");
    depinRequestBytesPQ(method, request);
  }
  const reply = await rpc.call(method, [privateCall ? sealDepinRpcRequest(encapsulation, context, request) : frozenCopy(request)]);
  const verified = await verifyDepinReplyPQ({
    reply,
    method,
    request,
    requestHash,
    outerHash: encapsulation ? encapsulation.outerHash : ZERO,
    responseKey: encapsulation ? encapsulation.responseKey : null,
    poolAddress: context.pool_address,
    transportKeyId: context.transport_key_id
  });
  const servedContext = Object.freeze({
    ...verified.context,
    transport_kem_pubkey: context.transport_kem_pubkey,
    clockOffsetMs: context.clockOffsetMs ?? 0
  });
  const body = verified.body;
  if (body?.error) throw new DepinRpcError(body.error, servedContext);
  return { body, context: servedContext, membershipChanged: servedContext.membership_revision !== context.membership_revision };
}
function decodeKemKey(record) {
  if (!record || record.suite !== DEPIN_KEM_SUITE_NAME || typeof record.pubkey !== "string" || !/^[0-9a-f]{2368}$/.test(record.pubkey) || !checkMlKemPublicKey(record.pubkey) || bytesToHex((0, import_sha25612.sha256)(hexToBytes(record.pubkey))) !== record.key_id || !Number.isInteger(record.height) || record.height < 0 || !/^[0-9a-f]{64}$/.test(record.blockhash) || !/^[0-9a-f]{64}$/.test(record.txid))
    throw new DepinProtocolError("Invalid ML-KEM-768 registration record");
  return Object.freeze({
    suite: record.suite,
    publicKey: record.pubkey,
    keyId: record.key_id,
    height: record.height,
    blockhash: record.blockhash,
    txid: record.txid
  });
}
function decodeDepinKemKeys(body, addresses) {
  if (!Array.isArray(body?.keys) || body.keys.length !== addresses.length) throw new DepinProtocolError("Invalid depingetkemkeys reply");
  return body.keys.map((entry, i) => {
    if (entry?.address !== addresses[i] || !Object.prototype.hasOwnProperty.call(entry, "kem_key"))
      throw new DepinProtocolError("depingetkemkeys reply does not match the addresses asked for");
    return { address: entry.address, kemKey: entry.kem_key === null ? null : decodeKemKey(entry.kem_key) };
  });
}
async function getDepinKemKeys({ rpc, context, addresses, timestampMs }) {
  if (!isPqContext(context)) throw new DepinProtocolError("depingetkemkeys is a method of protocol 7");
  if (!Array.isArray(addresses) || addresses.length === 0 || addresses.some((a) => typeof a !== "string"))
    throw new DepinProtocolError("addresses must be a non-empty array of addresses");
  const out = [];
  for (let i = 0; i < addresses.length; i += 50) {
    const batch = addresses.slice(i, i + 50);
    const { body } = await callDepinRpcPQ({ rpc, context, method: "depingetkemkeys", args: { addresses: batch }, timestampMs });
    out.push(...decodeDepinKemKeys(body, batch));
  }
  return out;
}
async function decodeDepinRecipientDirectoryPQ(body, { token, poolRoot, network, requireComplete = true }) {
  if (!body || body.token !== token || body.stop_at !== poolRoot || typeof body.truncated !== "boolean" || requireComplete && body.truncated || !Array.isArray(body.recipients) || !Array.isArray(body.ancestors) || body.ancestors[0] !== token || body.recipients.length > 1e4)
    throw new DepinProtocolError("Recipient directory is incomplete or has a different scope");
  if (body.returned != null && body.returned !== body.recipients.length) throw new DepinProtocolError("Recipient count mismatch");
  const recipients = /* @__PURE__ */ new Map();
  for (const entry of body.recipients) {
    if (typeof entry?.address !== "string" || typeof entry?.key_id !== "string" || !/^[0-9a-f]{64}$/.test(entry.key_id))
      throw new DepinProtocolError("Malformed recipient");
    const id = bytesToHex(await depinDestinationId(entry.address, network));
    if (!recipients.has(id)) recipients.set(id, { address: entry.address, keyId: entry.key_id, destId: id });
  }
  return [...recipients.values()];
}
async function resolveDepinRecipientsPQ(params) {
  const { maxRecipients, selectedAddresses, senderAddress, network, verifyKemKey } = params;
  if (!Number.isInteger(maxRecipients) || maxRecipients < 1 || maxRecipients > 50) throw new DepinProtocolError("Invalid pool recipient limit");
  if (selectedAddresses !== void 0 && (!Array.isArray(selectedAddresses) || !selectedAddresses.length || selectedAddresses.length > maxRecipients || selectedAddresses.some((a) => typeof a !== "string")))
    throw new DepinProtocolError("Invalid selected addresses");
  if (!senderAddress) throw new DepinProtocolError("senderAddress is required to preserve exact recipient identity");
  const poolRoot = params.poolRoot ?? params.context.pool_root;
  const { body, context, membershipChanged } = await callDepinRpcPQ({
    ...params,
    identity: void 0,
    address: "",
    method: "depingetancestorrecipients",
    args: { max_results: selectedAddresses ? 1e4 : maxRecipients + 1, stop_at: poolRoot }
  });
  const available = await decodeDepinRecipientDirectoryPQ(body, {
    token: params.token,
    poolRoot,
    network,
    requireComplete: selectedAddresses === void 0
  });
  const selected = selectedAddresses === void 0 ? available : selectedAddresses.map((address) => {
    const entry = available.find((r) => r.address === address);
    if (!entry) throw new DepinProtocolError("Selected address is not an eligible recipient: " + address);
    return entry;
  });
  const senderId = bytesToHex(await depinDestinationId(senderAddress, network));
  const byId = new Map(selected.map((entry) => [entry.destId, entry]));
  const senderIncludedInHolders = byId.has(senderId);
  const asked = [...byId.values()].map((entry) => entry.address);
  if (!senderIncludedInHolders) asked.push(senderAddress);
  const keys2 = await getDepinKemKeys({ rpc: params.rpc, context: params.context, addresses: asked });
  const recipients = [];
  let senderIncluded = senderIncludedInHolders;
  for (const { address, kemKey } of keys2) {
    const entry = [...byId.values()].find((r) => r.address === address);
    if (!entry) {
      if (kemKey === null) continue;
      senderIncluded = true;
    } else if (kemKey === null || kemKey.keyId !== entry.keyId)
      throw new DepinProtocolError("The pool directory and depingetkemkeys disagree for " + address);
    if (typeof verifyKemKey === "function" && !await verifyKemKey(address, kemKey))
      throw new DepinProtocolError("Reception key rejected by verifyKemKey for " + address);
    recipients.push({ address, kemPublicKey: kemKey.publicKey, keyId: kemKey.keyId });
  }
  if (recipients.length > maxRecipients) throw new DepinProtocolError("Final recipient map exceeds pool limit");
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
      restrictedComplete: body.skipped_restricted_complete ?? null
    },
    body,
    context,
    membershipChanged
  };
}
async function buildDepinMessageForPoolPQ(params) {
  const { identity, context } = params;
  assertIdentityCapabilities(identity, ["signMessage"]);
  if (params.privateKey !== void 0) throw new DepinProtocolError("The PQ mode signs with identity.signMessage");
  if (params.senderAddress && params.senderAddress !== identity.address) throw new DepinProtocolError("Sender identity mismatch");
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
    maxRecipients: params.maxRecipients
  });
  return { ...built, resolution, context: resolution.context };
}
async function submitDepinMessagePQ(params) {
  assertIdentityCapabilities(params.identity, ["signMessage"]);
  const parsed = await parseDepinMessage(params.messageHex, { expectedNetworkHash: params.context.network });
  if (parsed.format !== 4) throw new DepinProtocolError("A PQ pool takes envelope format 4 only");
  if (parsed.senderAddress !== params.identity.address) throw new DepinProtocolError("Message sender identity mismatch");
  const message = normalizeHex(params.messageHex);
  const { body, context } = await callDepinRpcPQ({ ...params, token: "", method: "depinsubmitmsg", args: { message } });
  return { ...decodeSubmitResult(body), context };
}

// src/index.js
var pqApi = {
  DEPIN_RPC_PROTOCOL_PQ,
  DEPIN_RPC_PROTOCOLS,
  DEPIN_ENVELOPE_FORMAT_PQ,
  DEPIN_KEM_SUITE_NAME,
  ML_KEM_768,
  MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ,
  MAX_DEPIN_SIGNATURE_BYTES_PQ,
  depinRequestBytesPQ,
  depinRequestHashPQ,
  depinRequestKindPQ,
  buildDepinRpcRequestPreimagePQ,
  buildDepinRpcResponsePreimagePQ,
  createDepinRpcRequestPQ,
  depinOuterHash,
  depinTransportKeys,
  encapsulateDepinRequest,
  sealDepinRpcRequest,
  verifyDepinReplyPQ,
  decodeDepinPoolInfoPQ,
  poolAddressFingerprint,
  callDepinRpcPQ,
  getDepinKemKeys,
  decodeDepinKemKeys,
  decodeDepinRecipientDirectoryPQ,
  resolveDepinRecipientsPQ,
  depinEnvelopeWireLimitPQ,
  depinMessageContextPQ,
  sealDepinEnvelopePQ,
  parseDepinEnvelopePQ,
  openDepinEnvelopePQ,
  buildDepinMessagePQ,
  depinMessageDigestPQ,
  depinMessageSigningTextPQ,
  checkMlKemPublicKey,
  mlKemKeyId,
  mlKemEncapsulate,
  mlKemDecapsulate,
  hkdfSha512,
  bip39Seed,
  deriveDepinReceiveKeys,
  buildNkemScript,
  parseNkemScript,
  decodeStrictPqAddress,
  depinDestinationId,
  strictPqCommitment,
  encodePqAddress,
  signPqMessage,
  verifyDepinAddressMessage
};
if (typeof globalThis !== "undefined") {
  globalThis.neuraiDepinMsg = {
    ...pqApi,
    pubKeyMatchesAddress,
    decodeDepinAddress,
    encodeEcdsaAddress,
    strictEcdsaCommitment,
    DEPIN_RPC_PROTOCOL,
    depinRequestBytes,
    depinRequestHash,
    createDepinRpcRequest,
    buildDepinRpcRequestPreimage,
    buildDepinRpcResponsePreimage,
    buildDepinMessage,
    buildDepinPreimage,
    assembleDepinMessage,
    isDepinTokenInScope,
    validateDepinSectionToken,
    getDepinTokenAncestors,
    parseDepinMessage,
    verifyDepinReceivedMessage,
    decodeDepinReceiveResponse,
    decryptDepinReceivedMessage,
    validateAndDecryptDepinMessage,
    decryptDepinReceiveEncryptedPayload,
    NEURAI_MESSAGE_MAGIC,
    neuraiSignedMessageHash,
    signRecoverableMessage,
    recoverPublicKeyFromMessage,
    verifyRecoverableMessage,
    decodeWIF,
    buildDepinRequestPreimage,
    buildDepinGetPreimage,
    buildDepinClearPreimage,
    isVerifiedDepinReply,
    buildDepinReplyPreimage,
    verifyDepinReply,
    decodePlainReply,
    openBoundReply,
    decodeDepinPoolInfo,
    poolKeyFingerprint,
    createSoftwareIdentity,
    assertIdentityCapabilities,
    callDepinRpc,
    getDepinPoolInfo,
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
    messageContext,
    transportContext,
    wrapMessageForServer,
    unwrapMessageFromServer,
    DepinRpcError,
    DepinError,
    DepinProtocolError,
    DepinReplyAuthenticationError,
    DepinReplyDecryptionError,
    PoolPinMismatchError,
    DepinCapabilityError,
    wifToHex,
    isWIF,
    MAX_DEPIN_RECIPIENTS,
    MAX_DEPIN_MESSAGE_SIZE,
    DEPIN_RECEIVE_MAX_LIMIT,
    MAX_DEPIN_TOKEN_LENGTH,
    utils: {
      hexToBytes,
      bytesToHex,
      normalizeHex,
      concatBytes,
      timingSafeEqual,
      sha256,
      doubleSha256,
      ripemd160,
      hash160,
      base58Encode,
      base58CheckEncode,
      base58Decode,
      base58CheckDecode,
      base64Encode,
      base64Decode,
      normalizePrivateKeyTo32Bytes,
      parsePublicKey,
      derivePublicKeyForms,
      privateKeyMatchesPublicKey,
      decodeDepinAddress,
      encodeEcdsaAddress,
      strictEcdsaCommitment,
      decodeP2PKHAddress,
      pubKeyMatchesAddress,
      normalizeNetwork,
      P2PKH_PREFIX,
      eciesEncrypt,
      serializeEciesMessage,
      deserializeEciesMessage,
      eciesDecrypt
    }
  };
}
