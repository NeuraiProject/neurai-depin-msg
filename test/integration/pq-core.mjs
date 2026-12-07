// The SDK in the PQ mode against a real Core pool. Private fixture data
// arrives over stdin from pq-core-driver.py. Do not log it.
import assert from 'node:assert/strict';
import { createInterface } from 'node:readline';
import * as sdk from '../../dist/neurai-depin-msg.mjs';
import { parse, stringify } from 'lossless-json';
import { assertNoDuplicateJsonKeys } from '../../src/json.js';

let fixture, rpc, pool, pin, members, carolHash;
const NETWORK = 'regtest';
const exactParse = (text) =>
  parse(text, null, (token) => (/^-?\d+$/.test(token) && !Number.isSafeInteger(Number(token)) ? BigInt(token) : Number(token)));

function transport(rawUrl) {
  const url = new URL(rawUrl);
  const authorization =
    'Basic ' + Buffer.from(decodeURIComponent(url.username) + ':' + decodeURIComponent(url.password)).toString('base64');
  url.username = '';
  url.password = '';
  const calls = [];
  return {
    calls,
    call: async (method, params = []) => {
      const first = params[0] !== null && typeof params[0] === 'object' ? params[0] : {};
      calls.push({ method, protocol: first.protocol, sealed: 'sealed' in first });
      const res = await fetch(url, {
        method: 'POST',
        headers: { authorization, 'content-type': 'application/json' },
        body: stringify({ jsonrpc: '1.0', id: 1, method, params }),
      });
      const raw = await res.text();
      if (!raw.trim()) throw Object.assign(new Error('HTTP ' + res.status + ' with an empty body'), { httpStatus: res.status });
      assertNoDuplicateJsonKeys(raw);
      const value = exactParse(raw);
      if (value.error) throw Object.assign(new Error(value.error.message), value.error);
      return value.result;
    },
  };
}

const discover = (trust, extra = {}) =>
  sdk.getDepinPoolInfo({ rpc, serviceId: 'regtest-pq', trust, network: NETWORK, expectedNetworkHash: fixture.genesis, ...extra });
const challenge = (identity, context = pool.context) =>
  sdk.requestDepinChallenge({ rpc, context, identity, token: fixture.token });
const textOf = (result, hash) => result.messages.find((m) => m.hash === hash);

/** An identity for a member: native keys (Legacy, ECDSA) or the node wallet as signer (PQ); receive keys from the mnemonic. */
async function member(m) {
  const receive = { mnemonic: m.mnemonic, passphrase: m.passphrase };
  if (m.family !== 'pq')
    return sdk.createSoftwareIdentity({ privateKey: m.privateKey, address: m.address, network: NETWORK, receive, expectedNetworkHash: fixture.genesis });
  const wallet = transport(m.signerUrl);
  const keys = await sdk.deriveDepinReceiveKeys({ ...receive, address: m.address, network: NETWORK, expectedNetworkHash: fixture.genesis });
  return {
    address: m.address,
    signMessage: (text) => wallet.call('signmessage', [m.address, text]),
    kemPublicKey: keys.publicKey,
    kemKeyId: keys.keyId,
    decapsulate: (kemCiphertext) => sdk.mlKemDecapsulate(kemCiphertext, keys.secretKey),
  };
}

async function build(identity, message, extra = {}) {
  return sdk.buildDepinMessageForPool({
    rpc,
    context: pool.context,
    identity,
    token: fixture.token,
    maxRecipients: pool.info.maxrecipients,
    maxMessageBytes: pool.info.maxmessagesize,
    network: NETWORK,
    message,
    timestamp: Math.floor(Date.now() / 1000),
    messageType: 'group',
    ...extra,
  });
}
async function send(identity, message, extra = {}) {
  const built = await build(identity, message, extra);
  const receipt = await sdk.submitDepinMessage({ rpc, context: pool.context, identity, messageHex: built.hex });
  assert.equal(receipt.hash, built.messageHash);
  return built;
}
async function read(identity, extra = {}) {
  const { challenge: nonce } = await challenge(identity);
  return sdk.receiveDepinMessages({
    rpc,
    context: pool.context,
    identity,
    token: fixture.token,
    challenge: nonce,
    network: NETWORK,
    mode: 'timestamp',
    ...extra,
  });
}

/** After a node restart: new credentials for the pool and for the wallet signers. */
async function reconnect({ url, signers }) {
  fixture.url = url;
  rpc = transport(url);
  for (const [name, signerUrl] of Object.entries(signers)) {
    fixture.members[name].signerUrl = signerUrl;
    members[name] = await member(fixture.members[name]);
  }
}

