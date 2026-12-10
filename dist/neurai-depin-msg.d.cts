/**
 * Type definitions for @neuraiproject/neurai-depin-msg 6.0.0
 * (DePIN Messaging: protocol 6, classic mode; protocol 7, PQ mode)
 */

export type Network = 'mainnet' | 'test' | 'testnet' | 'regtest';
export type MessageType = 'private' | 'group';
/** RPC 6 reports the historical gateway sentinel as 'invalid'
 *  with reason 'protocol-1-preauthenticated'. */
export type Authentication = 'signature' | 'invalid';

// ---------------------------------------------------------------------------
// Build / sign
// ---------------------------------------------------------------------------

export interface BuildDepinMessageParams {
  token: string;
  /** Canonical Legacy P2PKH or strict ECDSA v3 address. */
  senderAddress: string;
  /** 33-byte compressed or 65-byte uncompressed public key, hex. */
  senderPubKey: string;
  /** WIF or 64-hex private key; must control senderPubKey. */
  privateKey: string;
  maxMessageBytes?: number;
  message: string;
  messageType: MessageType;
  /** Use typed recipients for strict ECDSA; raw keys select Legacy identities. */
  recipientPubKeys: Array<string | Recipient>;
  /** Unix seconds; Core rejects timestamps more than 60 s in the future. */
  timestamp: number;
  network: Network;
  expectedNetworkHash?: string;
}

export interface BuildDepinMessageResult {
  hex: string;
  /** Byte-reversed hash, as displayed by Core. */
  messageHash: string;
  messageHashBytes: string;
  encryptedSize: number;
  /** Final ECIES map size, auto-included sender counted. */
  recipientCount: number;
  messageType: MessageType;
}

export function buildDepinMessage(params: BuildDepinMessageParams): Promise<BuildDepinMessageResult>;

export interface BuildDepinPreimageResult {
  encryptedPayloadHex: string;
  /** Exact 32-byte SHA256d digest that SignDigest must sign. */
  messageDigest: Uint8Array;
  messageDigestHex: string;
  messageType: MessageType;
  messageTypeByte: number;
  encryptedSize: number;
  recipientCount: number;
}

export function buildDepinPreimage(params: Omit<BuildDepinMessageParams, 'privateKey'>): Promise<BuildDepinPreimageResult>;

export type AssembleDepinMessageParams = EnvelopeNetwork & {
  token: string;
  senderAddress: string;
  encryptedPayloadHex: string;
  messageType: MessageType;
  timestamp: number;
}

export function assembleDepinMessage(
  params: AssembleDepinMessageParams,
  /** DER hex/bytes, or raw 64-byte r||s (DER-encoded automatically). */
  signature: string | Uint8Array,
): Promise<Omit<BuildDepinMessageResult, 'recipientCount'>>;

// ---------------------------------------------------------------------------
// Parse / verify
// ---------------------------------------------------------------------------

export interface ParsedDepinMessage {
  token: string;
  senderAddress: string;
  timestamp: number;
  messageType: MessageType;
  messageTypeByte: number;
  encryptedPayloadHex: string;
  signatureHex: string;
  isPreAuthenticated: boolean;
  hash: string;
  hashBytes: string;
  size: number;
  /** Envelope format: 3 (classic, ECIES) or 4 (PQ mode, ML-KEM-768). */
  format: 3 | 4;
}

export function parseDepinMessage(hexOrBytes: string | Uint8Array, options: EnvelopeNetwork & { maxPayloadBytes?: number }): Promise<ParsedDepinMessage>;

/** RPC shape returned by depinreceivemsg. */
export interface ReceivedDepinMessage {
  hash?: string;
  token: string;
  sender: string;
  timestamp: number;
  message_type: MessageType;
  encrypted_payload_hex: string;
  sender_pubkey_hex?: string;
  signature_hex: string;
}

export interface VerifyOptions {
  expectedNetworkHash?: string;
  network: Network;
  /** Optional fast path; still bound to the sender address before use. */
  senderPubKey?: string;
  resolveSenderPubKey?: (address: string) => string | Promise<string>;
}

export interface VerifyResult {
  signatureValid: boolean;
  authentication: Authentication;
  hash: string | null;
  /** Serialization whose hash160 matches the sender address (format 3). Always null for format 4. */
  senderPubKey: string | null;
  reason: string | null;
  /** 4 for envelope format 4; absent for format 3. */
  format?: 4;
}

export function verifyDepinReceivedMessage(
  message: ReceivedDepinMessage | ParsedDepinMessage,
  options: VerifyOptions,
): Promise<VerifyResult>;

// ---------------------------------------------------------------------------
// Non-custodial reception
// ---------------------------------------------------------------------------

export interface ReceiveLimits {
  maxMessages?: number;
  maxPayloadBytes?: number;
}

export interface ValidateAndDecryptOptions extends VerifyOptions {
  privateKey?: string | null;
  /** External opener (hardware): receives the raw payload bytes, the envelope
   *  context and the signed header, and returns plaintext, or null when the key
   *  is not among the recipients. Format 3 and format 4. */
  openPayload?: OpenPayload | null;
  requestedToken?: string | null;
  limits?: ReceiveLimits;
  /** Format 4 (PQ mode): the reception key of the reader. Give `decapsulate`
   *  (a device keeps dk) or `kemSecretKey`. `privateKey` does not open format 4. */
  receiver?: DepinPqReceiver | null;
}

/** The signed header of a received message: what a device needs to derive the envelope context itself. */
export interface DepinEnvelopeHeader {
  token: string;
  senderAddress: string;
  timestamp: number;
  /** 1 private, 2 group. */
  messageType: number;
}
export type OpenPayload = (
  payloadBytes: Uint8Array,
  context: Uint8Array,
  header: DepinEnvelopeHeader,
) => Promise<Uint8Array | string | null> | Uint8Array | string | null;

export interface DepinPqReceiver {
  /** The reader's address (Legacy, strict ECDSA or strict PQ): its dest_id selects the entry. */
  address: string;
  /** Registered ML-KEM-768 encapsulation key (hex or bytes, 1184 bytes). */
  kemPublicKey: string | Uint8Array;
  decapsulate?: (kemCiphertext: Uint8Array) => Promise<Uint8Array> | Uint8Array;
  kemSecretKey?: string | Uint8Array;
}

export interface ValidatedDepinMessage {
  ok: boolean;
  reason: string | null;
  hash: string | null;
  message: { token: string; sender: string; timestamp: number; messageType: MessageType } | null;
  signatureValid: boolean;
  authentication: Authentication;
  senderPubKey: string | null;
  /** null when this key is not among the recipients (not an error). */
  plaintext: string | null;
  /** 4 for envelope format 4; absent for format 3. */
  format?: 4;
}

