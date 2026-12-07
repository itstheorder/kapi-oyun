import { gearLeft } from "./gear";
import { VENUES } from "./nights";
import {
  introScene, briefing, afterNight1, afterNight2, afterNight3, afterNight4, afterNight5, verdictScene,
  locaIntro, afterLoca1, afterLoca2, afterLoca3, afterLoca4, afterLoca5, nazliScene, locaVerdict,
  bortieIntro, afterBortie1, afterBortie2, afterBortie3, afterBortie4, afterBortie5, bortieVerdict,
  klinikIntro, afterKlinik1, afterKlinik2, afterKlinik3, afterKlinik4, afterKlinik5,
  type SceneDef, type ChoiceOption,
} from "./story";
import type { Checkpoint, GameState } from "./save";
import type { NightResult, VenueKey } from "./types";

// Oyunun akışı: hangi geceden sonra ne gelir. Yeni bir mekan ya da mod eklemek CHAPTERS'a bir satır eklemektir.

export interface BillLine { label: string; amount: number }
export interface Lender { key: "suleyman" | "kerem" | "leyla"; name: string; line: string }

export type Phase =
  | { k: "title" }
  | { k: "name" }
  | { k: "pick" }
  | { k: "scene"; def: SceneDef; next: Phase }
  | { k: "night"; venue: VenueKey; n: number; extra: number }
  | { k: "summary"; r: NightResult; venue: VenueKey; n: number; extra: number }
  | { k: "gate"; venue: VenueKey }
  | { k: "phone"; next: Phase }
  | { k: "bills"; id: string; title: string; lines: BillLine[]; next: Phase; lender?: Lender }
  | { k: "shop"; id: string; next: Phase }
  | { k: "final" }
  | { k: "end" };

// Akışın ihtiyaç duyduğu oyun durumu
export interface Run { name: string; ext: number; kasa: number; rep: number; flags: Record<string, string>; paid: string[]; gear: string[] }

interface Chapter {
  // n. gecenin ardından gelen sahne (1..nights-1)
  after: (c: Run) => SceneDef[];
  // mekanın son gecesinden sonra, karardan önce
  epilogue?: (c: Run) => SceneDef;
  verdict?: (c: Run, passed: boolean) => SceneDef;
  // giriş sahnesi (ilk mekanınki introPhase'de)
  intro?: (name: string) => SceneDef;
  // bu geceden sonra önce telefon (Defne'nin mesajı) açılır
  phoneAfter?: number;
  next: VenueKey | null; // null: son bölüm, ardından final
  lender?: (n: number) => Lender | undefined;
}

const LEYLA: Lender = { key: "leyla", name: "Leyla Hanım", line: "Avans veririm. Faizi yok, ama unutmam." };
const KEREM: Lender = { key: "kerem", name: "Kerem Bey", line: "Süleyman yok artık, biliyorum. Avans olsun, maaşından keseriz." };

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
    after: (c) => [afterBortie1(), afterBortie2(), afterBortie3(c.flags), afterBortie4(c.name, c.flags), afterBortie5(c.flags)],
    verdict: (c, p) => bortieVerdict(p, c.name, c.ext, c.flags),
    next: "klinik",
    lender: (n) => (n === 6 ? KEREM : undefined),
  },
  klinik: {
    intro: klinikIntro,
    after: (c) => [afterKlinik1(), afterKlinik2(), afterKlinik3(c.flags), afterKlinik4(c.flags), afterKlinik5(c.flags, c.gear.includes("kayit"))],
    next: null,
    lender: () => LEYLA,
  },
};

