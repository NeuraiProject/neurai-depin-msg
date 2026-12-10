# neurai-depin-msg

Portable Neurai messaging SDK for both modes of a DePIN pool:

- **Classic mode, RPC 6**: Legacy P2PKH and strict ECDSA v3 addresses; content with hybrid secp256k1 ECDH and AES-256-GCM (envelope format 3).
- **PQ mode, RPC 7**: Legacy, strict ECDSA v3 and strict PQ v2 addresses; content with ML-KEM-768 and AES-256-GCM (envelope format 4), authenticated requests sealed to the pool's ML-KEM-768 transport key. See [PQ mode](#pq-mode-protocol-7).

A pool serves one mode. RPC 2 through 5 have no automatic fallback. The relay opens the transport shell, verifies permissions and stores ciphertext. It does not receive the content keys or plaintext.

```sh
npm install @neuraiproject/neurai-depin-msg@^6.0.0 @neuraiproject/neurai-rpc@^0.11.0
```

Node 18+, browsers and React Native are supported. React Native needs `crypto.getRandomValues`, `TextEncoder` and `TextDecoder`. The package provides ESM, CommonJS, declarations and an IIFE at `dist/neurai-depin-msg.js` (`globalThis.neuraiDepinMsg`).

## Bootstrap and trust

```js
import {getRPC} from '@neuraiproject/neurai-rpc';
import {
  getDepinPoolInfo, createSoftwareIdentity, buildDepinMessageForPool,
  submitDepinMessage, requestDepinChallenge, receiveDepinMessages,
} from '@neuraiproject/neurai-depin-msg';

const rpc = {call: getRPC(username, password, endpoint)};
const pool = await getDepinPoolInfo({
  rpc, serviceId: endpoint, network: 'test',
  trust: storedPin ? {mode: 'pinned', pin: storedPin} : {mode: 'tofu'},
});
// Show the fingerprint on first contact; persist pool.pin under the endpoint.
let context = pool.context;
const identity = await createSoftwareIdentity({
  privateKey: wif, network: 'test', address: selectedAddress,
});
```

TOFU records an observed key; first-contact self-consistency does not authenticate the operator. `mode: 'key'` accepts an independently obtained pool key. Pins bind endpoint, pool key, root and genesis. Regtest requires an explicit `expectedNetworkHash`. Never automatically replace a mismatching pin.

TOFU also discovers the mode: it asks protocol 6 and, when the pool answers that it serves protocol 7, asks again in the PQ mode. `pool.protocol` (6 or 7) tells which one it found; `pool.pin` records it. A pinned pool is never followed into the other mode: that fails with `PoolPinMismatchError` and needs a new pin the user confirms.

`address` selects the exact identity controlled by the key. Without it, `addressType: 'legacy'` is the default; `addressType: 'ecdsa'` derives a strict v3 address. An ECDSA wallet's key can sign for its Legacy alias when that exact Legacy address holds permission. Wallet type alone does not grant that permission.

## Send

```js
const built = await buildDepinMessageForPool({
  rpc, context, identity, network: 'test',
  token: '&GROUP/CHAT', poolRoot: pool.info.token,
  maxRecipients: pool.info.maxrecipients,
  maxMessageBytes: pool.info.maxmessagesize,
  message: 'Hello', messageType: 'group',
  timestamp: Math.floor(Date.now() / 1000),
});
context = built.context; // The verified directory can carry a newer revision.
const receipt = await submitDepinMessage({rpc, context, identity, messageHex: built.hex});
console.log(receipt.hash);
```

The default resolves the complete group and refuses truncation or an excessive final recipient count. For an explicit subset, set `selectedAddresses: [recipientAddress]`; use `messageType: 'private'` for one recipient plus the sender. Every selected address must appear in the verified directory. A private selection can therefore work when the whole group exceeds the message recipient limit. An unavailable selected address fails locally.

Recipient identity includes the address family: Legacy and strict ECDSA destinations sharing one curve key remain distinct entries. Low-level builders accept `{address, publicKey}` recipients; raw public keys select Legacy destinations. The sender is always included.

A signed directory proves which pool supplied it. It does **not** prove asset ownership. Applications can compare it with independent chain sources and apply their own destination policy before encryption/submission. A node holding only ciphertext also cannot erase content keys already downloaded by a former member.

## Read by admission sequence

```js
let cursor = null; // Preserve with the corresponding local message history.
let challenge = (await requestDepinChallenge({
  rpc, context, identity, token: '&GROUP/CHAT',
})).challenge;

const page = await receiveDepinMessages({
  rpc, context, identity, network: 'test', token: '&GROUP/CHAT',
  challenge, cursor, limit: 100,
});
context = page.context;
cursor = page.cursor;
challenge = page.nextChallenge; // Obtain another challenge if absent/expired.
for (const item of page.messages) {
  if (item.ok && item.plaintext !== null) console.log(item.plaintext);
}
```

