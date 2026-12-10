import { t } from "../i18n";
import { gearLeft } from "./gear";
import { VENUES } from "./nights";
import {
  introScene, briefing, afterNight1, afterNight2, afterNight3, afterNight4, afterNight5, verdictScene,
  locaIntro, afterLoca1, afterLoca2, afterLoca3, afterLoca4, afterLoca5, nazliScene, locaVerdict,
  bortieIntro, afterBortie1, afterBortie2, afterBortie3, afterBortie4, afterBortie5, bortieVerdict,
  klinikIntro, afterKlinik1, afterKlinik2, afterKlinik3, afterKlinik4, afterKlinik5,
  type SceneDef, type ChoiceOption,
} from "./story";
import type { Checkpoint, Debts, GameState, LenderKey } from "./save";
import type { NightResult, VenueKey } from "./types";
import { DEMO } from "../edition";
import type { Flags } from "./story";

// Oyunun akışı: hangi geceden sonra ne gelir. Yeni bir mekan ya da mod eklemek CHAPTERS'a bir satır eklemektir.

export interface BillLine { label: string; amount: number }
export interface Lender { key: LenderKey; name: string; line: string; to: string; ask: string }

export type Phase =
  | { k: "title" }
  | { k: "name" }
  | { k: "pick" }
  | { k: "scene"; def: SceneDef; next: Phase }
  | { k: "night"; venue: VenueKey; n: number; extra: number }
  | { k: "summary"; r: NightResult; venue: VenueKey; n: number; extra: number }
  | { k: "gate"; venue: VenueKey }
  | { k: "phone"; next: Phase }
  | { k: "bills"; id: string; title: string; lines: BillLine[]; next: Phase; lender: Lender }
  | { k: "shop"; id: string; next: Phase }
  | { k: "final" }
  | { k: "unlock"; next: Phase }
  | { k: "end" };

// Akışın ihtiyaç duyduğu oyun durumu
// debts ve repaid: borç sahneleri (Süleyman'ın vedası, Klinik'teki senet) için
export interface Run { name: string; ext: number; kasa: number; rep: number; flags: Record<string, string>; paid: string[]; gear: string[]; debts?: Debts; repaid?: number }

interface Chapter {
  // n. gecenin ardından gelen sahne (1..nights-1)
  after: (c: Run) => SceneDef[];
  // mekanın son gecesinden sonra, karardan önce
  epilogue?: (c: Run) => SceneDef;
  verdict?: (c: Run, passed: boolean) => SceneDef;
  // giriş sahnesi (ilk mekanınki introPhase'de)
  intro?: (name: string, flags?: Flags) => SceneDef;
  // bu geceden sonra önce telefon (Defne'nin mesajı) açılır
  phoneAfter?: number;
  next: VenueKey | null; // null: son bölüm, ardından final
  lender?: (n: number) => Lender | undefined;
}

// borç veren: ev hesabı yetmeyince eksik ondan alınır ve borç ona yazılır
export const SULEYMAN: Lender = { key: "suleyman", name: t("flow.SULEYMAN.1"), line: t("flow.SULEYMAN.2"), to: t("flow.SULEYMAN.3"), ask: t("flow.SULEYMAN.4") };
const LEYLA: Lender = { key: "leyla", name: t("flow.LEYLA.1"), line: t("flow.LEYLA.2"), to: t("flow.LEYLA.3"), ask: t("flow.LEYLA.4") };
const KEREM: Lender = { key: "kerem", name: t("flow.KEREM.1"), line: t("flow.KEREM.2"), to: t("flow.KEREM.3"), ask: t("flow.KEREM.4") };

export const VENUE_ORDER: VenueKey[] = ["arkasoda", "loca", "bortie", "klinik"];

