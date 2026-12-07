/** RPC 6 and RPC 7 binary signing contracts. Never JSON.stringify a signing preimage. */
import { sha256 } from '@noble/hashes/sha256';
import { concatBytes, bytesToHex, hexToBytes } from './bytes.js';
import { parsePublicKey } from './keys.js';
import { randomBytes } from './ecies.js';
import { isDepinTokenInScope } from './scope.js';
import { decodeStrictPqAddress } from './address.js';
import { hkdfSha512 } from './pq-crypto.js';
import { DepinProtocolError } from './errors.js';

const DEPIN_RPC_PROTOCOL = 6;
const DEPIN_RPC_PROTOCOL_PQ = 7;
const DEPIN_RPC_PROTOCOLS = Object.freeze([DEPIN_RPC_PROTOCOL, DEPIN_RPC_PROTOCOL_PQ]);
const MAX_SUBMIT_MESSAGE_BYTES_PQ = 81920;
const MAX_REQUEST_SIGNATURE_CHARS_PQ = 5000;
const ZERO = '00'.repeat(32);
const MAX_I64 = (1n << 63n) - 1n;
function fail(message) {
  throw new DepinProtocolError(message);
}
function keys(value, allowed, required = []) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('Expected object');
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail('Unknown field: ' + key);
  for (const key of required) if (value[key] == null) fail('Required field: ' + key);
}
function ascii(value, maximum = 128) {
  if (typeof value !== 'string' || value.length > maximum || /[^\x20-\x7e]/.test(value)) fail('Invalid ASCII string');
  return value;
}
function hex(value, size, empty = false) {
  if (empty && value === '') return value;
  if (typeof value !== 'string' || value.length !== size * 2 || !/^[0-9a-f]+$/.test(value)) fail('Expected fixed lowercase hex');
  return value;
}
function integer(value, minimum = 0n, maximum = MAX_I64) {
  if (typeof value !== 'bigint' && !Number.isSafeInteger(value)) fail('Expected an exact integer (number or bigint)');
  const n = BigInt(value);
  if (n < minimum || n > maximum) fail('Integer outside allowed range');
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
  if (r?.protocol !== 6) fail('RPC protocol 6 required; no legacy fallback');
  let network = ZERO,
    pool = '',
    root = '',
    instance = ZERO,
    revision = ZERO;
  let token = '',
    address = '',
    nonce = '',
    kind = 0,
    args = new Uint8Array();
  if (method === 'depingetmsginfo') {
    keys(r, ['protocol', 'request_id', 'timestamp_ms'], ['protocol', 'request_id', 'timestamp_ms']);
  } else {
    const fields = [
      'protocol',
      'network',
      'pool_pubkey',
      'pool_root',
      'instance_id',
      'membership_revision',
      'request_id',
      'timestamp_ms',
      'token',
      'address',
      'challenge',
      'args',
      'signature',
    ];
    keys(r, fields, fields);
    network = hex(r.network, 32);
    pool = hex(r.pool_pubkey, 33);
    if (parsePublicKey(pool).bytes.length !== 33) fail('Pool key must be compressed');
    root = ascii(r.pool_root);
    instance = hex(r.instance_id, 32);
    revision = hex(r.membership_revision, 32);
    token = ascii(r.token);
    address = ascii(r.address, 64);
    nonce = hex(r.challenge, 32, true);
    ascii(r.signature, 128);
    ({ kind, args, token } = methodArguments(method, r, { token, address, root, pq: false }));
    if (kind === 0) {
      if (address || nonce || r.signature || (method !== 'depingetancestorrecipients' && token !== root))
        fail('Invalid public authentication fields');
    } else {
      if (!address || (kind >= 2 ? !nonce : nonce !== '')) fail('Invalid private authentication fields');
      if (method !== 'depinsubmitmsg' && !isDepinTokenInScope(token, root)) fail('Token outside pool scope');
    }
  }
  hex(r.request_id, 32);
  integer(r.timestamp_ms);
  return concatBytes(
    text('Neurai/DePIN/RPC/request'),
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
    blob(args),
  );
}

/**
 * Authentication class, argument bytes and effective token of one method
 * (doc/depin-request-signatures.md; protocol 7 adds depingetkemkeys and
 * carries the message itself in depinsubmitmsg).
 */