export function validateAndDecryptDepinMessage(
  message: ReceivedDepinMessage,
  options: ValidateAndDecryptOptions,
): Promise<ValidatedDepinMessage>;

export interface DecodedReceiveResponse {
  messages: ValidatedDepinMessage[];
  hasMore: boolean | null;
  wasEncrypted: boolean;
  /** Protocol-5 challenge chaining (300 s), when the reply carries it. */
  nextChallenge: string | null;
  nextExpiresIn: number | null;
}

export function decodeDepinReceiveResponse(rpcResult: unknown, options: ValidateAndDecryptOptions): Promise<DecodedReceiveResponse>;

export function decryptDepinReceivedMessage(message: ReceivedDepinMessage, privateKey: string, options: EnvelopeNetwork): Promise<{ plaintext: string | null }>;

export function decryptDepinReceiveEncryptedPayload(encryptedPayloadHex: string, recipientPrivateKey: string, context: Uint8Array): Promise<string | null>;

// ---------------------------------------------------------------------------
// Recipient resolution / assisted send (network injected)
// ---------------------------------------------------------------------------

export interface DepinRpc {
  call(method: string, params: unknown[]): Promise<unknown>;
}

export interface ResolveDepinRecipientsParams {
  /** Optional exact subset; unlisted addresses always fail. Sender is still included. */
  selectedAddresses?: string[];
  token: string;
  poolRoot: string;
  /** Pool limit, 1..50. Applied to the final map, sender included. */
  maxRecipients: number;
  senderPubKey: string;
  senderAddress: string;
  context: DepinRpcContext;
  rpc: DepinRpc;
  /** Pinned pool key: the reply envelope is verified against it BEFORE the
   *  recipients are interpreted. */
  poolPublicKey?: string;
  network?: Network;
}

export interface DecodedDepinRecipients {
  /**
   * Exact holder identities, as returned by the node. Includes the
   * sender's revealed key when the sender is itself a holder
   * (senderIncludedInHolders); buildDepinMessage auto-includes it otherwise.
   */
  recipientPubKeys: Array<string | Recipient>;
  /** Final ECIES map size, sender included. */
  recipientCount: number;
  senderIncludedInHolders: boolean;
  ancestors: string[];
  maxRecipients: number;
  recipients: Recipient[];
  skipped: {
    noPubKey: number | null;
    noPubKeyComplete: boolean | null;
    restricted: number | null;
    restrictedComplete: boolean | null;
  };
}

export interface DepinRecipientsResolution extends DecodedDepinRecipients {
  context: DepinRpcContext;
  body: Record<string, unknown>;
  membershipChanged: boolean;
}

export function resolveDepinRecipients(params: ResolveDepinRecipientsParams): Promise<DepinRecipientsResolution>;
/** PQ mode (protocol 7 context): see resolveDepinRecipientsPQ. */
export function resolveDepinRecipients(params: ResolveDepinRecipientsPQParams): Promise<DepinRecipientsResolutionPQ>;

export function buildDepinMessageForPool(
  params: ResolveDepinRecipientsParams & Omit<BuildDepinMessageParams, 'recipientPubKeys'>,
): Promise<BuildDepinMessageResult & { resolution: DepinRecipientsResolution; context: DepinRpcContext }>;

/** Non-custodial overload: recipient encryption stays local and the identity
 * signs the exact digest returned by buildDepinPreimage. */
export function buildDepinMessageForPool(
  params: Omit<ResolveDepinRecipientsParams, 'senderPubKey' | 'senderAddress'> &
    Omit<BuildDepinMessageParams, 'recipientPubKeys' | 'privateKey' | 'senderAddress' | 'senderPubKey'> & {
      identity: SenderIdentity;
      network: Network;
      senderAddress?: never;
      senderPubKey?: never;
      privateKey?: never;
    },
): Promise<BuildDepinMessageResult & { resolution: DepinRecipientsResolution; context: DepinRpcContext }>;

/** PQ mode: resolves the reception keys, builds format 4 and signs it with identity.signMessage. */
export function buildDepinMessageForPool(
  params: Omit<ResolveDepinRecipientsPQParams, 'senderAddress'> & {
    identity: PqModeIdentity;
    timestamp: number;
    messageType: MessageType;
    message: string;
    maxMessageBytes?: number;
    network: Network;
  },
): Promise<BuildDepinMessagePQResult & { resolution: DepinRecipientsResolutionPQ; context: DepinRpcContextPQ }>;

/** Pure decoder for an already verified/decoded recipients body. */
export function decodeDepinRecipientDirectory(
  body: unknown,
  params: { token: string; poolRoot: string; network?: Network; requireComplete?: boolean },
): Promise<Recipient[]>;
export function decodeDepinRecipients(
  body: unknown,
  params: Omit<ResolveDepinRecipientsParams, 'rpc' | 'poolPublicKey' | 'context'>,
): Promise<DecodedDepinRecipients>;

// ---------------------------------------------------------------------------
// Transport privacy wrapper
// ---------------------------------------------------------------------------

export function wrapMessageForServer(
  messageHex: string,
  serverPubKeyHex: string,
  senderAddress: string,
  genesis: string,
): Promise<{ sender: string; encrypted: string }>;

export function unwrapMessageFromServer(
  encryptedHex: string,
  recipientPrivateKey: string,
  options: EnvelopeNetwork & { parseJson?: boolean },
): Promise<string | unknown | null>;

// ---------------------------------------------------------------------------
// Tokens / scope
// ---------------------------------------------------------------------------

export function validateDepinSectionToken(
  token: string,
  options?: { maxLength?: number },
): { valid: boolean; error: string | null; parts: string[] | null };

export function isDepinTokenInScope(messageToken: string, requestedRootOrSection: string): boolean;

export function getDepinTokenAncestors(token: string, stopAt?: string): string[];

// ---------------------------------------------------------------------------
// Keys / addresses
// ---------------------------------------------------------------------------

export function isWIF(str: string): boolean;
export function wifToHex(wif: string): Promise<string>;
export function normalizePrivateKeyTo32Bytes(wifOrHex: string): Promise<Uint8Array>;
export function parsePublicKey(pubKey: string | Uint8Array): { bytes: Uint8Array; pointId: string };
export function derivePublicKeyForms(privKeyBytes: Uint8Array): {
  compressed: Uint8Array;
  uncompressed: Uint8Array;
};
export function privateKeyMatchesPublicKey(privKeyBytes: Uint8Array, pubKey: string | Uint8Array): boolean;
/**
 * Decodes a Legacy Base58 P2PKH address. Use decodeDepinAddress for both families. Bech32m witness addresses — nc1…/tnc1… (AuthScript v1),
 * pq1…/tpq1… (PQ v2), nq1…/tnq1… (ECDSA v3) — are rejected with an explicit
 * "DePIN requires a Legacy P2PKH address" error.
 */
