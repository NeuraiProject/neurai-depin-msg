#!/usr/bin/env python3
"""Run the SDK in the PQ mode (protocol 7, envelope format 4) against a real
Core pool: three disposable regtest nodes from Core's functional test
framework (feature_depin_pq.DepinPQTest), members of the three address
families with reception keys published on chain.

The SDK (test/integration/pq-core.mjs) discovers and pins the pool, derives
the receive/v1 keys from the wallet mnemonics, signs natively (Legacy, strict
ECDSA) or through the node wallet as an external signer (strict PQ, ML-DSA-44
from liboqs), sends and reads sealed. This driver checks the other direction:
the node and the independent Python client read what the SDK sent, and the
node verifies a strict PQ signature made by the SDK.

Requires NEURAI_SOURCE, NODE_BINARY and the built SDK. Private fixture data
(wallet words, keys, RPC credentials) travels over pipes, never to logs.
"""
import base64
import json
import os
from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path(os.environ['NEURAI_SOURCE']) / 'test/functional'))
from feature_depin_pq import DepinPQTest, TOKEN, KINDS  # noqa: E402
from test_framework.depin_pq import message_context, message_digest, signing_text  # noqa: E402
from test_framework.util import assert_equal  # noqa: E402


class SDKPQTest(DepinPQTest):
    def members(self):
        """alice, dave (strict PQ, pool node), bob (Legacy), carol, eve (strict ECDSA); eve publishes later."""
        pool, legacy_node, ecdsa_node = self.nodes
        self.mine(432)
        alice, dave = pool.getnewaddress(), pool.getnewaddress()
        bob = legacy_node.getnewaddress()
        carol, eve = ecdsa_node.getnewaddress(), ecdsa_node.getnewaddress()
        assert alice.startswith('tpq1') and carol.startswith('tnq1'), (alice, carol)
        for address in (alice, bob, carol, eve, dave):
            legacy_node.sendtoaddress(address, 20)
        self.mine()
        legacy_node.issue(TOKEN, 100, bob)
        self.mine()
        legacy_node.transfer(TOKEN + '!', 1, bob)
        self.mine()
        for address in (alice, carol, eve, dave):
            legacy_node.transferfromaddress(TOKEN, bob, 10, address, '', 0, '', bob)
            self.mine()
        for address in (alice, bob, carol, eve, dave):
            legacy_node.sendtoaddress(address, 5)
        self.mine()
        for node, address in ((pool, alice), (legacy_node, bob), (ecdsa_node, carol), (pool, dave)):
            assert node.depinpublishkemkey(address)['sent']
        self.mine()
        return {'alice': (pool, alice), 'dave': (pool, dave), 'bob': (legacy_node, bob),
                'carol': (ecdsa_node, carol), 'eve': (ecdsa_node, eve)}

    def wallet_url(self, node):
        return node.url + ('/wallet/primary' if node is self.nodes[0] else '')

    def urls(self, members):
        """RPC URLs after a restart: cookie authentication changes the credentials."""
        return {'url': self.nodes[0].url,
                'signers': {name: self.wallet_url(node) for name, (node, _) in members.items()}}

    def served(self, client, token, reader, digest):
        found = [m for m in client.receive(token, reader) if m['hash'] == digest]
        assert_equal(len(found), 1)
        return found[0]

    def run_test(self):
        pool, legacy_node, ecdsa_node = self.nodes
        members = self.members()
        self.clients()
        local = pool.depinpoolpkey()
        genesis = pool.getblockhash(0)

        fixture = {
            'url': pool.url,
            'genesis': genesis,
            'token': TOKEN,
            'poolAddress': local['address'],
            'transportKeyId': local['transport_key_id'],
            'members': {},
        }
        for name, (node, address) in members.items():
            words = node.getmywords()
            member = {
                'address': address,
                'family': 'pq' if address.startswith('tpq1') else 'ecdsa' if address.startswith('tnq1') else 'legacy',
                'signerUrl': self.wallet_url(node),
                'mnemonic': words['word_list'],
                'passphrase': words.get('passphrase', ''),
                'keyId': node.depinkeminfo(address)['key_id'] if name != 'eve' else None,
            }
            if member['family'] != 'pq':
                member['privateKey'] = node.dumpprivkey(address)
            fixture['members'][name] = member
        # Node signatures (liboqs ML-DSA-44 for the PQ address) for the SDK to verify
        probe = 'DEPIN-MSG-v4|' + '5a' * 32
        fixture['nodeSignatures'] = {name: {'text': probe, 'signature': node.signmessage(address, probe)}
                                     for name, (node, address) in members.items() if name in ('alice', 'bob', 'carol')}
        # A message sent by the pool node itself, signed by the PQ wallet
        fixture['nodeHash'] = pool.depinsendmsg(TOKEN, 'from the node, PQ alice', members['alice'][1])['hash']

        script = Path(__file__).with_name('pq-core.mjs')
        proc = subprocess.Popen([os.environ['NODE_BINARY'], str(script)], stdin=subprocess.PIPE,
                                stdout=subprocess.PIPE, text=True)

        def stage(name, **extra):
            proc.stdin.write(json.dumps({'stage': name, **extra}) + '\n')
            proc.stdin.flush()
            line = proc.stdout.readline()
            if not line:
                raise AssertionError('SDK integration process exited unexpectedly')
            result = json.loads(line)
            assert result.get('ok'), result
            self.log.info('SDK PQ integration: %s', result['stage'])
            return result.get('result') or {}

        network = bytes.fromhex(genesis)
        bob = members['bob'][1]
        try:
            sent = stage('initial', fixture=fixture)

            self.log.info('The node and the independent Python client read what the SDK sent')
            for name, reader_name in (('bob', 'carol'), ('alice', 'bob'), ('carol', 'dave')):
                expected = sent['texts'][name]
                node, reader = members[reader_name]
                client = {'pq': self.pq_client, 'legacy': self.legacy_client,
                          'ecdsa': self.ecdsa_client}[fixture['members'][reader_name]['family']]
                message = self.served(client, TOKEN, reader, sent['hashes'][name])
                assert 'sender_pubkey_hex' not in message
                assert_equal(node.depinopenmsg(reader, message), expected)
                assert_equal(self.read_independently(node, reader, message, network), expected)
            # The private message reaches dave only
            assert_equal(self.served(self.pq_client, TOKEN, members['dave'][1], sent['hashes']['carol'])['message_type'],
                         'private')
            assert sent['hashes']['carol'] not in [m['hash'] for m in self.legacy_client.receive(TOKEN, bob)]

            self.log.info('The node verifies a strict PQ signature made by the SDK, and refuses another text')
            native = sent['nativeSignature']
            assert native['address'].startswith('tpq1')
            assert pool.verifymessage(native['address'], native['signature'], native['text'])
            assert not pool.verifymessage(native['address'], native['signature'], native['text'] + '.')
            # And the SDK's envelope digest is the node's: the signature covers the served bytes
            message = self.served(self.legacy_client, TOKEN, bob, sent['hashes']['alice'])
            context = message_context(network, message['token'], message['sender'], message['timestamp'],
                                      KINDS[message['message_type']])
            envelope = bytes.fromhex(message['encrypted_payload_hex'])
            assert_equal(message_digest(context, envelope)[::-1].hex(), sent['hashes']['alice'])
            signature = base64.b64encode(bytes.fromhex(message['signature_hex'])).decode()
            assert pool.verifymessage(message['sender'], signature, signing_text(context, envelope))

            self.log.info('A first registration renews the membership')
            ecdsa_node, eve = members['eve']
            assert ecdsa_node.depinpublishkemkey(eve)['sent']
            self.mine()
            stage('membership', keyId=ecdsa_node.depinkeminfo(eve)['key_id'])

            self.log.info('A restart keeps the pool address (same slot) and the history')
            self.restart_pool()
            stage('restart', **self.urls(members))

            self.log.info('Another identity slot is another pool: the pin refuses it')
            self.restart_pool(['-depinidentityslot=1'])
            stage('slot', poolAddress=pool.depinpoolpkey()['address'], **self.urls(members))
            self.restart_pool()
            stage('back', **self.urls(members))
        finally:
            proc.stdin.close()
            try:
                code = proc.wait(timeout=20)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
                raise
            assert code == 0, 'SDK integration process failed'


if __name__ == '__main__':
    SDKPQTest().main()
