/** Test helpers of the PQ mode: a deterministic RNG stream and a mock PQ pool. */
import { sha256 } from '@noble/hashes/sha256';
import { ml_kem768 } from '@noble/post-quantum/ml-kem';
import { stringify } from 'lossless-json';
import * as lib from '../src/index.js';
import { gcmSeal, gcmOpen } from '../src/pq-crypto.js';
import { parseDepinJson } from '../src/json.js';

export const GENESIS = '000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d';
export const Z32 = '00'.repeat(32);
export const MNEMONIC =
  'legal winner thank year wave sausage worth useful legal winner thank year wave sausage worth useful legal winner thank year wave sausage worth title';

/** SHA256("neurai-depin-msg/pq" ‖ U32LE(i)) blocks, as fixtures/generate_depin_pq.py. */
export function deterministicStream() {
  let buffer = new Uint8Array(0);
  let counter = 0;
  const label = new TextEncoder().encode('neurai-depin-msg/pq');
  return (size) => {
    while (buffer.length < size) {
      const block = sha256(lib.concatBytes(label, Uint8Array.of(counter & 255, (counter >> 8) & 255, (counter >> 16) & 255, counter >>> 24)));
      buffer = lib.concatBytes(buffer, block);
      counter++;
    }
    const out = buffer.slice(0, size);
    buffer = buffer.slice(size);
    return out;
  };
}

/** Members of the three families with their reception keys (receive/v1 from MNEMONIC). */
export async function members() {
  const receive = { mnemonic: MNEMONIC };
  return {
    legacy: await lib.createSoftwareIdentity({ privateKey: '71'.repeat(32), network: 'test', receive }),
    ecdsa: await lib.createSoftwareIdentity({ privateKey: '72'.repeat(32), network: 'test', addressType: 'ecdsa', receive }),
    pq: await lib.createSoftwareIdentity({ addressType: 'pq', pqSeed: '73'.repeat(32), network: 'test', receive }),
  };
}

function rpcError(code, message, data) {
  return Object.assign(new Error(message), { code, message, data });
}

/**
 * A pool in the PQ mode, enough to drive the client flows: signed descriptor,
 * public requests in clear, authenticated ones sealed to its transport key,
 * signed and encrypted answers. `holders` maps address → reception key (hex)
 * or null. `hooks.reply(method, response, ctx)` may rewrite a response.
 */
