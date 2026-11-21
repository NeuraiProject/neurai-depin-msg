/**
 * Tests against fixtures produced by a real neuraid regtest node
 * (scripts/generate-fixtures.mjs). Core accepted the library-built messages,
 * so these fixtures pin serialization, hash, signature, ECIES and the RPC
 * response shapes to Core's actual behavior. Skipped when the fixture file
 * has not been generated.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as lib from '../src/index.js';

const file = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'core-regtest.json');
const HAVE = existsSync(file);
const F = HAVE ? JSON.parse(readFileSync(file, 'utf8')) : null;
const opts = { skip: !HAVE && 'fixtures not generated (npm run gen-fixtures)' };

test('historical format 1/2 messages and replies are rejected by protocol 6', opts, async () => {
  for (const kind of ['group', 'private']) {
    await assert.rejects(lib.parseDepinMessage(F.messages[kind].built.hex, { network: 'test' }), /ECIES version/);
  }
  assert.throws(() => lib.deserializeEciesMessage(lib.hexToBytes(F.receive.r1.raw.encrypted)), /ECIES version/);
});

test('depingetancestorrecipients fixture resolves through resolveDepinRecipients', opts, async () => {
  const fixture = F.ancestorRecipients;
  assert.equal(fixture.truncated, false);
  // the uncompressed holder (r2, root holder) is part of the ancestor union
  const pubkeys = fixture.recipients.map((r) => r.pubkey.toLowerCase());
  assert.ok(pubkeys.includes(F.material.r2.pubkey.toLowerCase()), 'r2 (uncompressed) missing');

  // Protocol 2: the RPC reply is a signed envelope; the pure decoder keeps
  // this fixture's coverage of the body contract.
  const res = await lib.decodeDepinRecipients(fixture, {
    token: F.tokens.section,
    poolRoot: F.tokens.root,
    maxRecipients: 20,
    senderPubKey: F.material.sender.pubkey,
    senderAddress: F.material.sender.address,
    network: 'regtest',
  });
  assert.equal(res.senderIncludedInHolders, true);
  assert.equal(res.recipientCount, fixture.recipients.length);
});

test('protocol-1 gateway surface is gone from the public API', opts, () => {
  assert.equal(lib.parseDepinPoolInfo, undefined);
  assert.equal(lib.getRemoteDepinPoolInfo, undefined);
  assert.equal(lib.buildDepinMessageForRemotePool, undefined);
  assert.equal(lib.isPreAuthenticatedSentinel, undefined);
});

test('WIF material from Core round-trips', opts, async () => {
  for (const who of ['sender', 'r1', 'r2']) {
    const m = F.material[who];
    assert.equal(lib.isWIF(m.wif), true, who + ' WIF not detected');
    assert.equal(await lib.wifToHex(m.wif), m.privHex, who + ' WIF mismatch');
  }
});
