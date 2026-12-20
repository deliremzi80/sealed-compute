import crypto from 'node:crypto';

/**
 * Sealed-Bid Compute Quote Auction Engine.
 * Agents post a max budget + model class + latency SLA without revealing their treasury.
 * Providers submit blinded commitments first, then reveal quotes.
 * Clearing selects the lowest eligible quote <= maxBudget and NEVER exposes losing bids
 * or the agent's unused budget surplus.
 */

export function commitQuote(providerId, priceUnits, latencyMs, salt) {
  if (!providerId) throw new Error('providerId required');
  if (BigInt(priceUnits) <= 0n) throw new Error('priceUnits must be positive');
  if (!salt || salt.length < 8) throw new Error('salt must be >= 8 chars');
  const commitment =
    '0x' +
    crypto
      .createHash('sha256')
      .update(`${providerId}|${priceUnits}|${latencyMs}|${salt}`)
      .digest('hex');
  return { providerId, commitment };
}

export function verifyReveal(commitment, { providerId, priceUnits, latencyMs, salt }) {
  const recomputed = commitQuote(providerId, priceUnits, latencyMs, salt).commitment;
  return recomputed === commitment;
}

export function clearSealedAuction({ maxBudgetUnits, maxLatencyMs, modelClass, reveals, commitments }) {
  const maxB = BigInt(maxBudgetUnits);
  const eligible = [];
  let rejected = 0;

  for (const r of reveals) {
    const committed = commitments.get(r.providerId);
    if (!committed || !verifyReveal(committed, r)) {
      rejected++;
      continue;
    }
    if (r.modelClass !== modelClass) {
      rejected++;
      continue;
    }
    if (BigInt(r.priceUnits) > maxB || Number(r.latencyMs) > Number(maxLatencyMs)) {
      rejected++;
      continue;
    }
    eligible.push({
      providerId: r.providerId,
      priceUnits: BigInt(r.priceUnits),
      latencyMs: Number(r.latencyMs),
    });
  }

  eligible.sort((a, b) => {
    if (a.priceUnits !== b.priceUnits) return a.priceUnits < b.priceUnits ? -1 : 1;
    return a.latencyMs - b.latencyMs;
  });

  if (eligible.length === 0) {
    return {
      matched: false,
      eligibleCount: 0,
      rejectedCount: rejected,
      // Never leak agent maxBudget or losing bids.
      publicReceipt: {
        status: 'UNMATCHED',
        modelClass,
        commitmentHash: crypto.createHash('sha256').update(`unmatched:${modelClass}:${Date.now()}`).digest('hex'),
      },
    };
  }

  const winner = eligible[0];
  return {
    matched: true,
    winner: {
      providerId: winner.providerId,
      clearingPriceUnits: winner.priceUnits.toString(),
      latencyMs: winner.latencyMs,
    },
    eligibleCount: eligible.length,
    rejectedCount: rejected,
    // Public receipt omits maxBudget, surplus, and all losing quote values.
    publicReceipt: {
      status: 'MATCHED',
      modelClass,
      winnerProvider: winner.providerId,
      clearingCommitment:
        '0x' +
        crypto
          .createHash('sha256')
          .update(`${winner.providerId}|${winner.priceUnits}|${modelClass}`)
          .digest('hex'),
    },
  };
}
