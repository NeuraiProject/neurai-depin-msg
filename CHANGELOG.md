# Changelog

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
