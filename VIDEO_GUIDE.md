# SealedCompute — Video Çekim Planı (1:45 Dakika, Ses Şart Değil)

**Kayıt Başlat:** `Win + G` (Xbox Game Bar) veya `Win + Shift + S` → Video  
**Çözünürlük:** Tam ekran tarayıcı, zoom `%100`.

### Kayıttan Önce Aç (2 Sekme)
- **Sekme 1:** `https://deliremzi80.github.io/sealed-compute/`
- **Sekme 2:** `https://github.com/deliremzi80/sealed-compute`

---

### Adım Adım Çekim (Fare Hareketi + Ne Bekleyeceksin)

1. **`0:00 – 0:15` | Sekme 1 (Açılış)**
   - **Yap:** Hiçbir şeye tıklama; mouse'u üstteki **`What is SealedCompute?`** bandı ve 4 adımlı yeşil pipeline kutularının (`1. Metadata Firewall → 4. NEAR 1Click Advanced`) üzerinde gezdir.
   - **Alt yazı (EN):** `SealedCompute: Confidential AI-inference auction & router for NEAR Intents + Nym.`

2. **`0:15 – 0:28` | Sekme 1 (Cüzdan Bağla)**
   - **Yap:** Sağ üstteki **`Connect EVM Wallet`** butonuna tıkla → onayla.
   - **Ekranda:** Yeşil **`WALLET CONNECTED`** bandı çıkar ve adresin otomatik **`refundTo`** alanına yazılır.
   - **Alt yazı (EN):** `Wallet connects cleanly and populates the NEAR Intents refundTo field.`

3. **`0:28 – 0:50` | Sekme 1 (Başarılı İhale + Sızıntı Engelleme)**
   - **Yap:** `maxBudget = 5000000` iken **`Run Sealed Auction + Build Confidential Intent`** butonuna tıkla.
   - **Ekranda:**
     - **Yeşil band:** `MATCHED · Winner: gpu-sg-beta · 4 leaks blocked`
     - Tablo: `gpu-sg-beta = WINNER`, `gpu-eu-alpha = HIDDEN (loser)`, `gpu-us-gamma = REJECTED`.
   - **Alt yazı (EN):** `Lowest valid quote wins. Losing bids and budget surplus stay hidden.`

4. **`0:50 – 1:10` | Sekme 1 (Bütçe Yetersiz Testi)**
   - **Yap:** `Agent Max Budget` kutusuna **`2000000`** yaz → tekrar **`Run Sealed Auction`** butonuna tıkla.
   - **Ekranda:** **Kırmızı `UNMATCHED`** bandı çıkar *(hiçbir sağlayıcı uymadı, kasa limiti sızmadı)*. Sonra tekrar `5000000` yazıp çalıştır.
   - **Alt yazı (EN):** `Out-of-budget intents fail cleanly without exposing treasury ceilings.`

5. **`1:10 – 1:30` | Sekme 1 (Temizlenen Payload + Gizlilik Kanıtı)**
   - **Yap:** Sayfayı biraz aşağı kaydır.
   - **Ekranda:**
     - Panel 2 (`sanitization`): `prompt`, `hostIp`, `treasuryBalance`, `localPath` hepsi **silinmiş**!
     - Panel 3 (`payload`): `confidentiality: "advanced"` ve `depositType / refundType / recipientType: "CONFIDENTIAL_INTENTS"`.
   - **Alt yazı (EN):** `Firewall strips secrets, IPs & paths before emitting NEAR 1Click advanced payloads.`

6. **`1:30 – 1:45` | Sekme 2 (GitHub + Testler)**
   - **Yap:** GitHub sekmesine geç, `src/nym-transport.mjs` (Nym fail-closed) ve `README.md` (`5/5 node --test`) görünürken kaydı bitir.
   - **Alt yazı (EN):** `Zero dependencies · Nym fail-closed guard · 5/5 automated tests.`