export function decodeP2PKHAddress(
  address: string,
  network?: Network | null,
): Promise<{ version: number; payload: Uint8Array; network: 'mainnet' | 'test' | null }>;
/** Legacy P2PKH or strict ECDSA; strict PQ (`pq1z…` / `tpq1z…`) too with `allowPQ` (PQ mode only). */
export function decodeDepinAddress(
  address: string,
  network?: Network | null,
  options?: { allowPQ?: boolean },
): Promise<{ type: 'legacy' | 'ecdsa' | 'pq'; payload: Uint8Array; network: 'mainnet' | 'test'; recipientId: string }>;
export function encodeEcdsaAddress(publicKey: Uint8Array, network: Network): string;
export function strictEcdsaCommitment(publicKey: Uint8Array): Uint8Array;
export function pubKeyMatchesAddress(pubKeyBytes: Uint8Array, address: string, network?: Network): Promise<boolean>;
export function normalizeNetwork(network: Network): 'mainnet' | 'test';
export const P2PKH_PREFIX: { mainnet: number; test: number };

// ---------------------------------------------------------------------------
// Byte / hash utilities
// ---------------------------------------------------------------------------

export function hexToBytes(hex: string): Uint8Array;
export function bytesToHex(bytes: Uint8Array): string;
export function normalizeHex(hex: string): string | null;
export function concatBytes(...arrays: Uint8Array[]): Uint8Array;
export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
export function sha256(data: Uint8Array): Promise<Uint8Array>;
export function doubleSha256(data: Uint8Array): Promise<Uint8Array>;
export function ripemd160(data: Uint8Array): Uint8Array;
export function hash160(data: Uint8Array): Promise<Uint8Array>;
export function base58Encode(bytes: Uint8Array): string;
export function base58CheckEncode(version: number, payload: Uint8Array): Promise<string>;
export function base58Decode(str: string): Uint8Array;
export function base58CheckDecode(str: string): Promise<{ version: number; payload: Uint8Array }>;

// ---------------------------------------------------------------------------
// ECIES primitives
// ---------------------------------------------------------------------------

export interface Recipient {
  address: string;
  publicKey: string | Uint8Array;
  network?: Network;
}
export type EnvelopeNetwork = { network: Network; expectedNetworkHash?: string } | { expectedNetworkHash: string; network?: Network };
export function messageContext(fields: { token: string; senderAddress: string; timestamp: number; messageTypeByte: number }, genesis: string): Uint8Array;
export function transportContext(use: 'reply' | 'submit', genesis: string): Uint8Array;

export interface EciesMessage {
  version: 3;
  commitment: Uint8Array;
  ephemeralPubKey: Uint8Array;
  encryptedPayload: Uint8Array;
  recipientKeys: Map<string, Uint8Array>;
}

export function eciesEncrypt(plaintext: Uint8Array, recipientPubKeys: Array<string | Uint8Array | Recipient>, context: Uint8Array): Promise<EciesMessage>;
export function serializeEciesMessage(msg: EciesMessage): Uint8Array;
export function deserializeEciesMessage(
  serialized: Uint8Array,
  options?: { maxBytes?: number; maxRecipients?: number; maxPlaintext?: number },
): EciesMessage;
export function eciesDecrypt(msg: EciesMessage, privKeyBytes: Uint8Array, context: Uint8Array, address?: string): Promise<Uint8Array | null>;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const MAX_DEPIN_RECIPIENTS: number;
export const MAX_DEPIN_MESSAGE_SIZE: number;
export const DEPIN_RECEIVE_MAX_LIMIT: number;
export const MAX_DEPIN_TOKEN_LENGTH: number;

/** Test-only deterministic RNG hook. Never call in production. */
export function _setDepinTestRng(fn: ((len: number) => Uint8Array) | null): void;

// ---------------------------------------------------------------------------
// Protocol 5 — errors (stable codes)
// ---------------------------------------------------------------------------

export class DepinError extends Error {
  code: string;
  cause?: unknown;
}
/** Malformed shape, encoding, limits or invariant violations. */
export class DepinProtocolError extends DepinError {
  code: 'DEPIN_PROTOCOL';
}
/** poolsig invalid, or key/address inconsistent with the reply. */
export class DepinReplyAuthenticationError extends DepinError {
  code: 'DEPIN_REPLY_AUTH';
}
/** An authenticated reply that cannot be opened/decrypted. */
export class DepinReplyDecryptionError extends DepinError {
  code: 'DEPIN_REPLY_DECRYPT';
}
/** Service identity, pool root or pool key differ from the recorded pin. */
export class PoolPinMismatchError extends DepinError {
  code: 'DEPIN_PIN_MISMATCH';
}
/** A flow was invoked without a required signing/opening capability. */
export class DepinCapabilityError extends DepinError {
  code: 'DEPIN_CAPABILITY';
}

// ---------------------------------------------------------------------------
// Protocol 5 — signmessage-compatible recoverable signatures (spec 3.3)
// ---------------------------------------------------------------------------

export const NEURAI_MESSAGE_MAGIC: string;

export function base64Encode(bytes: Uint8Array): string;
export function base64Decode(str: string): Uint8Array;

/** Decodes a WIF keeping network and compression flag. */
export function decodeWIF(wif: string): {
  privateKey: Uint8Array;
  compressed: boolean;
  network: 'mainnet' | 'test';
};

export function neuraiSignedMessageHash(message: string, address?: string): Uint8Array;
export function signRecoverableMessage(message: string, privateKey: string, options?: { address?: string; compressed?: boolean }): string;
export function recoverPublicKeyFromMessage(message: string, signatureBase64: string, address?: string): string;
export function verifyRecoverableMessage(
  message: string,
  signatureBase64: string,
  expectedPublicKey: string | Uint8Array,
  address?: string,
): boolean;