function methodArguments(method, r, { token, address, root, pq }) {
  let kind = 0,
    args = new Uint8Array();
  {
    const a = r.args;
    keys(a, [
      'type',
      'timestamp',
      'after_hash',
      'limit',
      'cursor',
      'from_timestamp',
      'mode',
      'hours',
      'encrypted',
      'message',
      'addresses',
      'max_results',
      'stop_at',
    ]);
    switch (method) {
      case 'depinchallenge': {
        keys(a, ['type']);
        kind = 1;
        const type = a.type ?? 'receive';
        if (type !== 'receive' && type !== 'admin') fail('Invalid challenge type');
        args = number(type === 'admin' ? 1 : 0, 1);
        break;
      }
      case 'depinreceivemsg':
        keys(a, ['timestamp', 'after_hash', 'limit']);
        kind = 2;
        args = concatBytes(
          number(optionalInt(a, 'timestamp', 0), 8),
          blob(fixed(hex(a.after_hash ?? '', 32, true))),
          number(optionalInt(a, 'limit', 0, 1000n), 8),
        );
        break;
      case 'depinreceiveseq': {
        keys(a, ['cursor', 'limit', 'from_timestamp']);
        kind = 2;
        const from = optionalInt(a, 'from_timestamp', 0),
          c = a.cursor;
        let stream = ZERO,
          after = 0n;
        if (c != null) {
          const fields = ['version', 'stream_id', 'after_seq', 'scope', 'address', 'from_timestamp'];
          keys(c, fields, fields);
          if (integer(c.version) !== 1n || c.scope !== token || c.address !== address || integer(c.from_timestamp) !== from)
            fail('Cursor identity/filter mismatch');
          stream = hex(c.stream_id, 32);
          after = integer(c.after_seq);
        }
        args = concatBytes(
          number(c != null ? 1 : 0, 1),
          fixed(stream),
          number(after, 8),
          number(optionalInt(a, 'limit', 100, 1000n, 1n), 8),
          number(from, 8),
        );
        break;
      }
      case 'depinclearmsg': {
        keys(a, ['mode', 'hours']);
        kind = 3;
        const mode = a.mode ?? 'expired';
        if (!['expired', 'all', 'hours'].includes(mode)) fail('Invalid clear mode');
        if (mode !== 'hours' && a.hours != null) fail('hours requires hours mode');
        if (mode === 'hours' && a.hours == null) fail('hours required');
        const hours = mode === 'hours' ? integer(a.hours, 0n, MAX_I64 / 3600n) : 0n;
        token ||= root;
        args = concatBytes(number(mode === 'hours' ? 2 : mode === 'all' ? 1 : 0, 1), number(hours, 8));
        break;
      }
      case 'depinsubmitmsg':
        if (pq) {
          // Protocol 7: the serialized message itself, inside the sealed request
          keys(a, ['message'], ['message']);
          kind = 1;
          if (token !== '' || typeof a.message !== 'string' || !/^(?:[0-9a-f]{2})+$/.test(a.message) || a.message.length > 2 * MAX_SUBMIT_MESSAGE_BYTES_PQ)
            fail('Invalid submit message');
          args = blob(fixed(a.message));
          break;
        }
        keys(a, ['encrypted'], ['encrypted']);
        kind = 1;
        if (token !== '' || typeof a.encrypted !== 'string' || !/^(?:[0-9a-f]{2})+$/.test(a.encrypted) || a.encrypted.length > 2 * (114 + 32768 + 94))
          fail('Invalid submit envelope');
        args = blob(fixed(a.encrypted));
        break;
      case 'depingetkemkeys': {
        if (!pq) fail('depingetkemkeys is a method of protocol 7');
        keys(a, ['addresses'], ['addresses']);
        const list = a.addresses;
        if (!Array.isArray(list) || list.length < 1 || list.length > 50) fail('addresses must be an array of 1 to 50 addresses');
        args = concatBytes(number(list.length, 4), ...list.map((item) => text(ascii(item, 64))));
        break;
      }
      case 'depingetancestorrecipients':
        keys(a, ['max_results', 'stop_at']);
        args = concatBytes(number(optionalInt(a, 'max_results', 1000, 10000n, 1n), 8), text(ascii(a.stop_at ?? root) || root));
        break;
      case 'depinlistsections':
        keys(a, []);
        kind = address ? 2 : 0;
        break;
      case 'depinpoolstats':
      case 'depinmcpstatus':
        keys(a, []);
        break;
      default:
        fail('Unsupported DePIN RPC method');
    }
  }
  return { kind, args, token };
}
function depinRequestHash(method, request) {
  return bytesToHex(sha256(depinRequestBytes(method, request)));
}
function buildDepinRpcRequestPreimage({ method, request }) {
  return 'DEPIN-RPC-REQUEST-v6|' + depinRequestHash(method, request);
}

