# Metin araçları

Oyundaki metinler `src/i18n/<dil>/` altında. Kodda `t("anahtar")` ya da değişkenli `t("anahtar", { name })` ile çağrılır.

- Yeni metin eklerken: sözlüğe (`src/i18n/tr/<dosya>.ts`) anahtar ve metni yaz, kodda `t(...)` ile çağır.
- Ya da metni koda düz yazıp `extract.cjs` ile otomatik taşı:
  ```
  npm i --no-save --prefix /tmp/ts5 typescript@5
  NODE_PATH=/tmp/ts5/node_modules node tools/i18n/extract.cjs . src/game/story.ts
  ```
  Araç düz Türkçe metinleri bulur, `t("dosya.fonksiyon.N")` ile değiştirir ve sözlüğe ekler. Var olan anahtarlara dokunmaz.
- `npm test` koddaki her anahtarın sözlükte olduğunu ve kullanılmayan anahtar kalmadığını kontrol eder.
- Yeni dil: `src/i18n/tr` klasörünü `src/i18n/en` olarak kopyala, değerleri çevir, `src/i18n/index.ts`'teki `LANGS`'a ekle. Dil `localStorage` "kapi-lang" ile seçilir.
- Cinsiyet sözcükleri (`{abi}` gibi) `gender.ts` sözlüğünde, `.e` (oyuncu erkek) ve `.k` (oyuncu kadın) olarak.
- Kayıtta tutulan değerler (seçim anahtarları, eşya kimlikleri `ITEM`, mekan adları) çevrilmez.
