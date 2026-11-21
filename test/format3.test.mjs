import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { decryptForRecipientId } from '../src/ecies.js';
import * as lib from '../src/index.js';

const vectors = JSON.parse(readFileSync(new URL('./fixtures/depin_format3.json', import.meta.url)));
for (const entry of vectors.cases) {
  test('node format 3: ' + entry.name, async () => {
    const m = entry.message;
    const message = { token: m.token, sender: m.sender, timestamp: m.timestamp, message_type: m.type,
      signature_hex: m.signature, sender_pubkey_hex: m.sender_pubkey, encrypted_payload_hex: m.envelope };
    for (const [person, verdict] of Object.entries(entry.stops_at)) {
      const result = await lib.validateAndDecryptDepinMessage(message, { network: 'test', expectedNetworkHash: vectors.network,
        requestedToken: vectors.section_being_read, // The node vector deliberately assigns Marta an arbitrary strict program.
        openPayload(bytes, ctx) {
          const reader = vectors.people[person];
          const id = reader.recipient_id.replace(/^00/, '');
          return decryptForRecipientId(lib.deserializeEciesMessage(bytes), lib.hexToBytes(reader.secret), ctx, id);
        } });
      if (person === 'ana' || person === 'luis') {
        const software = await lib.validateAndDecryptDepinMessage(message, {
          network: 'test', expectedNetworkHash: vectors.network, requestedToken: vectors.section_being_read,
          privateKey: vectors.people[person].secret,
        });
        assert.equal(software.ok, result.ok);
        assert.equal(software.reason, result.reason);
        assert.equal(software.plaintext, result.plaintext);
        if (verdict === 'unwrap') assert.equal(software.reason, 'Envelope authentication failed');
      }
      assert.equal(result.ok, ['ok', 'recipient'].includes(verdict), person + ': ' + result.reason);
      assert.equal(result.plaintext, verdict === 'ok' ? vectors.inputs.plaintext_utf8 : null);
    }
  });
}

test('official transport envelope is bound to reply and genesis', async () => {
  const { reply, reply_context, submit_context } = vectors.transport;
  const replyCtx = lib.transportContext('reply', vectors.network);
  const submitCtx = lib.transportContext('submit', vectors.network);
  assert.equal(lib.bytesToHex(replyCtx), reply_context);
  assert.equal(lib.bytesToHex(submitCtx), submit_context);
  const envelope = lib.deserializeEciesMessage(lib.hexToBytes(reply.envelope));
  const key = lib.hexToBytes(vectors.people[reply.recipient].secret);
  assert.equal(lib.bytesToHex(await lib.eciesDecrypt(envelope, key, replyCtx)), reply.plaintext);
  await assert.rejects(lib.eciesDecrypt(envelope, key, submitCtx));
});