export const DEPIN_RPC_PROTOCOL: 6;
export interface DepinBootstrapRequest {
  protocol: 6;
  request_id: string;
  timestamp_ms: number | bigint;
}
export interface DepinRpcContext {
  network: string;
  pool_pubkey: string;
  pool_root: string;
  instance_id: string;
  membership_revision: string;
  membership_height: number;
  membership_blockhash: string;
  clockOffsetMs?: number;
}
export interface DepinRpcRequest extends DepinBootstrapRequest {
  network: string;
  pool_pubkey: string;
  pool_root: string;
  instance_id: string;
  membership_revision: string;
  token: string;
  address: string;
  challenge: string;
  args: Record<string, unknown>;
  signature: string;
}
export interface DepinSequenceCursor {
  version: 1;
  stream_id: string;
  after_seq: number | bigint;
  scope: string;
  address: string;
  from_timestamp: number | bigint;
}
export interface CreateDepinRpcRequestParams {
  method: string;
  context?: DepinRpcContext;
  token?: string;
  address?: string;
  challenge?: string;
  args?: Record<string, unknown>;
  timestampMs?: number | bigint;
  requestId?: string;
  clock?: () => number;
}
export function createDepinRpcRequest(params: CreateDepinRpcRequestParams): DepinRpcRequest | DepinBootstrapRequest;
export function depinRequestBytes(method: string, request: DepinBootstrapRequest | DepinRpcRequest): Uint8Array;
export function depinRequestHash(method: string, request: DepinBootstrapRequest | DepinRpcRequest): string;
export function buildDepinRpcRequestPreimage(params: { method: string; request: DepinBootstrapRequest | DepinRpcRequest }): string;
/** Compatibility names use the full RPC 6 request. Old DEPIN-REQ/GET/CLEAR fields are rejected. */
export const buildDepinRequestPreimage: typeof buildDepinRpcRequestPreimage;
export const buildDepinGetPreimage: typeof buildDepinRpcRequestPreimage;
export const buildDepinClearPreimage: typeof buildDepinRpcRequestPreimage;
export interface DepinReplyFields extends Omit<DepinRpcContext, 'clockOffsetMs'> {
  protocol: 6;
  request_hash: string;
  body_kind: 0 | 1;
  poolsig: string;
}
export interface PlainDepinReply extends DepinReplyFields {
  body_kind: 0;
  body: string;
}
export interface BoundDepinReply extends DepinReplyFields {
  body_kind: 1;
  encrypted: string;
}
export function buildDepinRpcResponsePreimage(params: {
  method: string;
  reply: PlainDepinReply | BoundDepinReply;
  requestHash: string;
}): string;
declare const VERIFIED_REPLY: unique symbol;
export interface VerifiedDepinReply {
  readonly [VERIFIED_REPLY]: true;
  readonly kind: 'plain' | 'bound';
  readonly replyHex: string;
  readonly method: string;
  readonly address: string;
  readonly poolPublicKey: string;
  readonly context: DepinRpcContext;
}
export function isVerifiedDepinReply(value: unknown): value is VerifiedDepinReply;
export function buildDepinReplyPreimage(params: {
  method: string;
  reply: PlainDepinReply | BoundDepinReply;
  request: DepinBootstrapRequest | DepinRpcRequest;
}): string;
export function verifyDepinReply(params: {
  reply: unknown;
  method: string;
  request: DepinBootstrapRequest | DepinRpcRequest;
  poolPublicKey: string | Uint8Array;
  expectedNetworkHash?: string;
}): VerifiedDepinReply;
export function decodePlainReply(reply: VerifiedDepinReply): Record<string, unknown>;
export type OpenReply = (encryptedHex: string, context: Uint8Array) => Promise<Uint8Array | string | null> | Uint8Array | string | null;
export function openBoundReply(reply: VerifiedDepinReply, opener: string | OpenReply): Promise<Record<string, unknown>>;
/** Pin of a pool in the classic mode (protocol 6). Pins of 5.x carry no protocol/mode and are read as classic. */
export interface PoolPin {
  serviceId: string;
  protocol?: 6;
  mode?: 'classic';
  poolRoot: string;
  poolPublicKey: string;
  network?: string;
}
/** Pin of a pool in the PQ mode (protocol 7): the strict PQ address of the pool. */
export interface PoolPinPQ {
  serviceId: string;
  protocol: 7;
  mode: 'pq';
  poolRoot: string;
  poolAddress: string;
  network?: string;
}
/**
 * 'pinned' (a pin of either mode), 'key' (classic pool key learned out of
 * band), 'address' (PQ pool address learned out of band) or 'tofu'. A pin is
 * never followed into the other mode: that needs a new pin confirmed by the user.
 */
export type PoolTrust =
  | { mode: 'pinned'; pin: PoolPin | PoolPinPQ }
  | { mode: 'key'; poolPublicKey: string }
  | { mode: 'address'; poolAddress: string }
  | { mode: 'tofu' };
