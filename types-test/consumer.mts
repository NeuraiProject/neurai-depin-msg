// ESM consumer (.mts is ESM whatever package.json#type says), compiled by
// `npm run test:types` against the package (index.d.ts) the way an ESM
// application imports it, with skipLibCheck: false. scripts/test-package.mjs
// compiles a fuller NodeNext consumer against the packed tarball.
import {
  buildDepinMessageForPool,
  createSoftwareIdentity,
  decodeP2PKHAddress,
  getDepinPoolInfo,
  receiveDepinMessages,
  requestDepinChallenge,
  signRecoverableMessage,
  submitDepinMessage,
  verifyRecoverableMessage,
  type DepinRpc,
  type DepinRpcContext,
  type DepinRpcContextPQ,
  type PqIdentity,
  type PoolPinPQ,
  type ReceiveCapability,
  type SenderIdentity,
} from '@neuraiproject/neurai-depin-msg';

export const rpc: DepinRpc = { call: async () => ({}) };
export const identity: Promise<SenderIdentity> = createSoftwareIdentity({ privateKey: '11'.repeat(32), network: 'test' });
export const signature: string = signRecoverableMessage('probe', '11'.repeat(32));
export const verify = verifyRecoverableMessage;
export const decode = decodeP2PKHAddress;

// PQ mode: identities, discovery narrowed by `protocol`, flows typed by their context
export const pqIdentity: Promise<PqIdentity & ReceiveCapability> = createSoftwareIdentity({
  addressType: 'pq',
  pqSeed: '11'.repeat(32),
  network: 'test',
  receive: { mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about' },
});
export async function discover(): Promise<DepinRpcContext | DepinRpcContextPQ> {
  const found = await getDepinPoolInfo({ rpc, serviceId: 'pool', trust: { mode: 'tofu' }, network: 'test' });
  if (found.protocol === 7) {
    const pin: PoolPinPQ = found.pin;
    return pin.poolAddress ? found.context : found.context;
  }
  const classic: DepinRpcContext = found.context;
  return classic;
}
export async function pqFlow(context: DepinRpcContextPQ, reader: PqIdentity & ReceiveCapability): Promise<Array<4 | undefined>> {
  const { challenge, context: served } = await requestDepinChallenge({ rpc, context, identity: reader, token: '&POOL' });
  const same: DepinRpcContextPQ = served;
  const built = await buildDepinMessageForPool({
    rpc,
    context: same,
    identity: reader,
    token: '&POOL',
    timestamp: 1,
    messageType: 'group',
    message: 'x',
    maxRecipients: 10,
    network: 'test',
  });
  const format: 4 = built.format;
  await submitDepinMessage({ rpc, context, identity: reader, messageHex: built.hex });
  const received = await receiveDepinMessages({ rpc, context, identity: reader, token: '&POOL', challenge, network: 'test' });
  return format === 4 ? received.messages.map((m) => m.format) : [];
}
export async function pqRefusals(context: DepinRpcContextPQ, signer: PqIdentity) {
  // @ts-expect-error reading format 4 needs the reception key (decapsulate, kemPublicKey)
  await receiveDepinMessages({ rpc, context, identity: signer, token: '&POOL', challenge: '00', network: 'test' });
  const { context: served } = await requestDepinChallenge({ rpc, context, identity: signer, token: '&POOL' });
  // @ts-expect-error a PQ call gives a PQ context back
  const classic: DepinRpcContext = served;
  return classic;
}
