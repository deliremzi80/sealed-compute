# SealedCompute — Altyazılı Demo Video Çekme Rehberi (2:00 dk)

Seslendirme gerekmez! Ekran kaydı al (`Win + G` veya `Win + Shift + S` Video), her sahnede aşağıdaki tıklamaları yap ve İngilizce altyazı satırlarını ekle.

## Açık Olacak 2 Sekme
1. **https://deliremzi80.github.io/sealed-compute/**
2. **https://github.com/deliremzi80/sealed-compute**

---

## Sahne & Altyazı Akışı

| Süre | Ne Yapacaksın (Ekranda) | İngilizce Altyazı (Kopyala-Yapıştır) |
|---|---|---|
| `0:00–0:20` | Canlı siteyi aç; üstteki `What is SealedCompute?` bandı, 4 adımlı pipeline bar ve `NYM: FAIL-CLOSED` rozeti görünsün. | `SealedCompute: Zero-dependency confidential AI-inference auction & settlement router for NEAR Intents + Nym.` |
| `0:20–0:45` | `maxBudget = 5000000`, `embedded` işaretli → **`Run Sealed Auction`** tıkla. Yeşil **`MATCHED · Winner: gpu-sg-beta · 4 leaks blocked`** bandını ve tablodaki `WINNER / HIDDEN / REJECTED` durumlarını göster. | `1. Commit-reveal auction picks the lowest valid bid while hiding losing quotes and unused budget surplus.` |
| `0:45–1:05` | `maxBudget` değerini **`2000000`** yap → tekrar tıkla. Kırmızı **`UNMATCHED`** bandını göster, sonra `5000000`'e geri dön. | `2. Out-of-budget intents fail cleanly without leaking treasury ceilings.` |
| `1:05–1:25` | Alt paneldeki `sanitization` (`prompt`, `hostIp`, `treasuryBalance`, `localPath` silindi) ve `confidentiality: "advanced"` + `CONFIDENTIAL_INTENTS` payload'ını göster. | `3. Pre-flight firewall strips secrets, IPs & paths before emitting NEAR Intents 1Click advanced payloads.` |
| `1:25–1:45` | `NYM: FAIL-CLOSED` rozetine dikkat çek ve **GitHub** sekmesine geçip `src/nym-transport.mjs` göster. | `4. Fail-closed Nym SOCKS5 guard refuses direct IP fallback if the mixnet client is offline.` |
| `1:45–2:00` | GitHub README'de `node --test` (5/5 pass) görünürken kaydı bitir. | `Zero dependencies · 5/5 automated tests · Built for BNB Chain Privacy Hackathon.` |