export interface DepinPoolInfoResult {
  /** Discriminant: 6 here, 7 for DepinPoolInfoResultPQ. */
  protocol: 6;
  info: Record<string, unknown> & {
    enabled: boolean;
    token: string;
    maxrecipients: number;
    maxmessagesize: number;
    protocol: 6;
    depinpoolpkey: string;
    depinpoolkeyaddress?: string;
    server_time_ms: number;
  };
  pin: PoolPin;
  context: DepinRpcContext;
  trust: 'pinned' | 'key' | 'tofu';
  fingerprint: string;
}
export interface DepinPoolInfoResultPQ {
  protocol: 7;
  info: Record<string, unknown> & {
    enabled: boolean;
    maxrecipients: number;
    maxmessagesize: number;
    protocol: 7;
    mode: 'pq';
    pool_address: string;
    pool_root: string;
    transport_kem_suite: 'ML-KEM-768';
    transport_kem_pubkey: string;
    transport_key_id: string;
    max_message_wire_bytes?: number;
    max_signature_bytes?: number;
    server_time_ms: number;
  };
  pin: PoolPinPQ;
  context: DepinRpcContextPQ;
  trust: 'pinned' | 'address' | 'tofu';
  /** poolAddressFingerprint of the pool address. */
  fingerprint: string;
}
export interface DepinPoolInfoParams {
  rpc: DepinRpc;
  serviceId: string;
  trust: PoolTrust;
  network?: Network;
  expectedNetworkHash?: string;
  timestampMs?: number;
  requestId?: string;
  /**
   * 6 (classic), 7 (PQ) or 'auto'. Default: the protocol of the pin, 6 for
   * trust 'key', 7 for 'address', 'auto' for 'tofu' (protocol 6 first, then
   * the one an unsupported_protocol answer names). A pinned or explicit
   * protocol never follows that answer: PoolPinMismatchError.
   */
  protocol?: 6 | 7 | 'auto';
}
/** Classic mode: explicit protocol 6, trust 'key' or a classic pin. */
export function getDepinPoolInfo(
  params: DepinPoolInfoParams &
    (
      | { protocol: 6 }
      | { protocol?: undefined; trust: { mode: 'key'; poolPublicKey: string } | { mode: 'pinned'; pin: PoolPin } }
    ),
): Promise<DepinPoolInfoResult>;
/** PQ mode: explicit protocol 7, trust 'address' or a PQ pin. */
export function getDepinPoolInfo(
  params: DepinPoolInfoParams &
    (
      | { protocol: 7 }
      | { protocol?: undefined; trust: { mode: 'address'; poolAddress: string } | { mode: 'pinned'; pin: PoolPinPQ } }
    ),
): Promise<DepinPoolInfoResultPQ>;
/** TOFU or 'auto': either mode; narrow with `result.protocol`. */
export function getDepinPoolInfo(params: DepinPoolInfoParams): Promise<DepinPoolInfoResult | DepinPoolInfoResultPQ>;
export function decodeDepinPoolInfo(
  params: Omit<DepinPoolInfoParams, 'rpc' | 'protocol'> & { reply: unknown; request: DepinBootstrapRequest },
): Promise<DepinPoolInfoResult>;
export function poolKeyFingerprint(publicKey: string | Uint8Array): string;
export interface DepinAuthSigningContext {
  kind: 'rpc';
  /** 7 in the PQ mode; absent in the classic mode. */
  protocol?: 7;
  method: string;
  request: DepinRpcRequest | DepinRpcRequestPQ;
  requestHash: string;
}
/** What a signer is asked to sign for a format 4 message: "DEPIN-MSG-v4|" ‖ hex(digest). */
export interface DepinMessageSigningContextPQ {
  kind: 'message';
  protocol: 7;
  format: 4;
  expectedNetworkHash: string;
  token: string;
  senderAddress: string;
  timestamp: number;
  messageType: number;
  digest: string;
  /** Hex format 4 envelope: with the header fields it gives the digest. */
  encryptedPayload: string;
}
export interface DepinMessageSigningContext {
  kind: 'message';
  expectedNetworkHash: string;
  token: string;
  senderAddress: string;
  timestamp: number;
  messageType: number;
  encryptedPayloadHex: string;
}
export type SignMessage = (
  preimage: string,
  context?: DepinAuthSigningContext | DepinMessageSigningContextPQ,
) => Promise<string> | string;
/** Return the DER or compact signature, or throw when the signer declines. */
export type SignDigest = (digest: Uint8Array, context?: DepinMessageSigningContext) => Promise<Uint8Array | string> | Uint8Array | string;
export interface HolderIdentity {
  address: string;
  signMessage: SignMessage;
  openReply: OpenReply;
}
export interface SenderIdentity extends HolderIdentity {
  publicKey: string;
  signDigest: SignDigest;
}
/** The ML-KEM-768 reception key capability (PQ mode): reads format 4. */
export interface ReceiveCapability {
  /** Hex encapsulation key (1184 bytes). */
  kemPublicKey: string;
  /** SHA256(kemPublicKey), hex. */
  kemKeyId: string;
  /** Set when the key comes from a mnemonic of fewer than 24 words. */
  receiveWarning: string | null;
  decapsulate(kemCiphertext: Uint8Array): Promise<Uint8Array> | Uint8Array;
}
/** Any identity of the PQ mode: it signs with signMessage only; reading also needs ReceiveCapability. */
export interface PqModeIdentity {
  address: string;
  signMessage: SignMessage;
  kemPublicKey?: string;
  decapsulate?: (kemCiphertext: Uint8Array) => Promise<Uint8Array> | Uint8Array;
  /**
   * Opens a format 4 envelope without handing out the shared secret (a device
   * that keeps the whole open on chip). Used when `decapsulate` is absent.
   * Return null when the envelope has no entry for the identity. Throw an error
   * with `code: 'DEPIN_REPLY_DECRYPT'` (as DepinReplyDecryptionError has) when
   * it does not authenticate; any other error aborts the receive.
   */
  openPayload?: OpenPayload;
}
export interface PqIdentity {
  address: string;
  addressType: 'pq';
  /** Hex ML-DSA-44 public key (1312 bytes). */
  publicKey: string;
  network: 'mainnet' | 'test';
  signMessage: SignMessage;
}
/**
 * `receive` adds the receive/v1 reception key of the address:
 * { mnemonic, passphrase? } | { bip39Seed } | { kemSecretKey, kemPublicKey }.
 * Regtest needs `expectedNetworkHash` to derive it.
 */
export type ReceiveKeySource =
  | { mnemonic: string; passphrase?: string }
  | { bip39Seed: string | Uint8Array }
  | { kemSecretKey: string | Uint8Array; kemPublicKey: string | Uint8Array };
export function createSoftwareIdentity(params: {
  privateKey: string;
  network: Network;
  address?: string;
  addressType?: 'legacy' | 'ecdsa';
  receive?: undefined;
}): Promise<SenderIdentity & { network: 'mainnet' | 'test'; addressType: 'legacy' | 'ecdsa' }>;
export function createSoftwareIdentity(params: {
  privateKey: string;
  network: Network;
  address?: string;
  addressType?: 'legacy' | 'ecdsa';
  receive: ReceiveKeySource;
  expectedNetworkHash?: string;
}): Promise<SenderIdentity & ReceiveCapability & { network: 'mainnet' | 'test'; addressType: 'legacy' | 'ecdsa' }>;
/** Strict PQ identity: `pqSeed` (32-byte ML-DSA-44 seed) or `pqSecretKey` + `pqPublicKey`. */
export function createSoftwareIdentity(
  params: {
    addressType: 'pq';
    network: Network;
    address?: string;
    receive?: undefined;
  } & ({ pqSeed: string | Uint8Array } | { pqSecretKey: string | Uint8Array; pqPublicKey: string | Uint8Array }),
): Promise<PqIdentity>;
export function createSoftwareIdentity(
  params: {
    addressType: 'pq';
    network: Network;
    address?: string;
    receive: ReceiveKeySource;
    expectedNetworkHash?: string;
  } & ({ pqSeed: string | Uint8Array } | { pqSecretKey: string | Uint8Array; pqPublicKey: string | Uint8Array }),
): Promise<PqIdentity & ReceiveCapability>;
export function assertIdentityCapabilities(
  identity: unknown,
  capabilities: Array<'signMessage' | 'signDigest' | 'openReply' | 'decapsulate' | 'openPayload'>,
): void;
export type AnyDepinRpcContext = DepinRpcContext | DepinRpcContextPQ;
/** The identity a flow needs under a context: HolderIdentity (classic) or PqModeIdentity (PQ mode). */
export type DepinIdentityFor<C extends AnyDepinRpcContext> = C extends DepinRpcContextPQ ? PqModeIdentity : HolderIdentity;
/** Reading format 4 also needs the reception key, or an opener that keeps it. */
export type DepinReaderFor<C extends AnyDepinRpcContext> = C extends DepinRpcContextPQ
  ? PqModeIdentity & (Pick<ReceiveCapability, 'kemPublicKey' | 'decapsulate'> | { openPayload: OpenPayload })
  : HolderIdentity;
