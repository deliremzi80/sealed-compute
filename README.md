# SealedCompute — Confidential AI-Inference Auction & Settlement Router

**BNB Chain Privacy Hackathon · NEAR Intents (`confidentiality: "advanced"`) + Nym Mixnet Track**

AI agents buying GPU inference publicly leak their **budget ceilings, model strategies, provider margins, treasury sizes, and host IPs**. **SealedCompute** solves this with zero external dependencies (pure Node.js 24 ESM):

1. **Pre-Flight Metadata Privacy Firewall (`src/sanitizer.mjs`):** Strips forbidden leaking fields (`prompt`, `apiKey`, `seed`, `hostIp`, `treasuryBalance`, `localPath`) and redacts raw IPv4/local paths before any outbound request.
2. **Sealed-Bid Compute Auction (`src/auction.mjs`):** Providers commit blinded quotes (`SHA-256`), then reveal. Clearing picks the lowest valid quote under `maxBudgetUnits` & `maxLatencyMs` while omitting losing bids and unused agent surplus from the public receipt.
3. **NEAR Intents 1Click Confidential Router (`src/intent-router.mjs`):** Builds live-compatible `https://1click.chaindefuser.com/v0/quote` payloads with `confidentiality: "advanced"` and optional `CONFIDENTIAL_INTENTS` embedded deposit/recipient/refund types + single-use `ReplayGuard`.
4. **Nym Fail-Closed Transport Guard (`src/nym-transport.mjs`):** Verifies the local Nym SOCKS5 client (`127.0.0.1:1080`) and **refuses direct IP fallback** when `requireNym` is enabled.

## Live Demo (GitHub Pages)
- **Website:** https://deliremzi80.github.io/sealed-compute/
- **Demo Video:** https://youtu.be/4Lsy4NfgoIo

### Demo Mode vs. Live Mode (Judge-Friendly)
The web UI starts in **`MODE: DEMO`** by default so walkthroughs never stall on auth prompts or network conditions.
- **`MODE: DEMO` (default):** Shows clearly labeled `[DEMO SNAPSHOT]` outputs matching the verified NEAR Intents 1Click API schemas alongside the interactive sealed-bid auction and metadata sanitizer.
- **`MODE: LIVE` (one click in header):** Sends real read-only (`dry: true`, zero funds spent) CORS requests directly from the browser to `https://1click.chaindefuser.com/v0/quote`:
  - **Public quote (`wNEAR → BSC USDC`):** Verified live `HTTP 201` quote response (e.g., `1.0 wNEAR` → `2.2277 USDC (BSC)`, ~`25s` estimate).
  - **Confidential gate (`confidentiality: "advanced"`):** Verified live `HTTP 401` (`"User authentication is required for confidential intent quotes"`), confirming server-side enforcement of confidential intent quotes.

## Verify Locally (Zero API Keys / Zero Dependencies)
```bash
# Run automated unit tests (5/5 pass)
node --test

# Verify Nym fail-closed SOCKS5 guard (refuses direct IP egress when offline)
node -e "import('./src/nym-transport.mjs').then(m => m.assertPrivacyTransport()).catch(e => console.error(e.message))"

# Expected output when local Nym SOCKS5 (127.0.0.1:1080) is offline:
# FAIL_CLOSED_NYM: Nym mixnet SOCKS5 (127.0.0.1:1080) unreachable (ECONNREFUSED). Refusing direct IP egress.

# Launch interactive cockpit
node src/server.mjs
# Open http://127.0.0.1:4183
```

## Optional: Real Nym Mixnet Transport
When a local Nym SOCKS5 client is running on `127.0.0.1:1080`, `assertPrivacyTransport()` returns:
```json
{ "mode": "nym-mixnet", "proxy": "socks5h://127.0.0.1:1080" }
```
Static browsers cannot probe `127.0.0.1:1080`; the fail-closed guard executes in the Node runtime (`src/nym-transport.mjs` and `src/server.mjs`).

## Honest Scope Note
- The sealed-bid provider quotes shown in GitHub Pages are browser-side simulations demonstrating commit-reveal privacy and metadata sanitization.
- Public `dry: true` NEAR Intents 1Click quote requests work live without auth in `MODE: LIVE`; `confidentiality: "advanced"` quotes require user authentication supplied by NEAR Intents (`HTTP 401` when unauthenticated).
- No live funds are moved and no mainnet settlement is claimed without user-supplied API credentials and a running local Nym client.