function createDepinRpcRequest({
  method,
  context,
  token,
  address = '',
  challenge = '',
  args = {},
  requestId,
  timestampMs,
  clock = Date.now,
}) {
  const request = { protocol: 6, request_id: requestId ?? bytesToHex(randomBytes(32)), timestamp_ms: timestampMs ?? clock() };
  if (method !== 'depingetmsginfo') {
    if (!context) fail('A verified RPC 6 context is required');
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
      signature: '',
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
  if (r.protocol !== 6 || (r.body_kind !== 0 && r.body_kind !== 1)) fail('Invalid RPC 6 response');
  const content = r.body_kind ? r.encrypted : r.body;
  if (typeof content !== 'string' || !/^(?:[0-9a-f]{2})+$/.test(content) || content.length > 2 * (114 + 4194304 + 94 * 50))
    fail('Invalid response body budget/hex');
  const bytes = concatBytes(
    text('Neurai/DePIN/RPC/response'),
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
    blob(fixed(content)),
  );
  return 'DEPIN-RPC-RESPONSE-v6|' + bytesToHex(sha256(bytes));
}

// --- Protocol 7 (Neurai doc/depin-pq-mode.md §6) ----------------------------------

const PQ_REQUEST_FIELDS = [
  'protocol',
  'network',
  'pool_address',
  'pool_root',
  'instance_id',
  'outer_hash',
  'membership_revision',
  'request_id',
  'timestamp_ms',
  'token',
  'address',
  'challenge',
  'args',
  'signature',
];

function poolAddress(value) {
  ascii(value, 90);
  try {
    decodeStrictPqAddress(value);
  } catch {
    fail('pool_address must be a canonical strict PQ address');
  }
  return value;
}

/**
 * R7: the bytes a protocol 7 request signs. The bootstrap uses Z32 for the
 * network, instance, outer hash and membership revision and empty text for
 * the pool address, root, token and address. Validates the request strictly
 * (fields, sizes, method arguments, authentication class).
 */
function depinRequestBytesPQ(method, request) {
  const r = request;
  if (r?.protocol !== DEPIN_RPC_PROTOCOL_PQ) fail('RPC protocol 7 required');
  let network = ZERO,
    pool = '',
    root = '',
    instance = ZERO,
    outer = ZERO,
    revision = ZERO;
  let token = '',
    address = '',
    nonce = '',
    kind = 0,
    args = new Uint8Array();
  if (method === 'depingetmsginfo') {
    keys(r, ['protocol', 'request_id', 'timestamp_ms'], ['protocol', 'request_id', 'timestamp_ms']);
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
    // A PQ signature with its key takes about 4,990 characters of Base64
    ascii(r.signature, MAX_REQUEST_SIGNATURE_CHARS_PQ);
    ({ kind, args, token } = methodArguments(method, r, { token, address, root, pq: true }));
    if (kind === 0) {
      if (address || nonce || r.signature || (method !== 'depingetancestorrecipients' && token !== root))
        fail('Invalid public authentication fields');
      if (outer !== ZERO) fail('A public request has no encapsulation: outer_hash must be zero');
    } else {
      if (!address || (kind >= 2 ? !nonce : nonce !== '')) fail('Invalid private authentication fields');
      if (method !== 'depinsubmitmsg' && !isDepinTokenInScope(token, root)) fail('Token outside pool scope');
      if (outer === ZERO) fail('An authenticated request is bound to its encapsulation: outer_hash required');
    }
  }
  hex(r.request_id, 32);
  integer(r.timestamp_ms);
  return concatBytes(
    text('Neurai/DePIN/RPC/request'),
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
    blob(args),
  );
}
function depinRequestHashPQ(method, request) {
  return bytesToHex(sha256(depinRequestBytesPQ(method, request)));
}
function buildDepinRpcRequestPreimagePQ({ method, request }) {
  return 'DEPIN-RPC-REQUEST-v7|' + depinRequestHashPQ(method, request);
}
/** Authentication class of a protocol 7 request: 0 public, 1 timestamped, 2 read, 3 administration. */
function depinRequestKindPQ(method, request) {
  const bytes = depinRequestBytesPQ(method, request);
  return bytes[4 + 'Neurai/DePIN/RPC/request'.length + 2 + 4 + method.length];
}

/**
 * outer_hash = SHA256( S("Neurai/DePIN/RPC/outer") ‖ U16(7) ‖ S(method) ‖ H(network)
 *                      ‖ S(pool_address) ‖ H(instance_id) ‖ H(transport_key_id) ‖ SHA256(kem_ct) )
 */
function depinOuterHash(method, { network, pool_address, instance_id, transport_key_id }, kemCiphertext) {
  if (!(kemCiphertext instanceof Uint8Array) || kemCiphertext.length !== 1088) fail('kem_ct must be 1088 bytes');
  return sha256(
    concatBytes(
      text('Neurai/DePIN/RPC/outer'),
      number(DEPIN_RPC_PROTOCOL_PQ, 2),
      text(ascii(method)),
      fixed(hex(network, 32)),
      text(poolAddress(pool_address)),
      fixed(hex(instance_id, 32)),
      fixed(hex(transport_key_id, 32)),
      sha256(kemCiphertext),
    ),
  );
}

/** K_req and K_resp: HKDF-SHA512(ss, salt = outer_hash, info = S(label), 32). */
function depinTransportKeys(sharedSecret, outerHash) {
  return {
    requestKey: hkdfSha512(sharedSecret, outerHash, text('Neurai/DePIN/RPC/request-key'), 32),
    responseKey: hkdfSha512(sharedSecret, outerHash, text('Neurai/DePIN/RPC/response-key'), 32),
  };
}

/**
 * A protocol 7 request object under a verified PQ context. `outerHash` is the
 * hex outer_hash of the request's own encapsulation for an authenticated
 * call, and Z32 (the default) for a public one. The signature is left empty.
 */
function createDepinRpcRequestPQ({
  method,
  context,
  token,
  address = '',
  challenge = '',
  args = {},
  outerHash = ZERO,
  requestId,
  timestampMs,
  clock = Date.now,
}) {
  const request = {
    protocol: DEPIN_RPC_PROTOCOL_PQ,
    request_id: requestId ?? bytesToHex(randomBytes(32)),
    timestamp_ms: timestampMs ?? clock(),
  };
  if (method !== 'depingetmsginfo') {
    if (!context || context.protocol !== DEPIN_RPC_PROTOCOL_PQ) fail('A verified RPC 7 context is required');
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
      signature: '',
    });
  }
  depinRequestBytesPQ(method, request);
  return request;
}