const stages = {
  async initial(input) {
    fixture = input.fixture;
    rpc = transport(fixture.url);

    // Discovery: TOFU asks protocol 6, follows the unsigned hint to 7 and pins the pool address
    pool = await discover({ mode: 'tofu' });
    assert.deepEqual(rpc.calls.map((c) => c.protocol), [6, 7]);
    assert.equal(pool.protocol, 7);
    assert.equal(pool.context.pool_address, fixture.poolAddress);
    assert.equal(pool.context.transport_key_id, fixture.transportKeyId);
    assert.equal(sdk.mlKemKeyId(pool.context.transport_kem_pubkey), fixture.transportKeyId);
    assert.equal(pool.info.mode, 'pq');
    assert.deepEqual(pool.info.content_formats, [4]);
    assert.deepEqual(pool.info.address_types, ['legacy', 'ecdsa', 'pq']);
    pin = pool.pin;
    assert.deepEqual(
      { protocol: pin.protocol, mode: pin.mode, poolAddress: pin.poolAddress, poolRoot: pin.poolRoot, network: pin.network },
      { protocol: 7, mode: 'pq', poolAddress: fixture.poolAddress, poolRoot: fixture.token, network: fixture.genesis },
    );
    rpc.calls.length = 0;
    await discover({ mode: 'address', poolAddress: fixture.poolAddress });
    pool = await discover({ mode: 'pinned', pin });
    assert.deepEqual(rpc.calls.map((c) => c.protocol), [7, 7]);
    await assert.rejects(discover({ mode: 'key', poolPublicKey: '02' + '11'.repeat(32) }), sdk.PoolPinMismatchError);

    // Members: the receive/v1 keys derived here are the keys the nodes registered
    members = {};
    for (const [name, m] of Object.entries(fixture.members)) {
      members[name] = await member(m);
      if (m.keyId) assert.equal(members[name].kemKeyId, m.keyId, name + ' receive/v1');
    }
    const { alice, bob, carol, dave, eve } = members;
    const keys = await sdk.getDepinKemKeys({ rpc, context: pool.context, addresses: [alice, bob, carol, dave, eve].map((m) => m.address) });
    assert.deepEqual(
      keys.map((k) => k.kemKey?.keyId ?? null),
      [alice, bob, carol, dave].map((m) => m.kemKeyId).concat([null]),
    );
    const resolution = await sdk.resolveDepinRecipients({
      rpc,
      context: pool.context,
      token: fixture.token,
      maxRecipients: 50,
      senderAddress: bob.address,
      network: NETWORK,
    });
    assert.deepEqual(new Set(resolution.recipients.map((r) => r.address)), new Set([alice, bob, carol, dave].map((m) => m.address)));
    assert.equal(resolution.senderIncluded, true);

    // Signatures of the node wallets (liboqs for PQ) verify from the address alone
    for (const [name, { text, signature }] of Object.entries(fixture.nodeSignatures)) {
      assert.equal(await sdk.verifyDepinAddressMessage(text, signature, members[name].address, NETWORK), true, name);
      assert.equal(await sdk.verifyDepinAddressMessage(text + '.', signature, members[name].address, NETWORK), false, name);
    }

    // A message the pool node sent (PQ wallet), read by the other two families
    for (const reader of [bob, carol]) {
      const message = textOf(await read(reader), fixture.nodeHash);
      assert.deepEqual([message.ok, message.format, message.plaintext], [true, 4, 'from the node, PQ alice']);
    }

    // The SDK sends from the three families; the PQ sender signs requests and the message through its wallet
    const texts = { bob: 'from SDK bob (Legacy, native key)', alice: 'from SDK alice (PQ, wallet signer)', carol: 'from SDK carol to dave' };
    const hashes = {};
    hashes.bob = (await send(bob, texts.bob)).messageHash;
    hashes.alice = (await send(alice, texts.alice)).messageHash;
    const privateBuilt = await send(carol, texts.carol, { messageType: 'private', selectedAddresses: [dave.address] });
    assert.equal(privateBuilt.recipientCount, 2);
    hashes.carol = carolHash = privateBuilt.messageHash;
    const outer = rpc.calls.filter((c) => c.sealed).map((c) => c.method);
    assert.ok(outer.includes('depinsubmitmsg') && outer.includes('depinchallenge'));
    assert.ok(!rpc.calls.some((c) => c.method === 'depinsubmitmsg' && !c.sealed));

    // dave (PQ) reads all, in sequence mode with the wallet as signer
    const { challenge: nonce } = await challenge(dave);
    const sequence = await sdk.receiveDepinMessages({
      rpc, context: pool.context, identity: dave, token: fixture.token, challenge: nonce, network: NETWORK, mode: 'sequence', limit: 50,
    });
    assert.ok(sequence.cursor && typeof sequence.cursor.stream_id === 'string');
    for (const [name, hash] of Object.entries(hashes)) {
      const message = textOf(sequence, hash);
      assert.deepEqual([message.ok, message.plaintext], [true, texts[name]], name);
    }
    // The pool serves a private message to its recipients only
    const forBob = await read(bob);
    assert.equal(textOf(forBob, hashes.carol), undefined);
    assert.equal(textOf(forBob, hashes.alice).plaintext, texts.alice);

    // Sections, public and private
    const listed = await sdk.listDepinSectionsPublic({ rpc, context: pool.context });
    assert.equal(listed.sections[0].name, fixture.token);
    const { challenge: sectionNonce } = await challenge(carol);
    const own = await sdk.listDepinSectionsPrivate({ rpc, context: pool.context, identity: carol, scope: fixture.token, challenge: sectionNonce, token: fixture.token });
    assert.ok(own.sections.some((s) => s.name === fixture.token));

    // A recipient without a registered key is refused by the pool
    const outsider = await sdk.deriveDepinReceiveKeys({ mnemonic: fixture.members.bob.mnemonic, passphrase: 'other', address: eve.address, network: NETWORK, expectedNetworkHash: fixture.genesis });
    const unregistered = await sdk.buildDepinMessagePQ({
      token: fixture.token,
      senderAddress: carol.address,
      timestamp: Math.floor(Date.now() / 1000),
      messageType: 'group',
      message: 'to an unregistered holder',
      recipients: [
        { address: bob.address, kemPublicKey: bob.kemPublicKey },
        { address: eve.address, kemPublicKey: outsider.publicKey },
      ],
      signMessage: carol.signMessage,
      network: NETWORK,
      expectedNetworkHash: fixture.genesis,
    });
    await assert.rejects(
      sdk.submitDepinMessage({ rpc, context: pool.context, identity: carol, messageHex: unregistered.hex }),
      (e) => e instanceof sdk.DepinRpcError && e.code === -26,
    );

    // A strict PQ signature made here, for the node to verify
    const native = await sdk.createSoftwareIdentity({ addressType: 'pq', pqSeed: crypto.getRandomValues(new Uint8Array(32)), network: NETWORK });
    const nativeText = 'DEPIN-RPC-REQUEST-v7|' + '3c'.repeat(32);
    return { texts, hashes, nativeSignature: { address: native.address, text: nativeText, signature: await native.signMessage(nativeText) } };
  },

  async membership({ keyId }) {
    const { bob, eve } = members;
    assert.equal(eve.kemKeyId, keyId, 'eve receive/v1');
    // The old context still works and reports the change
    const before = pool.context.membership_revision;
    const { context, membershipChanged } = await sdk.callDepinRpc({ rpc, context: pool.context, method: 'depinpoolstats' });
    assert.equal(membershipChanged, true);
    assert.notEqual(context.membership_revision, before);
    pool = await discover({ mode: 'pinned', pin });
    const built = await send(bob, 'now eve reads too');
    assert.equal(built.recipientCount, 5);
    const message = textOf(await read(eve), built.messageHash);
    assert.deepEqual([message.ok, message.plaintext], [true, 'now eve reads too']);
  },

  async restart(input) {
    await reconnect(input);
    const stale = pool.context;
    // The old instance is gone: a sealed request to it fails before it opens, unsigned and without detail
    await assert.rejects(
      challenge(members.bob, stale),
      (e) => !(e instanceof sdk.DepinRpcError) && e.code === -32600 && e.message === 'DePIN transport error',
    );
    pool = await discover({ mode: 'pinned', pin });
    assert.notEqual(pool.context.instance_id, stale.instance_id);
    assert.equal(pool.context.pool_address, stale.pool_address);
    assert.equal(pool.context.transport_key_id, stale.transport_key_id);
    const message = textOf(await read(members.dave), carolHash);
    assert.deepEqual([message.ok, message.plaintext], [true, 'from SDK carol to dave']);
  },

  async slot(input) {
    await reconnect(input);
    const { poolAddress } = input;
    assert.notEqual(poolAddress, pin.poolAddress);
    await assert.rejects(discover({ mode: 'pinned', pin }), sdk.PoolPinMismatchError);
    await assert.rejects(discover({ mode: 'address', poolAddress: pin.poolAddress }), sdk.PoolPinMismatchError);
    const other = await discover({ mode: 'tofu' });
    assert.equal(other.pin.poolAddress, poolAddress);
    assert.notEqual(other.fingerprint, pool.fingerprint);
  },

  async back(input) {
    await reconnect(input);
    pool = await discover({ mode: 'pinned', pin });
    const message = textOf(await read(members.dave), carolHash);
    assert.equal(message.plaintext, 'from SDK carol to dave');
  },
};

const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
for await (const line of lines) {
  let input;
  try {
    input = JSON.parse(line);
    const result = await stages[input.stage](input);
    console.log(JSON.stringify({ ok: true, stage: input.stage, result: result ?? null }));
  } catch (error) {
    console.log(JSON.stringify({ ok: false, stage: input?.stage, error: error.message, stack: error.stack?.split('\n').slice(0, 4).join(' | ') }));
  }
}
