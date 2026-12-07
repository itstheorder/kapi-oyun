import type { CastKey } from "./cast";

type F = Record<string, string>;

export interface Entry {
  id: string;
  kind: "kisi" | "ipucu";
  title: string;
  look?: CastKey;
  text: (f: F) => string;
  extras?: { id: string; text: string }[];
}

export const ENTRIES: Entry[] = [
  {
    id: "kisi_defne", kind: "kisi", title: "Defne", look: "defne",
    text: () => "Kardeşin, 24 yaşında. Kaybolmadan önceki son mesajı: Arka Soda'dayım.",
    extras: [
      { id: "ip_mesaj", text: "Bilinmeyen bir numaradan yazdı. Yaşıyor." },
      { id: "ip_deniz", text: "Loca'da Deniz adıyla VIP masalarına bakıyormuş." },
      { id: "ip_doktor", text: "Polis için kara parayı belgeliyormuş. Şimdi saklanıyor." },
    ],
  },
  {
    id: "kisi_suleyman", kind: "kisi", title: "Süleyman Ağabey", look: "suleyman",
    text: () => "Babanın eski dostu. Seni Arka Soda'nın kapısına o getirdi.",
    extras: [
      { id: "ip_kime_suleyman", text: "Kartviziti ona gösterdin." },
      { id: "ip_titreme", text: "Deniz adını duyunca bir an durdu. Sigarasını yakarken eli titriyordu." },
      { id: "ip_canta_al", text: "Bortie'de kimliksiz, çantalı bir misafirini içeri aldırdı." },
      { id: "ip_canta_ret", text: "Kimliksiz, çantalı misafirini kapıda çevirdin. Bütün gece telefonla konuştu." },
      { id: "ip_borc", text: "Babanın borcunu ödemek için yıllardır birine çalışıyormuş. Seni kapıya o adam koydurmuş." },
      { id: "ip_kayip", text: "Otopark gecesinden sonra ortadan kayboldu." },
    ],
  },
  { id: "kisi_riza", kind: "kisi", title: "Rıza Bey", look: "riza", text: () => "Arka Soda'nın sahibi. Kuralları o koyar." },
  {
    id: "kisi_agabey", kind: "kisi", title: "Ağabey", look: "profesor",
    text: () => "Öner Tüter, 41. Herkes ona Ağabey der. Yıllardır Arka Soda'ya gelir. Kimse ona kimlik sormaz.",
    extras: [
      { id: "agabey_kart", text: "Kartviziti ona gösterdin. Loca'nın arka sokağını biliyordu." },
      { id: "agabey_loca", text: "Loca'da da karşına çıktı. \"Ben her yere gelirim.\"" },
      { id: "agabey_kamera", text: "Selim'in kameralarının kör noktalarını biliyordu." },
      { id: "agabey_bortie", text: "Kerem'i tanıyor. \"İyi adamdır ama hesabı kötüdür.\"" },
      { id: "agabey_iyilik", text: "Bortie'de kimliksiz bir arkadaşını getirdi. \"Ben kefilim.\"" },
      { id: "agabey_kurucu", text: "Klinik'in kurucu üyesi. Kartının numarası K-0001." },
      { id: "agabey_k4", text: "Klinik'e kartsız bir misafir getirdi. Misafir yukarıdan Kerem'in dosyalarıyla indi." },
      { id: "agabey_teklif", text: "Klinik'in kapısının başını sana teklif etti. Maaşın üstüne haftada altmış bin." },
    ],
  },
  { id: "kisi_kenan", kind: "kisi", title: "Kenan", look: "kenan", text: () => "Arka Soda'nın kara listesinde. Kavga, personele tehdit." },
  {
    id: "kisi_orhan", kind: "kisi", title: "Takım elbiseli adam", look: "orhan",
    text: () => "Arka Soda'ya Defne'yi sormaya geldi. \"Ben yine gelirim.\"",
    extras: [
      { id: "orhan_haluk", text: "Adı Orhan. Haluk'un adamı." },
      { id: "ip_emanet", text: "Silahlı. Kimse ona üst araması yapmıyor." },
      { id: "ip_zarf_soyle", text: "Melis'in anlattıklarını ona söyledin. Karşılığında kırk bin lira aldın." },
      { id: "ip_zarf_sus", text: "Zarfını geri çevirdin. \"Ben her şeyi bir kere sorarım.\"" },
    ],
  },
  { id: "kisi_ece", kind: "kisi", title: "Ece", look: "ece", text: () => "Defne'nin eski iş arkadaşı. Kartviziti o verdi." },
  { id: "kisi_selim", kind: "kisi", title: "Selim Bey", look: "selim", text: () => "Loca'nın müdürü. Rıza Bey'in eski arkadaşı." },
  { id: "kisi_haluk", kind: "kisi", title: "Haluk Bey", look: "haluk", text: () => "Loca'nın en önemli misafiri. Selim ondan çekiniyor. Bu şehirde borcu olan herkes ona borçluymuş." },
  {
    id: "kisi_melis", kind: "kisi", title: "Melis", look: "melis",
    text: () => "Loca'da hostes. Defne'yi Deniz adıyla tanıyordu.",
    extras: [{ id: "melis_birakti", text: "Orhan'la konuşmandan sonra işi bıraktı. Biri onu korkutmuş." }],
  },
  {
    id: "kisi_nazli", kind: "kisi", title: "Komiser {nazli}", look: "nazli", text: () => "Defne'yi tanıyor. Seni muhbiri yaptı. \"Bana göz ol.\"",
    extras: [
      { id: "nazli_anlat", text: "Ona Süleyman'ın çantalı misafirini anlattın." },
      { id: "nazli_sakla", text: "Süleyman'ın çantalı misafirini ondan sakladın." },
    ],
  },
  {
    id: "kisi_leyla", kind: "kisi", title: "Leyla Hanım", look: "leyla", text: () => "Klinik'i yönetiyor. Sahibini bilmediğini söylüyor.",
    extras: [],
  },
  {
    id: "kisi_kerem", kind: "kisi", title: "Kerem Bey", look: "kerem", text: () => "Bortie'nin sahibi. Kulüp yüzünden büyük borcu var.",
    extras: [
      { id: "kerem_orhan", text: "Orhan onun odasına girdi. Çıktığında Kerem'in yüzü bembeyazdı." },
      { id: "kerem_satti", text: "Bortie'yi borcunu alan şirkete sattı. Alıcının yüzünü hiç görmedi." },
    ],
  },

  { id: "ip_polis", kind: "ipucu", title: "Polis dosyası", text: () => "\"Kendi isteğiyle ayrıldığı değerlendirilmektedir.\" Dosya beklemede." },
  { id: "ip_mesaj", kind: "ipucu", title: "Bilinmeyen numara", text: () => "\"İyiyim. Beni arama. Kimseye söyleme. Annem dahil. Kapıda kal.\" Geri aradın, kapalı." },
  {
    id: "ip_kartvizit", kind: "ipucu", title: "Loca kartviziti",
    text: () => "Defne'nin çantasından düşmüş. Arkasında onun el yazısı: Perşembe, 01:00. Arka kapı.",
    extras: [
      { id: "ip_kime_suleyman", text: "Süleyman'a gösterdin." },
      { id: "ip_kime_agabey", text: "Süleyman'dan sakladın, Ağabey'e gösterdin." },
      { id: "ip_kime_kimse", text: "Kimseye göstermedin." },
    ],
  },
  {
    id: "ip_arkakapi", kind: "ipucu", title: "Arka kapı",
    text: (f) =>
      f.kartvizit === "kimse"
        ? "Defne'nin parfümü ve kapının dibinde bir kibrit kutusu. Üzerinde tek kelime: KLİNİK."
        : "Defne'nin parfümü, yeni sönmüş bir sigara, farları kapalı uzaklaşan bir araba. Seni beklememiş.",
  },
  { id: "ip_deniz", kind: "ipucu", title: "Deniz", text: () => "Defne Loca'da bu adı kullanıyormuş. Haluk'un masasında çok vakit geçirmiş." },
  { id: "ip_emanet", kind: "ipucu", title: "Emanet", text: () => "Orhan: \"Haluk Bey ona bir şey emanet etmişti. Geri istiyor.\"" },
  { id: "ip_uyari", kind: "ipucu", title: "Gizli mesaj", text: () => "Bilinmeyen bir numara: \"Süleyman'a güvenme.\" Yazış şekli Defne'nin." },
  { id: "ip_kalem", kind: "ipucu", title: "Otopark", text: () => "Süleyman siyah bir arabaya zarf verdi. Zarfı alan elin parmaklarında bir dolma kalem vardı." },
  { id: "ip_ofis", kind: "ipucu", title: "Kerem'in odası", text: () => "Biri girip çıkmış. Giriş defterinde yok, kameralarda yok. Kameraların yerini bilen biri." },
  { id: "ip_klinik", kind: "ipucu", title: "Klinik", text: () => "Nişantaşı'nda üyelikle girilen bir kulüp. Doktor'un parasının izi oraya çıkıyor." },
  { id: "ip_sule_tel", kind: "ipucu", title: "Süleyman aradı", text: () => "Gizli numaradan aradı: \"Klinik'te kimseye güvenme. Kurucu üyelere hiç.\"" },
  { id: "ip_senet", kind: "ipucu", title: "Babanın senedi", text: () => "Klinik'in kasasında babanın adına bir senet var, karşılığı annenin evi. Süleyman yıllarca taksidini ödemiş. Sahibini Leyla Hanım söylemiyor." },
  { id: "ip_defne_k3", kind: "ipucu", title: "Defne'yle buluşma", text: () => "Doktor, Klinik'in kurucu üyelerinden biri. {nazlinin} ekibinde sızıntı var." },
  { id: "ip_kurucular", kind: "ipucu", title: "Kurucu üyeler", text: () => "Selim Gür, Haluk Bayrak, yurt dışında iki ortak ve Öner Tüter. Öner Tüter, herkesin Ağabey dediği adam. {nazli} hâlâ Haluk'tan şüpheleniyor." },
  { id: "ip_anahtar", kind: "ipucu", title: "Üst kat", text: () => "Ağabey: \"Bu şehirde her kapının bir anahtarı vardır. Ben anahtarları toplarım.\"" },
  { id: "ip_doktor", kind: "ipucu", title: "Doktor", text: () => "Kulüpler üzerinden kara parayı yöneten adam. Herkes ona Doktor diyor. Yüzünü gören yok." },
];