export async function mockPqPool({ root = '&PQMSG', holders = new Map(), hooks = {} } = {}) {
  const signer = await lib.createSoftwareIdentity({ addressType: 'pq', pqSeed: '11'.repeat(32), network: 'test' });
  const transport = ml_kem768.keygen(new Uint8Array(64).fill(0x42));
  const state = {
    instance: '22'.repeat(32),
    revision: '33'.repeat(32),
    height: 100,
    block: '44'.repeat(32),
    messages: [],
    challenges: new Set(),
    requests: [],
    outer: [],
  };
  const identity = {
    network: GENESIS,
    pool_address: signer.address,
    pool_root: root,
    get instance_id() {
      return state.instance;
    },
    transport_key_id: lib.mlKemKeyId(transport.publicKey),
  };
  async function respond(method, body, { requestHash, outer = Z32, responseKey = null }) {
    const r = {
      protocol: 7,
      network: identity.network,
      pool_address: identity.pool_address,
      pool_root: identity.pool_root,
      instance_id: identity.instance_id,
      transport_key_id: identity.transport_key_id,
      outer_hash: outer,
      membership_revision: state.revision,
      membership_height: state.height,
      membership_blockhash: state.block,
      request_hash: requestHash,
      body_kind: responseKey ? 1 : 0,
      poolsig: '',
    };
    const plain = new TextEncoder().encode(stringify(body));
    if (responseKey) r.encrypted = lib.bytesToHex(gcmSeal(responseKey, plain, lib.concatBytes(lib.hexToBytes(outer), lib.hexToBytes(requestHash))));
    else r.body = lib.bytesToHex(plain);
    r.poolsig = await signer.signMessage(lib.buildDepinRpcResponsePreimagePQ({ method, reply: r }));
    return hooks.reply ? hooks.reply(method, r, { body, requestHash, outer, responseKey, sign: (x) => signer.signMessage(lib.buildDepinRpcResponsePreimagePQ({ method, reply: x })) }) : r;
  }
  function kemKey(address) {
    const ek = holders.get(address);
    return ek
      ? { suite: 'ML-KEM-768', pubkey: ek, key_id: lib.mlKemKeyId(ek), height: 50, blockhash: '55'.repeat(32), txid: '66'.repeat(32) }
      : null;
  }
  async function answer(method, r) {
    switch (method) {
      case 'depingetmsginfo':
        return {
          enabled: true,
          token: root,
          maxrecipients: 20,
          maxmessagesize: 1024,
          protocol: 7,
          mode: 'pq',
          accepted_protocols: [7],
          network: identity.network,
          instance_id: identity.instance_id,
          server_time_ms: Date.now(),
          membership_revision: state.revision,
          membership_height: state.height,
          membership_blockhash: state.block,
          pool_root: root,
          pool_address: identity.pool_address,
          transport_kem_suite: 'ML-KEM-768',
          transport_kem_pubkey: lib.bytesToHex(transport.publicKey),
          transport_key_id: identity.transport_key_id,
          address_types: ['legacy', 'ecdsa', 'pq'],
          content_formats: [4],
          state_format: 4,
          max_message_wire_bytes: 81920,
          max_signature_bytes: 4000,
          depinpooladdress: identity.pool_address,
          depinpoolslot: 0,
          ...(hooks.descriptor ?? {}),
        };
      case 'depingetancestorrecipients': {
        const listed = [...holders.keys()].filter((a) => holders.get(a)).map((address) => ({ address, key_id: kemKey(address).key_id }));
        return {
          token: r.token,
          stop_at: r.args.stop_at ?? root,
          ancestors: r.token === root ? [root] : [r.token, root],
          recipients: hooks.directory ? hooks.directory(listed) : listed,
          returned: hooks.directory ? hooks.directory(listed).length : listed.length,
          max_results: r.args.max_results,
          truncated: false,
          skipped_no_pubkey: [...holders.values()].filter((v) => !v).length,
          skipped_no_pubkey_complete: true,
          skipped_restricted: 0,
          skipped_restricted_complete: true,
        };
      }
      case 'depingetkemkeys':
        return { keys: r.args.addresses.map((address) => ({ address, kem_key: hooks.kemKey ? hooks.kemKey(address, kemKey(address)) : kemKey(address) })) };
      case 'depinchallenge': {
        const challenge = lib.bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
        state.challenges.add(challenge);
        return { challenge, expires_in: 300, type: r.args.type ?? 'receive' };
      }
      case 'depinsubmitmsg': {
        const parsed = await lib.parseDepinMessage(r.args.message, { expectedNetworkHash: GENESIS });
        if (parsed.format !== 4) return { error: { code: -22, message: 'The PQ mode takes envelope format 4 only' } };
        const served = {
          hash: parsed.hash,
          token: parsed.token,
          sender: parsed.senderAddress,
          timestamp: parsed.timestamp,
          message_type: parsed.messageType,
          encrypted_payload_hex: parsed.encryptedPayloadHex,
          signature_hex: parsed.signatureHex,
        };
        const check = await lib.verifyDepinReceivedMessage(served, { network: 'test', expectedNetworkHash: GENESIS });
        if (!check.signatureValid || parsed.senderAddress !== r.address) return { error: { code: -25, message: 'Invalid message signature' } };
        state.messages.push(served);
        return { result: 'success', hash: parsed.hash, timestamp: parsed.timestamp };
      }
      case 'depinreceivemsg':
        if (!state.challenges.delete(r.challenge)) return { error: { code: -32600, message: 'Challenge unknown', data: { depin_error: 'challenge_invalid' } } };
        return { messages: [...state.messages, ...(hooks.extraMessages ?? [])], has_more: false };
      case 'depinlistsections':
        return { sections: [{ name: root }] };
      case 'depinpoolstats':
        return { messages: state.messages.length };
      default:
        return { error: { code: -8, message: 'unknown method' } };
    }
  }
  return {
    state,
    identity,
    signer,
    transport,
    rpc: {
      calls: [],
      async call(method, [param]) {
        this.calls.push({ method, param });
        if (param?.protocol !== 7)
          throw rpcError(-8, 'DePIN unsupported_protocol: this pool serves protocol 7 (pq mode)', {
            depin_error: 'unsupported_protocol',
            expected_protocol: 7,
            mode: 'pq',
          });
        if (!('sealed' in param)) {
          const requestHash = lib.depinRequestHashPQ(method, param);
          if (method !== 'depingetmsginfo' && lib.depinRequestKindPQ(method, param) !== 0)
            throw rpcError(-8, 'DePIN v7: authenticated requests travel sealed to the transport key of the pool');
          state.requests.push({ method, request: param, sealed: false });
          return respond(method, await answer(method, param), { requestHash });
        }
        state.outer.push(param);
        if (param.pool_address !== identity.pool_address || param.instance_id !== identity.instance_id || param.transport_key_id !== identity.transport_key_id)
          throw rpcError(-32600, 'DePIN transport error');
        const kemCiphertext = lib.hexToBytes(param.kem_ct);
        const outer = lib.depinOuterHash(method, param, kemCiphertext);
        const keys = lib.depinTransportKeys(ml_kem768.decapsulate(kemCiphertext, transport.secretKey), outer);
        const inner = gcmOpen(keys.requestKey, lib.hexToBytes(param.sealed), outer);
        if (!inner) throw rpcError(-32600, 'DePIN transport error');
        const outerHex = lib.bytesToHex(outer);
        const r = parseDepinJson(new TextDecoder().decode(inner));
        if (r.outer_hash !== outerHex)
          return respond(method, { error: { code: -8, message: 'not bound to this encapsulation' } }, { requestHash: Z32, outer: outerHex, responseKey: keys.responseKey });
        const requestHash = lib.depinRequestHashPQ(method, r);
        state.requests.push({ method, request: r, sealed: true });
        const valid = await lib.verifyDepinAddressMessage('DEPIN-RPC-REQUEST-v7|' + requestHash, r.signature, r.address);
        const body = valid ? await answer(method, r) : { error: { code: -32600, message: 'signature_invalid', data: { depin_error: 'signature_invalid' } } };
        return respond(method, body, { requestHash, outer: outerHex, responseKey: keys.responseKey });
      },
    },
  };
}
