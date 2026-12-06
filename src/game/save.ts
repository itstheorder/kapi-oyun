import type { VenueKey } from "./types";

// Kayıt noktası: oyun her zaman bir gecenin ya da sahnenin başından devam eder.
export type Checkpoint =
  | { at: "intro" }
  | { at: "night"; venue: VenueKey; n: number; extra: number }
  | { at: "after"; venue: VenueKey; n: number; extra: number }
  | { at: "gate"; venue: VenueKey }
  | { at: "locaIntro" }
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
}

const KEY = "kapi-save";
export const SAVE_VERSION = 2;

// Kayıt yapısı ileride değişirse eski kayıtlar burada yeni yapıya çevrilir, silinmez.
function migrate(raw: Record<string, unknown>): SaveData | null {
  const s = raw as unknown as SaveData;
  if (typeof s.v !== "number" || !s.cp || typeof s.name !== "string") return null;
  if (s.v > SAVE_VERSION) return null;
  return {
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
  };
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