export const SCENE_CLUES: Record<string, string[]> = {
  intro: ["kisi_defne", "kisi_suleyman", "ip_polis"],
  brifing: ["kisi_riza"],
  n3: ["ip_mesaj"],
  n5: ["ip_kartvizit"],
  locaintro: ["kisi_selim"],
  l2: ["ip_arkakapi"],
  l3: ["ip_titreme"],
  nazli: ["kisi_nazli", "ip_doktor"],
  bortieintro: ["kisi_kerem"],
  b2: ["ip_uyari"],
  b4: ["ip_kalem", "ip_borc", "ip_kayip"],
  b5: ["ip_ofis"],
  bkarar: ["ip_klinik", "kerem_satti"],
  klinikintro: ["kisi_leyla"],
  k1: ["ip_sule_tel"],
  k2: ["ip_senet"],
  k3: ["ip_defne_k3"],
  k4: ["ip_kurucular"],
  k5: ["ip_anahtar", "agabey_teklif"],
};

export const STORY_CLUES: Record<string, string[]> = {
  profesor1: ["kisi_agabey"],
  profesor6k: ["agabey_kart"],
  profesor_loca: ["agabey_loca"],
  kenan: ["kisi_kenan"],
  takim: ["kisi_orhan"],
  ece: ["kisi_ece"],
  haluk: ["kisi_haluk", "orhan_haluk"],
  melis: ["kisi_melis", "ip_deniz"],
  orhan_deniz: ["ip_emanet"],
  profesor_b1: ["agabey_bortie"],
  orhan_kerem: ["kerem_orhan"],
  agabey_iyilik: ["agabey_iyilik"],
  profesor_k1: ["agabey_kurucu"],
};

export function choiceClues(id: string, key: string): string[] {
  if (id === "kartvizit") return [`ip_kime_${key}`];
  if (id === "zarf") return [`ip_zarf_${key}`];
  if (id === "hediye" && key === "kabul") return ["agabey_kamera"];
  if (id === "nazli") return [`nazli_${key}`];
  return [];
}

export function sceneExtraClues(sceneId: string, f: F): string[] {
  if (sceneId === "nazli" && f.zarf === "soyle") return ["melis_birakti"];
  if (sceneId === "k4" && f.k4 === "al") return ["agabey_k4"];
  if (sceneId === "b3") return [f.canta === "ret" ? "ip_canta_ret" : "ip_canta_al"];
  return [];
}

export function visibleEntries(clues: string[]) {
  const has = new Set(clues);
  return ENTRIES.filter((e) => has.has(e.id)).map((e) => ({ ...e, extrasOn: (e.extras ?? []).filter((x) => has.has(x.id)) }));
}
