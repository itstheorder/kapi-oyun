# KAPI (çalışma adı) · 3 gecelik prototip

Dikey (portrait) mobil web oyunu. React + TypeScript + Vite.

## Çalıştırma
```
npm install
npm run dev
```

## Vercel'e yükleme
1. Bu klasörü bir GitHub reposuna gönder.
2. Vercel'de "Add New Project" ile repoyu seç. Ayarlar `vercel.json` içinde hazır (build: `npm run build`, çıktı: `dist`).

Alternatif: `npx vercel` komutuyla doğrudan bu klasörden yükleme.

## Native uygulama (sonra)
Aynı kod Capacitor ile iOS ve Android'e sarılır:
```
npm i @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
npx cap init KAPI com.kapi.oyun --web-dir dist
npm run build && npx cap add ios && npx cap add android
```

## Dosya yapısı
- `src/game/` oyun verisi ve kurallar
  - `nights.ts` 3 gecenin misafirleri, kuralları, hikaye olayları
  - `rules.ts` ihlal ve ceza hesapları
  - `story.ts` gündüz sahneleri ve Defne'nin mesajı
  - `cast.ts` sabit karakterlerin görünüşleri (Cemal, Profesör, Tamer, Kenan, Ece...)
  - `people.ts` rastgele misafir üretimi
- `src/components/Avatar.tsx` parçalı karikatür karakter sistemi (SVG). Çizer geldiğinde parçalar buradan değiştirilir.
- `src/components/Night.tsx` kapı ekranı
- `src/components/Screens.tsx` başlık, isim, sahne, özet, telefon, son ekranları

`npm run single` tek dosyalık HTML üretir (`dist-single/index.html`).
