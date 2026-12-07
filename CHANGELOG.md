# Changelog

## 6.0.0

Add the DePIN PQ mode: RPC protocol 7 and envelope format 4 (Neurai `doc/depin-pq-mode.md`). Use it with neurai-rpc 0.11.x and neurai-rpc-proxy 3.3.x. The classic mode (RPC 6, format 3) works as in 5.0.0.

- The pool is identified by its strict PQ address (ML-DSA-44) and publishes an ML-KEM-768 transport key in its signed descriptor. Authenticated requests are sealed to that key; answers are signed by the pool address and encrypted for the request. Public queries travel in clear.
- Messages of format 4 encrypt the content key to the registered ML-KEM-768 reception key of each recipient. Legacy, strict ECDSA and strict PQ addresses send and read. The signature is the message signature of the sender address over `DEPIN-MSG-v4|` ‖ hex(digest).
- `createSoftwareIdentity` takes `addressType: 'pq'` (with `pqSeed`, or `pqSecretKey` and `pqPublicKey`) and `receive` (`{mnemonic, passphrase}`, `{bip39Seed}` or `{kemSecretKey, kemPublicKey}`) for the receive/v1 reception key: `kemPublicKey`, `kemKeyId`, `receiveWarning` and `decapsulate`.
- New: `getDepinKemKeys`, `resolveDepinRecipientsPQ` (with `verifyKemKey`), `buildDepinMessagePQ`, the format 4 envelope, RPC 7 codec and transport functions, `deriveDepinReceiveKeys`, `buildNkemScript` / `parseNkemScript`, `verifyDepinAddressMessage`, `signPqMessage`, `encodePqAddress` and `depinDestinationId`. `validateAndDecryptDepinMessage` takes `receiver` for format 4.
- New dependency: `@noble/post-quantum` (ML-KEM-768, ML-DSA-44).

Breaking changes:

- With `trust: {mode: 'tofu'}`, `getDepinPoolInfo` asks protocol 6 first and follows a pool that answers `unsupported_protocol` into protocol 7. The result has a `protocol` field (6 or 7); TypeScript types it as a union for TOFU, so narrow with `result.protocol` before a classic-only flow. Pass `protocol: 6` to keep the 5.0.0 behaviour. With a pin, `trust: {mode: 'key'}` or an explicit protocol, a pool that changed mode fails with `PoolPinMismatchError`.
- Pins carry `protocol` and `mode`. A PQ pin has `poolAddress` instead of `poolPublicKey`. Pins stored by 5.0.0 are read as classic.
- `parseDepinMessage` accepts format 4 messages up to 81,920 bytes and reports `format`. `decodeDepinAddress` takes `{allowPQ}` and its error for witness addresses changed text.
- The flow functions (`callDepinRpc`, `requestDepinChallenge`, `receiveDepinMessages`, `submitDepinMessage`, the section and clear calls) are typed by their context, classic or PQ.

## 5.0.0

Use RPC 6 with neurai-rpc 0.10.x and proxy 3.2.x. Bootstrap checks the advertised ECIES format. All message, submit and reply envelopes use format 3. Firmware identities must support the new signing domains and context-bound decryption.

The obsolete format-2 helper `kdfSha256` was removed from the public API. A format-3 signature callback must return a signature. An absent recipient and a failed authentication have distinct outcomes. The protocol-2 ESP32 adapter cannot sign or open RPC 6 messages.

Previously `eciesDecrypt(envelope, privateKeyBytes)` derived the wrapping key without the use or network. For a reply, use the verified pool genesis and the authenticated reply context. For message content, use the authenticated header with `messageContext`. External identities receive `openReply(encryptedHex, context)`. Absence of the recipient returns null. Authentication failures throw.

```js
const context = transportContext('reply', verifiedPoolGenesis);
const plaintext = await eciesDecrypt(envelope, privateKeyBytes, context, identity.address);
```


## 4.0.1

- Testnet reset of 2026-11-05: `network: 'test'` now expects the genesis `000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d` in every RPC 5 reply, so replies from a pool on the previous testnet are rejected. Pass `expectedNetworkHash` to pin another chain.

## 4.0.0

- Migrate every messaging operation to RPC 5 with complete request signatures and response binding to the local request hash, chain, pool, instance and membership revision.
- Support exact Legacy and strict ECDSA identities, address-aware message authentication and typed ECIES 2 recipients.
- Default reads to admission sequences with exact BigInt cursors; expose verified membership errors and context for challenge renewal.
- Add explicit recipient subsets and a separately verified directory for recipient pickers.
- Correct ECIES map ordering and reject malformed/noncanonical frames. Older noncanonical SDK group frames require migration; canonical Legacy history remains supported.
- Keep software/private-key operations local and provide structured RPC 5 signing contexts for external signers. Old hardware firmware requires a separate update.
