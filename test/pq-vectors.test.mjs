/**
 * PQ mode (protocol 7, envelope format 4) against the vectors of the node's
 * independent Python client (fixtures/generate_depin_pq.py): ML-KEM-768,
 * HKDF-SHA512, receive/v1, the format 4 envelope byte for byte, R7 of every
 * method, the outer hash, transport keys, sealing and Q7.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ml_kem768 } from '@noble/post-quantum/ml-kem';
import { sha256 } from '@noble/hashes/sha256';
import * as lib from '../src/index.js';
import { gcmOpen } from '../src/pq-crypto.js';
import { writeCompactSize } from '../src/serialize.js';
import { parseDepinJson } from '../src/json.js';
import { deterministicStream } from './pq-helpers.mjs';

const vectors = parseDepinJson(readFileSync(new URL('./fixtures/depin_pq.json', import.meta.url), 'utf8'));
const hex = lib.bytesToHex;
const bytes = lib.hexToBytes;

test('ML-KEM-768 known answers, implicit rejection and the modulus check', () => {
  const { publicKey, secretKey } = ml_kem768.keygen(Uint8Array.from({ length: 64 }, (_, i) => i));
  assert.equal(hex(sha256(publicKey)), vectors.mlkem.ek_sha256);
  assert.equal(hex(sha256(secretKey)), vectors.mlkem.dk_sha256);
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey, Uint8Array.from({ length: 32 }, (_, i) => 0x80 + i));
  assert.equal(hex(sha256(cipherText)), vectors.mlkem.ct_sha256);
  assert.equal(hex(sharedSecret), vectors.mlkem.ss);
  assert.equal(hex(lib.mlKemDecapsulate(cipherText, secretKey)), vectors.mlkem.ss);
  const bad = cipherText.slice();
  bad[0] ^= 1;
  assert.equal(hex(lib.mlKemDecapsulate(bad, secretKey)), vectors.mlkem.rejected_ss);

  assert.equal(lib.checkMlKemPublicKey(publicKey), true);
  assert.equal(lib.checkMlKemPublicKey(hex(publicKey)), true);
  const high = publicKey.slice();
  high[0] = 0xff;
  high[1] |= 0x0f; // first coefficient 4095 >= q
  assert.equal(lib.checkMlKemPublicKey(high), false);
  const second = publicKey.slice();
  second[1001] = 0xf0 | second[1001];
  second[1002] = 0xff; // a later odd coefficient >= q
  assert.equal(lib.checkMlKemPublicKey(second), false);
  assert.equal(lib.checkMlKemPublicKey(publicKey.slice(0, 1183)), false);
  assert.equal(lib.checkMlKemPublicKey('zz'), false);
  assert.throws(() => lib.mlKemEncapsulate(high), lib.DepinProtocolError);
  assert.equal(lib.mlKemKeyId(publicKey), vectors.mlkem.ek_sha256);
});

test('HKDF-SHA512 and the NKEM registration script', () => {
  const h = vectors.hkdf_sha512;
  assert.equal(hex(lib.hkdfSha512(bytes(h.ikm), bytes(h.salt), bytes(h.info), h.length)), h.okm);
  const { publicKey } = ml_kem768.keygen(new Uint8Array(64).fill(9));
  const script = lib.buildNkemScript(publicKey);
  assert.equal(script.length, 2 * 1194);
  assert.ok(script.startsWith('6a4da6044e4b454d0102'));
  assert.deepEqual(lib.parseNkemScript(script), { suite: 'ML-KEM-768', publicKey: hex(publicKey), keyId: hex(sha256(publicKey)) });
  for (const [at, value] of [[8, 2], [9, 3], [1, 0x4c]]) {
    const other = bytes(script);
    other[at] = value;
    assert.equal(lib.parseNkemScript(other), null, 'byte ' + at);
  }
  assert.equal(lib.parseNkemScript(script.slice(0, -2)), null);
  const high = bytes(script);
  high[10] = 0xff;
  high[11] |= 0x0f;
  assert.equal(lib.parseNkemScript(high), null);
  assert.throws(() => lib.buildNkemScript(high.slice(10)), lib.DepinProtocolError);
});

test('receive/v1: the spec control vector and a strict PQ address', async () => {
  const { mnemonic, cases } = vectors.receive_v1;
  assert.equal(cases[0].key_id, '4e7c3c3b223ce4c4bbb258c4bef05f76fd759096265ec2ca9b923d456f8794be');
  for (const c of cases) {
    const keys = await lib.deriveDepinReceiveKeys({ mnemonic, address: c.address, network: 'test' });
    assert.equal(keys.destId, c.dest_id);
    assert.equal(keys.keyId, c.key_id);
    assert.equal(keys.suite, 'ML-KEM-768');
    assert.match(keys.warning, /12-word mnemonic.*128 bits/);
    assert.equal(hex(sha256(bytes(keys.publicKey))), c.key_id);
    // The same from the BIP39 seed, the explicit genesis, and extra whitespace in the words
    const seed = lib.bip39Seed(mnemonic);
    const again = await lib.deriveDepinReceiveKeys({ bip39Seed: seed, address: c.address, expectedNetworkHash: vectors.genesis });
    assert.equal(again.keyId, c.key_id);
    assert.equal(again.warning, null);
    const spaced = await lib.deriveDepinReceiveKeys({ mnemonic: '  ' + mnemonic.replace(/ /g, '  ') + '\n', address: c.address, network: 'test' });
    assert.equal(spaced.keyId, c.key_id);
  }
  // Another network or passphrase gives another key; regtest needs the genesis
  const other = await lib.deriveDepinReceiveKeys({ mnemonic, passphrase: 'x', address: cases[0].address, network: 'test' });
  assert.notEqual(other.keyId, cases[0].key_id);
  await assert.rejects(lib.deriveDepinReceiveKeys({ mnemonic, address: cases[0].address, network: 'regtest' }), /regtest/);
  await assert.rejects(lib.deriveDepinReceiveKeys({ mnemonic, bip39Seed: lib.bip39Seed(mnemonic), address: cases[0].address, network: 'test' }));
});

test('format 4 envelope: byte for byte with the Python client, and every recipient opens it', async () => {
  const v = vectors.envelope;
  const context = lib.depinMessageContextPQ(
    { token: v.fields.token, senderAddress: v.fields.sender, timestamp: v.fields.timestamp, messageTypeByte: v.fields.type },
    vectors.genesis,
  );
  assert.equal(hex(context), v.context);
  const recipients = v.recipients.map((r) => {
    const { publicKey, secretKey } = ml_kem768.keygen(bytes(r.kem_seed));
    return { destId: r.dest_id, publicKey, secretKey };
  });
  lib._setDepinTestRng(deterministicStream());
  let envelope;
  try {
    envelope = lib.sealDepinEnvelopePQ(new TextEncoder().encode(v.plaintext), recipients, context);
  } finally {
    lib._setDepinTestRng(null);
  }
  assert.equal(hex(envelope), v.envelope);
  const digest = lib.depinMessageDigestPQ(context, envelope);
  assert.equal(hex(digest), v.digest);
  assert.equal(lib.depinMessageSigningTextPQ(digest), v.signing_text);

  for (const r of recipients) {
    const text = await lib.openDepinEnvelopePQ(bytes(v.envelope), r, context);
    assert.equal(new TextDecoder().decode(text), v.plaintext);
    // A device that keeps dk only decapsulates
    const viaDevice = await lib.openDepinEnvelopePQ(
      bytes(v.envelope),
      { destId: r.destId, publicKey: r.publicKey, decapsulate: async (ct) => lib.mlKemDecapsulate(ct, r.secretKey) },
      context,
    );
    assert.equal(new TextDecoder().decode(viaDevice), v.plaintext);
  }
  const outsider = ml_kem768.keygen(new Uint8Array(64).fill(5));
  assert.equal(await lib.openDepinEnvelopePQ(bytes(v.envelope), { destId: '00' + '11'.repeat(20), ...outsider }, context), null);
  // Another key for a listed id, another context, or a changed byte: not authentic, uniformly
  const [first] = recipients;
  await assert.rejects(lib.openDepinEnvelopePQ(bytes(v.envelope), { ...outsider, destId: first.destId }, context), lib.DepinReplyDecryptionError);
  await assert.rejects(lib.openDepinEnvelopePQ(bytes(v.envelope), first, new Uint8Array(32)), lib.DepinReplyDecryptionError);
  const parsed = lib.parseDepinEnvelopePQ(v.envelope);
  assert.ok(parsed.payload.length < 253);
  const payloadAt = 3 + 32 + 1;
  for (const at of [3, payloadAt + 20, v.envelope.length / 2 - 1, v.envelope.length / 2 - 61, v.envelope.length / 2 - 500]) {
    const tampered = bytes(v.envelope);
    tampered[at] ^= 1;
    const owner = recipients.find((r) => r.destId === hex(parsed.entries[2].destId));
    await assert.rejects(lib.openDepinEnvelopePQ(tampered, owner, context), lib.DepinReplyDecryptionError, 'byte ' + at);
  }
});

test('format 4 strict decoder: every malformed shape is refused', () => {
  const v = bytes(vectors.envelope.envelope);
  const parsed = lib.parseDepinEnvelopePQ(v);
  assert.equal(parsed.entries.length, 3);
  assert.deepEqual(
    parsed.entries.map((e) => hex(e.destId)),
    [...vectors.envelope.recipients.map((r) => r.dest_id)].sort(),
  );
  const rebuild = (entries, { prefix = [0, 4, 2], count = writeCompactSize(entries.length), payload = parsed.payload, tail = [] } = {}) =>
    lib.concatBytes(
      Uint8Array.from(prefix),
      parsed.commitment,
      writeCompactSize(payload.length),
      payload,
      count,
      ...entries.map((e) => lib.concatBytes(Uint8Array.of(e.destId.length), e.destId, e.kemCiphertext, e.wrap)),
      Uint8Array.from(tail),
    );
  // The rebuild is exact, so each refusal below is for the one change it makes
  assert.equal(hex(rebuild(parsed.entries)), hex(v));
  const reject = (data, reason) => assert.throws(() => lib.parseDepinEnvelopePQ(data), lib.DepinProtocolError, reason);
  reject(rebuild(parsed.entries, { prefix: [0, 3, 2] }), 'format');
  reject(rebuild(parsed.entries, { prefix: [0, 4, 1] }), 'suite');
  reject(rebuild([parsed.entries[1], parsed.entries[0], parsed.entries[2]]), 'unordered');
  reject(rebuild([parsed.entries[0], parsed.entries[0]]), 'duplicate');
  reject(rebuild(parsed.entries, { tail: [0] }), 'trailing');
  reject(rebuild([]), 'no entries');
  reject(rebuild(parsed.entries, { count: Uint8Array.of(0xfd, 3, 0) }), 'non-minimal entry count');
  reject(rebuild(parsed.entries, { count: Uint8Array.of(4) }), 'count beyond the data');
  reject(rebuild(parsed.entries, { payload: parsed.payload.slice(0, 28) }), 'empty ciphertext');
  const badType = { ...parsed.entries[0], destId: Uint8Array.of(1, ...parsed.entries[0].destId.subarray(1)) };
  reject(rebuild([badType]), 'recipient type');
  // A strict id cut to 21 bytes, a Legacy id grown to 22, ids beyond 33 bytes
  const shortId = { ...parsed.entries[1], destId: parsed.entries[1].destId.subarray(0, 21) };
  assert.equal(shortId.destId[0], 2);
  reject(rebuild([shortId]), 'strict id length');
  const longLegacy = { ...parsed.entries[0], destId: lib.concatBytes(parsed.entries[0].destId, Uint8Array.of(0)) };
  assert.equal(longLegacy.destId[0], 0);
  reject(rebuild([longLegacy]), 'legacy id length');
  const tooLong = { ...parsed.entries[2], destId: lib.concatBytes(parsed.entries[2].destId, Uint8Array.of(0)) };
  reject(rebuild([tooLong]), 'id beyond 33 bytes');
  // Non-minimal CompactSize for the payload length
  reject(
    lib.concatBytes(v.subarray(0, 35), Uint8Array.of(0xfd, parsed.payload.length, 0), v.subarray(36)),
    'non-minimal payload length',
  );
  assert.throws(() => lib.parseDepinEnvelopePQ(v, { maxRecipients: 2 }), /out of range|budget/);
  reject(v.subarray(0, v.length - 1), 'truncated');
});

test('R7 of every method matches the Python client; class checks', () => {
  for (const { method, request, bytes: expected, hash } of vectors.requests) {
    assert.equal(hex(lib.depinRequestBytesPQ(method, request)), expected, method);
    assert.equal(lib.depinRequestHashPQ(method, request), hash, method);
    assert.equal(lib.buildDepinRpcRequestPreimagePQ({ method, request }), 'DEPIN-RPC-REQUEST-v7|' + hash);
  }
  const find = (method, authenticated) =>
    vectors.requests.find((r) => r.method === method && (r.request.outer_hash !== '00'.repeat(32)) === authenticated).request;
  assert.equal(lib.depinRequestKindPQ('depinchallenge', find('depinchallenge', true)), 1);
  assert.equal(lib.depinRequestKindPQ('depinreceivemsg', find('depinreceivemsg', true)), 2);
  assert.equal(lib.depinRequestKindPQ('depinclearmsg', find('depinclearmsg', true)), 3);
  assert.equal(lib.depinRequestKindPQ('depingetkemkeys', find('depingetkemkeys', false)), 0);
  // A public request has no encapsulation; an authenticated one has its own
  assert.throws(() => lib.depinRequestBytesPQ('depinpoolstats', { ...find('depinpoolstats', false), outer_hash: '11'.repeat(32) }), /outer_hash/);
  assert.throws(() => lib.depinRequestBytesPQ('depinchallenge', { ...find('depinchallenge', true), outer_hash: '00'.repeat(32) }), /outer_hash/);
  // Protocol 7 only: depingetkemkeys and the submit of the message itself
  const kem = find('depingetkemkeys', false);
  assert.throws(() => lib.depinRequestBytesPQ('depingetkemkeys', { ...kem, args: { addresses: [] } }), /1 to 50/);
  assert.throws(() => lib.depinRequestBytesPQ('depingetkemkeys', { ...kem, args: { addresses: Array(51).fill(kem.args.addresses[0]) } }), /1 to 50/);
  const submit = find('depinsubmitmsg', true);
  assert.throws(() => lib.depinRequestBytesPQ('depinsubmitmsg', { ...submit, args: { encrypted: '00' } }), lib.DepinProtocolError);
  assert.throws(() => lib.depinRequestBytesPQ('depinsubmitmsg', { ...submit, token: '&PQMSG' }), /submit/);
  assert.throws(() => lib.depinRequestBytesPQ('depinsubmitmsg', { ...submit, args: { message: 'ab'.repeat(81921) } }), /submit/);
  assert.throws(() => lib.depinRequestBytesPQ('depinchallenge', { ...find('depinchallenge', true), pool_address: 'tnq1rrdhpezqz45ajfymfpnuau3ygcn2yapszj54772fnmaqqqcyn3els26z9pe' }), /strict PQ/);
  assert.throws(() => lib.depinRequestBytesPQ('depinchallenge', { ...find('depinchallenge', true), signature: 'A'.repeat(5001) }));
  assert.throws(() => lib.depinRequestBytesPQ('depinchallenge', { ...find('depinchallenge', true), protocol: 6 }), /protocol 7/);
  assert.throws(() => lib.depinRequestBytes('depingetkemkeys', { protocol: 6 }), lib.DepinProtocolError);
});

test('outer hash, transport keys, sealed request and Q7 match the Python client', () => {
  const t = vectors.transport;
  const kemCiphertext = bytes(t.kem_ct);
  assert.equal(hex(lib.depinOuterHash(t.method, t.identity, kemCiphertext)), t.outer_hash);
  const keys = lib.depinTransportKeys(bytes(t.shared_secret), bytes(t.outer_hash));
  assert.equal(hex(keys.requestKey), t.request_key);
  assert.equal(hex(keys.responseKey), t.response_key);
  // The pool's encapsulation: the same stream after the envelope gives the same kem_ct
  const pool = ml_kem768.keygen(bytes(t.identity.pool_kem_seed));
  assert.equal(lib.mlKemKeyId(pool.publicKey), t.identity.transport_key_id);
  const rng = deterministicStream();
  rng(32 + 12 + 3 * (32 + 12));
  lib._setDepinTestRng(rng);
  try {
    const encapsulated = lib.mlKemEncapsulate(pool.publicKey);
    assert.equal(hex(encapsulated.kemCiphertext), t.kem_ct);
    assert.equal(hex(encapsulated.sharedSecret), t.shared_secret);
  } finally {
    lib._setDepinTestRng(null);
  }
  assert.equal(new TextDecoder().decode(gcmOpen(keys.requestKey, bytes(t.sealed), bytes(t.outer_hash))), t.inner);
  assert.equal(lib.buildDepinRpcResponsePreimagePQ({ method: t.method, reply: t.response }), t.response_preimage);
  assert.equal(lib.buildDepinRpcResponsePreimagePQ({ method: 'depingetkemkeys', reply: t.public_response }), t.public_response_preimage);
  const aad = lib.concatBytes(bytes(t.outer_hash), bytes(t.response.request_hash));
  assert.equal(new TextDecoder().decode(gcmOpen(keys.responseKey, bytes(t.response.encrypted), aad)), t.response_body);
  assert.equal(gcmOpen(keys.responseKey, bytes(t.response.encrypted), bytes(t.outer_hash)), null);
  // Extra or missing response fields are refused before any hashing
  assert.throws(() => lib.buildDepinRpcResponsePreimagePQ({ method: t.method, reply: { ...t.response, extra: 1 } }), /fields/);
  const { poolsig, ...missing } = t.response;
  assert.ok(poolsig === '');
  assert.throws(() => lib.buildDepinRpcResponsePreimagePQ({ method: t.method, reply: missing }), /fields/);
});
