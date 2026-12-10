import type { VenueKey } from "./types";
import { DEMO } from "../edition";
// v5 öncesi kayıtlarda paralar 2025 fiyatlarıyla tutuluyordu; açılırken 4 ile çarpılır
const m = (v: number) => Math.round(v * 4);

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
  // v8: borç kimden alındıysa ona yazılır. Süleyman'a geri ödenen toplam ayrıca tutulur (senet taksitlerine gider)
  debts: Debts;
  repaid: number;
  paid: string[];
  gear: string[];
  bribeTotal: number; // oyun boyunca cebe giren rüşvet; sonu etkiler
  applied: Record<string, Applied>; // sahne seçimlerinin cebe ve eşyaya etkisi; sahne yeniden oynanırsa iki kez sayılmaz
}

export type LenderKey = "suleyman" | "kerem" | "leyla";
export type Debts = Record<LenderKey, number>;
export const NO_DEBT: Debts = { suleyman: 0, kerem: 0, leyla: 0 };
export const debtTotal = (d: Debts) => d.suleyman + d.kerem + d.leyla;

export interface Applied { cep: number; gear?: string }

// Gece toplanan eşyalar kayıtta bu kimliklerle tutulur (dil değişse de aynı kalır)
export const ITEM = { kartvizit: "Loca kartviziti", deniz: "Defne'nin Loca'daki adı: Deniz" } as const;

// Oyunun bütün kalıcı durumu tek nesnede; kayıt bunun aynısıdır
export type GameState = Omit<SaveData, "v" | "savedAt">;

export function newGame(name = "", look = 0): GameState {
  return {
    cp: { at: "intro" }, name, look, rep: 50, kasa: 0, ext: 0, history: [], cep: 0, items: [], profRejected: 0,
    warned: [], flags: {}, clues: [], debts: { ...NO_DEBT }, repaid: 0, paid: [], gear: [], bribeTotal: 0, applied: {},
  };
}

// demo kaydı tam oyunun kaydına karışmaz
const KEY = DEMO ? "kapi-demo-save" : "kapi-save";
export const SAVE_VERSION = 8;
// v7: uygulamada tam oyun kilidi geldi. Bu sürümden önce oluşmuş bir kayıt (v6 ve öncesi) cihazda tam oyunu açık sayar,
// kilit hiçbir eski oyuncuyu durdurmaz. Kilit oyun kaydına değil "kapi-unlock" anahtarına yazılır (src/unlock.ts).
export const UNLOCK_KEY = "kapi-unlock";

// Kayıt yapısı ileride değişirse eski kayıtlar burada yeni yapıya çevrilir, silinmez.
function migrate(raw: Record<string, unknown>): SaveData | null {
  const s = raw as unknown as SaveData & { debt?: number };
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
    // v8: eski kayıttaki tek borç Süleyman'a yazılır (Bortie 6'dan önce bütün borç ondandı)
    debts: s.debts ? { ...NO_DEBT, ...s.debts } : { ...NO_DEBT, suleyman: s.debt ?? 0 },
    repaid: s.repaid ?? 0,
    paid: s.paid ?? [],
    // v3: ekipman; Loca'yı bitirmiş eski kayıtlar artık Bortie'den devam eder
    gear: s.gear ?? [],
    // v4: rüşvet toplamı (eski kayıtlarda bilinmiyor, sıfırdan başlar)
    bribeTotal: s.bribeTotal ?? 0,
    // v6: seçimlerin uygulanan etkisi (eski kayıtlarda sahneler zaten bitmiş sayılır)
    applied: s.applied ?? {},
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
    out.debts = { ...out.debts, suleyman: m(out.debts.suleyman) };
    out.bribeTotal = m(out.bribeTotal);
    out.history = out.history.map((h) => ({ ...h, kasa: m(h.kasa) }));
    // Klinik'te senedi zaten öğrenmiş oyuncu taksitleri dükkandan ödeyebilsin
    const cp = out.cp;
    const kn = (cp.at === "night" || cp.at === "after") && cp.venue === "klinik" ? cp.n : 0;
    if ((kn >= 3 || cp.at === "final") && !out.flags.senet_k2) out.flags = { ...out.flags, senet_k2: "sonra" };
    // kaydırmayı zaten görmüş oyuncuya bir daha gösterme
    if (out.cp.at !== "intro" && !out.warned.includes("swipe")) out.warned = [...out.warned, "swipe"];
  }
  // v6: kayıttaki seçimlerin cebe etkisi, sahne yarıda kalıp yeniden oynanırsa iki kez sayılmasın diye
  if (s.v < 6) {
    const f = out.flags;
    const a: Record<string, Applied> = {};
    if (f.zarf === "soyle") a.zarf = { cep: 40_000 };
    if (f.senet_k2 === "odedi") a.senet_k2 = { cep: -120_000, gear: "senet" };
    if (f.teklif === "kabul") a.teklif = { cep: 60_000 };
    if (f.son === "notr") a.son = { cep: -100_000 };
    out.applied = a;
  }
  delete (out as SaveData & { debt?: number }).debt;
  return out;
}

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const out = migrate(data);
    if (out && !DEMO && data.v < 7) localStorage.setItem(UNLOCK_KEY, "1");
    return out;
  } catch {
    return null;
  }
}

export function writeSave(s: GameState) {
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
