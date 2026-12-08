import { t } from "../i18n";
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
    id: "kisi_defne", kind: "kisi", title: t("notebook.ENTRIES.1"), look: "defne",
    text: () => t("notebook.ENTRIES.2"),
    extras: [
      { id: "ip_mesaj", text: t("notebook.ENTRIES.3") },
      { id: "ip_deniz", text: t("notebook.ENTRIES.4") },
      { id: "ip_doktor", text: t("notebook.ENTRIES.5") },
    ],
  },
  {
    id: "kisi_suleyman", kind: "kisi", title: t("notebook.ENTRIES.6"), look: "suleyman",
    text: () => t("notebook.ENTRIES.7"),
    extras: [
      { id: "ip_kime_suleyman", text: t("notebook.ENTRIES.8") },
      { id: "ip_titreme", text: t("notebook.ENTRIES.9") },
      { id: "ip_canta_al", text: t("notebook.ENTRIES.10") },
      { id: "ip_canta_ret", text: t("notebook.ENTRIES.11") },
      { id: "ip_borc", text: t("notebook.ENTRIES.12") },
      { id: "ip_kayip", text: t("notebook.ENTRIES.13") },
    ],
  },
  { id: "kisi_riza", kind: "kisi", title: t("notebook.ENTRIES.14"), look: "riza", text: () => t("notebook.ENTRIES.15") },
  {
    id: "kisi_agabey", kind: "kisi", title: t("notebook.ENTRIES.16"), look: "profesor",
    text: () => t("notebook.ENTRIES.17"),
    extras: [
      { id: "agabey_kart", text: t("notebook.ENTRIES.18") },
      { id: "agabey_loca", text: t("notebook.ENTRIES.19") },
      { id: "agabey_kamera", text: t("notebook.ENTRIES.20") },
      { id: "agabey_bortie", text: t("notebook.ENTRIES.21") },
      { id: "agabey_iyilik", text: t("notebook.ENTRIES.22") },
      { id: "agabey_kurucu", text: t("notebook.ENTRIES.23") },
      { id: "agabey_k4", text: t("notebook.ENTRIES.24") },
      { id: "agabey_teklif", text: t("notebook.ENTRIES.25") },
    ],
  },
  { id: "kisi_kenan", kind: "kisi", title: t("notebook.ENTRIES.26"), look: "kenan", text: () => t("notebook.ENTRIES.27") },
  {
    id: "kisi_orhan", kind: "kisi", title: t("notebook.ENTRIES.28"), look: "orhan",
    text: () => t("notebook.ENTRIES.29"),
    extras: [
      { id: "orhan_haluk", text: t("notebook.ENTRIES.30") },
      { id: "ip_emanet", text: t("notebook.ENTRIES.31") },
      { id: "ip_zarf_soyle", text: t("notebook.ENTRIES.32") },
      { id: "ip_zarf_sus", text: t("notebook.ENTRIES.33") },
    ],
  },
  { id: "kisi_ece", kind: "kisi", title: t("notebook.ENTRIES.34"), look: "ece", text: () => t("notebook.ENTRIES.35") },
  { id: "kisi_selim", kind: "kisi", title: t("notebook.ENTRIES.36"), look: "selim", text: () => t("notebook.ENTRIES.37") },
  { id: "kisi_haluk", kind: "kisi", title: t("notebook.ENTRIES.38"), look: "haluk", text: () => t("notebook.ENTRIES.39") },
  {
    id: "kisi_melis", kind: "kisi", title: t("notebook.ENTRIES.40"), look: "melis",
    text: () => t("notebook.ENTRIES.41"),
    extras: [{ id: "melis_birakti", text: t("notebook.ENTRIES.42") }],
  },
  {
    id: "kisi_nazli", kind: "kisi", title: t("notebook.ENTRIES.43"), look: "nazli", text: () => t("notebook.ENTRIES.44"),
    extras: [
      { id: "nazli_anlat", text: t("notebook.ENTRIES.45") },
      { id: "nazli_sakla", text: t("notebook.ENTRIES.46") },
    ],
  },
  {
    id: "kisi_leyla", kind: "kisi", title: t("notebook.ENTRIES.47"), look: "leyla", text: () => t("notebook.ENTRIES.48"),
    extras: [],
  },
  {
    id: "kisi_kerem", kind: "kisi", title: t("notebook.ENTRIES.49"), look: "kerem", text: () => t("notebook.ENTRIES.50"),
    extras: [
      { id: "kerem_orhan", text: t("notebook.ENTRIES.51") },
      { id: "kerem_satti", text: t("notebook.ENTRIES.52") },
    ],
  },

  { id: "ip_polis", kind: "ipucu", title: t("notebook.ENTRIES.53"), text: () => t("notebook.ENTRIES.54") },
  { id: "ip_mesaj", kind: "ipucu", title: t("notebook.ENTRIES.55"), text: () => t("notebook.ENTRIES.56") },
  {
    id: "ip_kartvizit", kind: "ipucu", title: t("notebook.ENTRIES.57"),
    text: () => t("notebook.ENTRIES.58"),
    extras: [
      { id: "ip_kime_suleyman", text: t("notebook.ENTRIES.59") },
      { id: "ip_kime_agabey", text: t("notebook.ENTRIES.60") },
      { id: "ip_kime_kimse", text: t("notebook.ENTRIES.61") },
    ],
  },
  {
    id: "ip_arkakapi", kind: "ipucu", title: t("notebook.ENTRIES.62"),
    text: (f) =>
      f.kartvizit === "kimse"
        ? t("notebook.ENTRIES.63")
        : t("notebook.ENTRIES.64"),
  },
  { id: "ip_deniz", kind: "ipucu", title: t("notebook.ENTRIES.65"), text: () => t("notebook.ENTRIES.66") },
  { id: "ip_emanet", kind: "ipucu", title: t("notebook.ENTRIES.67"), text: () => t("notebook.ENTRIES.68") },
  { id: "ip_uyari", kind: "ipucu", title: t("notebook.ENTRIES.69"), text: () => t("notebook.ENTRIES.70") },
  { id: "ip_kalem", kind: "ipucu", title: t("notebook.ENTRIES.71"), text: () => t("notebook.ENTRIES.72") },
  { id: "ip_ofis", kind: "ipucu", title: t("notebook.ENTRIES.73"), text: () => t("notebook.ENTRIES.74") },
  { id: "ip_klinik", kind: "ipucu", title: t("notebook.ENTRIES.75"), text: () => t("notebook.ENTRIES.76") },
  { id: "ip_sule_tel", kind: "ipucu", title: t("notebook.ENTRIES.77"), text: () => t("notebook.ENTRIES.78") },
  { id: "ip_senet", kind: "ipucu", title: t("notebook.ENTRIES.79"), text: () => t("notebook.ENTRIES.80") },
  { id: "ip_defne_k3", kind: "ipucu", title: t("notebook.ENTRIES.81"), text: () => t("notebook.ENTRIES.82") },
  { id: "ip_kurucular", kind: "ipucu", title: t("notebook.ENTRIES.83"), text: () => t("notebook.ENTRIES.84") },
  { id: "ip_anahtar", kind: "ipucu", title: t("notebook.ENTRIES.85"), text: () => t("notebook.ENTRIES.86") },
  { id: "ip_doktor", kind: "ipucu", title: t("notebook.ENTRIES.87"), text: () => t("notebook.ENTRIES.88") },
  // belgede fark edilen ipuçları
  { id: "ip_telefon", kind: "ipucu", title: t("notebook.doc.telefon.t"), text: () => t("notebook.doc.telefon") },
  { id: "ip_bayrak", kind: "ipucu", title: t("notebook.doc.bayrak.t"), text: () => t("notebook.doc.bayrak") },
  { id: "ip_aksel", kind: "ipucu", title: t("notebook.doc.aksel.t"), text: () => t("notebook.doc.aksel") },
  { id: "ip_selim", kind: "ipucu", title: t("notebook.doc.selim.t"), text: () => t("notebook.doc.selim") },
  { id: "ip_dolma", kind: "ipucu", title: t("notebook.doc.dolma.t"), text: () => t("notebook.doc.dolma") },
  { id: "ip_onal", kind: "ipucu", title: t("notebook.doc.onal.t"), text: () => t("notebook.doc.onal") },
  { id: "ip_dogum", kind: "ipucu", title: t("notebook.doc.dogum.t"), text: () => t("notebook.doc.dogum") },
  { id: "ip_erdogan", kind: "ipucu", title: t("notebook.doc.erdogan.t"), text: () => t("notebook.doc.erdogan") },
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
