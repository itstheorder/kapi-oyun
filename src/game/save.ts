import type { VenueKey } from "./types";
import { m } from "./money";

// Kayıt noktası: oyun her zaman bir gecenin ya da sahnenin başından devam eder.
export type Checkpoint =
  | { at: "intro" }
  | { at: "night"; venue: VenueKey; n: number; extra: number }
  | { at: "after"; venue: VenueKey; n: number; extra: number }
  | { at: "gate"; venue: VenueKey }
  | { at: "locaIntro" }
  | { at: "bortieIntro" }
  | { at: "klinikIntro" }
  | { at: "final" }
  | { at: "end" };

export interface SaveData {
  v: number;
  savedAt: number;
  cp: Checkpoint;
  name: string;
  look: number;
  rep: number;
  kasa: number;
  ext: number;
  history: { title: string; kasa: number; rep: number; nights: number }[];
  cep: number;
  items: string[];
  profRejected: number;
  warned: string[];
  flags: Record<string, string>;
  clues: string[];
  debt: number;
  paid: string[];
  gear: string[];
  bribeTotal: number; // oyun boyunca cebe giren rüşvet; sonu etkiler
}

const KEY = "kapi-save";
export const SAVE_VERSION = 5;

// Kayıt yapısı ileride değişirse eski kayıtlar burada yeni yapıya çevrilir, silinmez.
function migrate(raw: Record<string, unknown>): SaveData | null {
  const s = raw as unknown as SaveData;
  if (typeof s.v !== "number" || !s.cp || typeof s.name !== "string") return null;
  if (s.v > SAVE_VERSION) return null;
  const out: SaveData = {
    ...s,
    v: SAVE_VERSION,
    history: s.history ?? [],
    items: s.items ?? [],
    warned: s.warned ?? [],
    ext: s.ext ?? 0,
    cep: s.cep ?? 0,
    profRejected: s.profRejected ?? 0,
    look: s.look ?? 0,
    // v2: seçimler, defter, borç ve ödenen faturalar
    flags: s.flags ?? {},
    clues: s.clues ?? [],
    debt: s.debt ?? 0,
    paid: s.paid ?? [],
    // v3: ekipman; Loca'yı bitirmiş eski kayıtlar artık Bortie'den devam eder
    gear: s.gear ?? [],
    // v4: rüşvet toplamı (eski kayıtlarda bilinmiyor, sıfırdan başlar)
    bribeTotal: s.bribeTotal ?? 0,
  };
  // v3: Loca'yı bitirip sona gelmiş eski kayıtlar artık Bortie'nin başından devam eder
  if (s.v < 3 && s.cp.at === "end") {
    const h = out.history;
    if (!h.some((x) => x.title === "Loca")) out.history = [...h, { title: "Loca", kasa: out.kasa, rep: out.rep, nights: 6 + out.ext }];
    out.kasa = 0;
    out.rep = 50;
    out.ext = 0;
    out.cp = { at: "bortieIntro" };
  }
  // v4: Bortie'yi bitirip sona gelmiş kayıtlar artık Klinik'in başından devam eder
  if (s.v === 3 && s.cp.at === "end") {
    const h = out.history;
    if (!h.some((x) => x.title === "Bortie")) out.history = [...h, { title: "Bortie", kasa: out.kasa, rep: out.rep, nights: 6 + out.ext }];
    out.kasa = 0;
    out.rep = 50;
    out.ext = 0;
    out.cp = { at: "klinikIntro" };
  }
  // v5: oyundaki para 2026 fiyatlarına göre büyüdü; eski kayıttaki paralar aynı oranda büyütülür
  if (s.v < 5) {
    out.kasa = m(out.kasa);
    out.cep = m(out.cep);
    out.debt = m(out.debt);
    out.bribeTotal = m(out.bribeTotal);
    out.history = out.history.map((h) => ({ ...h, kasa: m(h.kasa) }));
    // Klinik'te senedi zaten öğrenmiş oyuncu taksitleri dükkandan ödeyebilsin
    const cp = out.cp;
    const kn = (cp.at === "night" || cp.at === "after") && cp.venue === "klinik" ? cp.n : 0;
    if ((kn >= 3 || cp.at === "final") && !out.flags.senet_k2) out.flags = { ...out.flags, senet_k2: "sonra" };
    // kaydırmayı zaten görmüş oyuncuya bir daha gösterme
    if (out.cp.at !== "intro" && !out.warned.includes("swipe")) out.warned = [...out.warned, "swipe"];
  }
  return out;
}

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeSave(s: Omit<SaveData, "v" | "savedAt">) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, v: SAVE_VERSION, savedAt: Date.now() }));
  } catch {
    /* depolama kapalıysa oyun yine çalışır */
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* yok say */
  }
}