export const CHAPTERS: Record<VenueKey, Chapter> = {
  arkasoda: {
    after: (c) => [afterNight1(c.name), afterNight2(), afterNight3(), afterNight4(c.name), afterNight5(c.name)],
    verdict: (c, p) => verdictScene(p, c.name, c.ext),
    phoneAfter: 3,
    next: "loca",
  },
  loca: {
    intro: locaIntro,
    after: (c) => [afterLoca1(c.flags), afterLoca2(c.name, c.flags), afterLoca3(c.name), afterLoca4(), afterLoca5()],
    epilogue: (c) => nazliScene(c.name, c.flags),
    verdict: (c, p) => locaVerdict(p, c.name, c.ext),
    next: "bortie",
  },
  bortie: {
    intro: bortieIntro,
    after: (c) => [afterBortie1(c.flags), afterBortie2(c.flags), afterBortie3(c.flags), afterBortie4(c.name, c.flags, { owed: c.debts?.suleyman ?? 0, repaid: c.repaid ?? 0 }), afterBortie5(c.flags)],
    verdict: (c, p) => bortieVerdict(p, c.name, c.ext, c.flags),
    next: "klinik",
    lender: (n) => (n === 6 ? KEREM : undefined),
  },
  klinik: {
    intro: klinikIntro,
    after: (c) => [afterKlinik1(), afterKlinik2(c.repaid ?? 0), afterKlinik3(c.flags), afterKlinik4(c.flags), afterKlinik5(c.flags, c.gear.includes("kayit"))],
    next: null,
    lender: () => LEYLA,
  },
};

// Haftalık zorunlu giderler: her mekanın 3. ve 6. gecesinden sonra
export const BILLS: Record<string, { title: string; lines: BillLine[] }> = {
  "arkasoda-3": { title: t("flow.BILLS.1"), lines: [{ label: t("flow.BILLS.2"), amount: 12_000 }, { label: t("flow.BILLS.3"), amount: 4000 }, { label: t("flow.BILLS.4"), amount: 3600 }, { label: t("flow.BILLS.5"), amount: 2400 }] },
  "arkasoda-6": { title: t("flow.BILLS.6"), lines: [{ label: t("flow.BILLS.2"), amount: 12_000 }, { label: t("flow.BILLS.3"), amount: 4000 }, { label: t("flow.BILLS.4"), amount: 3600 }, { label: t("flow.BILLS.5"), amount: 2400 }, { label: t("flow.BILLS.7"), amount: 2000 }] },
  "loca-3": { title: t("flow.BILLS.8"), lines: [{ label: t("flow.BILLS.9"), amount: 18_000 }, { label: t("flow.BILLS.3"), amount: 5600 }, { label: t("flow.BILLS.4"), amount: 4400 }, { label: t("flow.BILLS.10"), amount: 12_000 }, { label: t("flow.BILLS.11"), amount: 2400 }] },
  "loca-6": { title: t("flow.BILLS.12"), lines: [{ label: t("flow.BILLS.9"), amount: 18_000 }, { label: t("flow.BILLS.3"), amount: 5600 }, { label: t("flow.BILLS.4"), amount: 4400 }, { label: t("flow.BILLS.10"), amount: 12_000 }, { label: t("flow.BILLS.11"), amount: 2400 }, { label: t("flow.BILLS.13"), amount: 14_000 }] },
  "bortie-3": { title: t("flow.BILLS.14"), lines: [{ label: t("flow.BILLS.9"), amount: 18_000 }, { label: t("flow.BILLS.3"), amount: 6400 }, { label: t("flow.BILLS.4"), amount: 5200 }, { label: t("flow.BILLS.15"), amount: 9600 }, { label: t("flow.BILLS.16"), amount: 7200 }] },
  "bortie-6": { title: t("flow.BILLS.17"), lines: [{ label: t("flow.BILLS.9"), amount: 18_000 }, { label: t("flow.BILLS.18"), amount: 9600 }, { label: t("flow.BILLS.4"), amount: 5200 }, { label: t("flow.BILLS.15"), amount: 9600 }, { label: t("flow.BILLS.19"), amount: 8000 }] },
  "klinik-3": { title: t("flow.BILLS.20"), lines: [{ label: t("flow.BILLS.9"), amount: 18_000 }, { label: t("flow.BILLS.18"), amount: 9600 }, { label: t("flow.BILLS.4"), amount: 5600 }, { label: t("flow.BILLS.21"), amount: 12_800 }, { label: t("flow.BILLS.16"), amount: 7200 }] },
  "klinik-6": { title: t("flow.BILLS.22"), lines: [{ label: t("flow.BILLS.9"), amount: 18_000 }, { label: t("flow.BILLS.18"), amount: 9600 }, { label: t("flow.BILLS.4"), amount: 5600 }, { label: t("flow.BILLS.21"), amount: 12_800 }, { label: t("flow.BILLS.23"), amount: 6000 }] },
};

