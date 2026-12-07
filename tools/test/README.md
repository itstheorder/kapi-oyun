# Test araçları

Playwright (Python) ile oyunu tarayıcıda oynatan ve ekran görüntüsü alan betikler. Hepsi tek dosyalık sürümü (`npm run single` → `dist-single/index.html`) yerel sunucudan açar.

Hazırlık (betikler aynı komutta başlatılan sunucuya bağlanır):

```
cd dist-single && (python3 -m http.server 8765 >/dev/null 2>&1 &)
```

Chromium yolu sistemde farklıysa `CHROME=/yol/chrome` ortam değişkeniyle verilir.

| Betik | Ne yapar |
|---|---|
| `save_test.py` | 41 kayıt kontrolü: eski kayıt sürümlerinin çevrilmesi, her checkpoint'ten devam, para çarpanı, finale dönüş |
| `bot3.py` | Oyunu baştan sona oynar. Argümanlar: `URL çıktıKlasörü SLOP SEED cinsiyet(e/k) SEÇİM RÜŞVET [başlangıçKaydı] [süreSınırı]` |
| `scenes.py` | Belirli sahnelerin ekran görüntülerini alır: `python3 scenes.py venues`, `k1`, `k4`, `fin '{"teklif":"kabul"}'`. `SAVE=fixtures/x.json OUT=klasör` ile kayıt ve çıktı değişir |
| `swipe15.py` | Kapıda kaydırmayı dener, bırakma animasyonunu ve kare sürelerini ölçer |
| `tags.py` | 10 farklı konuşma balonunu ve isim etiketini tek görselde toplar |
| `crowdcmp.py` | Kalabalık sesini çevrimdışı işler (`window.__crowdWav`), parlaklık ve bant dağılımını yazar |

`fixtures/` içindeki kayıtlar (localStorage `kapi-save` değeri):
- `klinik_mid.json`: Klinik ortası, karışık seçimler, ses kayıt cihazı var
- `k_goodmic.json`: Nazlı'nın güvendiği yol (mikrofon)
- `k_fem_bad.json`: kadın oyuncu (Komiser Mesut), zarf alınmış, rüşvet yüksek
- `start_*.json`: Bortie ve Klinik başlangıçları, eski sürüm kayıtları

Kaydın `cp` alanı nereden devam edileceğini belirler, ör. `{"at":"after","venue":"klinik","n":6,"extra":0}` finale açılır.

`../font/patch_lilita.py`: Lilita One yazı tipine Ş ş Ğ ğ İ harflerini fontTools ile ekler (`src/fonts/lilita-one-tr.woff2` bununla üretildi).
