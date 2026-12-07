#!/usr/bin/env python3
"""Writes depin_pq.json: vectors of the DePIN PQ mode (protocol 7, format 4)
from the node's independent Python client (Neurai test/functional:
test_framework/mlkem.py and depin_pq.py), which shares no code with the node
or with this SDK.

    NEURAI_SOURCE=/path/to/Neurai python3 test/fixtures/generate_depin_pq.py

Randomness comes from a deterministic stream (SHA256("neurai-depin-msg/pq" ‖
U32LE(i)) blocks), consumed in the order the SDK consumes it; the tests replay
it with _setDepinTestRng.
"""
import hashlib
import json
import os
import struct
import sys
from pathlib import Path

sys.path.insert(0, str(Path(os.environ['NEURAI_SOURCE']) / 'test/functional'))
from test_framework import mlkem  # noqa: E402
from test_framework.depin import compact, var  # noqa: E402
from test_framework.depin_pq import (COMMIT_TAG, _wrap_key, gcm_seal, label, message_context, message_digest,  # noqa: E402
                                     outer_hash, request_bytes, response_preimage, sha256, signing_text,
                                     transport_key)

TEST_GENESIS = '000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d'
MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
# Strict PQ address of the ML-DSA-44 key of seed 11…11 (testnet)
PQ_ADDRESS = 'tpq1zkm6c4tw5gq256duf5ff7j0xsahmlenqvq4qttlxrvpku2kcdx73sfj0xg6'
LEGACY_ADDRESS = 'tCEDTHevFvG9CF6SCw3c4E7yxi9Tmnvr2x'


class Stream:
    def __init__(self):
        self.buffer, self.counter = b'', 0

    def take(self, size):
        while len(self.buffer) < size:
            self.buffer += hashlib.sha256(b'neurai-depin-msg/pq' + struct.pack('<I', self.counter)).digest()
            self.counter += 1
        out, self.buffer = self.buffer[:size], self.buffer[size:]
        return out


def seed(name):
    return hashlib.sha512(name.encode()).digest()