// Sıradaki zorunlu gider: kaç gece sonra ve toplam ne kadar (gece sonu raporunda gösterilir)
export function upcomingBill(venue: VenueKey, n: number, extra: number, paid: string[]): { in: number; total: number } | null {
  if (extra) return null;
  for (const at of [3, 6]) {
    const id = `${venue}-${at}`;
    if (n <= at && BILLS[id] && !paid.includes(id)) return { in: at - n, total: BILLS[id].lines.reduce((x, l) => x + l.amount, 0) };
  }
  return null;
}

export const night = (venue: VenueKey, n: number): Phase => ({ k: "night", venue, n, extra: 0 });

export function introPhase(name: string): Phase {
  return { k: "scene", def: introScene(name), next: { k: "scene", def: briefing(name), next: night("arkasoda", 1) } };
}

export function venueIntroPhase(venue: VenueKey, name: string, flags: Flags = {}): Phase {
  const intro = CHAPTERS[venue].intro;
  return intro ? { k: "scene", def: intro(name, flags), next: night(venue, 1) } : introPhase(name);
}

// giriş sahnesinin id'sinden mekan ("locaintro" → loca)
export function venueOfIntro(id: string): VenueKey | null {
  return VENUE_ORDER.find((v) => CHAPTERS[v].intro && `${v}intro` === id) ?? null;
}

const INTRO_CP: Partial<Record<VenueKey, Checkpoint>> = { loca: { at: "locaIntro" }, bortie: { at: "bortieIntro" }, klinik: { at: "klinikIntro" } };
export const introCheckpoint = (v: VenueKey): Checkpoint => INTRO_CP[v]!;

export function passedOf(c: Run, venue: VenueKey) {
  const v = VENUES[venue];
  return c.kasa >= v.goalKasa && c.rep >= v.goalRep;
}

function closeVenue(c: Run, venue: VenueKey): Phase {
  const ch = CHAPTERS[venue];
  if (!ch.next || !ch.verdict) return { k: "final" };
  const passed = passedOf(c, venue);
  const def = ch.verdict(c, passed);
  // demo Arka Soda kapanınca biter
  const onward: Phase = DEMO ? { k: "end" } : venueIntroPhase(ch.next, c.name, c.flags);
  return { k: "scene", def, next: passed ? onward : { k: "gate", venue } };
}

function coreAfter(c: Run, venue: VenueKey, n: number, extra: number): Phase {
  const ch = CHAPTERS[venue];
  if (extra) return closeVenue(c, venue);
  if (n < VENUES[venue].nights) {
    const scene: Phase = { k: "scene", def: ch.after(c)[n - 1], next: night(venue, n + 1) };
    return ch.phoneAfter === n ? { k: "phone", next: scene } : scene;
  }
  const close = closeVenue(c, venue);
  return ch.epilogue ? { k: "scene", def: ch.epilogue(c), next: close } : close;
}

