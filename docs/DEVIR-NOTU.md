# Kapı · Devir notu (yeni sohbet için tam bilgi)

Son güncelleme: 7 Aralık 2026, v17 (mimari temizlik, sıra sabrı, tek gecelik kurallar). Bu dosya projenin tek ve güncel referansıdır. Eski `claude/kapi-oyun-tasarimi.md` bunun bir alt kümesidir.

## 1. Proje özeti
- İsim: Türkçe **Kapı**, İngilizce sürümde **Guest List**.
- Dikey mobil oyun. Oyuncu bir gece kulübünde kapıda duran görevli; kimin içeri gireceğine karar verir.
- Önce hikaye modu (bitti), sonra free roam (henüz yapılmadı).
- Görsel stil: Dealer's Life ağırlıklı, Papers Please tarzı belge incelemesi.
- Sahibi: Emir. Emir oyunu telefonda ana ekrana ekleyerek (PWA) oynuyor ve geri bildirim veriyor.

## 2. Linkler ve erişim
- Canlı oyun: https://kapi-oyun.vercel.app (karakter galerisi: https://kapi-oyun.vercel.app/#galeri)
- Kod: GitHub `itstheorder/kapi-oyun`, dal `main`. `main`'e her gönderim Vercel'de otomatik yayınlanır.
- Vercel: takım `team_c7IOkE8fADVFj6OW6Lr8ahmU`, proje `kapi-oyun`. Durum `list_deployments` ile kontrol edilir (READY olmalı).
- claude.ai artifact (tek dosyalık sürüm): slug `b3950f1d-a4b1-4dde-ac6d-70295d8131d1`, başlık "KAPI · prototip", herkese açık. Son sürüm `1796661403-4ed2`. Yeniden yayınlarken `shared_live: "public"` ve `artifact_title: "KAPI · prototip"` gerekir; dosya `dist-single/index.html` olarak `index.html` adıyla gönderilir.
- Proje dokümanı: bu dosya `claude/kapi-devir-notu.md`.

## 3. Yeni sohbette başlarken
1. Repoyu oturuma ekle (`add_repo` itstheorder/kapi-oyun, push erişimiyle), klonla.
2. `npm install`
3. Kontrol: `npm run check` (tsc + vitest birim testleri). GitHub Actions her gönderimde tsc, vitest ve build çalıştırır (`.github/workflows/test.yml`).
4. Derleme: `npm run build` (Vercel için `dist/`), `npx vite build --mode single` (artifact için `dist-single/index.html`).
5. Test: `tools/test/README.md`. Playwright Python gerekiyor (`pip install playwright --break-system-packages`, sonra `playwright install chromium` gerekebilir).
6. Gönderim: `git -c push.negotiate=true push`. Commit sonuna şu iki satır:
   ```
   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
   Claude-Session: <o oturumun linki>
   ```
7. Yayından sonra: artifact'ı yeniden yayınla, bu dokümanı güncelle.

## 4. Emir'in çalışma tercihleri
- Türkçe konuşur. Kısa, doğrudan, sade ve doğal anlatım ister; teknik ayrıntı ve karmaşık cümle istemez.
- Uzun tire (—), emoji, retorik soru, "ister misin" gibi kapanış istemez.
- Amaç oyunu tutarlı yapmak, karmaşıklaştırmak değil.
- Güncellemelerde oyuncuların ilerlemesi asla bozulmamalı (kayıt sürümü ve `migrate()`).
- Zorluk şu an iyi; değiştirilmemeli.
- Oyunu kurallara uyarak oynuyor, eski kayıtla devam ediyor.
- Ses dosyalarını dinleyemediğimiz için ses değişikliklerinde örnek mp3 gönderilir, ölçüm sonuçları sade anlatılır.

## 5. Teknik yapı
- React 18, TypeScript, Vite. Tek dosyalık mod: `vite-plugin-singlefile`. PWA (public/manifest.webmanifest, ikonlar).
- Yazı tipleri: Baloo 2 (gövde, `src/fonts/baloo.css`: sadece woff2 @font-face, 500/600/700) ve Lilita One (başlık, `src/fonts/lilita-one-tr.woff2`, Türkçe harfler fontTools ile eklendi; betik `tools/font/patch_lilita.py`). CSS değişkenleri `--display` (Baloo 2), `--head` (Lilita One).
- Bütün sesler kodla üretilir, ses dosyası yok.
- localStorage anahtarları: `kapi-save` (oyun kaydı), `kapi-settings` (ses ayarları: music, sfx, crowd).

