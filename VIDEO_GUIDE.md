# SealedCompute — Video Çekim Planı (2 Dakika, Ses Şart Değil)

**Kayıt Başlat:** `Win + G` (Xbox Game Bar) veya `Win + Shift + S` → Video  
**Çözünürlük:** Tam ekran tarayıcı, zoom `%100`.

### Kayıttan Önce Aç
- **Sekme 1:** `https://deliremzi80.github.io/sealed-compute/` (`Ctrl+F5` ile tazele)
- **Sekme 2:** `https://github.com/deliremzi80/sealed-compute`
- **Opsiyonel Terminal (10 sn):** `G:\toly\sealed-compute` klasöründe açık PowerShell

---

### Adım Adım Çekim (Fare Hareketi + Ne Bekleyeceksin)

1. **`0:00 – 0:12` | Sekme 1 (Açılış)**
   - **Yap:** Hiçbir şeye tıklama; mouse'u **`What is SealedCompute?`** bandı, **`MODE: DEMO`** butonu ve 4 adımlı yeşil pipeline kutuları (`1. Metadata Firewall → 4. NEAR 1Click Advanced`) üzerinde gezdir.
   - **Alt yazı (EN):** `SealedCompute: Confidential AI-inference auction & router for NEAR Intents + Nym.`

2. **`0:12 – 0:25` | Sekme 1 (Cüzdan Bağla — İsteğe Bağlı)**
   - **Yap:** Sağ üstteki **`Connect EVM Wallet`** butonuna tıkla → onayla *(veya cüzdansız geç, varsayılan `agent.seal.near` kullanılır)*.
   - **Ekranda:** Yeşil **`WALLET CONNECTED`** bandı çıkar ve adresin otomatik **`refundTo`** alanına yazılır.
   - **Alt yazı (EN):** `Wallet connects cleanly and populates the NEAR Intents refundTo field.`

3. **`0:25 – 0:45` | Sekme 1 (Başarılı İhale + Sızıntı Engelleme)**
   - **Yap:** `maxBudget = 5000000` iken **`Run Sealed Auction + Build Confidential Intent`** butonuna tıkla.
   - **Ekranda:**
     - **Yeşil band:** `MATCHED · Winner: gpu-sg-beta · 4 leaks blocked`
     - Tablo: `gpu-sg-beta = WINNER`, `gpu-eu-alpha = HIDDEN (loser)`, `gpu-us-gamma = REJECTED`.
   - **Alt yazı (EN):** `Lowest valid quote wins. Losing bids and budget surplus stay hidden.`

4. **`0:45 – 1:00` | Sekme 1 (Bütçe Yetersiz Testi)**
   - **Yap:** `Agent Max Budget` kutusuna **`2000000`** yaz → tekrar **`Run Sealed Auction`** butonuna tıkla.
   - **Ekranda:** **Kırmızı `UNMATCHED`** bandı çıkar *(hiçbir sağlayıcı uymadı, kasa limiti sızmadı)*. Sonra tekrar `5000000` yazıp çalıştır.
   - **Alt yazı (EN):** `Out-of-budget intents fail cleanly without exposing treasury ceilings.`

5. **`1:00 – 1:15` | Sekme 1 (Temizlenen Payload + Gizlilik Kanıtı)**
   - **Yap:** Sayfayı biraz aşağı kaydır.
   - **Ekranda:**
     - Panel 2 (`sanitization`): `prompt`, `hostIp`, `treasuryBalance`, `localPath` hepsi **silinmiş**!
     - Panel 3 (`payload`): `confidentiality: "advanced"` ve `depositType / refundType / recipientType: "CONFIDENTIAL_INTENTS"`.
   - **Alt yazı (EN):** `Firewall strips secrets, IPs & paths before emitting NEAR 1Click advanced payloads.`

6. **`1:15 – 1:40` | Sekme 1 (Canlı NEAR Intents 1Click Kontrolü — `MODE: DEMO → MODE: LIVE`)**
   - **Yap:**
     1. Önce üstteki **`MODE: DEMO`** butonuna tıkla → **`MODE: LIVE`** olur *(para harcamaz, read-only `dry: true`)*.
     2. Kart 4'te **`Get Live Quote (wNEAR → BSC USDC)`** butonuna tıkla. → **`[LIVE] HTTP 201 LIVE QUOTE`** (`1.0 wNEAR → ~2.23 USDC (BSC)`).
     3. Hemen yanındaki **`Verify Confidential Gate (401)`** butonuna tıkla. → **`[LIVE] HTTP 401`** (`User authentication is required for confidential intent quotes`).
   - **Alt yazı (EN):** `Real browser calls to NEAR 1Click API: live dry-run quote (201) + confidential auth gate (401).`

7. **`1:40 – 1:52` | Terminal (Nym Fail-Closed + Testler — Önerilir)**
   - **Yap:** Kart 5'te yazan iki komutu PowerShell'de çalıştır:
     ```powershell
     node --test
     node -e "import('./src/nym-transport.mjs').then(m => m.assertPrivacyTransport()).catch(e => console.error(e.message))"
     ```
   - **Ekranda:** **`5/5 pass`** ve **`FAIL_CLOSED_NYM: Nym mixnet SOCKS5 (127.0.0.1:1080) unreachable (ECONNREFUSED). Refusing direct IP egress.`**
   - **Alt yazı (EN):** `5/5 tests pass. Nym guard fails closed instead of leaking direct IP.`

8. **`1:52 – 2:00` | Sekme 2 (GitHub)**
   - **Yap:** GitHub sekmesine geç, güncellenen `README.md` (`MODE: DEMO` vs `MODE: LIVE` + Nym notu) görünürken kaydı bitir.
   - **Alt yazı (EN):** `Zero dependencies · Demo & Live modes · Honest scope documented.`
