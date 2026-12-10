/** Client flows of the PQ mode (protocol 7) against a mock pool: discovery and pins, sealed requests, messages of format 4. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as lib from '../src/index.js';
import { GENESIS, Z32, members, mockPqPool } from './pq-helpers.mjs';

const discover = (pool, trust = { mode: 'tofu' }, extra = {}) =>
  lib.getDepinPoolInfo({ rpc: pool.rpc, serviceId: 'pq-pool', trust, network: 'test', ...extra });

async function setup(hooks = {}) {
  const people = await members();
  const holders = new Map(Object.values(people).map((m) => [m.address, m.kemPublicKey]));
  const pool = await mockPqPool({ holders, hooks });
  const info = await discover(pool);
  return { people, holders, pool, info };
}

test('discovery: TOFU follows the unsigned hint to protocol 7 and pins the pool address', async () => {
  const { pool, info } = await setup();
  assert.deepEqual(pool.rpc.calls.map((c) => c.param.protocol), [6, 7]);
  assert.equal(info.context.protocol, 7);
  assert.equal(info.context.pool_address, pool.identity.pool_address);
  assert.equal(info.context.transport_key_id, pool.identity.transport_key_id);
  assert.equal(info.pin.protocol, 7);
  assert.equal(info.pin.mode, 'pq');
  assert.equal(info.pin.poolAddress, pool.identity.pool_address);
  assert.equal(info.pin.network, GENESIS);
  assert.match(info.fingerprint, /^[0-9a-f]{4}( [0-9a-f]{4}){3}$/);
  assert.equal(info.fingerprint, lib.poolAddressFingerprint(pool.identity.pool_address));

  // The pin goes straight to protocol 7; trust by address too
  pool.rpc.calls.length = 0;
  await discover(pool, { mode: 'pinned', pin: info.pin });
  await discover(pool, { mode: 'address', poolAddress: pool.identity.pool_address });
  assert.deepEqual(pool.rpc.calls.map((c) => c.param.protocol), [7, 7]);

  // A classic pin never follows the hint into the PQ mode, nor a PQ pin back
  const classicPin = { serviceId: 'pq-pool', protocol: 6, mode: 'classic', poolRoot: '&PQMSG', poolPublicKey: '02' + '11'.repeat(32), network: GENESIS };
  await assert.rejects(discover(pool, { mode: 'pinned', pin: classicPin }), lib.PoolPinMismatchError);
  await assert.rejects(discover(pool, { mode: 'key', poolPublicKey: classicPin.poolPublicKey }), lib.PoolPinMismatchError);
  await assert.rejects(discover(pool, { mode: 'pinned', pin: info.pin }, { protocol: 6 }), lib.PoolPinMismatchError);
  // Another pool address, root or network than the pin
  const other = await lib.createSoftwareIdentity({ addressType: 'pq', pqSeed: '12'.repeat(32), network: 'test' });
  await assert.rejects(discover(pool, { mode: 'pinned', pin: { ...info.pin, poolAddress: other.address } }), lib.PoolPinMismatchError);
  await assert.rejects(discover(pool, { mode: 'address', poolAddress: other.address }), lib.PoolPinMismatchError);
  await assert.rejects(discover(pool, { mode: 'pinned', pin: { ...info.pin, poolRoot: '&OTHER' } }), lib.PoolPinMismatchError);
  await assert.rejects(discover(pool, { mode: 'tofu' }, { network: 'mainnet' }), lib.PoolPinMismatchError);
});

test('discovery: the descriptor must announce a valid transport key with its id', async () => {
  const people = await members();
  const bad = async (descriptor, error = lib.DepinProtocolError) => {
    const pool = await mockPqPool({ hooks: { descriptor } });
    await assert.rejects(discover(pool), error, JSON.stringify(Object.keys(descriptor)));
  };
  await bad({ transport_kem_pubkey: people.legacy.kemPublicKey });
  const high = 'ff'.repeat(2) + people.legacy.kemPublicKey.slice(4);
  await bad({ transport_kem_pubkey: high });
  await bad({ mode: 'classic' });
  await bad({ accepted_protocols: [6] });
  await bad({ content_formats: [3] });
  await bad({ transport_kem_suite: 'ML-KEM-1024' });
  await bad({ max_message_wire_bytes: 81921 });
  await bad({ max_signature_bytes: 4001 });
  await bad({ maxrecipients: 51 });
  await bad({ depinpooladdress: people.pq.address });
});

test('three families: resolve, build, submit sealed and read format 4', async () => {
  const { people, pool, info } = await setup();
  const { context } = info;
  for (const [name, sender] of Object.entries(people)) {
    const built = await lib.buildDepinMessageForPool({
      rpc: pool.rpc,
      context,
      identity: sender,
      token: '&PQMSG',
      timestamp: 1765000000 + name.length,
      messageType: 'group',
      message: 'hola desde ' + name,
      maxRecipients: info.info.maxrecipients,
      maxMessageBytes: info.info.maxmessagesize,
      network: 'test',
    });
    assert.equal(built.format, 4);
    assert.equal(built.recipientCount, 3);
    assert.equal(built.resolution.senderIncluded, true);
    assert.deepEqual(new Set(built.resolution.recipients.map((r) => r.address)), new Set(Object.values(people).map((m) => m.address)));
    const parsed = await lib.parseDepinMessage(built.hex, { expectedNetworkHash: GENESIS });
    assert.equal(parsed.format, 4);
    assert.equal(parsed.hash, built.messageHash);
    const receipt = await lib.submitDepinMessage({ rpc: pool.rpc, context, identity: sender, messageHex: built.hex });
    assert.equal(receipt.hash, built.messageHash);
  }
  // What a proxy sees of a sealed request: no address, token or arguments
  const outer = pool.state.outer.at(-1);
  assert.deepEqual(Object.keys(outer).sort(), ['instance_id', 'kem_ct', 'network', 'pool_address', 'protocol', 'sealed', 'transport_key_id']);
  assert.ok(!JSON.stringify(outer).includes(people.pq.address));
  // Each kind of request: public in clear, authenticated sealed
  const kinds = pool.state.requests.map((r) => [r.method, r.sealed]);
  assert.ok(kinds.some(([m, s]) => m === 'depingetkemkeys' && !s));
  assert.ok(kinds.some(([m, s]) => m === 'depingetancestorrecipients' && !s));
  assert.ok(kinds.every(([m, s]) => (m === 'depinsubmitmsg') === s));

  for (const reader of Object.values(people)) {
    const { challenge } = await lib.requestDepinChallenge({ rpc: pool.rpc, context, identity: reader, token: '&PQMSG' });
    const received = await lib.receiveDepinMessages({
      rpc: pool.rpc,
      context,
      identity: reader,
      token: '&PQMSG',
      challenge,
      mode: 'timestamp',
      network: 'test',
    });
    assert.deepEqual(
      received.messages.map((m) => [m.ok, m.format, m.plaintext]),
      ['legacy', 'ecdsa', 'pq'].map((n) => [true, 4, 'hola desde ' + n]),
    );
  }
  const sections = await lib.listDepinSectionsPublic({ rpc: pool.rpc, context });
  assert.equal(sections.sections[0].name, '&PQMSG');
  const keys = await lib.getDepinKemKeys({ rpc: pool.rpc, context, addresses: [people.pq.address, 'tCEDTHevFvG9CF6SCw3c4E7yxi9Tmnvr2x'] });
  assert.equal(keys[0].kemKey.keyId, people.pq.kemKeyId);
  assert.equal(keys[1].kemKey, null);
});

test('private messages, unregistered senders and recipient checks', async () => {
  const { people, pool, holders, info } = await setup();
  const base = { rpc: pool.rpc, context: info.context, token: '&PQMSG', timestamp: 1765000100, message: 'x', maxRecipients: 20, network: 'test' };
  // A private message: one recipient plus the sender
  const built = await lib.buildDepinMessageForPool({ ...base, identity: people.legacy, messageType: 'private', selectedAddresses: [people.pq.address] });
  assert.equal(built.recipientCount, 2);
  await assert.rejects(
    lib.buildDepinMessageForPool({ ...base, identity: people.legacy, messageType: 'private' }),
    /private/,
  );
  // A sender without a registration is not an entry: it cannot read its own message
  holders.set(people.ecdsa.address, null);
  const unregistered = await lib.buildDepinMessageForPool({ ...base, identity: people.ecdsa, messageType: 'group' });
  assert.equal(unregistered.resolution.senderIncluded, false);
  assert.equal(unregistered.recipientCount, 2);
  holders.set(people.ecdsa.address, people.ecdsa.kemPublicKey);

  // The directory and depingetkemkeys must agree; verifyKemKey can veto a key
  const liar = await mockPqPool({ holders, hooks: { kemKey: (address, key) => (address === people.pq.address ? { ...key, pubkey: people.legacy.kemPublicKey, key_id: people.legacy.kemKeyId } : key) } });
  const liarInfo = await discover(liar);
  await assert.rejects(
    lib.buildDepinMessageForPool({ ...base, rpc: liar.rpc, context: liarInfo.context, identity: people.legacy, messageType: 'group' }),
    /disagree/,
  );
  await assert.rejects(
    lib.buildDepinMessageForPool({ ...base, identity: people.legacy, messageType: 'group', verifyKemKey: (address) => address !== people.ecdsa.address }),
    /verifyKemKey/,
  );
  const forged = await mockPqPool({ holders, hooks: { kemKey: (address, key) => (key ? { ...key, key_id: 'aa'.repeat(32) } : key) } });
  const forgedInfo = await discover(forged);
  await assert.rejects(lib.getDepinKemKeys({ rpc: forged.rpc, context: forgedInfo.context, addresses: [people.pq.address] }), /registration record/);
});

test('responses: signature, encryption, outer hash, pool and the error-only Z32 request hash', async () => {
  const { people } = await setup();
  const challenge = (pool, info) => lib.requestDepinChallenge({ rpc: pool.rpc, context: info.context, identity: people.pq, token: '&PQMSG' });
  const tampered = async (reply, error) => {
    const pool = await mockPqPool({ hooks: { reply: (method, r, ctx) => (method === 'depinchallenge' ? reply(r, ctx) : r) } });
    const info = await discover(pool);
    await assert.rejects(challenge(pool, info), error);
  };
  await tampered((r) => ({ ...r, poolsig: r.poolsig.slice(0, -8) + 'AAAAAAA=' }), lib.DepinReplyAuthenticationError);
  await tampered(async (r, ctx) => {
    const flipped = { ...r, encrypted: r.encrypted.slice(0, -2) + (r.encrypted.endsWith('00') ? '01' : '00') };
    return { ...flipped, poolsig: await ctx.sign({ ...flipped, poolsig: '' }) };
  }, lib.DepinReplyDecryptionError);
  await tampered(async (r, ctx) => {
    const moved = { ...r, outer_hash: '99'.repeat(32) };
    return { ...moved, poolsig: await ctx.sign({ ...moved, poolsig: '' }) };
  }, lib.DepinReplyAuthenticationError);
  await tampered((r) => ({ ...r, pool_address: people.pq.address }), lib.PoolPinMismatchError);
  await tampered((r) => ({ ...r, body_kind: 0, body: '7b7d', encrypted: undefined }), lib.DepinProtocolError);
  // With request_hash Z32 the pool may say an error, and nothing else
  await tampered(async (r, ctx) => {
    const zero = { ...r, request_hash: Z32 };
    const { gcmSeal } = await import('../src/pq-crypto.js');
    const body = new TextEncoder().encode('{"challenge":"' + 'ab'.repeat(32) + '","expires_in":300,"type":"receive"}');
    zero.encrypted = lib.bytesToHex(gcmSeal(ctx.responseKey, body, lib.concatBytes(lib.hexToBytes(ctx.outer), lib.hexToBytes(Z32))));
    return { ...zero, poolsig: await ctx.sign({ ...zero, poolsig: '' }) };
  }, lib.DepinReplyAuthenticationError);
  const pool = await mockPqPool({
    hooks: {
      reply: async (method, r, ctx) => {
        if (method !== 'depinchallenge') return r;
        const { gcmSeal } = await import('../src/pq-crypto.js');
        const zero = { ...r, request_hash: Z32 };
        const body = new TextEncoder().encode('{"error":{"code":-8,"message":"bad","data":{"depin_error":"invalid_parameters"}}}');
        zero.encrypted = lib.bytesToHex(gcmSeal(ctx.responseKey, body, lib.concatBytes(lib.hexToBytes(ctx.outer), lib.hexToBytes(Z32))));
        return { ...zero, poolsig: await ctx.sign({ ...zero, poolsig: '' }) };
      },
    },
  });
  const info = await discover(pool);
  await assert.rejects(challenge(pool, info), (e) => e instanceof lib.DepinRpcError && e.depinError === 'invalid_parameters');
});

test('identities: capabilities, signers bound to their address, key pairs that belong together', async () => {
  const { people, pool, info } = await setup();
  // A signer for another address or domain is refused before anything is sent
  const sent = pool.rpc.calls.length;
  const wrongSigner = { address: people.pq.address, signMessage: (text) => people.legacy.signMessage(text) };
  await assert.rejects(
    lib.requestDepinChallenge({ rpc: pool.rpc, context: info.context, identity: wrongSigner, token: '&PQMSG' }),
    /another address/,
  );
  assert.equal(pool.rpc.calls.length, sent);
  // Reading format 4 needs the reception key
  const { decapsulate, ...noKem } = people.pq;
  assert.equal(typeof decapsulate, 'function');
  await assert.rejects(
    lib.receiveDepinMessages({ rpc: pool.rpc, context: info.context, identity: noKem, token: '&PQMSG', challenge: 'ab'.repeat(32), network: 'test' }),
    lib.DepinCapabilityError,
  );
  // PQ identities from a seed or a key pair; the pair must match
  const { ml_dsa44 } = await import('@noble/post-quantum/ml-dsa');
  const kp = ml_dsa44.keygen(new Uint8Array(32).fill(0x73));
  const fromPair = await lib.createSoftwareIdentity({ addressType: 'pq', pqSecretKey: kp.secretKey, pqPublicKey: kp.publicKey, network: 'test' });
  assert.equal(fromPair.address, people.pq.address);
  const otherKey = ml_dsa44.keygen(new Uint8Array(32).fill(0x74)).publicKey;
  await assert.rejects(lib.createSoftwareIdentity({ addressType: 'pq', pqSecretKey: kp.secretKey, pqPublicKey: otherKey, network: 'test' }), /does not match/);
  await assert.rejects(lib.createSoftwareIdentity({ addressType: 'pq', pqSeed: '73'.repeat(32), network: 'test', address: people.legacy.address }), /address/);
  assert.equal(people.pq.signDigest, undefined);
  // A reception key pair given directly must belong together
  const keys = await lib.deriveDepinReceiveKeys({ mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about', address: people.legacy.address, network: 'test' });
  const direct = await lib.createSoftwareIdentity({ privateKey: '71'.repeat(32), network: 'test', receive: { kemSecretKey: keys.secretKey, kemPublicKey: keys.publicKey } });
  assert.equal(direct.kemKeyId, keys.keyId);
  await assert.rejects(
    lib.createSoftwareIdentity({ privateKey: '71'.repeat(32), network: 'test', receive: { kemSecretKey: keys.secretKey, kemPublicKey: people.pq.kemPublicKey } }),
    /does not match/,
  );
});

test('message signatures of the three families verify from the address alone', async () => {
  const { people } = await setup();
  for (const member of Object.values(people)) {
    const signature = await member.signMessage('DEPIN-MSG-v4|' + '00'.repeat(32));
    assert.equal(await lib.verifyDepinAddressMessage('DEPIN-MSG-v4|' + '00'.repeat(32), signature, member.address, 'test'), true);
    assert.equal(await lib.verifyDepinAddressMessage('DEPIN-MSG-v4|' + '01'.repeat(32), signature, member.address), false);
    for (const other of Object.values(people))
      if (other !== member) assert.equal(await lib.verifyDepinAddressMessage('DEPIN-MSG-v4|' + '00'.repeat(32), signature, other.address), false);
  }
  const pqSignature = lib.base64Decode(await people.pq.signMessage('m'));
  assert.equal(pqSignature.length, 1 + 3 + 1313 + 3 + 2420);
  assert.equal(pqSignature[0], 0x35);
  for (const at of [0, 4, 1500, pqSignature.length - 1]) {
    const bad = pqSignature.slice();
    bad[at] ^= 1;
    assert.equal(await lib.verifyDepinAddressMessage('m', bad, people.pq.address), false, 'byte ' + at);
  }
  assert.equal(await lib.verifyDepinAddressMessage('m', lib.concatBytes(pqSignature, Uint8Array.of(0)), people.pq.address), false);
  assert.equal(await lib.verifyDepinAddressMessage('m', pqSignature, people.pq.address, 'mainnet'), false);
  // The strict PQ address of the key and its dest_id
  assert.equal(lib.encodePqAddress(lib.hexToBytes(people.pq.publicKey), 'test'), people.pq.address);
  assert.equal(lib.bytesToHex(await lib.depinDestinationId(people.pq.address)), '02' + lib.bytesToHex(lib.strictPqCommitment(lib.hexToBytes(people.pq.publicKey))));
  assert.equal(lib.bytesToHex(await lib.depinDestinationId(people.ecdsa.address)).slice(0, 2), '03');
  assert.equal(lib.bytesToHex(await lib.depinDestinationId(people.legacy.address)).length, 42);
  // The classic decoder still refuses PQ addresses
  await assert.rejects(lib.decodeDepinAddress(people.pq.address), /allowPQ/);
  assert.equal((await lib.decodeDepinAddress(people.pq.address, 'test', { allowPQ: true })).type, 'pq');
});

test('format 4 messages: tampering, signature and served shape', async () => {
  const { people, pool, info } = await setup();
  const built = await lib.buildDepinMessagePQ({
    token: '&PQMSG',
    senderAddress: people.ecdsa.address,
    timestamp: 1765000200,
    messageType: 'group',
    message: 'firmado',
    recipients: [people.legacy, people.pq].map((m) => ({ address: m.address, kemPublicKey: m.kemPublicKey })),
    signMessage: people.ecdsa.signMessage,
    network: 'test',
    expectedNetworkHash: GENESIS,
  });
  const parsed = await lib.parseDepinMessage(built.hex, { expectedNetworkHash: GENESIS });
  const served = {
    hash: parsed.hash,
    token: parsed.token,
    sender: parsed.senderAddress,
    timestamp: parsed.timestamp,
    message_type: parsed.messageType,
    encrypted_payload_hex: parsed.encryptedPayloadHex,
    signature_hex: parsed.signatureHex,
  };
  const open = (message, receiver = people.pq) =>
    lib.validateAndDecryptDepinMessage(message, { network: 'test', expectedNetworkHash: GENESIS, receiver, requestedToken: '&PQMSG' });
  assert.deepEqual(
    (({ ok, plaintext, format, signatureValid }) => ({ ok, plaintext, format, signatureValid }))(await open(served)),
    { ok: true, plaintext: 'firmado', format: 4, signatureValid: true },
  );
  // The sender was not listed: authentic, but not for it
  const own = await open(served, people.ecdsa);
  assert.equal(own.ok, true);
  assert.equal(own.plaintext, null);
  assert.equal((await open({ ...served, timestamp: served.timestamp + 1, hash: undefined })).ok, false);
  assert.equal((await open({ ...served, sender: people.legacy.address, hash: undefined })).ok, false);
  assert.equal((await open({ ...served, hash: 'ff'.repeat(32) })).ok, false);
  const flipped = served.encrypted_payload_hex.slice(0, 80) + (served.encrypted_payload_hex[80] === '0' ? '1' : '0') + served.encrypted_payload_hex.slice(81);
  assert.equal((await open({ ...served, encrypted_payload_hex: flipped, hash: undefined })).ok, false);
  assert.equal((await open({ ...served, token: '&OTHER' })).ok, false);
  await assert.rejects(lib.validateAndDecryptDepinMessage(served, { network: 'test', expectedNetworkHash: GENESIS, privateKey: '71'.repeat(32) }), /receiver/);
  // A signer that signs something else is refused at build time
  await assert.rejects(
    lib.buildDepinMessagePQ({
      token: '&PQMSG', senderAddress: people.ecdsa.address, timestamp: 1, messageType: 'group', message: 'x',
      recipients: [{ address: people.pq.address, kemPublicKey: people.pq.kemPublicKey }],
      signMessage: (text) => people.ecdsa.signMessage(text + 'x'), network: 'test', expectedNetworkHash: GENESIS,
    }),
    /invalid message signature/,
  );
  // A format 3 message served by a PQ pool is never shown
  const classic = { ...served, encrypted_payload_hex: '0003' + '00'.repeat(200), hash: undefined };
  const poolWithClassic = await mockPqPool({ holders: new Map([[people.pq.address, people.pq.kemPublicKey]]), hooks: { extraMessages: [classic] } });
  const ctx = (await discover(poolWithClassic)).context;
  const { challenge } = await lib.requestDepinChallenge({ rpc: poolWithClassic.rpc, context: ctx, identity: people.pq, token: '&PQMSG' });
  const received = await lib.receiveDepinMessages({ rpc: poolWithClassic.rpc, context: ctx, identity: people.pq, token: '&PQMSG', challenge, mode: 'timestamp', network: 'test' });
  assert.equal(received.messages.length, 1);
  assert.equal(received.messages[0].ok, false);
  assert.ok(info.context.protocol === 7 && pool.rpc.calls.length > 0);
});

test('an external reader: signs from the payload and opens with the header, never handing out dk', async () => {
  const { people, pool, info } = await setup();
  const { context } = info;
  const soft = people.ecdsa;
  const destId = await lib.depinDestinationId(soft.address, 'test');
  const seen = { signed: [], opened: [] };
  // What a device does: rebuild every preimage from structured fields, keep dk inside.
  const device = Object.freeze({
    address: soft.address,
    kemPublicKey: soft.kemPublicKey,
    signMessage: async (text, info) => {
      if (info.kind === 'message') {
        const fields = { token: info.token, senderAddress: info.senderAddress, timestamp: info.timestamp, messageTypeByte: info.messageType };
        const digest = lib.depinMessageDigestPQ(lib.depinMessageContextPQ(fields, info.expectedNetworkHash), Buffer.from(info.encryptedPayload, 'hex'));
        assert.equal(text, 'DEPIN-MSG-v4|' + Buffer.from(digest).toString('hex'));
        assert.equal(info.digest, Buffer.from(digest).toString('hex'));
      }
      seen.signed.push(info.kind);
      return soft.signMessage(text, info);
    },
    openPayload: async (payload, envelopeContext, header) => {
      const fields = { ...header, messageTypeByte: header.messageType };
      assert.ok(Object.isFrozen(header));
      assert.deepEqual(lib.depinMessageContextPQ(fields, GENESIS), envelopeContext);
      seen.opened.push(header.senderAddress);
      return lib.openDepinEnvelopePQ(payload, { destId, publicKey: soft.kemPublicKey, decapsulate: soft.decapsulate }, envelopeContext);
    },
  });
  assert.throws(() => lib.assertIdentityCapabilities({ address: soft.address, signMessage() {} }, ['openPayload']), lib.DepinCapabilityError);

  const built = await lib.buildDepinMessageForPool({
    rpc: pool.rpc,
    context,
    identity: device,
    token: '&PQMSG',
    timestamp: 1765000200,
    messageType: 'group',
    message: 'desde el dispositivo',
    maxRecipients: info.info.maxrecipients,
    network: 'test',
  });
  await lib.submitDepinMessage({ rpc: pool.rpc, context, identity: device, messageHex: built.hex });
  // A private message between two others carries no entry for the device
  const other = await lib.buildDepinMessageForPool({
    rpc: pool.rpc,
    context,
    identity: people.legacy,
    token: '&PQMSG',
    timestamp: 1765000201,
    messageType: 'private',
    message: 'no es para ti',
    selectedAddresses: [people.pq.address],
    maxRecipients: info.info.maxrecipients,
    network: 'test',
  });
  await lib.submitDepinMessage({ rpc: pool.rpc, context, identity: people.legacy, messageHex: other.hex });

  const { challenge } = await lib.requestDepinChallenge({ rpc: pool.rpc, context, identity: device, token: '&PQMSG' });
  const received = await lib.receiveDepinMessages({ rpc: pool.rpc, context, identity: device, token: '&PQMSG', challenge, mode: 'timestamp', network: 'test' });
  assert.deepEqual(
    received.messages.map((m) => [m.ok, m.plaintext]),
    [[true, 'desde el dispositivo'], [true, null]],
  );
  assert.deepEqual(seen.opened, [soft.address, people.legacy.address]);
  assert.deepEqual(seen.signed, ['message', 'rpc', 'rpc', 'rpc']);
  // A failure the device reports as not authentic fails only that message; any
  // other failure (the session ended, the link dropped) aborts the whole receive.
  const failing = (error) => Object.freeze({ ...device, openPayload: async () => { throw error; } });
  const fresh = (await lib.requestDepinChallenge({ rpc: pool.rpc, context, identity: device, token: '&PQMSG' })).challenge;
  const forged = await lib.receiveDepinMessages({
    rpc: pool.rpc, context, identity: failing(Object.assign(new Error('not_authentic'), { code: 'DEPIN_REPLY_DECRYPT' })),
    token: '&PQMSG', challenge: fresh, mode: 'timestamp', network: 'test',
  });
  assert.deepEqual(forged.messages.map((m) => [m.ok, m.reason]), [[false, 'Envelope authentication failed'], [false, 'Envelope authentication failed']]);
  const again = (await lib.requestDepinChallenge({ rpc: pool.rpc, context, identity: device, token: '&PQMSG' })).challenge;
  await assert.rejects(
    lib.receiveDepinMessages({ rpc: pool.rpc, context, identity: failing(new Error('Device error: session_required')), token: '&PQMSG', challenge: again, mode: 'timestamp', network: 'test' }),
    /session_required/,
  );
  // Without either opener the flow stops before any request
  await assert.rejects(
    lib.receiveDepinMessages({ rpc: pool.rpc, context, identity: { address: soft.address, signMessage: device.signMessage }, token: '&PQMSG', challenge, network: 'test' }),
    lib.DepinCapabilityError,
  );
});