### Dosyalar
- `src/App.tsx`: tek `GameState` (`useState`, `upd()`), ekranları çizer, kaydı yazar. Akış mantığı burada değil.
- `src/game/flow.ts`: oyun akışı tablosu. `CHAPTERS` (her bölümden sonra ne gelir: sahne, telefon, sonraki mekan, borç veren), `VENUE_ORDER`, `BILLS`, `phaseAfter`, `phaseFromCheckpoint`, `applyChoice` (seçimin parasını/eşyasını uygular; seçim değişirse eskisini geri alır). Yeni bölüm ya da sahne eklemek: önce bu tablo.
- `src/game/story.ts`: bütün hikaye sahneleri (`SceneDef`, `Beat`, `ChoiceOption`), `NAMES`, `ROLES`, `sceneVisualFor`, `trustOf`, `finaleScene`, `ENDINGS`, `ESCAPE_COST`.
- `src/game/nights.ts`: gece kurulumları (`buildArka`, `buildLoca`, `buildBortie`, `buildKlinik`, `buildExtra`, `buildNight`), `VENUES` (hedefler), hikaye misafirleri, grup replikleri.
- `src/game/rules.ts`: kural ihlalleri (`issuesOf`), risk ve ödüller (`evaluate`), rüşvet (`bribeOutcome`).
- `src/game/people.ts`: rastgele misafir, kimlik kartı. `GAME_YEAR 2026`.
- `src/game/cast.ts`: sabit karakter görünüşleri (`CAST`), oyuncu tipleri (`PLAYER_LOOKS`, 4 erkek 4 kadın), `familyLook`.
- `src/game/gear.ts`: dükkan ürünleri ve görünme koşulları.
- Para: bütün miktarlar kodda oyundaki değeriyle yazılı (eski `money.ts`/`m()` kaldırıldı). `save.ts` içindeki yerel `m` sadece v5 öncesi kayıtları çevirmek için.
- `src/game/gender.ts`: `gtext` cinsiyet sözcükleri: `{abi}` `{Abi}` `{cocuk}` `{adam}` `{yakisiklimissin}` `{nazli}` `{nazlinin}` `{nazliya}` `{karsi}`. Kadın oyuncuda Nazlı yerine Mesut gelir.
- `src/game/notebook.ts`: defter kişileri ve ipuçları.
- Mobil uygulama (Capacitor, `ios/`, `android/`, `capacitor.config.ts`, `src/native.ts` kayıt yedeği): ayrıntı `docs/MOBIL.md`. Mağaza metin ve görselleri `store/`.
- `src/edition.ts`: `DEMO` bayrağı. `demo.html` (normal build'de ikinci giriş, `vite.config.ts`) `window.__KAPI_DEMO__ = true` koyar. Demo Arka Soda geçilince "Arka Soda kapandı" son ekranıyla biter (`flow.ts` `closeVenue`), kaydı tam oyundan ayrıdır. Canlı link: kapi-oyun.vercel.app/demo.html. Tek dosyalık sürümde demo yok.
- `src/game/arcs.ts`: NPC yolları (v19). Müdavim hafızası bayraklarda: `m_<kişi>` son karar, `m_<kişi>_<mekan><n>` o gecenin kararı (al/ret), `t_<kişi>` görülen son an. Defterin "Tanıdıklar" sekmesi (`knownPeople`) ve finaldeki "Sonra" kağıdı (`epilogue`, en fazla 6 satır) buradan. Anların gecelere yerleşmesi `nights.ts` `addArcs`, metinler `src/i18n/tr/arcs.ts`.
- `src/game/chatter.ts`: rastgele kalabalığın cümleleri. Havuzlar `src/i18n/tr/crowd.ts` içinde, her anahtar `|` ile ayrılmış cümleler; ortak havuz + mekan havuzu (Arka Soda sokak ağzı, Loca orta halli şık, Bortie züppe, Klinik çok zengin). Seçim karılmış deste gibi: deste bitmeden aynı cümle gelmez, gece numarasıyla kayar, aynı gece hep aynı. Selamda mizaç (`vibe` 0 ters, 2 sıcak), saat (açılış, 02:00 sonrası) ve gecenin havası etkili.
- `src/game/save.ts`: kayıt, `SAVE_VERSION = 6`, `migrate()`, `GameState`, `newGame()`, `ITEM` (eşya kimlikleri, çevrilmez). `applied`: her seçimin uygulanmış cep/eşya etkisi (seçim tekrarlanınca para iki kez eklenmesin diye).
- `src/game/reactions.ts`: kapıda hikaye misafirine verilen tepkiler (`storyReaction`).
- `src/i18n/`: bütün metinler. `t("anahtar", değişkenler)`, sözlükler `src/i18n/tr/*.ts` (`ui-*.ts` ekran metinleri). `srcText()` çeviriden Türkçe kaynağa döner (metne bakan görsel kurallar her dilde çalışsın). Dil `localStorage["kapi-lang"]`. Yeni metin: sözlüğe anahtar ekle; `keys.test.ts` eksik, kullanılmayan ve tekrar eden anahtarı yakalar. Çıkarma aracı `tools/i18n/`.
- Birim testleri: `src/**/__tests__` (kayıt, akış, kurallar, anahtarlar).
- `src/game/types.ts`: tipler (Person, Party, NightConfig, MemberCard, VenueKey...).
- `src/components/Night.tsx`: kapı ekranı (kaydırma, balon, Süleyman/Leyla mesajları). Parçaları `src/components/night/`: `MessageBar` (üst mesaj), `DocsPanel` (belge sekmeleri), `Patience` (sıra sabrı çubuğu).
- `src/components/Screens.tsx`: Scene (hikaye sahnesi), Summary, Shop, Bills, Gate, End vb.
- `src/components/Visuals.tsx`: sahne görselleri. `VenueArt.tsx`: mekan sokak sahneleri (SVG). `CallVisual.tsx`: telefon arama/görüşme ekranı.
- `src/components/Docs.tsx`: kimlik (UV), üye kartı, bilet. `Avatar.tsx`: karakter çizimi ("Sıcak ve tuhaf" yüz; `avatar/wear.tsx` kıyafet, `avatar/acc.tsx` aksesuar. Tişört/kapüşonlu ve şapka kapı kurallarına bağlı, her türü açıkça okunmalı. Aksesuar ve desen türleri Look'tan hash ile seçilir, kayda bir şey eklenmez). `Notebook.tsx`, `SoundButton.tsx`, `Gallery.tsx`, `Text.tsx`.
- `src/audio.ts`: ses motoru (müzik, efektler, kapı efekti). `src/crowd.ts`: kalabalık uğultusu.
- `src/styles.css`: oyun stilleri (sonradan eklenen bloklar "v10", "v15" gibi başlıklarla; ezilmiş tekrar bildirimler temizlendi). Açılış ekranı `src/components/title.css`.
- `tools/test/`: test betikleri ve örnek kayıtlar.

### Kayıt sistemi
- Kayıt her gecenin ve sahnenin başında yazılır. Gece ortasında çıkan, o gecenin başından devam eder. Başlıkta "Devam et" ve iki adımlı "Yeni oyun".
- Açılış ekranı (v16, `src/components/title.css`): neon KAPI tabelası titreyerek yanar, P harfi arada söner; altında "Burada herkes birini tanır." Kapıda Süleyman durur. Kayıt varsa kart: oyuncunun yüzü, adı, yeri, son oynama zamanı, cep, itibar, 4 mekanlık şerit (gelinmemiş mekanlar "?" görünür, ad ele verilmez). Oyunu bitirende cep ve itibar yerine ulaşılan son ve "Serbest mod yakında"; buton "Sonu tekrar gör". Ek menü (defter, sonlar) istenmedi.
- Checkpoint'ler: `intro`, `night`, `after`, `gate`, `locaIntro`, `bortieIntro`, `klinikIntro`, `final`, `end`.
- Sürüm geçişleri: v2 Loca'yı bitirmiş kayıt Bortie başına, v3 Bortie'yi bitirmiş Klinik başına, v4 `bribeTotal` eklendi, v5 paralar ×4, Klinik 3. gece ve sonrası kayıtlara `senet_k2: "sonra"`, uyarılara `"swipe"` eklendi; v6 `applied` (eski bayraklardan kurulur).
- Yeni alan eklenirse sürüm artırılır ve `migrate()`'e geçiş yazılır; `save_test.py` güncellenir.

## 6. Hikaye
### Omurga
- Defne (kız kardeş) kayboluyor. Aslında saklanıyor; Loca'da "Deniz" adıyla VIP masalarında çalışırken Komiser Nazlı için muhbirlik yapmış, kara para kaydı elinde. Kayıtta paranın yolu var ama başındaki adamın sesi yok.
- Defne'nin "İyiyim. Beni arama. Kapıda kal." mesajı Arka Soda'nın 3. gecesinden sonra gelir.
- Doktor, Defne'nin abisine/ablasına geleceğini bildiği için aile dostu Süleyman Ağabey üzerinden oyuncuyu kapıya sokturur.
- Ağabey (eski adıyla Profesör; müdavim, gerçek adı Öner Tüter, 41 yaşında, kısa koyu saç, hafif kır düşmüş dolgun sakal) aslında Doktor. Herkes ona Ağabey der, oyuncuya "kardeşim" der. Bariz olmamalı.
- Komiser Nazlı (Mali Şube) temiz. Oyuncu kadınsa Komiser Mesut.
- Haluk yanlış şüpheli (tefeci, Doktor'un yüzü).
- Üç twist: Defne muhbir; Süleyman Doktor'un adamı (Bortie 4, otopark); Ağabey = Doktor (final).
- Suçun özü (finalde açıkça anlatılır): Doktor batan mekanlara borç verir, ödenemeyince mekan kâğıtta başkasında kalır ama kasası onun olur. Her gece kasalardan kirli para (uyuşturucu, kumar, kaçakçılık) geçer, sabah kulübün cirosu gibi bankaya temiz para olarak yatar. Kapıdaki adam kimin çantasına bakılmayacağını bilir. Baba da Süleyman da bunu yaptı.
- İnce ipuçları: Ağabey "İnsanlar kaybolmaz, sadece saklanır" der; Süleyman, Ağabey girerken ceketini ilikler; Süleyman "Deniz" adını duyunca eli titrer; eksik kirayı Süleyman kapatır.
- Doktor adı erken geçer: Arka Soda 4'te anne, Loca 3'te Süleyman/Melis, Bortie 1'de Nazlı, Bortie 2'de Süleyman.

### Mekanlar
1. **Arka Soda** (Arkaoda parodisi): Moda, küçük bar, sahibi Rıza Bey. 6 gece, hedef ₺232.000 kasa + 85 itibar. 116 bpm.
2. **Loca** (Lucca): Bebek, lüks lounge, müdür Selim Bey. 6 gece, hedef ₺480.000 + 85 itibar. 124 bpm. Kurallar: kıyafet (kapüşonlu/tişört yok), 01:00 sonrası sadece rezervasyon listesi, VIP'e kural işlemez.
3. **Bortie** (Sortie): Maslak, eski fabrika, sahibi borçlu Kerem Bey. 6 gece, hedef ₺920.000 + 85 itibar, kapasite 45-55. 128 bpm. Konser gecelerinde (2, 4, 6) Bilet sekmesi; 4. gece yaş sınırı 21; kendi kara listesi.
4. **Klinik** (Klein): Nişantaşı, tabelasız, üyelikle girilir, müdürü Leyla Hanım (sahibi gizli: Doktor). 6 gece (22-31 Aralık), kasa ve itibar hedefi yok, son gece yılbaşı (arayüzde "sırada" yazmaz ama hikaye metninde yılbaşı geçer, kalacak). Kapasite 30. 120 bpm. "Üye kartı" sekmesi: isim kimlikle aynı, fotoğraf kişinin kendisi, geçerlilik Aralık 2026 ve sonrası.
- Hedef tutmazsa hikayesiz "ekstra vardiya" geceleri (kalıcı NPC'ler).

### Bölüm bölüm
- **Arka Soda:** Süleyman kapıyı öğretir (04:00 kapanış bir kez öğretilir). 4. gece müzisyen Kaan Erdem kardeşleri Arda Erdem ve Deniz Yüksel ile gelir. 5. gece sonu seçim: Ece'nin kartvizitini Süleyman'a göster / Ağabey'e sor / kimseye söyleme. Kimse bilmezse Defne Loca'nın arka kapısına "KLİNİK" yazan kibrit kutusu bırakır; biri bilirse farları kapalı bir araba uzaklaşır.
- **Loca:** Haluk Bey (VIP, tefeci) ve adamı Orhan (Arka Soda'da Defne'yi soran takım elbiseli). Melis (hostes) Defne'yi anlatır. Ağabey'in hediyesi (Selim'in kameralarının kör noktaları; kabulde rüşvette görülme %10). 5. gece sonu Orhan'ın zarfı (Melis'i satarsan para cebe, Melis işi bırakır). 6. gece Nazlı misafir olarak gelir, adı listede, kapıda flört eder, çıkışta bekler; oyuncu yürürse Nazlı özür diler ve polis olduğunu söyler, "ilgilenmiyorum" derse "ben zaten polisim" der; iki yol birleşir. Sonra Selim'in Bortie önerisi.
- **Bortie:** 1 Kerem, Ozan Dehmen, Duru, Ağabey. 2 Orhan Kerem'in odasına girer, Defne'den "Süleyman'a güvenme". 3 Süleyman'ın kimliksiz çantalı misafiri (al/alma), sonra Nazlı "olağan dışı bir şey oldu mu" (anlat/sakla). 4 otopark: Süleyman siyah arabaya zarf verir, alan elde dolma kalem; Süleyman itiraf eder, mesajla veda eder, kaybolur. 5 kapı tamamen oyuncuda, Ağabey'in iyiliği (kimliksiz arkadaşı Can E.), Nazlı: Haluk Kerem'in borcunu sahipsiz bir şirkete devretmiş. 6 Haluk'un son günü; Kerem Bortie'yi satar, Nazlı Klinik'i söyler.
- **Klinik:**
  - Giriş: Leyla Hanım tanışma ("Ben Leyla").
  - 1: Ağabey kurucu üye (K-0001). Sonra Süleyman gizli numaradan arar: Aşkabat, Türkmenistan'da; "Kurucu üyelere güvenme".
  - 2: Haluk korkmuş, Orhan kayıp. Leyla Hanım: kasada babanın senedi, gecikmiş üç taksit ₺120.000, ödenmezse annenin evi icraya gider. Seçim: şimdi öde (para yetiyorsa) / sonra öde (dükkanda görünür).
  - 3: Defne saçını kesip boyamış, "Deniz Aksel" kimliği ve başkasının kartıyla gelir; arka sokakta buluşma: Doktor kurucu üyelerden biri, Nazlı'nın ekibinde sızıntı var. Seçim `defne_plan`: Nazlı'ya güven / seni ben saklarım.
  - 4: Ağabey kartsız misafir getirir (Can E.; alırsan yukarıdan Kerem'in dosyalarıyla iner). Sonra Nazlı gizli numaradan arar, kurucu üyeler listesi (Selim Gür, Haluk Bayrak, yurt dışında iki paravan ortak, Öner Tüter). İsim düşünce ekran Öner Tüter'in fotoğrafına geçer, sesli vurgu; oyuncu Ağabey'le yaşadıklarını seçimlerine göre hatırlar ve "O Ağabey" der. Nazlı yine Haluk'tan şüphelenir ama Öner'e yaklaşmamasını söyler. Sonra Defne (evde ya da otelde, plana göre).
  - 5: Ağabey üst katta kapının başını teklif eder: maaşın üstüne haftada ₺60.000, ilk hafta peşin zarfta. Seçim `teklif`: zarfı al / düşüneyim.
  - 6 (31 Aralık): Nazlı üye kartıyla içeride, "Kapanışta seni yukarı çağıracaklar, çıkmadan önce arka sokağa gel".

### Final (1 Ocak, 04:00)
1. Leyla Hanım: "Ağabey seni yukarıda bekliyor."
2. Arka sokakta Nazlı suçu anlatır (yukarıdaki özet), sonra güveni nedenleriyle söyler.
3. Güven (`trustOf`): sadece Nazlı'nın gördüğü/öğrendiği kararlar sayılır.
   - Artı: kibrit kutusunu sadece ona göstermek (`kartvizit: kimse`), Orhan'ın zarfını reddetmek (`zarf: sus`), çantalı adamı kapıda tutmak (`canta: ret`), Süleyman'ı anlatmak (`nazli: anlat`), Defne'yi ona emanet etmek (`defne_plan: nazli`), Klinik'te kartsız misafiri reddetmek (`k4: ret`).
   - Eksi: `zarf: soyle`, `canta: al`, `iyilik: evet`, `k4: al`, `teklif: kabul`, toplam rüşvet ≥ ₺32.000.
   - Artı sayısı eksiye eşit ya da fazlaysa Nazlı yakaya mikrofon takar; değilse nedenlerini sayıp vermez. Kayıtta olmayan seçimler nötr.
4. Üst kat: Ağabey Doktor olduğunu söyler; Kerem'in kulübünü, Loca'yı (Selim), Klinik'i (Leyla) yönettiğini, kasalardan para geçirdiğini, Haluk'u yüz olarak kullandığını, babanın borcunu, Defne'yi bulmak için oyuncuyu kapıya koydurduğunu anlatır. Dolma kalem otoparktaki eli doğrular. Teklif: kayıt ona gelsin, senet yırtılsın, Klinik'in kapısı oyuncunun.
5. Son seçim:
   - **İyi son:** mikrofon varsa "Ağabey'i konuştur, Nazlı girsin"; mikrofon yok ama ses kayıt cihazı (`kayit`) varsa "Kaydı Nazlı'ya götür" (Nazlı: "Sana güvenmemiştim. Yanılmışım."). İkisi de yoksa kilitli ("Üstünde ne mikrofon var ne kayıt cihazı"). Sonra Defne eve döner; senet ödenmediyse ev mahkemeye kalır; Haluk havalimanında alınır, Selim ifade verir, Leyla Hanım anlatır, Süleyman Aşkabat'tan döner.
   - **Nötr son:** "Defne'yi şehirden çıkar", cepte ₺100.000 (`ESCAPE_COST`) gerekir ve harcanır. Defne sınırı geçer, Doktor serbest; senet ödenmediyse eve icra.
   - **Kötü son (ajan):** "Teklifi kabul et". Defne "Sen de mi abi?" der, numarası kapanır.
   - **Kötü son (kayıp):** "Hiçbir şey söyleme, çık". Defne kaybolur.
- Para üç yere çekilir: ses kayıt cihazı (₺24.000, Bortie ve Klinik dükkanı), senet (₺120.000), kaçış parası (₺100.000). Ağabey'in zarfı parayı artırır ama güveni düşürür.

### Bayraklar (flags)
`kartvizit` (suleyman/agabey/kimse), `zarf` (soyle/sus), `hediye` (kabul/ret), `canta` (al/ret), `nazli` (anlat/sakla), `iyilik` (evet/hayir), `senet_k2` (simdi/sonra), `defne_plan` (nazli/sakla), `k4` (al/ret), `teklif` (kabul/ret), `son`. v19: `m_*` ve `t_*` NPC hafızası (bkz. `arcs.ts`). Ayrıca `warned` listesi (bir kerelik uyarılar, ör. "swipe").

### Karakterler ve roller (sahnede adın yanında yazar)
Süleyman Ağabey: Babanın eski dostu · Ağabey: Gecelerin müdavimi · Rıza Bey: Arka Soda'nın sahibi · Selim Bey: Loca'nın müdürü · Haluk Bey: Tefeci · Orhan: Haluk'un adamı · Melis: Loca'da hostes · Komiser Nazlı/Mesut: Mali Şube · Kerem Bey: Bortie'nin sahibi · Leyla Hanım: Klinik'in müdürü · Defne: Kardeşin · Ece: Defne'nin iş arkadaşı · Tamer: Mahalleden. Kimliği henüz açılmamış karakterde rol yazmaz.
- Klinik'in olaysız ünlü misafirleri (`addKlinikGuests`): futbolcu Hakan Ünal (K1, K5), jet sosyete Ajda Hanım (K2, K4), iş insanı Ali Bey (K3, K6). Soyadları isim havuzundan sabit tohumla seçilir (Ajda Arslan, Ali Yıldız). Kurallara uyan sıradan bir grubun yerine, aynı kişi sayısı ve harcamayla gelirler; sadece kendilerini anlatan cümleleri var. Balonda adın yanında ünvanları görünür (`Person.title`: Futbolcu, Jet sosyete, İş insanı; sadece görüntü, kayda yazılmaz). Yanlarındakiler yerine geçtikleri grubun cinsiyetlerini taşır, gecenin kadın erkek dengesi (ortam dengesi itibarı) değişmez (`cleanSlot`, `restGenders`).
- Sohbetçi misafirler (`addTalkers`): Klinik 2 Murat Kaya (sigortacı, muhabbet açar, Salı 21-22 Maçka'da halı sahaya çağırır, 6 satır), Bortie 2 Ayhan Vural (31 yıllık eski kapıcı, 14 satır kapıcılık dersi). İkisi de `mustRead`, olaysız, kurallara uyar. Ayhan gelince Süleyman "Bu Ayhan. Ayhan... Neyse, şimdi anlarsın." der (`coach`); Süleyman kapıda değilse aynı sözü Kerem Bey söyler (`Party.coachElse`).
- Alperen her gelişinde başka saçla gelir ve saçını sorar (`ARDA_HAIR`, `nights.alperenHair.*`): Loca 3 sarı ibik, Loca 4 platin kazınmış, Loca 6 koyu yana yatık, Bortie 2 perma, Bortie 3 uzun, Klinik 4 pembe ibik. Kimlik fotoğrafı da yeni saçla (saç farkı sahte kimlik işareti olduğu için).
- Kalıcı NPC'ler: Arka Soda: Tamer (bahşiş), Kaan Erdem (müzisyen), Cem Delik (başkasının kimliğiyle gelen öğrenci; eski adı Can Demir). Loca: Nur Hanım, Duru (influencer), Alperen Coşkun (futbolcu, beyaz tenli, boyalı sarı saç), Ozan Dehmen (ortamcı).

## 7. Mekanikler
- Kaydır: sağa İÇERİ, sola RET, buton yok. İÇERİ/RET damgası kaydırılan tarafta, balonun hizasında belirir; balon kaydırırken solar. Bırakınca misafir atıldığı yönde devam edip orada solar. Sürükleme React çizimi olmadan CSS değişkenleriyle (`--dx`, `--rot`, `--fade`, `--pin`, `--pout`), 60 fps. Kaydırma öğretimi oyunda bir kez.
- Konuşma balonu: konuşanın üstünden çıkar (gruplarda `lineBy`), önemli kişi grubun ortasında durur. Balonun üstünde, metinle hizalı küçük sarı isim etiketi (ad soyad, eşit kalınlıkta koyu kontur); balon en az isim kadar geniş.
- Gruplarda kişiye dokunarak seçim. Bazı üyeler arkadaşı alınmazsa girmez ("Birimizi almıyorsan ben de girmem."); "Tek başıma içeride ne yapayım?" sadece gruptan tek o alınınca.
- Evli çiftlerin soyadı aynı. Başkasının kartıyla gelenin söylediği ilişki karta uyar (baba: aynı soyad, yaşlı erkek).
- Damsız erkek grubu kuralı (Klinik'te de).
- Sahte kimlik (Arka Soda 4'ten itibaren): UV lambayla "HOLOGRAM YOK".
- Riskler olasılıklı; nadiren ödül (bahşiş, ikram). Risk kasayı büyütür, itibarı düşürür. Haksız ret -1 itibar (mekan doluysa sayılmaz). HUD'da risk sayısı yok, itibar barı uzun.
- Rüşvet: oyunda Arka Soda ₺800-4.000, resmi mekanlarda ₺2.000-8.000 . Görülme ihtimali Arka Soda %20 (Süleyman yokken %10), Loca/Bortie %25 (hediye kabulse %10); görülürsen para geri, itibar -6. Toplam rüşvet `bribeTotal` tutulur.
- Ev hesabı: her mekanın 3. ve 6. gecesinden sonra. Yetmezse borç verilir (Süleyman, sonra Kerem, Klinik'te Leyla Hanım).
- Dükkan: her gecenin sonunda (alınacak bir şey varsa). UV lamba ₺10.000, metal dedektör ₺12.000 (müdavimi küstürmeden arar), takım elbise ₺18.000 (+5 itibar, sonraki mekanlara 60 itibarla başlama), ses kayıt cihazı ₺24.000 (Bortie ve Klinik), senedin taksitleri ₺120.000 (sadece Leyla Hanım söyledikten sonra). 
- Sıra sabrı (v17): her misafirin yaklaşık 25 sn sabrı var, ipin üstünde ince çubuk. Bitince sıra söylenir, sonra her 10 sn'de itibar -1; gece sonunda "bekleme" satırı. Hikaye sahnesi, Süleyman notu ve açık defter süreyi durdurur. Oyunun ilk gecesinde (Arka Soda 1) süre yok. Ekstra vardiyada var.
- Veysel Deniz Ekmen (Arka Soda 3, tek sefer): arkadaş grubunda gelir; içeri alınırken "Dostlar, affınıza sığınarak gitmem gerekiyor." deyip gider (`Person.leaves`, ret sayılmaz). Başka olayı yok.
- Kalabalık (v18, `chatter.ts`): sorunu belgeden anlaşılan misafir (reşit değil, sahte kimlik, bıçak) cümlesiyle ele vermez, %45 belirsiz cümle kurar, temiz misafirlerin %7'si de aynı belirsiz cümleleri kurar. Rüşvetlerin üçte biri (`bribe.late`) ancak geri çevrilince uzatılır; misafir tekrar karar bekler, kabul edersen içeri girer. Toplam teklif sayısı değişmedi.
- Karar sonrası tepki (v18): kalabalık misafirlerin yaklaşık %40'ı İÇERİ/RET sonrası 2,3 sn'lik küçük balon bırakır (kapının üst köşesi), arka arkaya en fazla 2, sırayı bekletmez; mesaj ya da Süleyman notu varken çıkmaz.
- Olaylar (v18, kasa ve itibar hesabını değiştirmez): gecenin havası (`cfg.mood`, gecelerin yarısı, gece kartında, selamlara karışır; tek gecelik kural gecelerinde, Arka Soda 1 ve Klinik 6'da yok), kapı önü anı (`cfg.moment`, gecelerin yarısında bir not), riskli kabulün sonucu (olay ya da ödül çıkınca %60 ihtimalle 2-3 misafir sonra isimli not, gecede en fazla 1), geri dönen misafir (`party.comeback`, ~3 gecede bir, tek kişilik kalabalık misafir tamamen reddedilirse 3 misafir sonra düzelmiş ya da düzelmiş gibi gelir: kimlik getirmiş (yarısı başkasının), ayılmış (yarısı değil), ceket giymiş (yarısı hâlâ kapüşonlu), reşit değilse başkasının kimliği).
- NPC yolları (v19, kırpılmış plan, gece başına en fazla bir yeni an): Hasan (AS2, AS4 kapı önü), Selin ve Mert (AS5, Loca 4 listede, Bortie 1 ayrı ayrı), Kaan (AS6 kapı önü: Rıza Bey cumaları kaldırıyor, mekan kâğıtta başkasının; Bortie 6 ön grup), Cem (AS6 çevrilirse "buradan dinleriz"; Bortie 6'da 17.12.2008 doğumlu kendi kimliği ve biletiyle), Volkan (Loca 2 kapı önü, Loca 5 uğrar, Klinik 5 üst katın kapısında), Nur (Loca 5 ve Klinik 1'de Öner'i anar; daha önce çevrildiyse susar), Alperen (Bortie 3 koltuk değneği, Loca 4 kararına göre), Ozan (Bortie 3 hesabı Orhan öder ya da Orhan onu sorar; Klinik 6 evlenme teklifi), Duru (Klinik 2 Ozan'ın borcu), Tamer (Bortie 5 taksi, uğrar), Sevgi Hanım (Klinik 1 kapı önü; denetim notlarında adıyla). Uğrayan (`party.visit`) hangi kararda olursa olsun girmez ve sayılmaz. Karar sonrası satır `party.after`, an kaydı `party.beats` / `cfg.moment.beat`. Yeni misafirler temiz bir kalabalık grubunun yerine geçer; her gecede ihlalli kişi ve rüşvet sayısı aynı (test: `arcs.test.ts`).
- Tek gecelik kurallar (v17, ekstra vardiyada yok): Arka Soda 5 şapka yasak (`sapka`), Loca 3 liste 01:00 yerine 00:00'dan sonra, Bortie 3 yaş sınırı 25. Kural notlarda ve ilk misafirde "Bugün yeni bir kural var" diye söylenir. Kural kâğıdındaki genel madde (01:00 ya da 18 yaş) o gece kâğıttan kalkar, en üstteki tek gecelik kural geçerlidir; kâğıtta iki farklı saat ya da yaş görünmez. Metinlerde sayı ve yüzde yok (Emir: insani, kısa cümleler).
- Kural kâğıdı koddaki kuralın tamamını söyler: kadınsız erkek grubundan sadece biri girer; ortam dengesi (gece sonu, en az 8 kişi: kadın %40-60 itibar +3, %30 altı -4) her gecenin kâğıdında; rezervasyon listesi grup bazlı, isim ve kişi sayısı tutmalı, sayı tutmazsa grubun hiçbiri listede sayılmaz; kapasite dolunca yapılan ret haksız sayılmaz. Bortie'de liste yok (girişte söylenir). Kural değişirse `src/i18n/tr/nights.ts` RULE_* metinleri de güncellenmeli.
- Belge ipuçları (v17): belgedeki alan (isim, doğum tarihi, bilet adı, üye kartı, liste satırı, üst arama eşyası) basılı tutulunca daire içine alınır (`Mark`, `src/components/Docs.tsx`). Doğru alansa ipucu deftere, bayrak kayda yazılır; yanlışın cezası yok. İpucu olan ilk gecede mentor bir kez öğretir (`warned: "isaret"`). Yerleri `nights.ts` `addDocClues`, karşılıkları `DOC_CLUES`:
  - Arka Soda 5, üst arama: takım elbiseli adamın "İki telefon daha"sı → `telefon`, Loca 2 sonrası bir satır.
  - Loca 4, rezervasyon: "Orhan Sezer, Bayrak Danışmanlık" → `bayrak`, Bortie 1'de Nazlı'ya anlatılır.
  - Bortie 2, bilet: "Deniz Aksel" adına bilet → `aksel`, Klinik 3'te Defne bileti kendisinin aldığını söyler.
  - Klinik 2, üye kartı: Selim Gür kurucu üye (K-0003) → `selim`, Klinik 4'te Nazlı'ya söylenir, güven +1.
  - Bortie 1, üst arama: Ağabey'in dolma kalemi → `kalem`, Klinik 4'te Öner Tüter adı düşünce otoparktaki kalemle bağlanır.
  - Bortie 4, isim: otopark gecesi kapıdan geçen Leyla Önal (yanında bir adam, temiz, yerine geçtiği grubun kişi sayısı ve harcaması) → `onal`, Klinik girişinde Leyla Hanım'ı tanırsın.
  - Klinik 3, doğum tarihi: Deniz Aksel kimliğinde 29.10 (Defne'nin doğum günü; anne Arka Soda 4 sonrasında söyler) → `dogum`, arka sokakta Defne'yle bir satır.
  - Klinik 4, isim: Ağabey'in arkadaşı Can Erdoğan (Bortie 5'teki "Can E."; Klinik 4'te kimliği var, üye kartı yok) → `erdogan`, Nazlı telefonda şirketi bağlar, güven +1.
- Hikayeyi etkileyen notlar dokunulmadan geçmez, o sırada misafir gelmez. Süleyman/Leyla mesajlarının sağ altında kapatma oku.
- Defter: kişiler, ipuçları ve seçimler hikaye ilerledikçe açılır.
- Hikaye sahneleri: anlatı ekranlarında yere göre görsel (`sceneVisualFor`): gizli numara → görüşme ekranı (süre sayar, arayanın yüzü); "telefon çaldı" → gelen arama (titrer, halkalar); tırnaklı mesaj → kilit ekranı bildirimi; sokak, sahil, taksi, ev, ofis, mekan dışları.
- Mekan tanıtımlarında hareketli SVG sokak sahneleri: Arka Soda (tuğla bina, ip ampuller, bisiklet, kedi), Loca (Boğaz köprüsü, kanopi, kırmızı halı, vale), Bortie (fabrika, baca dumanı, lazerler, kuyruk), Klinik (Nişantaşı apartmanı, tabelasız kapı, siyah araba, kar).
- Gece özetinde Süleyman Bortie 4. geceden sonra yok (boş).
- Oyuncu Erkek/Kadın (4'er tip); hitaplar değişir.
- Para: 2026 enflasyonuna göre ×4 ölçek kodda doğrudan yazılı; zorluk aynı.
- iPhone Safari'de "Ana Ekrana Ekle" ipucu.

## 8. Ses
- Müzik: kulüp içinden, duvar arkasından boğuk (kick, sub bas, alçak geçiren süzgeç, oda yankısı; melodi yok). Emir müzikten memnun.
- Kalabalık (`src/crowd.ts`): 12 uzak konuşan; üçgen dalga + nefes gürültüsü, geniş formantlar, yumuşak heceler, salon yankısı, %2 kahkaha. Kapının ardında: 700 Hz alçak geçiren süzgeç, seviye 0.32.
- Kapı efekti (`sound.door()`): misafir içeri alınınca 1,1 sn müzik ve kalabalık açılıp netleşir, sonra boğuklaşır.
- Ses menüsü: Müzik, Efektler, Kalabalık ayrı anahtarlar, ayar saklanır.
- Geçmiş: gürültü tabanlı uğultu "sadece gürültü" bulundu; testere dalgalı insan sesleri "çok rahatsız edici" bulundu; şimdiki yumuşak sürüm (v15.1) Emir'in onayını bekliyor. Gerçek kayıt bulunamadı (Freesound, Google ses kütüphanesi, opengameart buradan erişilemiyor; npm paketlerinde kalabalık kaydı yok). En iyi çözüm: Emir CC0 bir bar/kalabalık kaydı yüklerse aynı kapı efektiyle oyuna konur.
- Test: `window.__crowdWav(sn)` kalabalığı çevrimdışı işleyip WAV (base64) döndürür.

## 9. Metin kuralları
- Etiketlerde nokta ayracı (·) yok; doğal Türkçe ("3. gece, 14 Ekim", "Moda, ev").
- Monospace ve harf aralıklı büyük harf etiket yok (kimliğin makine okunur satırı hariç). Büyük harfe çevirmede `toLocaleUpperCase("tr-TR")`.
- Diyalog sahneleri düz paragraf, son satırda tek kelime kalmaz. Diğer ekranlarda her cümle ayrı satır.
- "Süleyman Ağabey" (Abi değil). Ağabey oyuncuya "kardeşim" der.
- Oyun ve oyuncu "Leyla Hanım" der; Ağabey "Leyla" der.
- Oyuncuya "kapıcı" denmez.
- Ozan Dehmen tanıtımında yaş/doğum yılı bilgisi yok. Haluk Kerem'in borcunu "satmadı", sahipsiz şirkete devretti.
- Ağabey'in arkadaşı Can E. Müzisyen Kaan Erdem.
- Kadın karakterler: uzun, topuz, at kuyruğu, küt, afro saç; çoğunda makyaj ve küpe. Kare kafalılarda saç ve sakal köşeli hattı izler.

## 10. Sürüm geçmişi (kısa)
- v9: boğuk kulüp müziği, UV, dedektör, takım elbise, Ağabey'in hediyesi, Bortie.
- v10-v11: arayüz rötuşları (simetri, katmanlar, yazı tipleri, ferahlık, mesaj oku, kaydırma sıfırlama).
- Yazı tipi: Lilita One'a Türkçe harfler eklendi.
- v12: her gece dükkan, Nazlı'nın Loca girişi, grup düzeni.
- v13: Klinik ve final, üç tür son, para ve ürünler.
- v14: enflasyon ×4, damsız kuralı, Mesut, Can E., Kaan Erdem, senet mantığı, Süleyman Aşkabat, geçiş görselleri, yumuşak animasyonlar, tek seferlik kaydırma öğretimi.
- v15: akıcı kaydırma, isim etiketi, mekan görselleri, telefon ekranları, Öner Tüter anı, genişletilmiş final ve görünür güven nedenleri, roller, Süleyman'sız özet.
- v15.1: isim etiketi balonun dışında ve küçük; kalabalık yumuşak ve kapı arkasında, kapı efekti, Kalabalık anahtarı.
- v16: neon açılış ekranı, devam kartı.
- v25 (10 Aralık 2026): mobil his ve tam oyun. Titreşim uygulamada çalışıyor (`src/haptics.ts`, ses menüsünde Titreşim), Android geri tuşu (`src/back.ts`), uygulamada Arka Soda ücretsiz ve devamı tek seferlik `tam_oyun` satın alımı (`src/unlock.ts`, ekran `Unlock`, ayrıntı `docs/MOBIL.md`), güvenli alanlar Android'de de doğru (`var(--safe-area-inset-*, env(...))`), belge paneli ana ekran çizgisinin üstünde biter, kimlik kartı içeriği kadar uzar, dört kişilik grupta yüzler küçülür. Kayıt yapısı değişmedi.
- 12 Aralık 2026: oyun tamamen ücretsiz. Tam oyun kilidi, satın alma ekranı ve satın alma eklentisi kaldırıldı; Arka Soda bitince doğrudan Loca girişi gelir. Kayıt yapısı değişmedi.
- v24 (9 Aralık 2026, Emir'in düzeltmeleri): gece raporu ekranın ortasında (sığmazsa yukarıdan başlar), annenin cümlesinde "Doktor derlerdi adama", şapkalıda saçın tepesi (topuz, ibik, afro, kıvırcık) şapkanın altında kalır, kirli sakal yüzün dışına taşmaz, keçi sakal çeneye oturur, karar sonrası tepki tek kişi girince ya da çevrilince tekil (`crowd.ts` içinde `çoğul~tekil`), Alperen'in saçları, Murat Kaya, Ayhan Vural. Kayıt yapısı değişmedi, kalabalık sayısı, kasa toplamı ve kadın erkek sayısı her gece aynı (PR 9 öncesiyle karşılaştırıldı).
- v23 (9 Aralık 2026): ana ekran ikonu neon kadeh (`public/icon.svg`, 180/192/512 png), oyun ekranında kapıdan caddeye bakış, mekana göre değişir (`night/Backdrop.tsx`: Moda ara sokağı, Bebek sahili ve Boğaz, Maslak gökdelenleri ve yol, Nişantaşı: altın ışıklı taş apartman, kemerli pencereler, lüks butik vitrinleri, ışıklı ağaçlar ve yılbaşı ışıkları; sıra kapıya, yani oyuncuya bakar, arkalarında kapı yok), açılışta neon kadeh 14 saniyede bir titreyip söner (kadeh, ışığı ve yerdeki yansıması birlikte), kapı ışığı ve yere vuran ışık yumuşak geçişli, yağmur iki katman (uzak ince, yakın hızlı) ve yerde damla halkaları. Klinik'e üç ünlü misafir (Hakan Ünal, Ajda Hanım, Ali Bey).
- v22 (9 Aralık 2026, Emir'in denetim kararları): oyuncu Kadıköy'de kirada, annenin evi Moda'da (giderlerde "Kira (Kadıköy)", "Annenin faturaları"; tutarlar aynı), Ağabey'in rolü Klinik 5'te "Klinik'in kurucu üyesi", finalde "Bana Doktor derler"den sonra "Doktor" (`roleOf`), hikaye karakterlerinin adları rastgele isim havuzundan çıkarıldı (dizi uzunlukları aynı, kalabalık düzeni değişmedi), küçük ekranda kimlik kartı sığıyor, bildirim sabır çubuğunun üstünde, Defne'nin son mesajı Pazar, Loca bar sahnesine bar içi görseli, ajan sonunda Defne arama ve mesaj sahnelerinin saati ve tarihi doğru (1 Ocak 12:30, 8 Ocak 21:40). Dört yeni belge ipucu (kalem, Leyla Önal, doğum günü, Can Erdoğan). Ağabey'in Klinik'teki K-0001 kurucu kartı artık rastgele kartla ezilmiyor. Bortie 5'e arkadaş gelmediyse Klinik 4'te o anı satırı çıkmıyor. Kayıt yapısı değişmedi.
- v21 (8 Aralık 2026, denetim): metin düzeltmeleri (yazım, devrik ve yapay cümleler), Defne'nin saklandığı ev oyuncunun Kadıköy'deki evi (annenin evi değil), Nur Hanım Öner'i yirmi yıldır tanır, Ozan Loca 3 cümlesi Loca 1 kararına göre, Orhan Bortie 2'de çevrilirse Kerem kendisi alır (`orhan_b2` bayrağı), Loca arka kapı görseli, Klinik 3 sonrası sahnelerde Defne kısa siyah saç ve gözlüklü, kilit ekranında doğru gün, para biçimi (₺4.000), kimlik makine satırı Türkçe harfsiz. Kayıt yapısı değişmedi.
- v20: demo sürümü (`demo.html`, sadece Arka Soda, ayrı kayıt `kapi-demo-save`, `src/edition.ts`), Süleyman brifinginde giderler, gece sonu raporunda sıradaki gider (`upcomingBill`), SABIR çubuğu etiketli ve koyu zeminli, ilk kez işlerken Süleyman anlatır (`warned: "sabir"`), uyumsuz sahne görselleri düzeltildi ("mesaj" kelimesi artık arama görseli açmaz).
- v19: NPC yolları (kırpılmış plan), defterde Tanıdıklar, finalde Sonra, Can Demir'in adı Cem Delik. Kayıt yapısı değişmedi (hafıza bayraklarda).
- v18: kalabalık cümle havuzları (mekana göre), ipucu vermeyen cümleler, retten sonra rüşvet, karar sonrası tepkiler, gecenin havası, kapı önü anları, risk sonucu notları, geri dönen misafir. Kayıt değişmedi.
- v17: kayıtta seçim parası iki kez eklenme hatası (save v6), akış tablosu (`flow.ts`), tek state, metinler i18n'e, Night bölündü, birim testleri ve CI, sıra sabrı, tek gecelik kurallar, küçük ekran çakışması, woff2 yazı tipi, CSS temizliği.

## 11. Bekleyenler
- NPC yolları v19'da oyunda (Claude Doc "Kapı: NPC olay ve diyalog önerileri", "Uygulanan plan" bölümü). Emir'in oynayıp vereceği geri bildirim bekleniyor.
- Emir'in yeni kalabalık sesine geri bildirimi (örnek: kalabalik-yeni.mp3 gönderildi).
- Emir'in Klinik 5-6 ve yeni finali oynayıp yazacağı geri bildirim.
- Tam oyunla test edilmemiş: nötr son ve "Teklifi kabul et" sonu (ekran görüntüleriyle kısmen kontrol edildi).
- Emir onay verince:
  1. Free roam (başlangıcı sona göre değişecek). Henüz yapılmayacak.
  2. İngilizce sürüm (Guest List): metinler `src/i18n/tr` içinde hazır; `src/i18n/en` sözlüğü yazılacak.
  3. Mağaza hesapları (Google Play, Apple Developer) Emir açacak; mobil paket hazır (`docs/MOBIL.md`).
  4. Kayıt yedeği.