`hasMore` is the verified node value. Continue using the entire returned cursor, even across membership changes while the stream is unchanged. Sequence values may be `bigint`: never round them or reuse a stringified number as an RPC number. A BigInt-capable transport such as `neurai-rpc.stringifyRpcJson` preserves every digit. Persisting a cursor without its local history can hide older messages on restart; the mobile wallet keeps both in memory.

Reads using sender timestamp/hash remain available only through explicit `mode: 'timestamp'`. They still use fully signed RPC 6 requests. Admission sequences are the default because a late message can have an older sender timestamp.

## Membership, failures and external signers

`context` carries the verified genesis, pool, instance, membership revision and reference block. Each private request signs those fields, method, arguments, fresh random request ID, timestamp and optional challenge. The response is verified against the **locally computed request hash** before JSON parsing or ECIES opening.

`DepinRpcError` contains a verified error's numeric `code`, `data`, `depinError` and served `context`. On `membership_stale`, discard all cached nonces for the old pool revision, refresh the directory and obtain new challenges. Rebuild and sign a message against the refreshed recipients. Preserve its read cursor if the stream remains unchanged. A restart requires bootstrap; a different stream requires restarting pagination with hash deduplication. Bound retries and apply backoff. The SDK never automatically replays a submit or clear operation after an ambiguous failure.

External identities provide `address`, `publicKey`, `signMessage`, `signDigest` and `openReply`. Authentication callbacks receive `{kind:'rpc', method, request, requestHash}` so a device can reconstruct the RPC 6 preimage. Message callbacks receive the canonical digest and its structured fields. Signature results are checked locally. Old hardware authentication callbacks need their own firmware/library migration.

`callDepinRpc` handles other migrated methods such as public stats and sections. Admin clear uses an admin challenge and signs its exact mode/hours. `createDepinRpcRequest`, `depinRequestBytes`, `depinRequestHash` and both `buildDepinRpc*Preimage` helpers expose the canonical codec. The older Request/Get/Clear preimage helper names now also require `{method, request}`; they never generate old authentication strings.

## PQ mode (protocol 7)

The pool signs with the ML-DSA-44 key of its strict PQ address (`pq1z…` / `tpq1z…`) and publishes an ML-KEM-768 transport key in its signed descriptor. Public queries (descriptor, directory, reception keys, sections, stats) travel in clear. Every authenticated request is encapsulated to the transport key and sealed: a proxy sees only `{protocol, network, pool_address, instance_id, transport_key_id, kem_ct, sealed}`, not the address, token, challenge or arguments. The answer is signed by the pool address and encrypted for that request only.

Each member reads with an ML-KEM-768 **reception key** registered on chain (an `NKEM` output, for example with the node's `depinpublishkemkey`). The receive/v1 key of an address derives from the wallet mnemonic, so every wallet of the same mnemonic reads the same messages. A message goes to the holders with a confirmed key; the sender is included when it has one.

```js
const pool = await getDepinPoolInfo({
  rpc, serviceId: endpoint, network: 'test',
  trust: storedPin ? {mode: 'pinned', pin: storedPin} : {mode: 'address', poolAddress}, // or {mode: 'tofu'}
});
// pool.protocol === 7; show pool.fingerprint on first contact and persist pool.pin

// Legacy or strict ECDSA key; reception key from the mnemonic (receive/v1)
const identity = await createSoftwareIdentity({
  privateKey: wif, network: 'test', address: selectedAddress,
  receive: {mnemonic, passphrase},
});
// or a strict PQ address: ML-DSA-44 seed (neurai-key `seedKey`) or secret + public key
const pqIdentity = await createSoftwareIdentity({
  addressType: 'pq', pqSeed, network: 'test', receive: {mnemonic, passphrase},
});

const built = await buildDepinMessageForPool({
  rpc, context: pool.context, identity, network: 'test',
  token: '&GROUP/CHAT', maxRecipients: pool.info.maxrecipients,
  maxMessageBytes: pool.info.maxmessagesize,
  message: 'Hello', messageType: 'group', timestamp: Math.floor(Date.now() / 1000),
});
await submitDepinMessage({rpc, context: built.context, identity, messageHex: built.hex});
```

Reading is the same call as in the classic mode: `receiveDepinMessages` with an identity that has `decapsulate` (from `receive`) or `openPayload`. Under a PQ context only format 4 messages are shown; a message of another format comes back with `ok: false`. `senderPubKey` is always null: a format 4 signature is verified from the sender address alone.

External signers and devices implement `signMessage(text, context)` and, to read, `kemPublicKey` with `decapsulate(kemCiphertext) → 32 bytes`, so the reception secret key can stay on the device. A device that does the whole open on chip, so that not even the shared secret leaves it, implements `openPayload(payloadBytes, context, header)` instead of `decapsulate`: `header` is the signed `{token, senderAddress, timestamp, messageType}` from which it derives the context, and it returns the plaintext, or null when the envelope has no entry for it. It throws an error with `code: 'DEPIN_REPLY_DECRYPT'` when the envelope does not authenticate; any other error aborts the receive, so the cursor does not move past unread messages. Request callbacks receive `{kind:'rpc', protocol:7, method, request, requestHash}`; message callbacks receive `{kind:'message', protocol:7, format:4, digest, encryptedPayload, …}` for the text `DEPIN-MSG-v4|` ‖ hex(digest), where `encryptedPayload` (hex) lets the signer rebuild the digest from the header. Every signature is verified locally before anything is sent. A strict PQ signature with its key takes about 5,000 Base64 characters.

Trust notes:

- The pool can lie about reception keys. Each key must hash to the directory's `key_id`; pass `verifyKemKey(address, kemKey)` to compare it with an independent source (another node's `getpubkey`) before encrypting.
- A 12-word mnemonic gives reception keys of at most 128 bits against a search of the seed. `identity.receiveWarning` says so; prefer 24 words.
- The sealed transport hides the request, not the fact that an address talks to a pool at a given time.

