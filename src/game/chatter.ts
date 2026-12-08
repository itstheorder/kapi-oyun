// Rastgele kalabalığın konuşmaları: mekana göre cümle havuzları ve tekrar etmeyen seçim.
// Havuzlar dil dosyasında (src/i18n/tr/crowd.ts), her anahtar "|" ile ayrılmış cümleler.
// Her havuz karılmış bir deste gibi kullanılır: deste bitmeden aynı cümle gelmez.
// Desteler gece numarasıyla kayar, yani aynı gece her açılışta aynı kalabalık ve aynı cümleler gelir.
import { t } from "../i18n";
import { makeRng, type Rng } from "./rng";
import type { VenueKey } from "./types";

const split = (s: string) => s.split("|").map((x) => x.trim()).filter(Boolean);

type Tone = "rude" | "plain" | "warm";
type ByVenue = Record<VenueKey, string[]>;
const V = (shared: string, a: string, l: string, b: string, k: string): ByVenue => {
  const s = split(shared);
  return { arkasoda: [...s, ...split(a)], loca: [...s, ...split(l)], bortie: [...s, ...split(b)], klinik: [...s, ...split(k)] };
};

const GREET1: Record<Tone, ByVenue> = {
  rude: V(t("crowd.greet1.shared.rude"), t("crowd.greet1.arkasoda.rude"), t("crowd.greet1.loca.rude"), t("crowd.greet1.bortie.rude"), t("crowd.greet1.klinik.rude")),
  plain: V(t("crowd.greet1.shared.plain"), t("crowd.greet1.arkasoda.plain"), t("crowd.greet1.loca.plain"), t("crowd.greet1.bortie.plain"), t("crowd.greet1.klinik.plain")),
  warm: V(t("crowd.greet1.shared.warm"), t("crowd.greet1.arkasoda.warm"), t("crowd.greet1.loca.warm"), t("crowd.greet1.bortie.warm"), t("crowd.greet1.klinik.warm")),
};

const POOLS = {
  greetN: V(t("crowd.greetN.shared"), t("crowd.greetN.arkasoda"), t("crowd.greetN.loca"), t("crowd.greetN.bortie"), t("crowd.greetN.klinik")),
  early: V(t("crowd.early.shared"), "", "", "", ""),
  late: V(t("crowd.late.shared"), t("crowd.late.arkasoda"), t("crowd.late.loca"), t("crowd.late.bortie"), t("crowd.late.klinik")),
  drunk: V(t("crowd.drunk.shared"), t("crowd.drunk.arkasoda"), t("crowd.drunk.loca"), t("crowd.drunk.bortie"), t("crowd.drunk.klinik")),
  noid: V(t("crowd.noid.shared"), t("crowd.noid.arkasoda"), t("crowd.noid.loca"), t("crowd.noid.bortie"), t("crowd.noid.klinik")),
  vague: V(t("crowd.vague.shared"), t("crowd.vague.arkasoda"), t("crowd.vague.loca"), t("crowd.vague.bortie"), t("crowd.vague.klinik")),
  bribe: V(t("crowd.bribe.shared"), t("crowd.bribe.arkasoda"), t("crowd.bribe.loca"), t("crowd.bribe.bortie"), t("crowd.bribe.klinik")),
  bribeLate: V(t("crowd.bribeLate.shared"), t("crowd.bribeLate.arkasoda"), t("crowd.bribeLate.loca"), t("crowd.bribeLate.bortie"), t("crowd.bribeLate.klinik")),
  couple: V(t("crowd.bond.couple"), "", "", "", ""),
  friend: V(t("crowd.bond.friend"), "", "", "", ""),
  married: V(t("crowd.bond.married"), "", "", "", ""),
  in: V(t("crowd.react.in.shared"), t("crowd.react.in.arkasoda"), t("crowd.react.in.loca"), t("crowd.react.in.bortie"), t("crowd.react.in.klinik")),
  out: V(t("crowd.react.out.shared"), t("crowd.react.out.arkasoda"), t("crowd.react.out.loca"), t("crowd.react.out.bortie"), t("crowd.react.out.klinik")),
  moment: V(t("crowd.moment.shared"), t("crowd.moment.arkasoda"), t("crowd.moment.loca"), t("crowd.moment.bortie"), t("crowd.moment.klinik")),
};
export type PoolKey = keyof typeof POOLS;

