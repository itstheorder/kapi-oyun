import { t } from "../i18n";
import type { CastKey } from "./cast";
import type { Person, VenueKey } from "./types";

// NPC yolları: müdavimlerin kapıda gece gece ilerleyen küçük hikayeleri.
// Hafıza oyunun bayraklarında tutulur (kayıt yapısı değişmez):
//   m_<kişi>            son karar: "al" | "ret"
//   m_<kişi>_<mekan><n> o gecedeki karar (ör. m_arda_loca4)
//   t_<kişi>            görülen son an (ör. t_volkan = "l5"); defterdeki satırı seçer

type F = Record<string, string>;

export const memOf = (p: Person) => p.mem ?? p.regular;

// kapıdaki karar müdavim hafızasına: [bayrak, değer] listesi
export function memoryFlags(members: Person[], admitted: Person[], venue: VenueKey, n: number, extra: boolean): [string, string][] {
  const out: [string, string][] = [];
  members.forEach((m) => {
    const k = memOf(m);
    if (!k || k === "profesor") return;
    const v = admitted.includes(m) ? "al" : "ret";
    out.push([`m_${k}`, v]);
    if (!extra) out.push([`m_${k}_${venue}${n}`, v]);
  });
  return out;
}

export const everRejected = (f: F, k: string) => Object.entries(f).some(([id, v]) => id.startsWith(`m_${k}_`) && v === "ret");
export const everAdmitted = (f: F, k: string) => Object.entries(f).some(([id, v]) => id.startsWith(`m_${k}_`) && v === "al");
const met = (f: F, k: string) => !!f[`m_${k}`] || !!f[`t_${k}`];

// ---------- defter: Tanıdıklar ----------
interface Known {
  key: string;
  look: CastKey;
  name: string;
  base?: string; // tanışınca yazan satır
  beats: Record<string, string>; // an -> son bilinen
}

export const KNOWN: Known[] = [
  { key: "tamer", look: "tamer", name: t("arcs.who.tamer"), base: t("arcs.met.tamer"), beats: { b5: t("arcs.nb.tamer.b5") } },
  { key: "bora", look: "bora", name: t("arcs.who.bora"), base: t("arcs.met.bora"), beats: { a6: t("arcs.nb.bora.a6"), b6: t("arcs.nb.bora.b6") } },
  { key: "can", look: "can", name: t("arcs.who.can"), base: t("arcs.met.can"), beats: { a6: t("arcs.nb.can.a6"), b6: t("arcs.nb.can.b6") } },
  { key: "hasan", look: "hasan", name: t("arcs.who.hasan"), beats: { a2: t("arcs.nb.hasan.a2"), a4: t("arcs.nb.hasan.a4") } },
  { key: "selin", look: "selin", name: t("arcs.who.selin"), base: t("arcs.met.selin"), beats: { a5: t("arcs.nb.selin.a5"), l4: t("arcs.nb.selin.l4"), b1: t("arcs.nb.selin.b1") } },
  { key: "nur", look: "nur", name: t("arcs.who.nur"), base: t("arcs.met.nur"), beats: { l5: t("arcs.nb.nur.l5"), k1: t("arcs.nb.nur.k1"), sus: t("arcs.nb.nur.silent") } },
  { key: "volkan", look: "volkan", name: t("arcs.who.volkan"), beats: { l2: t("arcs.nb.volkan.l2"), l5: t("arcs.nb.volkan.l5"), k5: t("arcs.nb.volkan.k5") } },
  { key: "arda", look: "arda", name: t("arcs.who.arda"), base: t("arcs.met.arda"), beats: { b3: t("arcs.nb.arda.b3") } },
  { key: "ozan", look: "ozan", name: t("arcs.who.ozan"), base: t("arcs.met.ozan"), beats: { b3: t("arcs.nb.ozan.b3"), k6: t("arcs.nb.ozan.k6") } },
  { key: "duru", look: "duru", name: t("arcs.who.duru"), base: t("arcs.met.duru"), beats: { k2: t("arcs.nb.duru.k2") } },
  { key: "sevgi", look: "sevgi", name: t("arcs.who.sevgi"), beats: { k1: t("arcs.nb.sevgi.k1") } },
];

// defterde görünen tanıdıklar: tanıştıkların, bildiğin son şeyle
export function knownPeople(f: F): { key: string; look: CastKey; name: string; text: string }[] {
  return KNOWN.flatMap((k) => {
    if (!met(f, k.key)) return [];
    const text = k.beats[f[`t_${k.key}`] ?? ""] ?? k.base;
    return text ? [{ key: k.key, look: k.look, name: k.name, text }] : [];
  });
}

// ---------- final: Sonra ----------
// sonun türü ve oyuncunun o kişiye kapıda yaptığına göre birer satır, en fazla altı
export function epilogue(f: F): string[] {
  const son = f.son ?? "";
  const iyi = son === "iyi";
  const lines: (string | false)[] = [
    f.t_can === "b6" && t("arcs.end.can"),
    !!f.t_bora && (iyi ? t("arcs.end.bora.iyi") : t("arcs.end.bora")),
    f.t_tamer === "b5" && (son === "kotu_ajan" ? t("arcs.end.tamer.ajan") : t("arcs.end.tamer")),
    met(f, "nur") && !everRejected(f, "nur") && (iyi ? t("arcs.end.nur.iyi") : t("arcs.end.nur")),
    met(f, "ozan") && (iyi ? t("arcs.end.ozan.iyi") : t("arcs.end.ozan")),
    !!f.t_volkan && (f.teklif === "kabul" ? t("arcs.end.volkan.teklif") : iyi ? t("arcs.end.volkan.iyi") : t("arcs.end.volkan")),
    f.t_selin === "b1" && (f.m_selin_bortie1 === "al" && f.m_mert_bortie1 === "al" ? t("arcs.end.selin.ikisi") : t("arcs.end.selin")),
    f.t_arda === "b3" && t("arcs.end.arda"),
    !!f.t_hasan && (iyi ? t("arcs.end.hasan.iyi") : t("arcs.end.hasan")),
    !!f.t_sevgi && iyi && t("arcs.end.sevgi.iyi"),
  ];
  return lines.filter((x): x is string => !!x).slice(0, 6);
}
