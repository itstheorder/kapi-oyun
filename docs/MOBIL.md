# Kapı · Mobil uygulama (iOS + Android)

Oyun Capacitor ile paketlenir: web sürümü olduğu gibi telefonda bir uygulamanın içinde çalışır. Kod tek; web (Vercel) ve uygulama aynı `src/` klasöründen çıkar.

## Yapı
- `capacitor.config.ts`: uygulama kimliği `com.itstheorder.kapi`, adı "Kapı", web klasörü `dist`.
  - Kimlik mağazaya ilk yüklemeden sonra değişmez. Değişirse oyuncuların kaydı yeni uygulamaya geçmez.
- `ios/`: Xcode projesi (Swift Package Manager, CocoaPods gerekmez). Sadece iPhone, sadece dikey.
- `android/`: Android Studio projesi. Sadece dikey.
- `assets/`: ikon ve açılış görselinin kaynakları. Değişirse:
  `npx @capacitor/assets generate --ios --android --iconBackgroundColor '#1a1418' --iconBackgroundColorDark '#1a1418' --splashBackgroundColor '#14121a' --splashBackgroundColorDark '#14121a'`
- `src/native.ts`: uygulamada kayıt localStorage'a ek olarak telefonun kalıcı ayarlarına (Preferences) da yazılır. iOS WebView verisini silerse açılışta oradan geri yüklenir. Webde hiçbir şey yapmaz. Testi `src/__tests__/native.test.ts`.
- `src/main.tsx` önce `bootNative()` çalıştırır, sonra oyunu (`src/start.tsx`) açar.
- Uygulamada "Ana Ekrana Ekle" ipucu çıkmaz.
- `src/haptics.ts`: titreşim (Capacitor Haptics). Damga hafif, ret orta, olay uyarı, bahşiş ve alışveriş başarı titreşimi. Ses menüsünde "Titreşim" anahtarı (`kapi-settings` içinde `vibe`, yoksa açık).
- `src/back.ts`: Android geri tuşu. Önce açık pencere kapanır (defter, ses menüsü, çıkış sorusu); başlıkta uygulamadan çıkar, oyunda "Oyundan çıkılsın mı?" sorar.
- `src/unlock.ts`: tam oyun kilidi. Uygulamada Arka Soda ücretsiz; Loca'ya geçerken (`App.tsx` `enterPhase`) satın alınmamışsa "Arka Soda bitti" ekranı çıkar: Devamını aç, Satın alımı geri yükle, Sonra. Kilit oyun kaydına yazılmaz (`kapi-unlock`, Preferences'a da yedeklenir; asıl kayıt mağazada). Kayıt noktası değişmez: "Sonra" deyip dönen oyuncu Arka Soda'nın kapanışından devam eder. Bu sürümden önce Loca ve ötesine geçmiş kayıtlar kilitlenmez. Webde ve demoda kilit yok.
- `src/components/Settings.tsx`: başlık ekranında sol üstte Ayarlar (sadece uygulamada): tam oyun durumu, Devamını aç, Satın alımları geri yükle, Gizlilik politikası (uygulamaya gömülü `gizlilik.html`, internetsiz açılır). App Store kuralı 3.1.1 (geri yükleme) ve 5.1.1 (uygulama içinden gizlilik politikası) için. İnceleme ekibi satın almayı buradan hemen görür.
- `ios/App/App/PrivacyInfo.xcprivacy`: Apple gizlilik bildirimi. Takip yok, veri toplanmıyor; Preferences eklentisi UserDefaults kullandığı için sebep kodu CA92.1. Bu dosya yoksa yükleme uyarı alır ya da reddedilir.
- Webdeki (PWA) kayıt uygulamaya geçmez; ikisi ayrı depolama.

## Komutlar
Capacitor komut satırı Node 24 ister (`node -v` 24 ya da üstü olmalı).
- `npm run app`: web sürümünü derler, `ios/` ve `android/` içine kopyalar.
- `npm run ios`: derler ve Xcode'u açar.
- `npm run android`: derler ve Android Studio'yu açar.

Kodda her değişiklikten sonra `npm run app`, sonra Xcode ya da Android Studio'da tekrar Çalıştır.

