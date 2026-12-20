# SealedCompute — Demo Video Script & X Post Draft

**Track:** BNB Chain Privacy Hackathon — **NEAR Intents (`confidentiality: "advanced"`) + Nym Track**  
**Target length:** 2:00 – 2:45 min  
**Repo:** `https://github.com/deliremzi80/sealed-compute`

---

## Pre-Recording Setup
```bash
# Terminal 1 — Start zero-dependency router & cockpit
node src/server.mjs
# Open http://127.0.0.1:4183

# Terminal 2 — Have unit test command ready
node --test
```

*(Honest scope note: State clearly that `SealedCompute` generates spec-compliant NEAR Intents 1Click Confidential API payloads with `dry: true` by default and checks real Nym SOCKS5 reachability at `127.0.0.1:1080`.)*

---

## Scene-by-Scene Script

### 0:00 – 0:25 | Hook — Why AI Agents Need Confidential Compute Settlement
- **Screen:** `SealedCompute` cockpit (`http://127.0.0.1:4183`).
- **Voiceover (EN):**
  > "When autonomous AI agents buy GPU inference on public rails, they leak their max budget, model choice, provider margins, treasury balance, and host IP. **SealedCompute** is a zero-dependency confidential auction and settlement router built for NEAR Intents and Nym."
- **Seslendirme (TR):**
  > "Otonom AI agent'lar açık ağlarda GPU inference satın alırken max bütçelerini, model stratejilerini, sağlayıcı marjlarını ve host IP'lerini sızdırıyor. **SealedCompute**, NEAR Intents ve Nym için sıfır bağımlılıklı gizli ihale ve settlement yönlendiricisidir."

### 0:25 – 0:55 | Step 1 — Nym Fail-Closed Transport Badge
- **Action:** Point to the top-right badge **`NYM SOCKS5: OFFLINE (FAIL-CLOSED)`** (or `ONLINE` if local Nym client is running).
- **Voiceover (EN):**
  > "First, our transport guard checks the local Nym mixnet SOCKS5 proxy at `127.0.0.1:1080`. When Nym is required and unreachable, SealedCompute fails closed — refusing to silently fall back and leak the agent's real IP."

### 0:55 – 1:40 | Step 2 — Run Sealed Auction + Privacy Firewall
- **Action:**
  1. Select `qwen/qwen3-14b`, keep `maxBudget = 5000000`, `maxLatency = 2500`.
  2. Toggle **`Use CONFIDENTIAL_INTENTS embedded account`**.
  3. Click **`Run Sealed Auction + Build Confidential Intent`**.
  4. Highlight **Panel 2 (`Privacy Firewall & Public Receipt`)**:
     - `Status: MATCHED`, `Eligible: 2`, `Rejected: 2`, `Leaks Blocked: 5`
     - Forbidden fields (`prompt`, `hostIp`, `treasuryBalance`, `localPath`) are stripped cleanly.
     - Public receipt **omits** `maxBudgetUnits`, unused surplus, and all losing provider bids!

### 1:40 – 2:10 | Step 3 — Spec-Compliant NEAR Intents 1Click Payload
- **Action:** Scroll to **Panel 3 (`Sanitized NEAR Intents 1Click API Payload`)**.
- **Point out:**
  - `endpoint`: `https://1click.chaindefuser.com/v0/quote`
  - `confidentiality: "advanced"`
  - `depositType / refundType / recipientType`: `CONFIDENTIAL_INTENTS`
  - `intentDigest`: single-use SHA-256 commitment paired with `ReplayGuard`

### 2:10 – 2:35 | Step 4 — Automated Test Suite
- **Action:** Switch to Terminal 2 and run `node --test`.
- **Point out:** All **`5 / 5`** tests pass in ~100 ms (metadata sanitizer, `CONFIDENTIAL_INTENTS` builder, `ReplayGuard`, sealed-bid commit-reveal matching, fail-closed Nym guard).

### 2:35 – 2:45 | Wrap-Up
- **Screen:** GitHub repo URL.
- **Voiceover (EN):**
  > "Zero dependencies, fail-closed network privacy, sealed-bid compute matching, and NEAR Intents `advanced` confidentiality — that's SealedCompute."

---

## Draft X (Twitter) Post (HackQuest Deliverable)
> Built **SealedCompute** for the @BNBCHAIN Privacy Hackathon (@near_intents + @nymproject): a zero-dependency confidential AI-inference auction & settlement router.
>
> - Pre-flight firewall strips prompts, IPs, treasury balances & local paths
> - Commit-reveal sealed-bid matching hides losing bids & budget surplus
> - Spec-compliant NEAR Intents 1Click `confidentiality: "advanced"` + `CONFIDENTIAL_INTENTS`
> - Fail-closed Nym SOCKS5 guard (no silent IP fallback)
>
> Repo: https://github.com/deliremzi80/sealed-compute
