/**
 * Hash primitives. Pure-JS (noble) so they run under Hermes/React Native
 * (no crypto.subtle). Async signatures are kept for 2.2.1 compatibility.
 */

import { sha256 as nobleSha256 } from '@noble/hashes/sha256';
import { ripemd160 as nobleRipemd160 } from '@noble/hashes/ripemd160';

async function sha256(data) {
  return nobleSha256(data);
}

async function doubleSha256(data) {
  return nobleSha256(nobleSha256(data));
}

function ripemd160(data) {
  return nobleRipemd160(data);
}

async function hash160(data) {
  return nobleRipemd160(nobleSha256(data));
}

export { sha256, doubleSha256, ripemd160, hash160 };
