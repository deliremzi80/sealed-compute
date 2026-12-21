# SealedCompute — Confidential AI-Inference Auction & Settlement Router

**BNB Chain Privacy Hackathon · NEAR Intents (`confidentiality: "advanced"`) + Nym Mixnet Track**

AI agents buying GPU inference publicly leak their **budget ceilings, model strategies, provider margins, treasury sizes, and host IPs**. **SealedCompute** solves this with zero external dependencies (pure Node.js 24 ESM):

1. **Pre-Flight Metadata Privacy Firewall (`src/sanitizer.mjs`):** Strips forbidden leaking fields (`prompt`, `apiKey`, `seed`, `hostIp`, `treasuryBalance`, `localPath`) and redacts raw IPv4/local paths before any outbound request.
2. **Sealed-Bid Compute Auction (`src/auction.mjs`):** Providers commit blinded quotes (`SHA-256`), then reveal. Clearing picks the lowest valid quote under `maxBudgetUnits` & `maxLatencyMs` while omitting losing bids and unused agent surplus from the public receipt.
3. **NEAR Intents 1Click Confidential Router (`src/intent-router.mjs`):** Builds live-compatible `https://1click.chaindefuser.com/v0/quote` payloads with `confidentiality: "advanced"` and optional `CONFIDENTIAL_INTENTS` embedded deposit/recipient/refund types + single-use `ReplayGuard`.
4. **Nym Fail-Closed Transport Guard (`src/nym-transport.mjs`):** Verifies the local Nym SOCKS5 client (`127.0.0.1:1080`) and **refuses direct IP fallback** when `requireNym` is enabled.

## Live Demo (GitHub Pages)
- **Website:** https://deliremzi80.github.io/sealed-compute/

## Verify Locally (Zero API Keys / Zero Dependencies)
```bash
# Run automated unit tests
node --test

# Launch interactive cockpit
node src/server.mjs
# Open http://127.0.0.1:4183
```

## Honest Scope Note
- The router generates spec-compliant NEAR Intents 1Click Confidential API payloads (`dry: true` by default) and verifies Nym SOCKS5 reachability cleanly. It does not transmit live funds or claim mainnet settlement without user-supplied API keys and a running Nym client.