// arkadaş bağı cümleleri: tek başına alınınca "Tek başıma içeride ne yapayım?" ile değişir
export const FRIEND_LINES = split(t("crowd.bond.friend"));

// gecenin havası: gece kartında tek satır, selamlara karışan birkaç cümle. Kural değişmez.
export type Mood = "yagmur" | "lodos" | "mac" | "maas" | "ayaz" | "kar";
export const MOODS: Record<Mood, { label: string; lines: string[] }> = {
  yagmur: { label: t("crowd.mood.yagmur"), lines: split(t("crowd.moodLine.yagmur")) },
  lodos: { label: t("crowd.mood.lodos"), lines: split(t("crowd.moodLine.lodos")) },
  mac: { label: t("crowd.mood.mac"), lines: split(t("crowd.moodLine.mac")) },
  maas: { label: t("crowd.mood.maas"), lines: split(t("crowd.moodLine.maas")) },
  ayaz: { label: t("crowd.mood.ayaz"), lines: split(t("crowd.moodLine.ayaz")) },
  kar: { label: t("crowd.mood.kar"), lines: split(t("crowd.moodLine.kar")) },
};
export const VENUE_MOODS: Record<VenueKey, Mood[]> = {
  arkasoda: ["yagmur", "lodos", "mac", "maas"],
  loca: ["yagmur", "lodos", "mac", "maas"],
  bortie: ["yagmur", "mac", "maas", "ayaz"],
  klinik: ["ayaz", "kar"],
};

// karılmış deste: bitince yeniden karılır, yeni destenin ilk cümlesi bir öncekinin sonuncusu olmaz
class Deck {
  private order: number[] = [];
  private i = 0;
  constructor(private lines: string[], private r: Rng, start: number) {
    this.shuffle();
    // her gece destenin başka yerinden başla; tur bitene kadar yine tekrar yok
    const k = lines.length ? start % lines.length : 0;
    this.order = [...this.order.slice(k), ...this.order.slice(0, k)];
  }
  private shuffle() {
    const last = this.order[this.order.length - 1];
    const o = this.lines.map((_, k) => k);
    for (let k = o.length - 1; k > 0; k--) {
      const j = Math.floor(this.r.next() * (k + 1));
      [o[k], o[j]] = [o[j], o[k]];
    }
    if (o.length > 1 && o[0] === last) [o[0], o[1]] = [o[1], o[0]];
    this.order = o;
    this.i = 0;
  }
  next(): string {
    if (!this.lines.length) return "";
    if (this.i >= this.order.length) this.shuffle();
    return this.lines[this.order[this.i++]];
  }
}

const VENUE_SEED: Record<VenueKey, number> = { arkasoda: 11, loca: 23, bortie: 37, klinik: 51 };

export interface Chatter {
  venue: VenueKey;
  mood?: Mood;
  pos: number; // gecenin neresindeyiz (0 açılış, 1 kapanış); mix() her grup için yazar
  greet1(vibe: number): string;
  greetN(n: string): string;
  line(k: PoolKey): string;
  chance(p: number): boolean;
}

