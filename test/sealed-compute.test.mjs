import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeIntentPayload } from '../src/sanitizer.mjs';
import { buildConfidentialQuoteRequest, ReplayGuard } from '../src/intent-router.mjs';
import { commitQuote, verifyReveal, clearSealedAuction } from '../src/auction.mjs';
import { assertPrivacyTransport } from '../src/nym-transport.mjs';

test('sanitizer strips forbidden fields, raw IPs, and local paths', () => {
  const { clean, leaksBlocked } = sanitizeIntentPayload({
    originAsset: 'nep141:bsc-usdc.omft.near',
    destinationAsset: 'nep141:wrap.near',
    prompt: 'secret trading prompt',
    apiKey: 'sk-1234',
    hostIp: '203.0.113.42',
    memo: 'came from 203.0.113.42 path C:\\Users\\demo\\secret.txt',
  });
  assert.equal('prompt' in clean, false);
  assert.equal('apiKey' in clean, false);
  assert.equal('hostIp' in clean, false);
  assert.equal(clean.memo.includes('203.0.113.42'), false);
  assert.equal(clean.memo.includes('C:\\Users\\demo'), false);
  assert.ok(leaksBlocked >= 5);
});

test('1Click confidential quote request sets confidentiality=advanced and strips leaks', () => {
  const q = buildConfidentialQuoteRequest({
    originAsset: 'nep141:bsc-usdc.omft.near',
    destinationAsset: 'nep141:wrap.near',
    amount: '3400000',
    embeddedConfidentialAccount: true,
    refundTo: 'agent.near',
    recipient: 'miner.near',
    prompt: 'leak me',
  });
  assert.equal(q.payload.confidentiality, 'advanced');
  assert.equal(q.payload.depositType, 'CONFIDENTIAL_INTENTS');
  assert.equal(q.payload.recipientType, 'CONFIDENTIAL_INTENTS');
  assert.equal(q.payload.refundType, 'CONFIDENTIAL_INTENTS');
  assert.equal('prompt' in q.payload, false);
  assert.ok(q.intentDigest.startsWith('0x'));
});

test('ReplayGuard rejects reused nonces', () => {
  const g = new ReplayGuard();
  assert.equal(g.consume('nonce-1'), true);
  assert.throws(() => g.consume('nonce-1'), /Replay detected/);
});

test('sealed-bid auction matches lowest valid quote and hides losing bids & maxBudget', () => {
  const reveals = [
    { providerId: 'p1', modelClass: 'qwen/qwen3-14b', priceUnits: '4200000', latencyMs: 1100, salt: 'salt_one_123' },
    { providerId: 'p2', modelClass: 'qwen/qwen3-14b', priceUnits: '3400000', latencyMs: 1650, salt: 'salt_two_456' },
    { providerId: 'p3', modelClass: 'qwen/qwen3-14b', priceUnits: '6100000', latencyMs: 900, salt: 'salt_three_789' },
    { providerId: 'tampered', modelClass: 'qwen/qwen3-14b', priceUnits: '100', latencyMs: 50, salt: 'wrong_salt_999' },
  ];
  const commitments = new Map();
  for (const r of reveals) {
    const salt = r.providerId === 'tampered' ? 'real_salt_999' : r.salt;
    const c = commitQuote(r.providerId, r.priceUnits, r.latencyMs, salt);
    commitments.set(c.providerId, c.commitment);
  }
  assert.equal(verifyReveal(commitments.get('p2'), reveals[1]), true);
  assert.equal(verifyReveal(commitments.get('tampered'), reveals[3]), false);

  const res = clearSealedAuction({
    maxBudgetUnits: '5000000',
    maxLatencyMs: 2500,
    modelClass: 'qwen/qwen3-14b',
    reveals,
    commitments,
  });
  assert.equal(res.matched, true);
  assert.equal(res.winner.providerId, 'p2');
  assert.equal(res.eligibleCount, 2);
  assert.equal(res.rejectedCount, 2);
  assert.equal('maxBudgetUnits' in res.publicReceipt, false);
  assert.equal('p1' in res.publicReceipt, false);
});

test('Nym transport fails closed when SOCKS5 proxy is unreachable', async () => {
  await assert.rejects(
    () => assertPrivacyTransport({ requireNym: true, host: '127.0.0.1', port: 19999 }),
    /FAIL_CLOSED_NYM/
  );
});