/** A verified context of either mode; a protocol 7 context runs the call sealed to the pool (callDepinRpcPQ). */
export interface DepinCallParams<C extends AnyDepinRpcContext = DepinRpcContext> {
  rpc: DepinRpc;
  context: C;
  method: string;
  identity?: DepinIdentityFor<C>;
  token?: string;
  address?: string;
  challenge?: string;
  args?: Record<string, unknown>;
  timestampMs?: number | bigint;
  requestId?: string;
}
type FlowParams<C extends AnyDepinRpcContext> = Omit<DepinCallParams<C>, 'method' | 'identity' | 'context'> & { context: C };
export function callDepinRpc<C extends AnyDepinRpcContext = DepinRpcContext>(
  params: DepinCallParams<C>,
): Promise<{ body: Record<string, unknown>; context: C; membershipChanged: boolean }>;
export class DepinRpcError extends Error {
  code: number;
  data: Record<string, unknown>;
  depinError: string | null;
  context: AnyDepinRpcContext;
}
export interface ChallengeResult<C extends AnyDepinRpcContext = DepinRpcContext> {
  challenge: string;
  expiresIn: number;
  type: 'receive' | 'admin';
  context: C;
}
export function requestDepinChallenge<C extends AnyDepinRpcContext = DepinRpcContext>(
  params: FlowParams<C> & { identity: DepinIdentityFor<C>; token: string; type?: 'receive' | 'admin' },
): Promise<ChallengeResult<C>>;
export function decodeChallengeResult(body: unknown, type: 'receive' | 'admin'): Omit<ChallengeResult, 'context'>;
export interface ReceiveMessagesResult<C extends AnyDepinRpcContext = DepinRpcContext> extends DecodedReceiveResponse {
  cursor: DepinSequenceCursor | null;
  context: C;
  membershipChanged: boolean;
  raw: Record<string, unknown>;
}
/** Under a PQ context only format 4 messages are shown (`ok`); the identity needs `decapsulate` or `openPayload`. */
export function receiveDepinMessages<C extends AnyDepinRpcContext = DepinRpcContext>(
  params: FlowParams<C> & {
    identity: DepinReaderFor<C>;
    token: string;
    challenge: string;
    network: Network;
    mode?: 'sequence' | 'timestamp';
    cursor?: DepinSequenceCursor | null;
    fromTimestamp?: number | bigint;
    afterHash?: string;
    timestamp?: number;
    limit?: number;
    requestedToken?: string;
    resolveSenderPubKey?: (address: string) => string | Promise<string>;
    limits?: ReceiveLimits;
  },
): Promise<ReceiveMessagesResult<C>>;
export interface DepinSection {
  name: string;
  label?: string;
  depth?: number;
  access?: string;
  messages?: number;
  [key: string]: unknown;
}
export function listDepinSectionsPublic<C extends AnyDepinRpcContext = DepinRpcContext>(
  params: FlowParams<C>,
): Promise<{ sections: DepinSection[]; context: C }>;
export function listDepinSectionsPrivate<C extends AnyDepinRpcContext = DepinRpcContext>(
  params: FlowParams<C> & { scope: string; identity: DepinIdentityFor<C>; challenge: string },
): Promise<{ sections: DepinSection[]; nextChallenge: string | null; nextExpiresIn: number | null; context: C }>;
export function clearDepinMessages<C extends AnyDepinRpcContext = DepinRpcContext>(
  params: FlowParams<C> & {
    identity: DepinIdentityFor<C>;
    challenge: string;
    scope?: string;
    mode?: 'expired' | 'all' | number | bigint;
  },
): Promise<Record<string, unknown> & { context: C }>;
/** Under a PQ context the message must be of format 4 and sent by the identity. */
export function submitDepinMessage<C extends AnyDepinRpcContext = DepinRpcContext>(
  params: FlowParams<C> & { identity: DepinIdentityFor<C>; messageHex: string },
): Promise<Record<string, unknown> & { result: 'success'; hash: string; context: C }>;
export function decodeSubmitResult(body: unknown): Record<string, unknown> & { result: 'success'; hash: string };

// ---------------------------------------------------------------------------
// PQ mode (protocol 7): RPC, transport sealing, pool discovery
// ---------------------------------------------------------------------------