// night: gecenin sıra numarası (ekstra vardiyalar hikaye gecelerinden sonra sayılır)
export function makeChatter(venue: VenueKey, night: number, mood?: Mood): Chatter {
  const r = makeRng(VENUE_SEED[venue] * 7919 + night * 104729);
  const decks = new Map<string, Deck>();
  // destelerin sırası mekan boyunca aynı; her gece başka yerinden başlar
  const deck = (id: string, lines: string[]) => {
    let d = decks.get(id);
    if (!d) {
      d = new Deck(lines, makeRng(VENUE_SEED[venue] * 31 + id.length * 977 + id.charCodeAt(0)), night * 5);
      decks.set(id, d);
    }
    return d;
  };
  const moodDeck = mood ? new Deck(MOODS[mood].lines, r, 0) : null;
  const ch: Chatter = {
    venue,
    mood,
    pos: 0,
    chance: (p) => r.next() < p,
    line: (k) => deck(k, POOLS[k][venue]).next(),
    greet1(vibe) {
      const time = timeLine();
      if (time) return time;
      if (moodDeck && r.next() < 0.3) return moodDeck.next();
      const tone: Tone = vibe <= 0 ? (r.next() < 0.5 ? "rude" : "plain") : vibe >= 2 ? (r.next() < 0.5 ? "warm" : "plain") : "plain";
      return deck(`g1${tone}`, GREET1[tone][venue]).next();
    },
    greetN(n) {
      const time = timeLine();
      if (time) return time;
      if (moodDeck && r.next() < 0.3) return moodDeck.next();
      return deck("gN", POOLS.greetN[venue]).next().replace("{n}", n);
    },
  };
  // açılışta ve 02:00'den sonra arada saate uygun bir cümle
  function timeLine(): string {
    if (ch.pos < 0.2 && r.next() < 0.25) return ch.line("early");
    if (ch.pos >= 0.6 && r.next() < 0.3) return ch.line("late");
    return "";
  }
  return ch;
}

// gecenin havası: her mekanda gecelerin yaklaşık yarısında; aynı mekanda hava türleri sırayla döner, üst üste aynısı gelmez
const hasMood = (venue: VenueKey, night: number) => {
  const r = makeRng(VENUE_SEED[venue] * 92821 + night * 68917);
  r.next();
  return r.next() < 0.5;
};
export function pickMood(venue: VenueKey, night: number): Mood | undefined {
  if (!hasMood(venue, night)) return undefined;
  let before = 0;
  for (let k = 1; k < night; k++) if (hasMood(venue, k)) before++;
  const list = VENUE_MOODS[venue];
  const start = VENUE_SEED[venue] % list.length;
  return list[(start + before) % list.length];
}

// Riskli kabulün sonucu kapıda: birkaç misafir sonra görülen kısa not (sayılar zaten hesaplandı)
export function afterNote(code: string, name: string, odul: boolean, rnd: () => number = Math.random): string | null {
  if (odul) {
    const l = split(t("crowd.after.odul", { name }));
    return l[Math.floor(rnd() * l.length)];
  }
  const map: Record<string, string> = {
    sarhos: t("crowd.after.sarhos", { name }),
    resit: t("crowd.after.resit", { name }),
    kimliksiz: t("crowd.after.kimliksiz", { name }),
    sahte: t("crowd.after.sahte", { name }),
    karaliste: t("crowd.after.karaliste", { name }),
    bicak: t("crowd.after.bicak", { name }),
    kapasite: t("crowd.after.kapasite", { name }),
    erkekgrup: t("crowd.after.erkekgrup", { name }),
    kiyafet: t("crowd.after.kiyafet", { name }),
    liste: t("crowd.after.liste", { name }),
    yas: t("crowd.after.yas", { name }),
    sapka: t("crowd.after.sapka", { name }),
    bilet: t("crowd.after.bilet", { name }),
    uye: t("crowd.after.uye", { name }),
  };
  return map[code] ?? null;
}

// karar sonrası kısa tepki. "çoğul~tekil" yazılan satırda, tek kişi girdiyse ya da tek kişi çevrildiyse tekil hali söylenir
export function reactionLine(venue: VenueKey, admit: boolean, rnd: () => number = Math.random, plural = true): string {
  const l = POOLS[admit ? "in" : "out"][venue];
  const [pl, sg] = l[Math.floor(rnd() * l.length)].split("~");
  return plural || !sg ? pl : sg;
}

export const backLines = {
  toast: (name: string) => t("crowd.back.toast", { name }),
  noid: split(t("crowd.back.noid")),
  drunk: split(t("crowd.back.drunk")),
  dressFixed: t("crowd.back.dressFixed"),
  dressSame: t("crowd.back.dressSame"),
  young: t("crowd.back.young"),
};