// Haftalık zorunlu giderler: her mekanın 3. ve 6. gecesinden sonra
export const BILLS: Record<string, { title: string; lines: BillLine[] }> = {
  "arkasoda-3": { title: "Ev hesabı, 1. hafta", lines: [{ label: "Kira payı", amount: 12_000 }, { label: "Faturalar", amount: 4000 }, { label: "Mutfak", amount: 3600 }, { label: "Yol", amount: 2400 }] },
  "arkasoda-6": { title: "Ev hesabı, 2. hafta", lines: [{ label: "Kira payı", amount: 12_000 }, { label: "Faturalar", amount: 4000 }, { label: "Mutfak", amount: 3600 }, { label: "Yol", amount: 2400 }, { label: "Defne'nin telefon faturası", amount: 2000 }] },
  "loca-3": { title: "Ev hesabı, 3. hafta", lines: [{ label: "Kira payı (zamlı)", amount: 18_000 }, { label: "Faturalar", amount: 5600 }, { label: "Mutfak", amount: 4400 }, { label: "Bebek'e taksi", amount: 12_000 }, { label: "Telefon faturası", amount: 2400 }] },
  "loca-6": { title: "Ev hesabı, 4. hafta", lines: [{ label: "Kira payı (zamlı)", amount: 18_000 }, { label: "Faturalar", amount: 5600 }, { label: "Mutfak", amount: 4400 }, { label: "Bebek'e taksi", amount: 12_000 }, { label: "Telefon faturası", amount: 2400 }, { label: "Kombi tamiri", amount: 14_000 }] },
  "bortie-3": { title: "Ev hesabı, 5. hafta", lines: [{ label: "Kira payı (zamlı)", amount: 18_000 }, { label: "Faturalar", amount: 6400 }, { label: "Mutfak", amount: 5200 }, { label: "Maslak'a yol", amount: 9600 }, { label: "Annenin ilaçları", amount: 7200 }] },
  "bortie-6": { title: "Ev hesabı, 6. hafta", lines: [{ label: "Kira payı (zamlı)", amount: 18_000 }, { label: "Faturalar (kış)", amount: 9600 }, { label: "Mutfak", amount: 5200 }, { label: "Maslak'a yol", amount: 9600 }, { label: "Yılbaşı, anneye hediye", amount: 8000 }] },
  "klinik-3": { title: "Ev hesabı, 7. hafta", lines: [{ label: "Kira payı (zamlı)", amount: 18_000 }, { label: "Faturalar (kış)", amount: 9600 }, { label: "Mutfak", amount: 5600 }, { label: "Nişantaşı'na taksi", amount: 12_800 }, { label: "Annenin ilaçları", amount: 7200 }] },
  "klinik-6": { title: "Ev hesabı, 8. hafta", lines: [{ label: "Kira payı (zamlı)", amount: 18_000 }, { label: "Faturalar (kış)", amount: 9600 }, { label: "Mutfak", amount: 5600 }, { label: "Nişantaşı'na taksi", amount: 12_800 }, { label: "Yılbaşı sofrası", amount: 6000 }] },
};

export const night = (venue: VenueKey, n: number): Phase => ({ k: "night", venue, n, extra: 0 });

export function introPhase(name: string): Phase {
  return { k: "scene", def: introScene(name), next: { k: "scene", def: briefing(name), next: night("arkasoda", 1) } };
}

export function venueIntroPhase(venue: VenueKey, name: string): Phase {
  const intro = CHAPTERS[venue].intro;
  return intro ? { k: "scene", def: intro(name), next: night(venue, 1) } : introPhase(name);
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
  return { k: "scene", def, next: passed ? venueIntroPhase(ch.next, c.name) : { k: "gate", venue } };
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
  return { k: "bills", id, title: BILLS[id].title, lines: BILLS[id].lines, next: shop, lender: CHAPTERS[venue].lender?.(n) };
}

export function phaseFromCheckpoint(c: Run, cp: Checkpoint): Phase {
  switch (cp.at) {
    case "intro": return introPhase(c.name);
    case "night": return { k: "night", venue: cp.venue, n: cp.n, extra: cp.extra };
    case "after": return phaseAfter(c, cp.venue, cp.n, cp.extra);
    case "gate": return { k: "gate", venue: cp.venue };
    case "locaIntro": return venueIntroPhase("loca", c.name);
    case "bortieIntro": return venueIntroPhase("bortie", c.name);
    case "klinikIntro": return venueIntroPhase("klinik", c.name);
    case "final": return { k: "final" };
    case "end": return { k: "end" };
  }
}

export function checkpointLabel(cp: Checkpoint): string {
  const t = (v: VenueKey) => VENUES[v].title;
  switch (cp.at) {
    case "intro": return "Hikayenin başı";
    case "night": return cp.extra ? `${t(cp.venue)}, ekstra vardiya ${cp.extra}` : `${t(cp.venue)}, ${cp.n}. gece`;
    case "after": return cp.extra ? `${t(cp.venue)}, ekstra vardiya sonrası` : `${t(cp.venue)}, ${cp.n}. gecenin sonrası`;
    case "gate": return `${t(cp.venue)}, ekstra vardiya`;
    case "locaIntro": return "Loca'ya geçiş";
    case "bortieIntro": return "Bortie'ye geçiş";
    case "klinikIntro": return "Klinik'e geçiş";
    case "final": return "Yılbaşı gecesi, final";
    case "end": return "Hikayenin sonu";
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