export const DEPIN_RPC_PROTOCOL_PQ: 7;
export const DEPIN_RPC_PROTOCOLS: readonly [6, 7];
/** A verified protocol 7 context (getDepinPoolInfo). */
export interface DepinRpcContextPQ {
  protocol: 7;
  mode: 'pq';
  network: string;
  pool_address: string;
  pool_root: string;
  instance_id: string;
  transport_key_id: string;
  membership_revision: string;
  membership_height: number;
  membership_blockhash: string;
  /** The pool's ML-KEM-768 transport key (hex), from the signed descriptor. */
  transport_kem_pubkey: string;
  clockOffsetMs?: number;
}
export interface DepinBootstrapRequestPQ {
  protocol: 7;
  request_id: string;
  timestamp_ms: number | bigint;
}
export interface DepinRpcRequestPQ extends DepinBootstrapRequestPQ {
  network: string;
  pool_address: string;
  pool_root: string;
  instance_id: string;
  /** Z32 for a public request; the outer hash of its encapsulation otherwise. */
  outer_hash: string;
  membership_revision: string;
  token: string;
  address: string;
  challenge: string;
  args: Record<string, unknown>;
  signature: string;
}
export interface DepinReplyPQ {
  protocol: 7;
  network: string;
  pool_address: string;
  pool_root: string;
  instance_id: string;
  transport_key_id: string;
  outer_hash: string;
  membership_revision: string;
  membership_height: number;
  membership_blockhash: string;
  request_hash: string;
  body_kind: 0 | 1;
  poolsig: string;
  body?: string;
  encrypted?: string;
}
/** All a proxy sees of a sealed request. */
export interface DepinSealedRequest {
  protocol: 7;
  network: string;
  pool_address: string;
  instance_id: string;
  transport_key_id: string;
  kem_ct: string;
  sealed: string;
}
export interface DepinRequestEncapsulation {
  kemCiphertext: Uint8Array;
  /** Hex outer hash: the request binds to it. */
  outerHash: string;
  requestKey: Uint8Array;
  responseKey: Uint8Array;
}
export interface CreateDepinRpcRequestPQParams {
  method: string;
  context?: DepinRpcContextPQ;
  token?: string;
  address?: string;
  challenge?: string;
  args?: Record<string, unknown>;
  /** Hex outer hash of the request's encapsulation; Z32 (default) for a public request. */
  outerHash?: string;
  timestampMs?: number | bigint;
  requestId?: string;
  clock?: () => number;
}
export function createDepinRpcRequestPQ(params: CreateDepinRpcRequestPQParams): DepinRpcRequestPQ | DepinBootstrapRequestPQ;
/** R7: the bytes a protocol 7 request signs, after strict validation. */
export function depinRequestBytesPQ(method: string, request: DepinBootstrapRequestPQ | DepinRpcRequestPQ): Uint8Array;
export function depinRequestHashPQ(method: string, request: DepinBootstrapRequestPQ | DepinRpcRequestPQ): string;
/** 0 public, 1 timestamped, 2 read, 3 administration. */
export function depinRequestKindPQ(method: string, request: DepinBootstrapRequestPQ | DepinRpcRequestPQ): 0 | 1 | 2 | 3;
/** "DEPIN-RPC-REQUEST-v7|" ‖ hex(SHA256(R7)). */
export function buildDepinRpcRequestPreimagePQ(params: { method: string; request: DepinBootstrapRequestPQ | DepinRpcRequestPQ }): string;
/** "DEPIN-RPC-RESPONSE-v7|" ‖ hex(SHA256(Q7)). */
export function buildDepinRpcResponsePreimagePQ(params: { method: string; reply: DepinReplyPQ }): string;
export function depinOuterHash(
  method: string,
  identity: { network: string; pool_address: string; instance_id: string; transport_key_id: string },
  kemCiphertext: Uint8Array,
): Uint8Array;
export function depinTransportKeys(sharedSecret: Uint8Array, outerHash: Uint8Array): { requestKey: Uint8Array; responseKey: Uint8Array };
/** One encapsulation to the pool's transport key, for one request. */
export function encapsulateDepinRequest(method: string, context: DepinRpcContextPQ): DepinRequestEncapsulation;
export function sealDepinRpcRequest(
  encapsulation: DepinRequestEncapsulation,
  context: DepinRpcContextPQ,
  request: DepinRpcRequestPQ,
): DepinSealedRequest;
/** Short display fingerprint of a PQ pool address (four groups of four hex digits). */
export function poolAddressFingerprint(address: string): string;
export function verifyDepinReplyPQ(params: {
  reply: unknown;
  method: string;
  request: DepinBootstrapRequestPQ | DepinRpcRequestPQ;
  requestHash: string;
  outerHash?: string;
  responseKey?: Uint8Array | null;
  poolAddress: string;
  expectedNetworkHash?: string;
  transportKeyId?: string;
}): Promise<{
  body: Record<string, unknown>;
  context: Omit<DepinRpcContextPQ, 'transport_kem_pubkey' | 'clockOffsetMs'>;
  requestHash: string;
}>;
export function decodeDepinPoolInfoPQ(
  params: Omit<DepinPoolInfoParams, 'rpc' | 'protocol'> & { reply: unknown; request: DepinBootstrapRequestPQ; requestHash: string },
): Promise<DepinPoolInfoResultPQ>;
/** callDepinRpc under a protocol 7 context. */
export function callDepinRpcPQ(
  params: DepinCallParams<DepinRpcContextPQ>,
): Promise<{ body: Record<string, unknown>; context: DepinRpcContextPQ; membershipChanged: boolean }>;

// ---------------------------------------------------------------------------
// PQ mode: reception keys and recipients
// ---------------------------------------------------------------------------

/** A confirmed `NKEM` registration (depingetkemkeys, getpubkey kem_keys). */
export interface DepinKemKey {
  suite: 'ML-KEM-768';
  publicKey: string;
  keyId: string;
  height: number;
  blockhash: string;
  txid: string;
}
/** Registered reception keys, asked in batches of 50. A pool can lie: cross-check keyId when it matters. */
export function getDepinKemKeys(params: {
  rpc: DepinRpc;
  context: DepinRpcContextPQ;
  addresses: string[];
  timestampMs?: number | bigint;
}): Promise<Array<{ address: string; kemKey: DepinKemKey | null }>>;
export function decodeDepinKemKeys(body: unknown, addresses: string[]): Array<{ address: string; kemKey: DepinKemKey | null }>;
export function decodeDepinRecipientDirectoryPQ(
  body: unknown,
  params: { token: string; poolRoot: string; network?: Network; requireComplete?: boolean },
): Promise<Array<{ address: string; keyId: string; destId: string }>>;
export interface ResolveDepinRecipientsPQParams {
  rpc: DepinRpc;
  context: DepinRpcContextPQ;
  token: string;
  poolRoot?: string;
  /** Pool limit, 1..50, sender included. */
  maxRecipients: number;
  selectedAddresses?: string[];
  senderAddress: string;
  network?: Network;
  /** Optional cross-check of each key against an independent source. */
  verifyKemKey?: (address: string, kemKey: DepinKemKey) => boolean | Promise<boolean>;
  timestampMs?: number | bigint;
}
export interface DepinRecipientsResolutionPQ {
  recipients: Array<{ address: string; kemPublicKey: string; keyId: string }>;
  recipientCount: number;
  /** The sender is an entry (it has a registration) and can read its own message. */
  senderIncluded: boolean;
  senderIncludedInHolders: boolean;
  ancestors: string[];
  maxRecipients: number;
  skipped: {
    noKey: number | null;
    noKeyComplete: boolean | null;
    restricted: number | null;
    restrictedComplete: boolean | null;
  };
  body: Record<string, unknown>;
  context: DepinRpcContextPQ;
  membershipChanged: boolean;
}
export function resolveDepinRecipientsPQ(params: ResolveDepinRecipientsPQParams): Promise<DepinRecipientsResolutionPQ>;
// ---------------------------------------------------------------------------
// PQ mode: envelope format 4 and messages
// ---------------------------------------------------------------------------