const PQ_RESPONSE_FIELDS = [
  'protocol',
  'network',
  'pool_address',
  'pool_root',
  'instance_id',
  'transport_key_id',
  'outer_hash',
  'membership_revision',
  'membership_height',
  'membership_blockhash',
  'request_hash',
  'body_kind',
  'poolsig',
];
const MAX_REPLY_PLAINTEXT = 4 * 1024 * 1024;

/**
 * "DEPIN-RPC-RESPONSE-v7|" ‖ hex(SHA256(Q7)) of a protocol 7 response, after
 * checking its fields and sizes. Q7 uses the response's own request_hash.
 */
function buildDepinRpcResponsePreimagePQ({ method, reply }) {
  const r = reply;
  if (!r || typeof r !== 'object' || Array.isArray(r)) fail('Invalid RPC 7 response');
  if (r.protocol !== DEPIN_RPC_PROTOCOL_PQ || (r.body_kind !== 0 && r.body_kind !== 1)) fail('Invalid RPC 7 response');
  const field = r.body_kind ? 'encrypted' : 'body';
  const fields = [...PQ_RESPONSE_FIELDS, field];
  if (Object.keys(r).length !== fields.length || fields.some((k) => !Object.prototype.hasOwnProperty.call(r, k)))
    fail('Invalid RPC 7 response fields');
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
  if (typeof content !== 'string' || !/^(?:[0-9a-f]{2})+$/.test(content) || content.length > 2 * (MAX_REPLY_PLAINTEXT + 28))
    fail('Invalid response body budget/hex');
  const bytes = concatBytes(
    text('Neurai/DePIN/RPC/response'),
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
    blob(fixed(content)),
  );
  return 'DEPIN-RPC-RESPONSE-v7|' + bytesToHex(sha256(bytes));
}

export {
  DEPIN_RPC_PROTOCOL,
  DEPIN_RPC_PROTOCOL_PQ,
  DEPIN_RPC_PROTOCOLS,
  ZERO as DEPIN_Z32,
  depinRequestBytes,
  depinRequestHash,
  createDepinRpcRequest,
  buildDepinRpcRequestPreimage,
  buildDepinRpcResponsePreimage,
  depinRequestBytesPQ,
  depinRequestHashPQ,
  depinRequestKindPQ,
  buildDepinRpcRequestPreimagePQ,
  depinOuterHash,
  depinTransportKeys,
  createDepinRpcRequestPQ,
  buildDepinRpcResponsePreimagePQ,
};