Lower-level API: `getDepinKemKeys`, `resolveDepinRecipientsPQ`, `buildDepinMessagePQ`, `sealDepinEnvelopePQ` / `parseDepinEnvelopePQ` / `openDepinEnvelopePQ`, `deriveDepinReceiveKeys`, `buildNkemScript` / `parseNkemScript`, `createDepinRpcRequestPQ`, `depinRequestBytesPQ`, `depinOuterHash`, `depinTransportKeys`, `encapsulateDepinRequest`, `sealDepinRpcRequest`, `verifyDepinReplyPQ`, `callDepinRpcPQ`, `verifyDepinAddressMessage`, `signPqMessage`, `encodePqAddress`, `depinDestinationId`.

Limits of the PQ mode: 10,240 plaintext bytes, 50 recipients, 81,920 message wire bytes and 4,000 signature bytes; each recipient entry takes 1,170 bytes (Legacy) or 1,182 bytes (strict). The strict format 4 decoder rejects unsorted or duplicated recipients, unknown dest_id types, nonminimal CompactSize, oversized frames and trailing bytes. The node specification is `doc/depin-pq-mode.md` in the Neurai repository.

## Format and validation

Legacy and strict destinations use ECIES 3 (`00 03` plus typed IDs). Parsing rejects invalid points, unsupported versions/types, unordered or duplicated IDs, nonminimal CompactSize, malformed lengths, oversized frames and trailing bytes. Recipient IDs sort by raw bytes, matching Core.

Canonical Legacy history remains readable. Some older SDK versions emitted recipient IDs in the opposite order; those noncanonical frames are rejected by the updated node and SDK. Historical examples remain negative fixtures rather than enabling a permissive network fallback.

Hard limits include 50 recipients, 10,240 plaintext message bytes, 16,384 message wire bytes and 4 MiB reply plaintext. Apply the pool's smaller advertised limits. Payload validation recomputes the message hash, verifies the sender signature and exact address, checks scope, then decrypts. Gateway preauthentication sentinels are rejected.

```sh
npm test
```

Tests cover independent node RPC 6 vectors, both address families, exact identity binding, encryption, tampering, cursor integers, external signers, declarations and installed ESM/CJS/IIFE consumers. The PQ mode is checked byte for byte against vectors from the node's independent Python client (`test/fixtures/generate_depin_pq.py`: ML-KEM-768, receive/v1, format 4, R7, transport sealing, Q7) and against a mock pool for every client flow. Live node integration is run separately in the private regtest Docker environment; offline unit tests do not contact public nodes.

## Real Core integration

`test/integration/core-driver.py` starts two disposable regtest nodes using Core's functional test framework. It tests all RPC 6 flows, mixed identities, wrong destinations, freezes/reorgs, exact cursors, persistence and stream reset. Build the SDK first and point the runner at a compatible node source/build:

```sh
NEURAI_SOURCE=/path/to/Neurai NODE_BINARY=$(command -v node) \
  python3 test/integration/core-driver.py --srcdir=/path/to/Neurai/src --portseed=287
```

`test/integration/pq-core-driver.py` runs the PQ mode against three regtest nodes (Core's `feature_depin_pq`): a pool with a strict PQ address and members of the three families with registered reception keys. The SDK pins the pool by TOFU and by address, derives the receive/v1 keys from the wallet mnemonics, signs natively or through the node wallet (ML-DSA-44 from liboqs), sends and reads sealed requests in both read modes, and follows registration, restart and identity-slot changes. In the other direction the node and the independent Python client open what the SDK sent, and the node verifies a strict PQ signature made by the SDK. The node build needs liboqs with ML-KEM-768.

```sh
NEURAI_SOURCE=/path/to/Neurai NODE_BINARY=$(command -v node) \
  python3 test/integration/pq-core-driver.py --srcdir=/path/to/Neurai/src --portseed=491
```

For real HTTP/WSS relay tests, set `NEURAI_CLIENT_WORKSPACE` to a private test workspace containing `rpc/`, `proxy/` and `services/` with their dependencies installed. The runner binds temporary loopback listeners on 29181/29182 and stops them after the test. Private regtest keys/cookies travel through pipes and are not printed. Run only in an isolated test environment. The old RPC 1 fixture generator is archived under `scripts/historical/`; its output is historical evidence, not a current fixture generator.
