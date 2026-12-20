import crypto from 'node:crypto';
import { sanitizeIntentPayload } from './sanitizer.mjs';

/**
 * NEAR Intents 1Click Confidential Swap API builder & router.
 * Spec: docs.near-intents.org — uses `confidentiality: "advanced"` and
 * optional `CONFIDENTIAL_INTENTS` embedded deposit/recipient/refund types.
 */

const ONE_CLICK_DEFAULT_URL = 'https://1click.chaindefuser.com/v0/quote';

export function buildConfidentialQuoteRequest(raw) {
  const { clean, findings, leaksBlocked } = sanitizeIntentPayload(raw);

  const amount = String(clean.amount ?? '');
  if (!/^\d+$/.test(amount) || BigInt(amount) <= 0n) {
    throw new Error('amount must be a positive integer string in smallest units');
  }
  const originAsset = String(clean.originAsset || '').trim();
  const destinationAsset = String(clean.destinationAsset || '').trim();
  if (!originAsset || !destinationAsset) {
    throw new Error('originAsset and destinationAsset are required');
  }

  const confidentiality = clean.confidentiality === 'basic' ? 'basic' : 'advanced';
  const slippageBps = Math.min(Math.max(Number(clean.slippageBps ?? 50), 1), 500);
  const ttlSeconds = Math.min(Math.max(Number(clean.ttlSeconds ?? 300), 30), 3600);
  const deadline = new Date(Date.now() + ttlSeconds * 1000).toISOString();
  const embedded = Boolean(clean.embeddedConfidentialAccount);

  const payload = {
    dry: clean.dry !== false,
    swapType: clean.swapType === 'EXACT_OUTPUT' ? 'EXACT_OUTPUT' : 'EXACT_INPUT',
    slippageTolerance: slippageBps,
    originAsset,
    depositType: embedded ? 'CONFIDENTIAL_INTENTS' : 'ORIGIN_CHAIN',
    destinationAsset,
    amount,
    refundTo: String(clean.refundTo || ''),
    refundType: embedded ? 'CONFIDENTIAL_INTENTS' : 'ORIGIN_CHAIN',
    recipient: String(clean.recipient || ''),
    recipientType: embedded ? 'CONFIDENTIAL_INTENTS' : 'DESTINATION_CHAIN',
    deadline,
    confidentiality,
  };

  // Non-reversible intent digest for replay protection / audit trails (no secret leakage).
  const nonce = clean.nonce || crypto.randomBytes(16).toString('hex');
  const intentDigest =
    '0x' +
    crypto
      .createHash('sha256')
      .update(JSON.stringify({ ...payload, nonce }))
      .digest('hex');

  return {
    endpoint: clean.apiUrl || ONE_CLICK_DEFAULT_URL,
    payload,
    nonce,
    intentDigest,
    sanitization: { leaksBlocked, findings },
  };
}

/**
 * Simple replay-guard registry enforcing single-use nonces per agent intent.
 */
export class ReplayGuard {
  constructor() {
    this.seen = new Set();
  }
  consume(nonce) {
    if (!nonce || typeof nonce !== 'string') {
      throw new Error('nonce must be a non-empty string');
    }
    if (this.seen.has(nonce)) {
      throw new Error(`Replay detected: nonce "${nonce}" already consumed`);
    }
    this.seen.add(nonce);
    return true;
  }
}
