import { sha256 } from '@noble/hashes/sha256';
import { concatBytes, hexToBytes } from './bytes.js';
import { serializeString, serializeInt64 } from './serialize.js';
import { normalizeNetwork } from './address.js';
import { DepinProtocolError } from './errors.js';

const MAIN_GENESIS = '00000044d33c0c0ba019be5c0249730424a69cb4c222153322f68c6104484806';
const TEST_GENESIS = '000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d';

export function expectedDepinNetwork(network, expectedNetworkHash) {
  if (expectedNetworkHash !== undefined) {
    if (!/^[0-9a-f]{64}$/.test(expectedNetworkHash)) throw new DepinProtocolError('Invalid expected genesis');
    return expectedNetworkHash;
  }
  if (network === 'regtest') throw new DepinProtocolError('regtest requires expectedNetworkHash');
  return normalizeNetwork(network) === 'mainnet' ? MAIN_GENESIS : TEST_GENESIS;
}

export function transportContext(use, genesis) {
  if (use !== 'reply' && use !== 'submit') throw new Error('Invalid transport context');
  return sha256(concatBytes(serializeString('Neurai/DePIN/' + use + '/v3'), hexToBytes(expectedDepinNetwork(undefined, genesis))));
}

export function messageContext(fields, genesis) {
  return sha256(concatBytes(serializeString('Neurai/DePIN/message/v3'), hexToBytes(expectedDepinNetwork(undefined, genesis)),
    serializeString(fields.token), serializeString(fields.senderAddress), serializeInt64(fields.timestamp), Uint8Array.of(fields.messageTypeByte)));
}
