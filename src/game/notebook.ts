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
    ],
  },
  { id: "kisi_riza", kind: "kisi", title: "Rıza Bey", look: "riza", text: () => "Arka Soda'nın sahibi. Kuralları o koyar." },
  {
    id: "kisi_agabey", kind: "kisi", title: "Ağabey", look: "profesor",
    text: () => "Öner Tüter, 41. Herkes ona Ağabey der. Yıllardır Arka Soda'ya gelir. Kimse ona kimlik sormaz.",
    extras: [
      { id: "agabey_kart", text: "Kartviziti ona gösterdin. Loca'nın arka sokağını biliyordu." },
      { id: "agabey_loca", text: "Loca'da da karşına çıktı. \"Ben her yere gelirim.\"" },
    ],
  },
  { id: "kisi_kenan", kind: "kisi", title: "Kenan", look: "kenan", text: () => "Arka Soda'nın kara listesinde. Kavga, personele tehdit." },
  {
    id: "kisi_orhan", kind: "kisi", title: "Takım elbiseli adam", look: "orhan",
    text: () => "Arka Soda'ya Defne'yi sormaya geldi. \"Ben yine gelirim.\"",
    extras: [
      { id: "orhan_haluk", text: "Adı Orhan. Haluk'un adamı." },
      { id: "ip_emanet", text: "Silahlı. Kimse ona üst araması yapmıyor." },
      { id: "ip_zarf_soyle", text: "Melis'in anlattıklarını ona söyledin. Karşılığında on bin lira aldın." },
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
  { id: "kisi_nazli", kind: "kisi", title: "Komiser Nazlı", look: "nazli", text: () => "Defne'yi tanıyor. Seni muhbiri yaptı. \"Bana göz ol.\"" },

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
};

export function choiceClues(id: string, key: string): string[] {
  if (id === "kartvizit") return [`ip_kime_${key}`];
  if (id === "zarf") return [`ip_zarf_${key}`];
  return [];
}

export function sceneExtraClues(sceneId: string, f: F): string[] {
  if (sceneId === "nazli" && f.zarf === "soyle") return ["melis_birakti"];
  return [];
}

export function visibleEntries(clues: string[]) {
  const has = new Set(clues);
  return ENTRIES.filter((e) => has.has(e.id)).map((e) => ({ ...e, extrasOn: (e.extras ?? []).filter((x) => has.has(x.id)) }));
}