## Mac'te ilk kurulum
1. App Store'dan Xcode'u kur, bir kez aç, istenen bileşenleri (iOS) kur.
2. https://nodejs.org adresinden Node 24 LTS'i kur.
3. Terminal:
   ```
   git clone https://github.com/itstheorder/kapi-oyun.git
   cd kapi-oyun
   npm install
   npm run ios
   ```
4. Xcode açılınca solda en üstteki mavi "App" simgesi, ortada "Signing & Capabilities" sekmesi. "Team" kısmında "Add an Account" ile Apple kimliğinle gir, "Personal Team"i seç. (Ücretli geliştirici hesabı açılınca o takımı seçersin.)
5. iPhone'u kabloyla bağla, telefonda "Bu bilgisayara güven" de. Telefonda Ayarlar > Gizlilik ve Güvenlik > Geliştirici Modu'nu aç, telefon yeniden başlar.
6. Xcode'un üstündeki cihaz listesinden iPhone'unu seç, sol üstteki Oynat (▶) tuşuna bas.
7. İlk açılışta telefon "güvenilmeyen geliştirici" derse: Ayarlar > Genel > VPN ve Cihaz Yönetimi > Apple kimliğin > Güven.

Ücretsiz hesapla yüklenen uygulama 7 gün sonra açılmaz, tekrar Oynat'a basınca yenilenir. Ücretli hesapta bu sınır yok.

## Android
1. https://developer.android.com/studio adresinden Android Studio'yu kur, ilk açılıştaki kurulumu bitir.
2. `npm run android`. Android Studio açılır, alttaki Gradle işlemi bitene kadar bekle (ilk sefer birkaç dakika).
3. Android telefonda Geliştirici seçenekleri > USB hata ayıklama açık olsun, kabloyla bağla. Ya da Android Studio'daki sanal telefonu (Device Manager) kullan.
4. Üstte cihazı seç, yeşil Oynat tuşuna bas.

## Uygulama içi satın alma (tam oyun)
Uygulama mağazada **ücretsiz** listelenir; ürün tek seferlik, tüketilmeyen bir satın alımdır.
- Ürün kimliği iki mağazada da: `tam_oyun` (kodda `src/unlock.ts` `PRODUCT`). Sonradan değişirse alanların kilidi açılmaz.
- Fiyat: 4,99 TL (mağazanın fiyat basamağı). Ekranda mağazanın verdiği fiyat yazısı görünür.
- App Store Connect: Anlaşmalar bölümünde "Paid Apps" sözleşmesi, banka ve vergi bilgileri tamam olmalı. Uygulama > Monetization > In-App Purchases > Non-Consumable, Product ID `tam_oyun`, ad "Tam oyun", fiyat, inceleme için bir ekran görüntüsü (satın alma ekranı). İlk sürümle birlikte incelemeye gönderilir.
- Google Play Console: Ödeme profili (merchant) açılmalı. Monetize > Products > In-app products > Create, Product ID `tam_oyun`, fiyat, Active. Ürün, uygulamanın en az bir sürümü bir test kanalına yüklendikten sonra oluşturulabilir.
- Test: iOS'ta TestFlight ya da Sandbox hesabı, Android'de kapalı test kanalındaki "License testers" hesabı ödeme yapmadan satın alır.

## Mağazaya gönderme (hesaplar açılınca)
- iOS: Xcode > Product > Archive > Distribute App > App Store Connect. Her yeni yüklemede Build numarası (`CURRENT_PROJECT_VERSION`) bir artar.
- Android: Build > Generate Signed App Bundle (.aab). İmza anahtarını (keystore) ve şifresini kaybetme, güvenli yerde yedekle. Her yeni yüklemede `android/app/build.gradle` içindeki `versionCode` bir artar.
- Mağaza metinleri, yaş sınırı cevapları, gizlilik etiketi ve inceleme notu: `store/metinler.md`. Gizlilik sayfası: `public/gizlilik.html` (kapi-oyun.vercel.app/gizlilik.html), destek sayfası: `public/destek.html`. Web oyunu kapansa da bu iki sayfa yayında kalmalı.