// gecenin sonu: ev hesabı (varsa), dükkan (alınacak bir şey varsa), sonra hikaye
export function phaseAfter(c: Run, venue: VenueKey, n: number, extra: number): Phase {
  const core = coreAfter(c, venue, n, extra);
  const id = extra ? `${venue}-x${extra}` : `${venue}-${n}`;
  const last = !CHAPTERS[venue].next && n === VENUES[venue].nights;
  const shop: Phase = !c.paid.includes(`shop-${id}`) && gearLeft(c.gear, venue, c.flags).length && !last ? { k: "shop", id, next: core } : core;
  if (extra || !BILLS[id] || c.paid.includes(id)) return shop;
  return { k: "bills", id, title: BILLS[id].title, lines: BILLS[id].lines, next: shop, lender: CHAPTERS[venue].lender?.(n) ?? SULEYMAN };
}

export function phaseFromCheckpoint(c: Run, cp: Checkpoint): Phase {
  switch (cp.at) {
    case "intro": return introPhase(c.name);
    case "night": return { k: "night", venue: cp.venue, n: cp.n, extra: cp.extra };
    case "after": return phaseAfter(c, cp.venue, cp.n, cp.extra);
    case "gate": return { k: "gate", venue: cp.venue };
    case "locaIntro": return venueIntroPhase("loca", c.name, c.flags);
    case "bortieIntro": return venueIntroPhase("bortie", c.name, c.flags);
    case "klinikIntro": return venueIntroPhase("klinik", c.name, c.flags);
    case "final": return { k: "final" };
    case "end": return { k: "end" };
  }
}

export function checkpointLabel(cp: Checkpoint): string {
  const vt = (v: VenueKey) => VENUES[v].title;
  switch (cp.at) {
    case "intro": return t("flow.checkpointLabel.1");
    case "night": return cp.extra ? t("flow.checkpointLabel.2", { p0: vt(cp.venue), extra: cp.extra }) : t("flow.checkpointLabel.3", { p0: vt(cp.venue), n1: cp.n });
    case "after": return cp.extra ? t("flow.checkpointLabel.4", { p0: vt(cp.venue) }) : t("flow.checkpointLabel.5", { p0: vt(cp.venue), n1: cp.n });
    case "gate": return t("flow.checkpointLabel.6", { p0: vt(cp.venue) });
    case "locaIntro": return t("flow.checkpointLabel.7");
    case "bortieIntro": return t("flow.checkpointLabel.8");
    case "klinikIntro": return t("flow.checkpointLabel.9");
    case "final": return t("flow.checkpointLabel.10");
    case "end": return t("flow.checkpointLabel.11");
  }
}

// sahnede (seçeneklerin içindekiler dahil) geçen seçim kimlikleri
export function choiceIds(def: SceneDef): string[] {
  const out: string[] = [];
  const walk = (beats: SceneDef["beats"]) => {
    for (const b of beats) {
      if (!b.choice) continue;
      out.push(b.choice.id);
      for (const o of b.choice.options) walk(o.beats);
    }
  };
  walk(def.beats);
  return out;
}

// Seçimin parası ve eşyası bir kez uygulanır: sahne yarıda kalıp yeniden oynanırsa önceki etki geri alınır
export function applyChoice(s: GameState, id: string, opt: ChoiceOption): GameState {
  const prev = s.applied[id];
  let gear = s.gear;
  if (prev?.gear && prev.gear !== opt.gear) gear = gear.filter((x) => x !== prev.gear);
  if (opt.gear && !gear.includes(opt.gear)) gear = [...gear, opt.gear];
  return {
    ...s,
    flags: { ...s.flags, [id]: opt.key },
    cep: s.cep - (prev?.cep ?? 0) + (opt.cep ?? 0),
    gear,
    applied: { ...s.applied, [id]: { cep: opt.cep ?? 0, ...(opt.gear ? { gear: opt.gear } : {}) } },
  };
}