def main():
    out = {'genesis': TEST_GENESIS}

    # ML-KEM-768 known answers (seed 00..3f, m 80..9f) and the modulus check
    ek, dk = mlkem.keypair_from_seed(bytes(range(64)))
    shared, ct = mlkem.encaps(ek, bytes(range(0x80, 0xa0)))
    bad = bytes([ct[0] ^ 1]) + ct[1:]
    out['mlkem'] = {'ek_sha256': sha256(ek).hex(), 'dk_sha256': sha256(dk).hex(), 'ct_sha256': sha256(ct).hex(),
                    'ss': shared.hex(), 'rejected_ss': mlkem.decaps(dk, bad).hex()}
    out['hkdf_sha512'] = {'ikm': '0b' * 22, 'salt': '000102030405060708090a0b0c', 'info': 'f0f1f2f3f4f5f6f7f8f9', 'length': 42,
                          'okm': mlkem.hkdf_sha512(bytes.fromhex('0b' * 22), bytes.fromhex('000102030405060708090a0b0c'),
                                                   bytes.fromhex('f0f1f2f3f4f5f6f7f8f9'), 42).hex()}

    # receive/v1 for a Legacy and a strict PQ address of the same mnemonic
    bip39 = mlkem.bip39_seed(MNEMONIC)
    network = bytes.fromhex(TEST_GENESIS)
    pq_commitment = bytes.fromhex('b6f58aadd440154d3789a253e93cd0edf7fccc0c0540b5fcc3606dc55b0d37a3')
    receive = []
    for address, dest in ((LEGACY_ADDRESS, bytes.fromhex('003a2d4145a4f098523b3e8127f1da87cfc55b8e79')),
                          (PQ_ADDRESS, b'\x02' + pq_commitment)):
        r_ek, _ = mlkem.receive_keys(bip39, network, dest)
        receive.append({'address': address, 'dest_id': dest.hex(), 'key_id': sha256(r_ek).hex()})
    out['receive_v1'] = {'mnemonic': MNEMONIC, 'cases': receive}

    # Envelope of format 4 for three recipients (Legacy, strict PQ, strict ECDSA ids)
    stream = Stream()
    recipients = []
    for i, dest in enumerate((bytes.fromhex('03' + '7a' * 32), b'\x00' + bytes(range(20)), b'\x02' + pq_commitment)):
        r_seed = seed('recipient-%d' % i)
        r_ek, _ = mlkem.keypair_from_seed(r_seed)
        recipients.append({'dest_id': dest.hex(), 'kem_seed': r_seed.hex(), 'ek': r_ek})
    fields = {'token': '&PQMSG/ROOM', 'sender': PQ_ADDRESS, 'timestamp': 1765000000, 'type': 2}
    context = message_context(network, fields['token'], fields['sender'], fields['timestamp'], fields['type'])
    text = 'Hola DePIN PQ ✓'.encode()
    content_key = stream.take(32)
    payload = gcm_seal(content_key, text, context, stream.take(12))
    commitment = sha256(label(COMMIT_TAG) + context + content_key)
    entries = []
    for r in sorted(recipients, key=lambda r: bytes.fromhex(r['dest_id'])):
        dest = bytes.fromhex(r['dest_id'])
        shared, kem_ct = mlkem.encaps(r['ek'], stream.take(32))
        wrapped = gcm_seal(_wrap_key(shared, context, dest, r['ek'], commitment, kem_ct), content_key,
                           context + var(dest), stream.take(12))
        entries.append(var(dest) + kem_ct + wrapped)
    envelope = bytes([0, 4, 2]) + commitment + var(payload) + compact(len(entries)) + b''.join(entries)
    digest = message_digest(context, envelope)
    out['envelope'] = {'fields': fields, 'plaintext': text.decode(), 'context': context.hex(),
                       'recipients': [{'dest_id': r['dest_id'], 'kem_seed': r['kem_seed']} for r in recipients],
                       'envelope': envelope.hex(), 'digest': digest.hex(), 'hash': digest[::-1].hex(),
                       'signing_text': signing_text(context, envelope)}

    # RPC 7: request preimages of every method, outer hash, transport keys, sealing, responses
    pool_ek, _ = mlkem.keypair_from_seed(seed('pool'))
    identity = {'network': TEST_GENESIS, 'pool_address': PQ_ADDRESS, 'pool_root': '&PQMSG', 'instance_id': 'bb' * 32,
                'membership_revision': 'cc' * 32, 'transport_key_id': sha256(pool_ek).hex()}
    base = {k: identity[k] for k in ('network', 'pool_address', 'pool_root', 'instance_id', 'membership_revision')}
    outer = 'dd' * 32

    def request(**extra):
        r = dict(base, protocol=7, outer_hash='00' * 32, request_id='ee' * 32, timestamp_ms=1765000000123,
                 token='&PQMSG', address='', challenge='', args={}, signature='')
        r.update(extra)
        return r

    cases = [
        ('depingetmsginfo', {'protocol': 7, 'request_id': 'ee' * 32, 'timestamp_ms': 1765000000123}),
        ('depingetkemkeys', request(args={'addresses': [LEGACY_ADDRESS, PQ_ADDRESS]})),
        ('depingetancestorrecipients', request(token='&PQMSG/ROOM', args={'max_results': 21, 'stop_at': '&PQMSG'})),
        ('depinlistsections', request()),
        ('depinpoolstats', request()),
        ('depinchallenge', request(outer_hash=outer, address=PQ_ADDRESS, args={'type': 'admin'})),
        ('depinreceivemsg', request(outer_hash=outer, token='&PQMSG/ROOM', address=LEGACY_ADDRESS, challenge='ab' * 32,
                                    args={'timestamp': 5, 'after_hash': '12' * 32, 'limit': 7})),
        ('depinreceiveseq', request(outer_hash=outer, token='&PQMSG/ROOM', address=PQ_ADDRESS, challenge='ab' * 32,
                                    args={'cursor': {'version': 1, 'stream_id': '34' * 32, 'after_seq': 9007199254740993,
                                                     'scope': '&PQMSG/ROOM', 'address': PQ_ADDRESS,
                                                     'from_timestamp': 3}, 'limit': 50, 'from_timestamp': 3})),
        ('depinclearmsg', request(outer_hash=outer, token='', address=PQ_ADDRESS, challenge='ab' * 32,
                                  args={'mode': 'hours', 'hours': 12})),
        ('depinsubmitmsg', request(outer_hash=outer, token='', address=PQ_ADDRESS, args={'message': envelope.hex()})),
        ('depinlistsections', request(outer_hash=outer, address=PQ_ADDRESS, challenge='ab' * 32)),
    ]
    out['requests'] = []
    for method, r in cases:
        data = request_bytes(method, r)
        out['requests'].append({'method': method, 'request': r, 'bytes': data.hex(), 'hash': sha256(data).hex()})

    shared, kem_ct = mlkem.encaps(pool_ek, stream.take(32))
    outer_bytes = outer_hash('depinchallenge', identity['network'], identity['pool_address'], identity['instance_id'],
                             identity['transport_key_id'], kem_ct)
    inner = json.dumps(cases[5][1]).encode()
    request_key, response_key = transport_key(shared, outer_bytes, False), transport_key(shared, outer_bytes, True)
    request_hash = sha256(request_bytes('depinchallenge', cases[5][1]))
    body = json.dumps({'challenge': 'ab' * 32, 'expires_in': 300, 'type': 'admin'}).encode()
    response = {'protocol': 7, 'network': identity['network'], 'pool_address': PQ_ADDRESS, 'pool_root': '&PQMSG',
                'instance_id': identity['instance_id'], 'transport_key_id': identity['transport_key_id'],
                'outer_hash': outer_bytes.hex(), 'membership_revision': 'cc' * 32, 'membership_height': 1234,
                'membership_blockhash': 'ff' * 32, 'request_hash': request_hash.hex(), 'body_kind': 1,
                'encrypted': gcm_seal(response_key, body, outer_bytes + request_hash, stream.take(12)).hex(),
                'poolsig': ''}
    public = dict(response, outer_hash='00' * 32, body_kind=0, body=b'{"keys":[]}'.hex(), request_hash='77' * 32)
    del public['encrypted']
    out['transport'] = {
        'identity': dict(identity, pool_kem_seed=seed('pool').hex()),
        'method': 'depinchallenge', 'kem_ct': kem_ct.hex(), 'shared_secret': shared.hex(),
        'outer_hash': outer_bytes.hex(), 'request_key': request_key.hex(), 'response_key': response_key.hex(),
        'inner': inner.decode(), 'sealed': gcm_seal(request_key, inner, outer_bytes, stream.take(12)).hex(),
        'response': response, 'response_preimage': response_preimage('depinchallenge', response),
        'response_body': body.decode(),
        'public_response': public, 'public_response_preimage': response_preimage('depingetkemkeys', public),
    }
    target = Path(__file__).with_name('depin_pq.json')
    target.write_text(json.dumps(out, indent=1) + '\n')
    print('wrote', target)


if __name__ == '__main__':
    main()