export const DEPIN_ENVELOPE_FORMAT_PQ: 4;
export const MAX_DEPIN_MESSAGE_WIRE_BYTES_PQ: number;
export const MAX_DEPIN_SIGNATURE_BYTES_PQ: number;
export interface ParsedDepinEnvelopePQ {
  commitment: Uint8Array;
  payload: Uint8Array;
  entries: Array<{ destId: Uint8Array; kemCiphertext: Uint8Array; wrap: Uint8Array }>;
}
export interface DepinEnvelopeLimitsPQ {
  maxPlaintext?: number;
  maxRecipients?: number;
}
export function depinEnvelopeWireLimitPQ(maxPlaintext?: number, maxRecipients?: number): number;
export function depinMessageContextPQ(
  fields: { token: string; senderAddress: string; timestamp: number; messageTypeByte: number },
  genesis: string,
): Uint8Array;
/** Encrypts for [{ destId, publicKey }] (dest_id and registered key); entries are sorted by dest_id. */
export function sealDepinEnvelopePQ(
  plaintext: Uint8Array,
  recipients: Array<{ destId: string | Uint8Array; publicKey: string | Uint8Array }>,
  context: Uint8Array,
): Uint8Array;
/** Strict decoder; throws DepinProtocolError('Invalid KEM message payload: …'). */
export function parseDepinEnvelopePQ(envelope: string | Uint8Array, limits?: DepinEnvelopeLimitsPQ): ParsedDepinEnvelopePQ;
/**
 * Plaintext for one recipient, or null when the envelope has no entry for
 * `destId`. Any later failure throws DepinReplyDecryptionError.
 */
export function openDepinEnvelopePQ(
  envelope: string | Uint8Array | ParsedDepinEnvelopePQ,
  receiver: {
    destId: string | Uint8Array;
    publicKey: string | Uint8Array;
    decapsulate?: (kemCiphertext: Uint8Array) => Promise<Uint8Array> | Uint8Array;
    secretKey?: string | Uint8Array;
  },
  context: Uint8Array,
  limits?: DepinEnvelopeLimitsPQ,
): Promise<Uint8Array | null>;
export interface BuildDepinMessagePQParams {
  token: string;
  senderAddress: string;
  timestamp: number;
  messageType: MessageType | 1 | 2;
  message: string;
  /** Confirmed reception keys. Include the sender to read your own message; 'private' allows two entries. */
  recipients: Array<{ address: string; kemPublicKey: string | Uint8Array }>;
  signMessage: SignMessage;
  network?: Network;
  expectedNetworkHash?: string;
  maxMessageBytes?: number;
  maxRecipients?: number;
}
export interface BuildDepinMessagePQResult {
  hex: string;
  messageHash: string;
  messageHashBytes: string;
  encryptedSize: number;
  recipientCount: number;
  messageType: MessageType;
  format: 4;
}
/** Builds and signs a format 4 message; the signature is verified locally first. */
export function buildDepinMessagePQ(params: BuildDepinMessagePQParams): Promise<BuildDepinMessagePQResult>;
/** SHA256d(context ‖ var(encryptedPayload)). */
export function depinMessageDigestPQ(context: Uint8Array, encryptedPayload: Uint8Array): Uint8Array;
/** "DEPIN-MSG-v4|" ‖ hex(digest). */
export function depinMessageSigningTextPQ(digest: Uint8Array): string;

// ---------------------------------------------------------------------------
// PQ mode: ML-KEM-768, receive/v1 keys, NKEM, strict PQ addresses
// ---------------------------------------------------------------------------

export const DEPIN_KEM_SUITE_NAME: 'ML-KEM-768';
export const ML_KEM_768: Readonly<{
  publicKeyBytes: 1184;
  secretKeyBytes: 2400;
  seedBytes: 64;
  ciphertextBytes: 1088;
  sharedSecretBytes: 32;
}>;
/** FIPS 203 modulus check of an encapsulation key. */
export function checkMlKemPublicKey(publicKey: string | Uint8Array): boolean;
/** Hex SHA256(ek). */
export function mlKemKeyId(publicKey: string | Uint8Array): string;
export function mlKemEncapsulate(publicKey: string | Uint8Array): { kemCiphertext: Uint8Array; sharedSecret: Uint8Array };
export function mlKemDecapsulate(kemCiphertext: string | Uint8Array, secretKey: string | Uint8Array): Uint8Array;
export function hkdfSha512(ikm: Uint8Array, salt: Uint8Array | undefined, info: Uint8Array | undefined, length: number): Uint8Array;
/** BIP39 seed (PBKDF2-HMAC-SHA512, 2048 rounds) of a normalized mnemonic. */
export function bip39Seed(mnemonic: string, passphrase?: string): Uint8Array;
export interface DepinReceiveKeys {
  suite: 'ML-KEM-768';
  address: string;
  /** Hex dest_id of the address. */
  destId: string;
  keyId: string;
  /** Hex encapsulation key. */
  publicKey: string;
  /** dk: secret, keep in memory only. */
  secretKey: Uint8Array;
  /** Set for mnemonics of fewer than 24 words. */
  warning: string | null;
}
/** The receive/v1 reception key of an address. Regtest needs expectedNetworkHash. */
export function deriveDepinReceiveKeys(
  params: { address: string; network?: Network; expectedNetworkHash?: string } & (
    | { mnemonic: string; passphrase?: string; bip39Seed?: undefined }
    | { bip39Seed: string | Uint8Array; mnemonic?: undefined; passphrase?: undefined }
  ),
): Promise<DepinReceiveKeys>;
/** Hex `NKEM` registration output script of a reception key. */
export function buildNkemScript(publicKey: string | Uint8Array): string;
export function parseNkemScript(script: string | Uint8Array): { suite: 'ML-KEM-768'; publicKey: string; keyId: string } | null;
export function decodeStrictPqAddress(
  address: string,
  network?: Network | null,
): { type: 'pq'; payload: Uint8Array; network: 'mainnet' | 'test'; recipientId: string };
/** dest_id: 00 ‖ hash160 (Legacy), 03 ‖ commitment (strict ECDSA), 02 ‖ commitment (strict PQ). */
export function depinDestinationId(address: string, network?: Network | null): Promise<Uint8Array>;
/** Witness program of the strict PQ address of an ML-DSA-44 key (1312 bytes, or 0x05 ‖ key). */
export function strictPqCommitment(publicKey: Uint8Array): Uint8Array;
export function encodePqAddress(publicKey: Uint8Array, network: Network): string;
/** Node-compatible message signature of a strict PQ address (Base64, hedged ML-DSA-44). */
export function signPqMessage(message: string, secretKey: string | Uint8Array, publicKey: string | Uint8Array, address: string): string;
/** Verifies a message signature of a Legacy, strict ECDSA or strict PQ address; false on malformed input. */
export function verifyDepinAddressMessage(
  message: string,
  signature: string | Uint8Array,
  address: string,
  network?: Network | null,
): Promise<boolean>;
export {};
