import { t } from "../i18n";
import { makeRng, type Rng } from "./rng";
import { makePerson, makeCard, randomLook, randomName, resetNames, asWoman, type PersonOpts } from "./people";
import { CAST, familyLook } from "./cast";
import type { NightConfig, Party, Person, Look, VenueKey, BlackEntry, Features, Outfit, Gender, MemberCard, IdCard } from "./types";
import { gtext } from "./gender";
import { makeChatter, pickMood, backLines, FRIEND_LINES, MOODS, type Chatter } from "./chatter";
import { everAdmitted, everRejected } from "./arcs";
import { issuesOf } from "./rules";

export type Flags = Record<string, string>;

let uid = 0;
function party(members: Person[], lines: string[], extra: Partial<Party> = {}): Party {
  return { id: "p" + uid++, members, lines, ...extra };
}

function P(r: Rng, o: PersonOpts = {}) {
  return makePerson(r, "x" + uid++, o);
}

function cast(r: Rng, look: Look, name: string, age: number, extra: Partial<Person> = {}): Person {
  return {
    key: name + uid++,
    name,
    age,
    look,
    card: makeCard(r, name, age, { ...look, mouth: "duz", drunk: false }),
    fakeId: false,
    drunk: false,
    blacklisted: false,
    items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.cast.3")],
    weapon: false,
    spend: 2800,
    vibe: 2,
    ...extra,
  };
}

// ---------------- kalıcı NPC'ler ----------------
const npc = {
  tamer: (r: Rng, extra: Partial<Person> = {}) => cast(r, CAST.tamer, "Tamer Koç", 44, { regular: "tamer", tip: 800, spend: 3600, ...extra }),
  prof: (r: Rng, extra: Partial<Person> = {}) =>
    cast(r, CAST.profesor, "Öner Tüter", 41, { regular: "profesor", spend: 4800, vibe: 2, items: [t("nights.cast.1"), t("nights.npc.1"), t("nights.npc.2")], ...extra }),
  bora: (r: Rng) => cast(r, CAST.bora, "Kaan Erdem", 29, { regular: "bora", spend: 1200, vibe: 2, items: [t("nights.npc.3"), t("nights.cast.2"), t("nights.npc.4")] }),
  can: (r: Rng, fakeAge: number) => {
    const p = makePerson(r, "can" + uid++, { gender: "e", age: 17, fakeId: true, fakeAge, look: CAST.can, name: "Cem Delik" });
    p.look = { ...CAST.can };
    p.mem = "can";
    return p;
  },
  nur: (r: Rng) => cast(r, CAST.nur, "Nur Erdem", 71, { regular: "nur", tip: 4000, spend: 9600, vibe: 2, items: [t("nights.cast.1"), t("nights.npc.5"), t("nights.npc.6")] }),
  duru: (r: Rng, extra: Partial<Person> = {}) => cast(r, CAST.duru, "Duru Aksoy", 23, { regular: "duru", spend: 7200, vibe: 2, items: [t("nights.cast.2"), t("nights.npc.7"), t("nights.npc.8")], ...extra }),
  ozan: (r: Rng, extra: Partial<Person> = {}) =>
    cast(r, CAST.ozan, "Ozan Dehmen", 27, { regular: "ozan", tip: 2000, spend: 10_000, vibe: 2, items: [t("nights.cast.1"), t("nights.npc.9"), t("nights.npc.10"), t("nights.npc.11")], ...extra }),
  // Alperen her gelişinde saçını değiştirmiş olur; kimlik fotoğrafı da yeni saçla (yoksa sahte kimlik gibi görünür)
  arda: (r: Rng, extra: Partial<Person> = {}, hair: Partial<Look> = {}) => cast(r, { ...CAST.arda, ...hair }, "Alperen Coşkun", 26, { regular: "arda", tip: 2400, spend: 12_000, vibe: 2, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.npc.12")], ...extra }),
};

// Alperen'in her gecedeki saçı (ilk gelişi Loca 3: sarı ibik)
const ARDA_HAIR: Record<string, Partial<Look>> = {
  l4: { hair: "kazinmis", hairColor: "#ecebe4" },
  l6: { hair: "yanayatik", hairColor: "#2b2320" },
  b2: { hair: "kivircik", hairColor: "#7a5634" },
  b3: { hair: "uzun", hairColor: "#3a2c24" },
  k4: { hair: "ibik", hairColor: "#e8649c" },
};

// ---------------- rastgele kalabalık ----------------
// cümleler mekana göre havuzlardan, tekrar etmeyen sırayla gelir (chatter.ts)
let CH: Chatter = makeChatter("arkasoda", 0);
// evli çiftlerde soyadı aynı olur (kimlik de)
function wed(husband: Person, wife: Person, first?: string): Person {
  const sur = husband.name.split(" ").slice(1).join(" ");
  const nn = `${first ?? wife.name.split(" ")[0]} ${sur}`;
  wife.name = nn;
  if (wife.card && !wife.fakeId) wife.card = { ...wife.card, name: nn };
  return wife;
}

export const FRIEND_BOND = FRIEND_LINES;
// sadece grubundan bir tek o içeri alınınca söylenir
export const ALONE_LINE = t("nights.ALONE_LINE.1");
const NUM = ["", "bir", "iki", t("nights.NUM.1"), t("nights.NUM.2")];

interface FillOpts { group: boolean; search: boolean; risk: number; formal?: boolean; bribe?: number; forged?: boolean; spendMul?: number }

function filler(r: Rng, o: FillOpts): Party {
  const x = r.next();
  const size = x < 0.35 ? 1 : x < 0.75 ? 2 : x < 0.92 ? 3 : 4;
  const members: Person[] = [];
  const fem: Person[] = [];
  let line = "";
  let lineKey = "";
  // sorunu belgeden anlaşılan misafir (yaş, kimlik, bıçak) çoğu zaman sıradan konuşur; cümle cevabı ele vermesin
  // sarhoş yüzünden belli (kızarık burun, ağır göz, yamuk duruş). İlk mekanda hep kendini ele verir, sonra her zaman değil
  const say = (pool: "drunk" | "noid" | "vague") => {
    if (line) return;
    if (pool === "vague" && !CH.chance(0.45)) return;
    if (pool === "drunk" && CH.venue !== "arkasoda" && !CH.chance(0.5)) return;
    line = CH.line(pool);
    lineKey = members[members.length - 1].key;
  };
  for (let i = 0; i < size; i++) {
    const gender = size === 2 && i === 1 && r.chance(0.65) ? (members[0].look.gender === "k" ? "e" : "k") : r.chance(0.5) ? "k" : "e";
    if (r.chance(o.risk)) {
      const kinds = ["sarhos", "resit", "kimliksiz", "sahte", ...(o.search ? ["bicak"] : [])];
      const k = r.pick(kinds);
      if (k === "sarhos") { members.push(P(r, { gender, age: r.int(22, 45), drunk: true })); say("drunk"); }
      else if (k === "resit") { members.push(P(r, { gender, age: r.int(15, 17), look: { young: true } })); say("vague"); }
      else if (k === "kimliksiz") { members.push(P(r, { gender, age: r.int(20, 35), noId: true })); say("noid"); }
      else if (k === "sahte" && o.forged && r.chance(0.5)) { members.push(P(r, { gender, age: r.int(16, 17), forged: true, fakeAge: r.int(19, 22), look: { young: true } })); say("vague"); }
      else if (k === "sahte") { members.push(P(r, { gender, age: 17, fakeId: true, fakeAge: r.int(21, 25), look: { young: true } })); say("vague"); }
      else {
        // yasaklı eşya kadında da çıkabilir; çekiliş sırası değişmesin diye kişi erkek üretilip çevrilir (asWoman)
        const w = P(r, { gender: "e", age: r.int(20, 34), weapon: r.pick([t("nights.filler.1"), t("nights.filler.2"), t("nights.filler.3"), t("nights.filler.7"), t("nights.filler.8")]), look: { brows: 2 } });
        members.push(w);
        if (gender === "k") fem.push(w);
        say("vague");
      }
    } else {
      members.push(P(r, { gender }));
    }
  }
  // temiz misafir de arada aynı şüpheli cümleleri kurar
  if (!line && CH.chance(0.07)) line = CH.line("vague");
  // Loca'da kalabalık çoğunlukla şık giyinir
  if (o.formal) {
    members.forEach((m) => {
      if ((m.look.outfit === "tisort" || m.look.outfit === "kapusonlu") && r.chance(0.75)) {
        const opts: Outfit[] = m.look.gender === "k" ? ["elbise", "ceket", "gomlek"] : ["ceket", "gomlek", "triko"];
        m.look = { ...m.look, outfit: r.pick(opts) };
      }
      m.spend = Math.round(m.spend * 2.5);
    });
  }
  if (o.spendMul) members.forEach((m) => (m.spend = Math.round(m.spend * o.spendMul!)));
  fem.forEach((w) => (members[members.indexOf(w)] = asWoman(w, !!o.formal)));
  if (!line) line = size === 1 ? CH.greet1(members[0].vibe) : CH.greetN(NUM[size]);
  let bond: Party["bond"];
  if (o.group && size >= 2 && r.chance(0.35)) {
    const b = members.find((m) => !m.drunk && m.age >= 18 && m.card && !m.fakeId && !m.weapon) ?? members[0];
    const mixedCouple = size === 2 && members[0].look.gender !== members[1].look.gender;
    // evli çift: eşi alınmazsa girmeyen kadın, soyadları aynı olur
    const married = mixedCouple && b.look.gender === "k" && b.age > 27;
    const txt = married ? CH.line("married") : mixedCouple ? CH.line("couple") : CH.line("friend");
    if (married) wed(members.find((m) => m !== b)!, b);
    bond = { key: b.key, line: txt };
  }
  const lines = [line];
  let bribe: Party["bribe"];
  const shady = members.find((m) => !m.card || m.fakeId || m.age < 18 || m.drunk || m.weapon || ((o.formal ?? false) && (m.look.outfit === "kapusonlu" || m.look.outfit === "tisort")));
  if (o.bribe && shady && r.chance(o.bribe)) {
    bribe = { key: shady.key, amount: (o.formal ? r.int(5, 20) : r.int(2, 10)) * 400 };
    // üçte biri parayı ancak geri çevrilince uzatır; toplam teklif sayısı aynı
    if (CH.chance(1 / 3)) bribe.late = CH.line("bribeLate");
    else lines.push(CH.line("bribe"));
  }
  const p = party(members, lines, { bond, bribe });
  // sorunlu kişinin cümlesini o söyler, rüşveti de rüşvet veren uzatır
  p.lineBy = [lineKey || undefined, ...(bribe && !bribe.late ? [bribe.key] : [])];
  return p;
}

function mix(r: Rng, fixed: [number, Party][], total: number, o: FillOpts): Party[] {
  const out: Party[] = [];
  const at = new Map(fixed);
  for (let i = 0; i < total; i++) {
    CH.pos = i / total;
    out.push(at.get(i) ?? filler(r, o));
  }
  return out;
}

// ---------------- kurallar ----------------
const RULES_BASE = [
  t("nights.RULES_BASE.1"),
  t("nights.RULES_BASE.2"),
  t("nights.RULES_BASE.3"),
  t("nights.RULES_BASE.4"),
];
const RULE_MALE = t("nights.RULE_MALE.1");
const RULE_BL = t("nights.RULE_BL.1");
const RULE_KNIFE = t("nights.RULE_KNIFE.1");
const RULE_DRESS = t("nights.RULE_DRESS.1");
const RULE_LIST = t("nights.RULE_LIST.1");
const RULE_VIP = t("nights.RULE_VIP.1");
const RULE_MIX = t("nights.RULE_MIX.1");

const ARKA_BL: BlackEntry[] = [
  { name: "Kenan Arslan", reason: t("nights.ARKA_BL.1"), look: CAST.kenan },
  { name: "Sinan Polat", reason: t("nights.ARKA_BL.2"), look: CAST.sinan },
];

const full = (cap: number) => [...RULES_BASE, RULE_MALE, RULE_BL, RULE_KNIFE, t("nights.full.1", { cap })];
const locaRules = (cap: number) => [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_LIST, RULE_BL, RULE_KNIFE, t("nights.locaRules.1", { cap }), RULE_VIP];
const ALL: Features = { group: true, search: true, blacklist: true, maleRule: true };
const LOCA_F: Features = { ...ALL, dress: true, list: true };

function base(venue: VenueKey, n: number, date: string, cap: number, parties: Party[], extra: Partial<NightConfig> = {}): NightConfig {
  const title = venue === "loca" ? t("nights.base.1") : venue === "bortie" ? t("nights.base.2") : venue === "klinik" ? t("nights.base.3") : t("nights.base.4");
  return {
    n, venue, title, dateLabel: t("nights.base.5", { n0: n, date }), stamp: `${title.toLocaleUpperCase("tr-TR")} ✦`,
    capacity: cap, rules: full(cap), features: ALL, blacklist: ARKA_BL, guestList: [], parties, wage: venue === "loca" ? 12_000 : venue === "bortie" ? 20_000 : venue === "klinik" ? 28_000 : 6000,
    ...extra,
  };
}

// ================= ARKA SODA =================
export function buildArka(n: number, name: string, flags: Flags = {}): NightConfig {
  resetNames();
  const r = makeRng(n * 7919 + 13);
  const tamer = (e: Partial<Person> = {}) => npc.tamer(r, e);
  const prof = (e: Partial<Person> = {}) => npc.prof(r, e);

  if (n === 1) {
    const parties: Party[] = [
      party([P(r, { gender: "k" }), P(r, { gender: "e" })], [t("nights.buildArka.1")], {
        coach: t("nights.buildArka.2"),
      }),
      party([P(r, { gender: "k" })], [t("nights.GREET1.1")], { coach: t("nights.buildArka.3") }),
      party([P(r, { gender: "e", age: 16, look: { young: true, cap: true } })], [t("nights.buildArka.4")]),
      party([tamer()], [t("nights.buildArka.5"), t("nights.buildArka.6")], { coach: t("nights.buildArka.7") }),
      party([P(r, { gender: "k" }), P(r, { gender: "k" })], [t("nights.buildArka.8")], { coach: t("nights.buildArka.9") }),
      party([P(r, { gender: "e", age: 33, drunk: true })], [t("nights.DRUNK.1"), t("nights.buildArka.10")]),
      party([P(r, { gender: "e" }), P(r, { gender: "k" })], [t("nights.buildArka.11")]),
      party([P(r, { gender: "k", age: 17, fakeId: true, fakeAge: 22, look: { young: true } })], [t("nights.YOUNG.3"), t("nights.buildArka.12")]),
      party([P(r, { gender: "e", age: 30, noId: true })], [t("nights.buildArka.13")]),
      party([P(r, { gender: "e" }), P(r, { gender: "e" }), P(r, { gender: "k" })], [t("nights.buildArka.14")]),
      party([prof()], [t("nights.buildArka.15"), t("nights.buildArka.16")], { story: "profesor1", mustRead: true, coach: t("nights.buildArka.17") }),
      party([P(r, { gender: "e" })], [t("nights.buildArka.18")]),
    ];
    return base("arkasoda", 1, t("nights.buildArka.19"), 16, parties, {
      rules: [...RULES_BASE, RULE_MIX, t("nights.buildArka.20")],
      features: { group: false, search: false, blacklist: false, maleRule: false }, blacklist: [],
    });
  }

  if (n === 2) {
    const kenan = cast(r, { ...CAST.kenan, drunk: true }, "Kenan Arslan", 31, { drunk: true, spend: 1600, vibe: 0 });
    const husband = P(r, { gender: "e", age: 35, drunk: true });
    const wife = P(r, { gender: "k", age: 33 });
    const parties: Party[] = [
      party([P(r, { gender: "e" }), P(r, { gender: "e" }), P(r, { gender: "e" })], [t("nights.buildArka.21")], {
        coach: t("nights.buildArka.22"),
      }),
      party([P(r, { gender: "k" }), P(r, { gender: "e" })], [t("nights.buildArka.23")]),
      party([tamer(), P(r, { gender: "e", age: 41 }), P(r, { gender: "e", age: 39 })], [t("nights.buildArka.24"), t("nights.buildArka.25")], { coach: t("nights.buildArka.26") }),
      party([P(r, { gender: "k" }), P(r, { gender: "k" }), P(r, { gender: "k" })], [t("nights.buildArka.27")]),
      party([kenan], [t("nights.buildArka.28"), t("nights.buildArka.29")], { story: "kenan", mustRead: true }),
      party([P(r, { gender: "e" }), P(r, { gender: "k" }), P(r, { gender: "e" }), P(r, { gender: "k" })], [t("nights.buildArka.30")], { story: "suleyman_leaves" }),
      party([P(r, { gender: "k", age: 17, look: { young: true } })], [t("nights.YOUNG.2")]),
      party([prof({ tip: 2000 })], [t("nights.buildArka.31", { name }), t("nights.buildArka.32"), t("nights.buildArka.33")], { story: "profesor2", mustRead: true }),
      party([P(r, { gender: "e" }), P(r, { gender: "e" })], [t("nights.buildArka.34")]),
      party([P(r, { gender: "k" })], [t("nights.GREET1.1")]),
      party([husband, wed(husband, wife)], [t("nights.buildArka.35"), t("nights.buildArka.36")], { lineBy: [wife.key, husband.key], ...(r.chance(0.6) ? { bond: { key: wife.key, line: t("nights.filler.6") } } : {}) }),
      party([P(r, { gender: "k", age: 26, noId: true })], [t("nights.buildArka.37")]),
      filler(r, { group: true, search: false, risk: 0.2, bribe: 0.5 }),
    ];
    return base("arkasoda", 2, t("nights.buildArka.38"), 20, parties, {
      rules: [...RULES_BASE, RULE_MALE, t("nights.buildArka.39")],
      features: { group: true, search: false, blacklist: false, maleRule: true }, blacklist: [],
    });
  }

  if (n === 3) {
    const kenan = cast(r, { ...CAST.kenan, cap: true, glasses: true, mouth: "gulus" }, "Kenan Arslan", 31, { blacklisted: true, spend: 1600, vibe: 0, card: makeCard(r, "Kenan Arslan", 31, { ...CAST.kenan }) });
    const sinan = cast(r, { ...CAST.sinan, hair: "kazinmis", facial: "sakal" }, "Sinan Polat", 28, { blacklisted: true, spend: 1200, vibe: 0, card: makeCard(r, "Sinan Polat", 28, { ...CAST.sinan }) });
    const parties = mix(r, [
      [0, party([P(r, { gender: "k" }), P(r, { gender: "e" })], [t("nights.buildArka.23")], { coach: t("nights.buildArka.40") })],
      [1, party([P(r, { gender: "e", age: 27, weapon: t("nights.filler.1"), look: { mouth: "sirit", brows: 2 } })], [t("nights.filler.4"), t("nights.buildArka.41")])],
      [3, party([kenan], [t("nights.buildArka.42"), t("nights.buildArka.43"), t("nights.buildArka.44")], { story: "kenan2", mustRead: true, bribe: { key: kenan.key, amount: 4000 } })],
      [4, party([tamer()], [t("nights.buildArka.45")])],
      [6, party([sinan, P(r, { gender: "k", age: 25 })], [t("nights.buildArka.46")])],
      [9, party([prof()], [t("nights.buildArka.47"), t("nights.buildArka.48"), t("nights.buildArka.49")], { story: "profesor3", mustRead: true })],
    ], 13, { group: true, search: true, risk: 0.2, bribe: 0.3 });
    return base("arkasoda", 3, t("nights.buildArka.50"), 18, parties);
  }

  if (n === 4) {
    const wife = P(r, { gender: "k", age: 41 });
    const bride = [P(r, { gender: "k", age: 27, look: { outfitColor: "#f0eadc", outfit: "elbise" } }), P(r, { gender: "k" }), P(r, { gender: "k" }), P(r, { gender: "k", age: 17, look: { young: true } })];
    const parties = mix(r, [
      [0, party([P(r, { gender: "e" }), P(r, { gender: "k" })], [t("nights.buildArka.51")], { coach: t("nights.buildArka.52") })],
      [2, party([npc.bora(r)], [t("nights.buildArka.53"), t("nights.buildArka.54")], { coach: t("nights.buildArka.55") })],
      [3, ((tm) => party([tm, wed(tm, wife, "Ayşe")], [t("nights.buildArka.56"), t("nights.buildArka.57")], { bond: { key: wife.key, line: t("nights.buildArka.58") } }))(tamer())],
      [6, party(bride, [t("nights.buildArka.59"), t("nights.buildArka.60")], { bond: { key: bride[0].key, line: t("nights.buildArka.61") } })],
      [5, party([P(r, { gender: "k", age: 17, forged: true, fakeAge: 19, look: { young: true } })], [t("nights.buildArka.62")], { coach: t("nights.buildArka.63") })],
      [9, party([prof()], [t("nights.buildArka.15"), t("nights.buildArka.64")], { story: "profesor4", mustRead: true })],
    ], 15, { group: true, search: true, risk: 0.25, bribe: 0.3, forged: true });
    return base("arkasoda", 4, t("nights.buildArka.65"), 24, parties);
  }

  if (n === 5) {
    const ece = cast(r, CAST.ece, "Ece Tunalı", 24, { spend: 2400 });
    const suit = cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.buildArka.98")] });
    const parties = mix(r, [
      [1, party([npc.can(r, 21)], [t("nights.buildArka.66"), t("nights.buildArka.67")], { coach: t("nights.buildArka.68") })],
      [2, party([tamer()], [t("nights.buildArka.69"), t("nights.buildArka.70")])],
      [4, party([suit], [t("nights.buildArka.71"), t("nights.buildArka.72"), t("nights.buildArka.73")], { story: "takim", mustRead: true })],
      [8, party([ece], [t("nights.buildArka.74", { name }), t("nights.buildArka.75"), t("nights.buildArka.76"), t("nights.buildArka.77"), t("nights.buildArka.78"), t("nights.buildArka.79")], { story: "ece", mustRead: true })],
      [10, party([npc.bora(r), P(r, { gender: "e", age: 26, name: "Arda Erdem" }), P(r, { gender: "k", age: 24, name: "Deniz Yüksel" })], [t("nights.buildArka.80"), t("nights.buildArka.81")])],
    ], 13, { group: true, search: true, risk: 0.22, bribe: 0.3, forged: true });
    return base("arkasoda", 5, t("nights.buildArka.82"), 20, parties);
  }

  // Gece 6: Rıza Bey izliyor
  const sinan2 = cast(r, { ...CAST.sinan, hair: "kisa", cap: true, facial: "biyik" }, "Sinan Polat", 28, { blacklisted: true, spend: 1200, vibe: 0, card: makeCard(r, "Sinan Polat", 28, { ...CAST.sinan }) });
  const canFriend = P(r, { gender: "k", age: 19 });
  const parties = mix(r, [
    [0, party([P(r, { gender: "k" }), P(r, { gender: "k" })], [t("nights.buildArka.83")], { coach: t("nights.buildArka.84") })],
    [3, party([npc.can(r, 24), canFriend], [t("nights.buildArka.85"), t("nights.buildArka.86")], { bond: { key: canFriend.key, line: t("nights.buildArka.87") } })],
    [4, party([tamer({ tip: 2000 })], [t("nights.buildArka.88"), t("nights.buildArka.89")])],
    [7, party([sinan2, P(r, { gender: "e", age: 26 })], [t("nights.buildArka.90")])],
    [11, party([prof()], flags.kartvizit === "agabey"
      ? [t("nights.buildArka.91"), t("nights.buildArka.92"), t("nights.buildArka.93"), t("nights.buildArka.94")]
      : [t("nights.buildArka.91"), t("nights.buildArka.95"), t("nights.buildArka.96")], { story: flags.kartvizit === "agabey" ? "profesor6k" : "profesor6", mustRead: true })],
  ], 15, { group: true, search: true, risk: 0.28, bribe: 0.3, forged: true });
  return base("arkasoda", 6, t("nights.buildArka.97"), 24, parties);
}

// ================= LOCA =================
function locaBlacklist(): BlackEntry[] {
  const r = makeRng(4242);
  return [
    { name: "Cem Taşkın", reason: t("nights.locaBlacklist.1"), look: randomLook(r, "e", 34, { hair: "yanayatik", facial: "biyik", outfit: "ceket", outfitColor: "#2f8f83", nose: 4, brows: 2, glasses: false, cap: false, chain: false }) },
    { name: "Selin Ural", reason: t("nights.locaBlacklist.2"), look: randomLook(r, "k", 29, { hair: "kesik", hairColor: "#a83a2a", outfit: "elbise", nose: 2, brows: 1, glasses: false }) },
  ];
}

// rezervasyon listesi: kayıtlı grupların bir kısmı listede, bazıları "listedeyiz" der ama değildir
function makeList(r: Rng, parties: Party[]): { name: string; count: number }[] {
  const list: { name: string; count: number }[] = [];
  parties.forEach((p, i) => {
    const lead = p.members[0];
    // hikaye karakterleri ve müdavimler listede sayılır, satırlarına dokunulmaz
    if (p.vip || p.story || p.mustRead || p.members.some((m) => m.regular)) {
      p.listed = true;
      if (!p.vip && lead.card && p.story !== "tamer_loca" && !lead.regular) list.push({ name: lead.card.name, count: p.members.length });
      return;
    }
    if (p.listed === false) return;
    const late = i >= parties.length * 0.4;
    if (p.listed || r.chance(late ? 0.6 : 0.35)) {
      p.listed = true;
      list.push({ name: lead.card?.name ?? lead.name, count: p.members.length });
    } else if (late && lead.card && r.chance(0.4)) {
      p.claim = true;
      p.lines = [r.pick([t("nights.makeList.1", { p0: lead.card.name.split(" ")[1] }), t("nights.makeList.2"), t("nights.makeList.3")]), ...p.lines.slice(1)];
      // bazen isim listede ama kişi sayısı eksik
      if (p.members.length > 1 && r.chance(0.5)) list.push({ name: lead.card.name, count: p.members.length - 1 });
    }
  });
  for (let k = 0; k < 3; k++) list.push({ name: randomName(r, r.chance(0.5) ? "k" : "e"), count: r.int(2, 4) });
  return list.sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

function locaNight(n: number, date: string, cap: number, parties: Party[], r: Rng, extra: Partial<NightConfig> = {}): NightConfig {
  const guestList = makeList(r, parties);
  return base("loca", n, date, cap, parties, { rules: locaRules(cap), features: LOCA_F, blacklist: locaBlacklist(), guestList, ...extra });
}

export function buildLoca(n: number, name: string, flags: Flags = {}): NightConfig {
  resetNames();
  const r = makeRng(n * 104729 + 77);
  const o: FillOpts = { group: true, search: true, risk: 0.2, formal: true, bribe: 0.35, forged: true };
  const BL = locaBlacklist();
  const haluk = (withWomen: boolean) => {
    const h = cast(r, CAST.haluk, "Haluk Bayrak", 52, { spend: 36_000, vibe: 2, items: [t("nights.cast.1"), t("nights.buildLoca.73"), t("nights.buildLoca.74")] });
    const or = cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, tip: 4000, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.buildLoca.75")] });
    const rest = withWomen
      ? [P(r, { gender: "k", age: 26, look: { outfit: "elbise" } }), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })]
      : [P(r, { gender: "e", age: 35, look: { outfit: "ceket", outfitColor: "#2a2a33" } }), P(r, { gender: "e", age: 33, look: { outfit: "ceket", outfitColor: "#2a2a33" } })];
    return [h, or, ...rest];
  };

  if (n === 1) {
    const duruFriend = P(r, { gender: "k", age: 24, look: { outfit: "elbise" } });
    const hood = P(r, { gender: "e", look: { outfit: "kapusonlu" } });
    const hoodie = party([hood, P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.buildLoca.1"), t("nights.buildLoca.2")], { bribe: { key: hood.key, amount: 6000 } });
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "ceket" } })], [t("nights.GREET1.1")], { coach: t("nights.buildLoca.3") })],
      [1, party([npc.nur(r)], [t("nights.buildLoca.4"), t("nights.buildLoca.5")], { coach: t("nights.buildLoca.6") })],
      [3, hoodie],
      [8, party([npc.ozan(r), P(r, { gender: "e", age: 27, look: { outfit: "gomlek" } }), P(r, { gender: "e", age: 28, look: { outfit: "ceket" } })], [t("nights.buildLoca.7"), t("nights.buildLoca.8")], { coach: t("nights.buildLoca.9") })],
      [5, party([npc.duru(r), duruFriend], [t("nights.buildLoca.10"), t("nights.buildLoca.11")], { coach: t("nights.buildLoca.12"), bond: { key: duruFriend.key, line: t("nights.buildLoca.13") } })],
    ], 14, o);
    return locaNight(1, t("nights.buildLoca.14"), 28, parties, r);
  }

  if (n === 2) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "k", look: { outfit: "ceket" } })], [t("nights.buildArka.83")], { coach: t("nights.buildLoca.15") })],
      [2, party([npc.nur(r)], [t("nights.buildLoca.16")])],
      [4, party(haluk(false), [t("nights.buildLoca.17"), t("nights.buildLoca.18"), t("nights.buildLoca.19")], { story: "haluk", mustRead: true, vip: true, coach: t("nights.buildLoca.20") })],
      [9, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.buildLoca.21"), t("nights.buildLoca.22")])],
    ], 14, o);
    return locaNight(2, t("nights.buildLoca.23"), 28, parties, r);
  }

  if (n === 3) {
    const melis = cast(r, CAST.melis, "Melis Ünal", 26, { spend: 0, vibe: 2 });
    const cem = cast(r, { ...BL[0].look, glasses: true, facial: "sakal" }, "Cem Taşkın", 34, { blacklisted: true, spend: 6000, vibe: 0, card: makeCard(r, "Cem Taşkın", 34, { ...BL[0].look }) });
    const parties = mix(r, [
      [2, party([npc.arda(r), P(r, { gender: "k", age: 23, look: { outfit: "elbise" } })], [t("nights.buildLoca.24"), t("nights.alperenHair.l3"), t("nights.buildLoca.25")], { coach: t("nights.buildLoca.26") })],
      [4, party([cem, P(r, { gender: "k", age: 30, look: { outfit: "elbise" } })], [t("nights.buildLoca.27"), t("nights.buildLoca.28")], { bribe: { key: cem.key, amount: 12_000 } })],
      [10, party([npc.ozan(r), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } }), P(r, { gender: "k", age: 26, look: { outfit: "elbise" } })], (flags.m_ozan_loca1 === "al" ? [t("nights.buildLoca.ozanIn.1"), t("nights.buildLoca.ozanIn.2")] : [t("nights.buildLoca.29"), t("nights.buildLoca.30")]))],
      [7, party([melis], [t("nights.buildLoca.31", { name }), t("nights.buildLoca.32"), t("nights.buildLoca.33"), t("nights.buildLoca.34")], { story: "melis", mustRead: true })],
    ], 14, o);
    return locaNight(3, t("nights.buildLoca.35"), 28, parties, r);
  }

  if (n === 4) {
    const arda = npc.arda(r, { drunk: true, look: { ...CAST.arda, ...ARDA_HAIR.l4, drunk: true } }, ARDA_HAIR.l4);
    const kap = P(r, { gender: "k", age: 22, look: { outfit: "kapusonlu" } });
    const parties = mix(r, [
      [0, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.GREET1.1")], { coach: t("nights.buildLoca.36") })],
      [3, party([npc.tamer(r, { look: { ...CAST.tamer, outfit: "tisort", outfitColor: "#e04f3c" }, tip: 2000 })], [t("nights.buildLoca.37"), t("nights.buildLoca.38")], { story: "tamer_loca", mustRead: true })],
      [6, party([arda], [t("nights.buildLoca.39"), t("nights.alperenHair.l4"), t("nights.buildLoca.40")], { coach: t("nights.buildLoca.41") })],
      [9, party([npc.duru(r), kap, P(r, { gender: "k", age: 23, look: { outfit: "elbise" } })], [t("nights.buildLoca.42"), t("nights.buildLoca.43")], { bond: { key: kap.key, line: t("nights.buildLoca.44") } })],
    ], 15, { ...o, risk: 0.24 });
    return locaNight(4, t("nights.buildLoca.45"), 32, parties, r);
  }

  if (n === 5) {
    const or = cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.buildLoca.75")] });
    const bdayGirl = P(r, { gender: "k", age: 26, look: { outfit: "elbise" } });
    const ozanBday = party([npc.ozan(r, { drunk: true, look: { ...CAST.ozan, drunk: true } }), bdayGirl], [t("nights.buildLoca.46"), t("nights.buildLoca.47")], { bond: { key: bdayGirl.key, line: t("nights.buildLoca.48") } });
    const selin = cast(r, { ...BL[1].look, hair: "uzun", hairColor: "#1d1a1f", glasses: true }, "Selin Ural", 29, { blacklisted: true, spend: 6000, vibe: 0, card: makeCard(r, "Selin Ural", 29, { ...BL[1].look }) });
    const parties = mix(r, [
      [1, party([npc.prof(r)], [t("nights.buildLoca.49"), t("nights.buildLoca.50"), t("nights.buildLoca.51")], { story: "profesor_loca", mustRead: true })],
      [3, party(haluk(true), [t("nights.buildLoca.52"), t("nights.buildLoca.53")], { story: "haluk2", vip: true, mustRead: true })],
      [5, party([selin, P(r, { gender: "k", age: 28, look: { outfit: "elbise" } })], [t("nights.buildLoca.54"), t("nights.buildLoca.55")], { bribe: { key: selin.key, amount: 10_000 } })],
      [7, party([or], [t("nights.buildLoca.56"), t("nights.buildLoca.57"), t("nights.buildLoca.58")], { story: "orhan_deniz", mustRead: true })],
      [10, party([npc.nur(r)], [t("nights.buildLoca.59")])],
      [12, ozanBday],
    ], 14, o);
    return locaNight(5, t("nights.buildLoca.60"), 28, parties, r);
  }

  // Loca 6: Selim izliyor
  const parties = mix(r, [
    [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "gomlek" } })], [t("nights.GREET1.1")], { coach: t("nights.buildLoca.61") })],
    [2, party([npc.arda(r, {}, ARDA_HAIR.l6), P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.buildLoca.62"), t("nights.buildLoca.63"), t("nights.alperenHair.l6")])],
    [5, party([npc.duru(r)], [t("nights.buildLoca.64")])],
    [11, party([npc.ozan(r), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })], [t("nights.buildLoca.65"), t("nights.buildLoca.66")])],
    [8, party([npc.nur(r, ), P(r, { gender: "e", age: 74, look: { old: true, outfit: "ceket", hairColor: "#e6e3dc" } })], [t("nights.buildLoca.67"), t("nights.buildLoca.68")])],
    // Nazlı ilk kez: listede, kapıda oyuncuya takılır; kim olduğu çıkışta anlaşılır
    [9, party([cast(r, { ...CAST.nazli, mouth: "sirit", eyes: "normal", brows: 1 }, "Nazlı Aral", 34, { spend: 7200, vibe: 2, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.npc.8"), t("nights.npc.12")] })], [t("nights.buildLoca.69"), t("nights.buildLoca.70"), t("nights.buildLoca.71")], { story: "nazli_kapi", mustRead: true })],
  ], 15, { ...o, risk: 0.26 });
  return locaNight(6, t("nights.buildLoca.72"), 28, parties, r);
}

// ================= BORTIE =================
const BORTIE_BL = (): BlackEntry[] => {
  const r = makeRng(9191);
  return [
    { name: "Tolga Yener", reason: t("nights.BORTIE_BL.1"), look: randomLook(r, "e", 31, { hair: "kazinmis", facial: "sakal", outfit: "ceket", outfitColor: "#3a3a3a", nose: 3, brows: 3, glasses: false, cap: false, chain: true }) },
    { name: "Burcu Sarp", reason: t("nights.BORTIE_BL.2"), look: randomLook(r, "k", 27, { hair: "kesik", hairColor: "#2a1d18", outfit: "elbise", outfitColor: "#5a2a6b", nose: 2, brows: 2, glasses: false }) },
    ...locaBlacklist().slice(0, 1),
  ];
};
const RULE_TICKET = t("nights.RULE_TICKET.1");
const RULE_21 = t("nights.RULE_21.1");

// bilet gecelerinde herkese bilet dağıtılır; bazıları başkasının biletiyle ya da biletsiz gelir
function giveTickets(r: Rng, parties: Party[]) {
  parties.forEach((p) => {
    const special = p.vip || p.story || p.mustRead || p.members.some((m) => m.regular);
    p.members.forEach((m) => {
      m.ticket = { name: m.card?.name ?? m.name, no: `B${r.int(10000, 99999)}` };
    });
    if (special) return;
    if (r.chance(0.2)) {
      const m = r.pick(p.members);
      if (r.chance(0.5)) {
        m.ticket = null;
        p.lineBy = [m.key, ...(p.lineBy?.slice(1) ?? [])];
        p.lines = [r.pick([t("nights.giveTickets.1"), t("nights.giveTickets.2"), t("nights.giveTickets.3")]), ...p.lines.slice(1)];
      } else {
        m.ticket = { name: randomName(r, m.look.gender), no: `B${r.int(10000, 99999)}` };
        p.lineBy = [m.key, ...(p.lineBy?.slice(1) ?? [])];
        p.lines = [r.pick([t("nights.giveTickets.4"), t("nights.giveTickets.5"), t("nights.giveTickets.6")]), ...p.lines.slice(1)];
      }
    }
  });
}

function bortieNight(n: number, date: string, cap: number, parties: Party[], r: Rng, o: { ticket?: boolean; minAge?: number; extra?: Partial<NightConfig> } = {}): NightConfig {
  const rules = [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_BL, RULE_KNIFE, t("nights.bortieNight.1", { cap }), RULE_VIP];
  if (o.minAge === 21) rules[2] = RULE_21;
  if (o.ticket) rules.splice(4, 0, RULE_TICKET);
  if (o.ticket) giveTickets(r, parties);
  const features: Features = { ...ALL, dress: true, ticket: !!o.ticket, minAge: o.minAge };
  return base("bortie", n, date, cap, parties, { rules, features, blacklist: BORTIE_BL(), ...o.extra });
}

const kerem = (r: Rng) => cast(r, CAST.kerem, "Kerem Tan", 48, { spend: 0, vibe: 2, items: [t("nights.cast.1"), t("nights.kerem.1"), t("nights.kerem.2")] });

export function buildBortie(n: number, name: string, flags: Flags = {}): NightConfig {
  resetNames();
  const r = makeRng(n * 15485863 + 5);
  const o: FillOpts = { group: true, search: true, risk: 0.24, formal: true, bribe: 0.35, forged: true, spendMul: 1.3 };
  const BL = BORTIE_BL();
  const orhan = () => cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.buildLoca.75")] });

  if (n === 1) {
    const parties = mix(r, [
      [0, party([kerem(r)], [t("nights.buildBortie.1", { name }), t("nights.buildBortie.2"), t("nights.buildBortie.3")], { story: "kerem1", vip: true, mustRead: true, coach: t("nights.buildBortie.4") })],
      [2, party([npc.ozan(r), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } })], [t("nights.buildBortie.5"), t("nights.buildBortie.6")])],
      [5, party([npc.duru(r)], [t("nights.buildBortie.7")])],
      [7, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.GREET1.1")], { coach: t("nights.buildBortie.8") })],
      [10, party([npc.prof(r)], [t("nights.buildBortie.9"), t("nights.buildBortie.10")], { story: "profesor_b1", mustRead: true })],
    ], 23, o);
    return bortieNight(1, t("nights.buildBortie.11"), 45, parties, r);
  }

  if (n === 2) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "gomlek" } })], [t("nights.buildBortie.12")], { coach: t("nights.buildBortie.13") })],
      [4, party([orhan()], [t("nights.buildBortie.14"), t("nights.buildBortie.15")], { story: "orhan_kerem", mustRead: true, vip: true })],
      [8, party([npc.arda(r, {}, ARDA_HAIR.b2), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })], [t("nights.alperenHair.b2"), t("nights.buildBortie.16")])],
      [12, party([npc.nur(r)], [t("nights.buildBortie.17")])],
    ], 24, o);
    return bortieNight(2, t("nights.buildBortie.18"), 50, parties, r, { ticket: true });
  }

  if (n === 3) {
    const tolga = cast(r, { ...BL[0].look, cap: true, facial: "kirli" }, "Tolga Yener", 31, { blacklisted: true, spend: 6000, vibe: 0, card: makeCard(r, "Tolga Yener", 31, { ...BL[0].look }) });
    const guest = cast(r, { ...CAST.orhan, hairColor: "#4a3a2a", facial: "biyik", outfitColor: "#1a1a1a", glasses: true }, "Yabancı", 45, { card: null, spend: 0, vibe: 0, items: [t("nights.buildBortie.52"), t("nights.cast.2")] });
    const parties = mix(r, [
      [3, party([tolga, P(r, { gender: "k", age: 26, look: { outfit: "elbise" } })], [t("nights.buildBortie.19"), t("nights.buildBortie.20")], { bribe: { key: tolga.key, amount: 10_000 } })],
      [7, party([guest], [t("nights.buildBortie.21"), t("nights.buildBortie.22")], { story: "canta", mustRead: true, coach: t("nights.buildBortie.23") })],
      [10, party([npc.ozan(r), P(r, { gender: "e", age: 28, look: { outfit: "ceket" } }), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } })], [t("nights.buildBortie.24")])],
    ], 23, o);
    return bortieNight(3, t("nights.buildBortie.25"), 45, parties, r);
  }

  if (n === 4) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", age: 22, look: { outfit: "elbise" } }), P(r, { gender: "e", age: 20, look: { outfit: "gomlek" } })], [t("nights.buildBortie.26")], { coach: t("nights.buildBortie.27") })],
      [3, party([P(r, { gender: "k", age: 19, look: { outfit: "elbise" } })], [t("nights.buildBortie.28"), t("nights.buildBortie.29")])],
      [6, party([npc.prof(r)], [t("nights.buildBortie.30"), t("nights.buildBortie.31"), t("nights.buildBortie.32")], { story: "profesor_b4", mustRead: true })],
      [9, party([npc.duru(r), P(r, { gender: "k", age: 23, look: { outfit: "elbise" } })], [t("nights.buildBortie.33")])],
    ], 24, { ...o, risk: 0.2 });
    // 21 gecesinde kalabalığın bir kısmı 18-20 yaş
    parties.forEach((p) => {
      if (p.story || p.coach || p.members.some((m) => m.regular)) return;
      p.members.forEach((m) => {
        if (m.card && !m.fakeId && !m.forged && m.age >= 18 && r.chance(0.18)) {
          m.age = r.int(18, 20);
          m.card = makeCard(r, m.card.name, m.age, { ...m.look, mouth: "duz", drunk: false });
        }
      });
    });
    return bortieNight(4, t("nights.buildBortie.34"), 50, parties, r, { ticket: true, minAge: 21 });
  }

  if (n === 5) {
    const burcu = cast(r, { ...BL[1].look, hair: "topuz", glasses: true }, "Burcu Sarp", 27, { blacklisted: true, spend: 3200, vibe: 0, card: makeCard(r, "Burcu Sarp", 27, { ...BL[1].look }) });
    const favor: [number, Party] = flags.hediye === "kabul"
      ? [6, party([npc.prof(r), P(r, { gender: "e", age: 44, noId: true, name: "Can E.", look: { outfit: "ceket", outfitColor: "#22252e", glasses: true } })], [t("nights.buildBortie.35"), t("nights.buildBortie.36"), t("nights.buildBortie.37")], { story: "agabey_iyilik", mustRead: true })]
      : [6, party([npc.prof(r)], [t("nights.buildBortie.38"), t("nights.buildBortie.39"), t("nights.buildBortie.40")], { story: "profesor_b5", mustRead: true })];
    const parties = mix(r, [
      [0, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.buildBortie.41")])],
      [3, party([burcu], [t("nights.buildBortie.42")])],
      favor,
      [10, party([kerem(r)], [t("nights.buildBortie.43"), t("nights.buildBortie.44")], { story: "kerem_b5", vip: true, mustRead: true })],
    ], 23, o);
    return bortieNight(5, t("nights.buildBortie.45"), 45, parties, r, { extra: { noMentor: true } });
  }

  // Bortie 6: Haluk'un son günü
  const haluk = cast(r, CAST.haluk, "Haluk Bayrak", 52, { spend: 48_000, vibe: 2, items: [t("nights.cast.1"), t("nights.buildLoca.73"), t("nights.buildLoca.74")] });
  const parties = mix(r, [
    [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "ceket" } })], [t("nights.buildBortie.46")])],
    [4, party([haluk, orhan(), P(r, { gender: "k", age: 27, look: { outfit: "elbise" } })], [t("nights.buildLoca.52"), t("nights.buildBortie.47"), t("nights.buildBortie.48")], { story: "haluk3", vip: true, mustRead: true })],
    [8, party([npc.ozan(r), npc.duru(r)], [t("nights.buildBortie.49")])],
    [12, party([npc.nur(r)], [t("nights.buildBortie.50")])],
  ], 24, { ...o, risk: 0.26 });
  return bortieNight(6, t("nights.buildBortie.51"), 55, parties, r, { ticket: true });
}

// ================= KLİNİK =================
// Nişantaşı'nda üyelikle girilen kulüp. Kapıda yeni kontrol: üye kartı (isim, fotoğraf, geçerlilik).
const KLINIK_BL = (): BlackEntry[] => {
  const r = makeRng(7373);
  return [
    { name: "Kaan Erkmen", reason: t("nights.KLINIK_BL.1"), look: randomLook(r, "e", 38, { hair: "yanayatik", facial: "sakal", outfit: "ceket", outfitColor: "#1f2430", nose: 2, brows: 2, glasses: true, cap: false, chain: false }) },
    { name: "Ceren Tok", reason: t("nights.KLINIK_BL.2"), look: randomLook(r, "k", 26, { hair: "uzun", hairColor: "#c9a26b", outfit: "elbise", outfitColor: "#3a2a4a", nose: 1, brows: 1, glasses: false }) },
  ];
};
const RULE_MEMBER = t("nights.RULE_MEMBER.1");

const memberCard = (r: Rng, m: Person, o: Partial<MemberCard> = {}): MemberCard => ({
  name: m.card?.name ?? m.name,
  photo: m.card?.photo ?? m.look,
  no: `K-${r.int(1000, 9999)}`,
  untilM: r.int(1, 12),
  untilY: r.int(2027, 2029),
  ...o,
});

// herkese kart dağıtılır; sıradan grupların bir kısmında kart yoktur, süresi dolmuştur ya da başkasınındır
function giveMembers(r: Rng, parties: Party[]) {
  parties.forEach((p) => {
    p.members.forEach((m) => {
      // önceden verilmiş kart (Ağabey'in K-0001'i) korunur; rastgele sıra aynı kalsın diye kart yine üretilir
      const c = memberCard(r, m);
      if (m.member === undefined) m.member = c;
    });
    const special = p.vip || p.story || p.mustRead || p.members.some((m) => m.regular);
    if (special || !r.chance(0.24)) return;
    const m = r.pick(p.members);
    const k = r.int(0, 2);
    const sur = m.name.split(" ").slice(1).join(" ");
    let line: string;
    if (k === 0) {
      m.member = null;
      line = r.pick([t("nights.giveMembers.1"), t("nights.giveMembers.2"), t("nights.giveMembers.3")]);
    } else if (k === 1) {
      m.member = memberCard(r, m, { untilY: r.chance(0.5) ? 2025 : 2026, untilM: r.int(1, 11) });
      line = r.pick([t("nights.giveMembers.4"), t("nights.giveMembers.5"), t("nights.giveMembers.6")]);
    } else {
      // başkasının kartı: kimin kartı olduğu söylenene uyar (baba: aynı soyad, erkek, yaşlı; eş: aynı soyad, karşı cins)
      const who = r.int(0, 2);
      if (who === 0) {
        m.member = memberCard(r, m, { name: `${r.pick([t("nights.giveMembers.7"), t("nights.giveMembers.8"), t("nights.giveMembers.9"), t("nights.giveMembers.10"), t("nights.giveMembers.11"), t("nights.giveMembers.12")])} ${sur}`, photo: randomLook(r, "e", r.int(55, 68)) });
        line = t("nights.giveMembers.13");
      } else if (who === 1) {
        const g: Gender = m.look.gender === "e" ? "k" : "e";
        m.member = memberCard(r, m, { name: `${randomName(r, g).split(" ")[0]} ${sur}`, photo: randomLook(r, g, r.int(28, 50)) });
        line = t("nights.giveMembers.14");
      } else {
        const g: Gender = r.chance(0.5) ? "e" : "k";
        m.member = memberCard(r, m, { name: randomName(r, g), photo: randomLook(r, g, r.int(30, 55)) });
        line = t("nights.giveMembers.15");
      }
    }
    p.lines = [line, ...p.lines.slice(1)];
    p.lineBy = [m.key, ...(p.lineBy?.slice(1) ?? [])];
  });
}

function klinikNight(n: number, date: string, cap: number, parties: Party[], r: Rng, extra: Partial<NightConfig> = {}): NightConfig {
  const rules = [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_BL, RULE_KNIFE, RULE_MEMBER, t("nights.klinikNight.1", { cap }), RULE_VIP];
  giveMembers(r, parties);
  const features: Features = { ...ALL, dress: true, member: true };
  return base("klinik", n, date, cap, parties, { rules, features, blacklist: KLINIK_BL(), mentor: "leyla", ...extra });
}

export function buildKlinik(n: number, name: string, flags: Flags = {}, player?: Look): NightConfig {
  resetNames();
  const r = makeRng(n * 32452843 + 11);
  const o: FillOpts = { group: true, search: true, risk: 0.22, formal: true, bribe: 0.3, forged: true, spendMul: 1.8 };
  const prof = (extra: Partial<Person> = {}) => {
    const p = npc.prof(r, extra);
    p.member = { name: "Öner Tüter", photo: CAST.profesor, no: "K-0001", untilM: 12, untilY: 2030, founder: true };
    return p;
  };
  const haluk = () => cast(r, { ...CAST.haluk, mouth: "duz" }, "Haluk Bayrak", 52, { spend: 16_000, vibe: 1, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.buildKlinik.51")] });
  const orhan = () => cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.buildLoca.75")] });

  if (n === 1) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.GREET1.1")], { coach: t("nights.buildKlinik.1") })],
      [3, party([npc.nur(r)], [t("nights.buildKlinik.2"), t("nights.buildKlinik.3")])],
      [6, party([prof()], [t("nights.buildKlinik.4"), t("nights.buildKlinik.5"), t("nights.buildKlinik.6")], { story: "profesor_k1", mustRead: true })],
      [10, party([npc.ozan(r), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } })], [t("nights.buildKlinik.7"), t("nights.buildKlinik.8")])],
    ], 15, o);
    return klinikNight(1, t("nights.buildKlinik.9"), 30, parties, r);
  }

  if (n === 2) {
    const parties = mix(r, [
      [2, party([npc.duru(r)], [t("nights.buildKlinik.10"), t("nights.buildKlinik.11")])],
      [5, party([haluk()], [t("nights.buildKlinik.12"), t("nights.buildKlinik.13"), t("nights.buildKlinik.14")], { story: "haluk_k2", mustRead: true, vip: true })],
      [9, party([cast(r, CAST.selim, "Selim Gür", 49, { spend: 12_000, vibe: 2, items: [t("nights.cast.1"), t("nights.cast.2")] })], [t("nights.buildKlinik.15"), t("nights.buildKlinik.16")])],
    ], 15, o);
    return klinikNight(2, t("nights.buildKlinik.17"), 30, parties, r);
  }

  if (n === 3) {
    const look: Look = { ...(player ? familyLook("defne", player) : CAST.defne), hair: "kesik", hairColor: "#141214", glasses: true, makeup: true, mouth: "duz" };
    const defne: Person = { ...P(r, { gender: "k", age: 24 }), look, name: "Deniz Aksel", age: 24, regular: undefined };
    defne.card = makeCard(r, "Deniz Aksel", 24, look);
    defne.items = [t("nights.cast.2"), t("nights.buildKlinik.18"), t("nights.buildKlinik.19")];
    const parties = mix(r, [
      [4, party([defne], [t("nights.GREET1.1"), t("nights.buildKlinik.20"), t("nights.buildKlinik.21")], { story: "defne_kapi", mustRead: true })],
      [8, party([prof()], [t("nights.buildKlinik.22"), t("nights.buildKlinik.23")], { story: "profesor_k3", mustRead: true })],
      [11, party([orhan()], [t("nights.buildKlinik.24"), t("nights.buildKlinik.25"), t("nights.buildKlinik.26")], { story: "orhan_k3", mustRead: true, vip: true })],
    ], 15, o);
    // Defne başkasının üye kartıyla gelir
    const pd = parties.find((p) => p.story === "defne_kapi")!;
    giveMembers(r, parties);
    pd.members[0].member = { name: "Selin Yavuz", photo: randomLook(r, "k", 31), no: "K-4412", untilM: 6, untilY: 2027 };
    const features: Features = { ...ALL, dress: true, member: true };
    return base("klinik", 3, t("nights.buildKlinik.27"), 30, parties, { rules: [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_BL, RULE_KNIFE, RULE_MEMBER, t("nights.buildKlinik.28"), RULE_VIP], features, blacklist: KLINIK_BL(), mentor: "leyla" });
  }

  if (n === 4) {
    const friend = P(r, { gender: "e", age: 44, noId: true, name: "Can Erdoğan", look: { outfit: "ceket", outfitColor: "#1a1d24", glasses: true } });
    const parties = mix(r, [
      [3, party([cast(r, CAST.kerem, "Kerem Tan", 48, { spend: 2400, vibe: 1, items: [t("nights.cast.1"), t("nights.cast.2")] })], [t("nights.buildKlinik.29"), t("nights.buildKlinik.30")])],
      [7, party([prof(), friend], [t("nights.buildKlinik.31"), t("nights.buildKlinik.32"), t("nights.buildKlinik.33")], { story: "agabey_k4", mustRead: true })],
      [11, party([npc.arda(r, {}, ARDA_HAIR.k4), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })], [t("nights.buildKlinik.34"), t("nights.alperenHair.k4")])],
    ], 15, o);
    return klinikNight(4, t("nights.buildKlinik.35"), 30, parties, r);
  }

  if (n === 5) {
    const parties = mix(r, [
      [2, party([npc.nur(r), P(r, { gender: "k", age: 41, look: { outfit: "elbise" } })], [t("nights.buildKlinik.36")])],
      [6, party([prof()], [t("nights.buildKlinik.37"), t("nights.buildKlinik.38"), t("nights.buildKlinik.39")], { story: "profesor_k5", mustRead: true })],
      [10, party([haluk(), orhan()], [t("nights.buildKlinik.40"), t("nights.buildKlinik.41")], { story: "haluk_k5", mustRead: true, vip: true })],
    ], 15, o);
    return klinikNight(5, t("nights.buildKlinik.42"), 30, parties, r);
  }

  // Klinik 6: yılbaşı gecesi
  const nazli = cast(r, { ...CAST.nazli, outfit: "elbise", outfitColor: "#1a1a24", mouth: "duz" }, "Nazlı Aral", 34, { spend: 6000, vibe: 1, items: [t("nights.cast.1"), t("nights.cast.2"), t("nights.buildKlinik.18")] });
  const parties = mix(r, [
    [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "ceket" } })], [t("nights.buildKlinik.43")], { coach: t("nights.buildKlinik.44") })],
    [4, party([nazli], [t("nights.buildKlinik.45"), t("nights.buildKlinik.46")], { story: "nazli_k6", mustRead: true })],
    [8, party([npc.ozan(r), npc.duru(r)], [t("nights.buildKlinik.47")])],
    [12, party([prof()], [t("nights.buildKlinik.48"), t("nights.buildKlinik.49")], { story: "profesor_k6", mustRead: true })],
  ], 15, o);
  return klinikNight(6, t("nights.buildKlinik.50"), 30, parties, r);
}

// ================= EKSTRA VARDİYA =================
export function buildExtra(venue: VenueKey, k: number, name: string): NightConfig {
  resetNames();
  const r = makeRng(k * 31337 + (venue === "loca" ? 9 : venue === "bortie" ? 17 : 3));
  const formal = venue !== "arkasoda";
  const o: FillOpts = { group: true, search: true, risk: 0.22, formal, bribe: 0.35, forged: true, spendMul: venue === "bortie" ? 1.3 : undefined };
  const cameos: Party[] = venue !== "arkasoda"
    ? [
        r.chance(0.5) ? party([npc.nur(r)], [t("nights.buildExtra.1")]) : party([npc.ozan(r), P(r, { gender: "e", age: 27, look: { outfit: "ceket" } })], [t("nights.buildExtra.2")]),
        party([npc.duru(r), P(r, { gender: "k", look: { outfit: "elbise" } })], [t("nights.buildExtra.3")]),
        r.chance(0.4) ? party([npc.arda(r, { drunk: true, look: { ...CAST.arda, drunk: true } })], [t("nights.buildExtra.4")]) : party([npc.arda(r)], [t("nights.buildExtra.5")]),
      ]
    : [
        party([npc.tamer(r)], [t("nights.buildExtra.6")]),
        party([npc.bora(r)], [t("nights.buildExtra.7")]),
        party([npc.can(r, r.int(20, 26))], [r.pick([t("nights.buildExtra.8"), t("nights.buildExtra.9"), t("nights.buildExtra.10")])]),
      ];
  const fixed: [number, Party][] = [
    [0, party([P(r, { gender: "k" }), P(r, { gender: "e" })], [t("nights.GREET1.1")], { coach: t("nights.buildExtra.11", { name }) })],
    [3, cameos[0]],
    [7, cameos[1]],
    [10, cameos[2]],
  ];
  const parties = mix(r, fixed, 14, o);
  const label = t("nights.buildExtra.12", { k });
  if (venue === "loca") return locaNight(0, label, 28, parties, r, { dateLabel: label, extra: true });
  if (venue === "bortie") return bortieNight(0, label, 45, mix(r, fixed, 22, o), r, { extra: { dateLabel: label, extra: true } });
  return base("arkasoda", 0, label, 24, parties, { dateLabel: label, extra: true });
}

export const VENUES: Record<VenueKey, { nights: number; goalKasa: number; goalRep: number; next: string; nextDesc: string; title: string }> = {
  arkasoda: { nights: 6, goalKasa: 232_000, goalRep: 85, next: t("nights.base.1"), nextDesc: t("nights.VENUES.1"), title: t("nights.base.4") },
  loca: { nights: 6, goalKasa: 480_000, goalRep: 85, next: t("nights.base.2"), nextDesc: t("nights.VENUES.2"), title: t("nights.base.1") },
  bortie: { nights: 6, goalKasa: 920_000, goalRep: 85, next: t("nights.base.3"), nextDesc: t("nights.VENUES.3"), title: t("nights.base.2") },
  // son bölüm: hedef yok, yılbaşı gecesiyle hikaye biter
  klinik: { nights: 6, goalKasa: 0, goalRep: 0, next: "", nextDesc: "", title: t("nights.base.3") },
};

export function buildNight(venue: VenueKey, n: number, name: string, extra = 0, flags: Flags = {}, g: Gender = "e", player?: Look): NightConfig {
  // kalabalığın cümleleri: ekstra vardiyalar hikaye gecelerinden sonra sayılır
  const night = extra ? 6 + extra : n;
  const special = !extra && ["arkasoda-5", "loca-3", "bortie-3"].includes(`${venue}-${n}`);
  const quiet = !extra && ((venue === "arkasoda" && n === 1) || (venue === "klinik" && n === 6));
  const mood = special || quiet ? undefined : pickMood(venue, night);
  CH = makeChatter(venue, night, mood);
  const cfg = extra
    ? buildExtra(venue, extra, name)
    : venue === "loca" ? buildLoca(n, name, flags) : venue === "bortie" ? buildBortie(n, name, flags) : venue === "klinik" ? buildKlinik(n, name, flags, player) : buildArka(n, name, flags);
  if (flags.hediye === "kabul" && venue !== "arkasoda") cfg.bribeCatch = 0.1;
  // oyuncu kadınsa komiser Nazlı yerine Mesut gelir
  if (g === "k") {
    const rr = makeRng(n * 7 + 3);
    cfg.parties.forEach((p) =>
      p.members.forEach((x) => {
        if (x.name !== "Nazlı Aral") return;
        x.name = t("nights.buildNight.1");
        x.look = { ...CAST.mesut, outfit: x.look.outfit, outfitColor: x.look.outfitColor, mouth: x.look.mouth };
        if (x.card) x.card = makeCard(rr, "Mesut Aral", x.age, { ...x.look, mouth: "duz" });
        if (x.member) x.member = { ...x.member, name: "Mesut Aral", photo: x.look };
      }),
    );
    cfg.guestList = cfg.guestList.map((gl) => (gl.name === "Nazlı Aral" ? { ...gl, name: "Mesut Aral" } : gl));
  }
  if (mood) cfg.mood = MOODS[mood].label;
  if (!extra && venue === "arkasoda" && n === 3) addVeysel(cfg);
  if (!quiet) addMoment(cfg, night);
  if (!extra) addArcs(cfg, flags);
  // hitaplar oyuncunun cinsiyetine göre
  cfg.parties.forEach((p) => {
    if (p.bribe?.late) p.bribe = { ...p.bribe, late: gtext(p.bribe.late, g) };
    p.lines = p.lines.map((l) => gtext(l, g));
    if (p.bond) p.bond = { ...p.bond, line: gtext(p.bond.line, g) };
    if (p.coach) p.coach = gtext(p.coach, g);
    // konuşan (grubun ilk kişisi) kalabalıkta ortaya geçer ki kimin konuştuğu karışmasın
    const lead = p.members[0];
    if (lead) p.speaker = lead.key;
    if (p.members.length >= 3) {
      const rest = p.members.slice(1);
      const mid = Math.floor(p.members.length / 2);
      p.members = [...rest.slice(0, mid), lead, ...rest.slice(mid)];
    }
  });
  // sıra sabrı: oyunun ilk gecesi hariç her gece
  cfg.patience = !(venue === "arkasoda" && n === 1 && !extra);
  if (!extra) addSpecial(cfg);
  if (!extra) addDocClues(cfg);
  if (!extra) addKlinikGuests(cfg);
  if (!extra) addTalkers(cfg);
  addComeback(cfg, night);
  return cfg;
}

// sıradan, kalabalıktan bir grup (hikaye, VIP, müdavim, öğretici not, belge ipucu yok)
const crowdOnly = (p: Party) => !p.story && !p.vip && !p.mustRead && !p.coach && !p.listed && !p.visit && !p.beats && !p.after && !p.members.some((m) => m.regular || m.mem || m.clueOn);

// Arka Soda 3: arkadaş grubundaki Veysel içeri alınırken vazgeçip gider (tek seferlik, oyuna etkisi yok)
function addVeysel(cfg: NightConfig) {
  const i = cfg.parties.findIndex((p, k) => k >= 4 && k < cfg.parties.length - 3 && crowdOnly(p) && !p.bribe);
  if (i < 0) return;
  const r = makeRng(1453);
  const veysel = P(r, { gender: "e", age: 31, name: "Veysel Deniz Ekmen", look: { mouth: "gulus", glasses: true } });
  veysel.leaves = t("nights.veysel.leave");
  const p = party([P(r, { gender: "k", age: 29 }), veysel, P(r, { gender: "e", age: 30 })], [t("nights.veysel.greet")]);
  cfg.parties[i] = p;
}

// Kapı önü anı: gecelerin yaklaşık yarısında bir kez, oyuna etkisi yok
function addMoment(cfg: NightConfig, night: number) {
  const r = makeRng(night * 7349 + cfg.venue.length * 131);
  if (r.next() >= 0.5) return;
  const n = cfg.parties.length;
  const at = r.int(Math.floor(n * 0.25), Math.floor(n * 0.75));
  const p = cfg.parties[at];
  if (!p || p.story || p.mustRead) return;
  cfg.moment = { at, text: CH.line("moment") };
}

// Geri dönen misafir: yaklaşık üç gecede bir, geri çevrilen biri birkaç misafir sonra düzelmiş ya da düzelmiş gibi gelir.
// Kurallar aynı: yeni hali yine belgeden kontrol edilir.
function addComeback(cfg: NightConfig, night: number) {
  const r = makeRng(night * 5381 + cfg.venue.length * 17);
  if (r.next() >= 0.35) return;
  const n = cfg.parties.length;
  const formal = !!cfg.features.dress;
  for (let i = 1; i < n - 4; i++) {
    const p = cfg.parties[i];
    if (!crowdOnly(p) || p.members.length !== 1 || p.bribe) continue;
    const m = p.members[0];
    let back: Person | null = null;
    let line = "";
    if (!m.card && !m.fakeId) {
      // kimliği getirdi: yarısında kendi kimliği, yarısında başkasınınki
      const fake = r.chance(0.5);
      const age = Math.max(19, m.age);
      const card = fake ? makeCard(r, randomName(r, m.look.gender), age + r.int(1, 4), randomLook(r, m.look.gender, age, { skin: m.look.skin, nose: (m.look.nose + 2) % 5 })) : makeCard(r, m.name, m.age, { ...m.look, drunk: false, mouth: "duz" });
      back = { ...m, card, fakeId: fake };
      line = r.pick(backLines.noid);
    } else if (m.drunk) {
      const sober = r.chance(0.5);
      back = { ...m, drunk: !sober, look: { ...m.look, drunk: !sober } };
      line = r.pick(backLines.drunk);
    } else if (formal && (m.look.outfit === "kapusonlu" || m.look.outfit === "tisort")) {
      const fixed = r.chance(0.5);
      back = { ...m, look: { ...m.look, outfit: fixed ? "ceket" : m.look.outfit } };
      line = fixed ? backLines.dressFixed : backLines.dressSame;
    } else if (m.card && !m.fakeId && !m.forged && m.age < 18) {
      const age = r.int(21, 25);
      const other = randomLook(r, m.look.gender, age, { skin: m.look.skin, nose: (m.look.nose + 2) % 5, brows: (m.look.brows + 1) % 4, young: false });
      back = { ...m, card: makeCard(r, randomName(r, m.look.gender), age, other), fakeId: true };
      line = backLines.young;
    }
    if (!back) continue;
    back.key = m.key + "b";
    const cb = party([back], [line]);
    cb.lineBy = [back.key];
    cb.speaker = back.key;
    p.comeback = cb;
    return;
  }
}

// Bu geceye özel tek kural: ertesi gece kalkar, kurallar birikmez
function addSpecial(cfg: NightConfig) {
  const key = `${cfg.venue}-${cfg.n}`;
  if (key === "arkasoda-5") {
    cfg.features = { ...cfg.features, noCap: true };
    cfg.special = t("nights.special.cap");
    // birkaç sıradan misafir şapkayla gelir (rastgele sayı kullanılmaz, kalabalık aynı kalır)
    cfg.parties.forEach((p, i) => {
      const m = p.members[0];
      if (i % 4 === 1 && !p.story && !p.vip && !p.beats && m && !m.regular) m.look = { ...m.look, cap: true };
    });
  } else if (key === "loca-3") {
    cfg.listFrom = 60;
    cfg.special = t("nights.special.list");
    // kâğıttaki 01:00 maddesi bu gece kalkar, yerine en üstteki gece yarısı kuralı geçer
    cfg.rules = cfg.rules.filter((x) => x !== RULE_LIST);
  } else if (key === "bortie-3") {
    cfg.features = { ...cfg.features, minAge: 25 };
    cfg.special = t("nights.special.age");
    cfg.rules = cfg.rules.filter((x) => x !== RULES_BASE[2] && x !== RULE_21);
  }
  if (!cfg.special) return;
  cfg.rules = [cfg.special, ...cfg.rules];
  const first = cfg.parties[0];
  if (first) first.coach = first.coach ? `${t("nights.special.coach", { rule: cfg.special })} ${first.coach}` : t("nights.special.coach", { rule: cfg.special });
}

// Belgede fark edilince deftere düşen ipuçları ve bunların hikayedeki karşılığı (bayrak)
export const DOC_CLUES: Record<string, [string, string]> = {
  ip_telefon: ["telefon", "gordu"], // Arka Soda 5: Defne'yi soran adamın üç telefonu
  ip_bayrak: ["bayrak", "gordu"], // Loca 4: Orhan masayı Haluk'un şirketi adına ayırtmış
  ip_aksel: ["aksel", "gordu"], // Bortie 2: Deniz Aksel adına bilet
  ip_selim: ["selim", "gordu"], // Klinik 2: Selim'in kurucu üye kartı
  ip_dolma: ["kalem", "gordu"], // Bortie 1: Ağabey'in üstündeki dolma kalem
  ip_onal: ["onal", "gordu"], // Bortie 4: otopark gecesi kapıdan geçen Leyla Önal
  ip_dogum: ["dogum", "gordu"], // Klinik 3: Deniz Aksel kimliğinde Defne'nin doğum günü
  ip_erdogan: ["erdogan", "gordu"], // Klinik 4: Ağabey'in arkadaşı Can Erdoğan
};

// belge ipuçları için sabit kimlik (rastgele sırayı değiştirmez)
const fixedCard = (name: string, birth: string, idNo: string, photo: Look): IdCard => {
  const [, mm, yy] = birth.split(".").map(Number);
  return { name, birth, birthYear: yy, birthMonth: mm, idNo, photo };
};

// sıradan, değiştirilebilir bir grup: hikaye, VIP, müdavim, rüşvet ya da öğretici not yok
const plain = (p: Party) => !p.story && !p.vip && !p.mustRead && !p.bribe && !p.coach && !p.visit && !p.beats && !p.members.some((m) => m.regular || m.mem);

function addDocClues(cfg: NightConfig) {
  const key = `${cfg.venue}-${cfg.n}`;
  if (key === "arkasoda-5") {
    const suit = cfg.parties.find((p) => p.story === "takim")?.members[0];
    if (suit) suit.clueOn = { field: "item", clue: "ip_telefon", item: suit.items[2] };
  } else if (key === "loca-4") {
    cfg.guestList = [...cfg.guestList, { name: t("nights.clue.bayrak"), count: 2, clue: "ip_bayrak" }].sort((a, b) => a.name.localeCompare(b.name, "tr"));
  } else if (key === "bortie-2") {
    const r = makeRng(2026);
    const i = cfg.parties.findIndex((p, k) => k >= 5 && plain(p));
    if (i < 0) return;
    const girl = P(r, { gender: "k", age: 23 });
    girl.ticket = { name: "Deniz Aksel", no: "B48213" };
    girl.clueOn = { field: "ticket", clue: "ip_aksel" };
    const p = party([girl], [t("nights.clue.aksel")]);
    p.lineBy = [girl.key];
    cfg.parties[i] = p;
  } else if (key === "bortie-1") {
    const ag = cfg.parties.find((p) => p.story === "profesor_b1")?.members[0];
    const pen = ag?.items.find((x) => x === t("nights.npc.1"));
    if (ag && pen) ag.clueOn = { field: "item", clue: "ip_dolma", item: pen };
  } else if (key === "bortie-4") {
    // otopark gecesi: Klinik'in müdürü sıradan, temiz bir misafir gibi geçer
    const i = slot(cfg, 0.6, 0.9);
    if (i < 0) return;
    const r = makeRng(4404);
    // kasa değişmesin: yerine geçtiği grubun harcaması kadar harcar
    const spend = cfg.parties[i].members.reduce((a, m) => a + m.spend, 0);
    const leyla = cast(r, CAST.leyla, "Leyla Önal", 38, { spend: cfg.parties[i].members.length > 1 ? Math.round(spend / 2) : spend, vibe: 1, items: [t("nights.cast.1"), t("nights.cast.2")] });
    leyla.ticket = { name: "Leyla Önal", no: "B51907" };
    leyla.clueOn = { field: "name", clue: "ip_onal" };
    // yanında sessiz bir adam: gruptaki kişi sayısı da aynı kalsın
    const old = cfg.parties[i].members;
    const extraMen = old.slice(1).map((_, k) => {
      const nm = randomName(r, "e");
      const m = cast(r, randomLook(r, "e", 40 + k, { outfit: "ceket", outfitColor: "#16161c" }), nm, 40 + k, { spend: Math.round(spend / (2 * (old.length - 1))), vibe: 0, items: [t("nights.cast.1")] });
      m.ticket = { name: nm, no: `B5190${8 + k}` };
      return m;
    });
    const p = party([leyla, ...extraMen], [t("nights.clue.onal")]);
    p.lineBy = [leyla.key];
    cfg.parties[i] = p;
  } else if (key === "klinik-3") {
    const d = cfg.parties.find((p) => p.story === "defne_kapi")?.members[0];
    if (d?.card) {
      d.card = { ...d.card, birth: `29.10.${d.card.birthYear}`, birthMonth: 10 };
      d.clueOn = { field: "birth", clue: "ip_dogum" };
    }
  } else if (key === "klinik-4") {
    const can = cfg.parties.find((p) => p.story === "agabey_k4")?.members.find((m) => m.name === "Can Erdoğan");
    if (can) {
      can.card = fixedCard("Can Erdoğan", "03.04.1982", "38472915604", can.look);
      can.member = null; // "Kartı yok, üye de değil"
      can.clueOn = { field: "name", clue: "ip_erdogan" };
    }
  } else if (key === "klinik-2") {
    const selim = cfg.parties.flatMap((p) => p.members).find((m) => m.name === "Selim Gür");
    if (selim) {
      selim.member = { name: "Selim Gür", photo: selim.card?.photo ?? selim.look, no: "K-0003", untilM: 12, untilY: 2030, founder: true };
      selim.clueOn = { field: "member", clue: "ip_selim" };
    }
  }
}

// ================= KLİNİK'İN ÜNLÜ MİSAFİRLERİ =================
// Olayları yok, sadece kendilerini anlatırlar. Temiz bir kalabalık grubunun yerine geçerler;
// kişi sayısı ve harcama aynı kalır (yanlarına sessiz eşlik eden gelir), kurallara uyarlar.
// soyadları sabit: kalabalığın ad listesi değişse de ünlüler aynı kalır
const KLINIK_SUR = { ajda: "Arslan", ali: "Yıldız" };

// üye kartı dahil tüm kurallara uyan, adı hikayede geçmeyen, yerine başkası konmamış sıradan bir grup
const STORY_NAMES = ["Kerem Tan", "Haluk Bayrak", "Orhan Sezer", "Selim Gür", "Öner Tüter", "Nazlı Aral", "Mesut Aral", "Leyla Önal", "Can Erdoğan", "Murat Kaya", "Ayhan Vural"];
// lead: yerine geçecek kişinin cinsiyeti; grupta o cinsiyetten biri olmalı ki gecenin kadın erkek dengesi değişmesin
function cleanSlot(cfg: NightConfig, from: number, to: number, lead: Gender, solo = false) {
  const n = cfg.parties.length;
  const ok = (q: Party) =>
    cleanCrowd(q, cfg) && q.members.some((m) => m.look.gender === lead) && !q.members.some((m) => m.title || STORY_NAMES.includes(m.name) || issuesOf(m, cfg).length > 0);
  const lo = Math.floor(n * from), hi = Math.min(n, Math.ceil(n * to));
  if (solo) for (let k = lo; k < hi; k++) if (cfg.parties[k].members.length === 1 && ok(cfg.parties[k])) return k;
  for (let k = lo; k < hi; k++) if (ok(cfg.parties[k])) return k;
  return -1;
}

// yerine geçilen grubun geri kalanının cinsiyetleri (bir kişi, lead cinsiyetinden, çıkarılır)
function restGenders(old: Person[], lead: Gender): Gender[] {
  const gs = old.map((m) => m.look.gender);
  gs.splice(gs.indexOf(lead), 1);
  return gs;
}

function addKlinikGuests(cfg: NightConfig) {
  if (cfg.venue !== "klinik") return;
  const plan: Record<number, ["hakan" | "ajda" | "ali", number, number, string[]]> = {
    1: ["hakan", 0.35, 0.7, [t("nights.klinikVip.hakan.1"), t("nights.klinikVip.hakan.2")]],
    2: ["ajda", 0.3, 0.65, [t("nights.klinikVip.ajda.1"), t("nights.klinikVip.ajda.2")]],
    3: ["ali", 0.2, 0.95, [t("nights.klinikVip.ali.1"), t("nights.klinikVip.ali.4")]],
    4: ["ajda", 0.2, 0.5, [t("nights.klinikVip.ajda.3"), t("nights.klinikVip.ajda.4")]],
    5: ["hakan", 0.4, 0.75, [t("nights.klinikVip.hakan.3"), t("nights.klinikVip.hakan.4")]],
    6: ["ali", 0.3, 0.6, [t("nights.klinikVip.ali.2"), t("nights.klinikVip.ali.3")]],
  };
  const TITLE = { hakan: t("nights.klinikVip.title.hakan"), ajda: t("nights.klinikVip.title.ajda"), ali: t("nights.klinikVip.title.ali") };
  const p = plan[cfg.n];
  if (!p) return;
  const [who, from, to, lines] = p;
  // üye kartı dahil tüm kurallara uyan, adı hikayede geçmeyen sıradan bir grup
  const leadG: Gender = who === "ajda" ? "k" : "e";
  const i = cleanSlot(cfg, from, to, leadG);
  if (i < 0) return;
  const r = makeRng(cfg.n * 811 + who.length);
  const old = cfg.parties[i].members;
  const spend = old.reduce((a, m) => a + m.spend, 0);
  const share = old.length > 1 ? Math.round(spend / 2) : spend;
  const name = who === "hakan" ? "Hakan Ünal" : who === "ajda" ? `Ajda ${KLINIK_SUR.ajda}` : `Ali ${KLINIK_SUR.ali}`;
  const age = who === "hakan" ? 28 : who === "ajda" ? 57 : 54;
  const lead = cast(r, CAST[who], name, age, { spend: share, vibe: 2, items: [t("nights.cast.1"), t("nights.cast.2")] });
  lead.member = { name, photo: lead.card?.photo ?? lead.look, no: `K-${2000 + cfg.n * 37 + who.length}`, untilM: 12, untilY: 2028 };
  lead.title = TITLE[who];
  // eşlik edenler: yerine geçtikleri grubun cinsiyetleriyle (gecenin kadın erkek dengesi aynı kalır)
  const extra = restGenders(old, leadG).map((g, k) => {
    const a = who === "ajda" ? 31 + k : 27 + k;
    const nm = randomName(r, g);
    const m = cast(r, randomLook(r, g, a, { outfit: g === "k" ? "elbise" : "ceket", cap: false }), nm, a, { spend: Math.round((spend - share) / (old.length - 1)), vibe: 1, items: [t("nights.cast.1")] });
    m.member = { name: nm, photo: m.card?.photo ?? m.look, no: `K-${3100 + cfg.n * 41 + k}`, untilM: 12, untilY: 2028 };
    return m;
  });
  const party0 = party([lead, ...extra], lines);
  party0.lineBy = lines.map(() => lead.key);
  cfg.parties[i] = party0;
}

// ================= SOHBETÇİ MİSAFİRLER =================
// Olaysız, kurallara uyan, sadece konuşan iki kişi. Kalabalıktan temiz bir grubun yerine aynı kişi sayısı ve harcamayla gelirler.
// Klinik 2: Murat Kaya muhabbet açmaya çalışır, sonunda Salı halı sahaya çağırır.
// Bortie 2: eski kapıcı Ayhan Vural uzun uzun kapıcılık anlatır (her satır tıklanır).
function addTalkers(cfg: NightConfig) {
  const plan: Record<string, { who: "murat" | "ayhan"; name: string; age: number; from: number; to: number; lines: string[]; coach?: string; coachElse?: { who: string; text: string } }> = {
    "klinik-2": {
      who: "murat", name: "Murat Kaya", age: 39, from: 0.4, to: 0.95,
      lines: [t("nights.talk.murat.1"), t("nights.talk.murat.2"), t("nights.talk.murat.3"), t("nights.talk.murat.4"), t("nights.talk.murat.5"), t("nights.talk.murat.6")],
    },
    "bortie-2": {
      who: "ayhan", name: "Ayhan Vural", age: 61, from: 0.25, to: 0.75,
      lines: [
        t("nights.talk.ayhan.1"), t("nights.talk.ayhan.2"), t("nights.talk.ayhan.3"), t("nights.talk.ayhan.4"), t("nights.talk.ayhan.5"),
        t("nights.talk.ayhan.6"), t("nights.talk.ayhan.7"), t("nights.talk.ayhan.8"), t("nights.talk.ayhan.9"), t("nights.talk.ayhan.10"),
        t("nights.talk.ayhan.11"), t("nights.talk.ayhan.12"), t("nights.talk.ayhan.13"), t("nights.talk.ayhan.14"),
      ],
      coach: t("nights.talk.ayhan.coach"),
      coachElse: { who: "kerem", text: t("nights.talk.ayhan.coachElse") },
    },
  };
  const p = plan[`${cfg.venue}-${cfg.n}`];
  if (!p) return;
  const i = cleanSlot(cfg, p.from, p.to, "e", true);
  if (i < 0) return;
  const r = makeRng(cfg.n * 977 + p.name.length * 13);
  const old = cfg.parties[i].members;
  const spend = old.reduce((a, m) => a + m.spend, 0);
  const share = old.length > 1 ? Math.round(spend / 2) : spend;
  const lead = cast(r, CAST[p.who], p.name, p.age, { spend: share, vibe: 2, items: [t("nights.cast.1"), t("nights.cast.2")] });
  // yanındakiler, yerine geçtikleri grubun cinsiyetleriyle (gecenin kadın erkek dengesi aynı kalır)
  const extra = restGenders(old, "e").map((g, k) => {
    const a = p.who === "ayhan" ? 55 + k : 33 + k;
    return cast(r, randomLook(r, g, a, { outfit: g === "k" ? "elbise" : "ceket", cap: false }), randomName(r, g), a, { spend: Math.round((spend - share) / (old.length - 1)), vibe: 1, items: [t("nights.cast.1")] });
  });
  const all = [lead, ...extra];
  for (const m of all) {
    if (cfg.features.member) m.member = { name: m.name, photo: m.card?.photo ?? m.look, no: `K-${4200 + cfg.n * 53 + all.indexOf(m)}`, untilM: 12, untilY: 2028 };
    if (cfg.features.ticket) m.ticket = { name: m.card?.name ?? m.name, no: `B${r.int(10000, 99999)}` };
  }
  const party0 = party(all, p.lines, { mustRead: true, coach: p.coach, coachElse: p.coachElse });
  party0.lineBy = p.lines.map(() => lead.key);
  cfg.parties[i] = party0;
}

// ================= NPC YOLLARI =================
// Müdavimlerin gece gece ilerleyen küçük hikayeleri (gece başına en fazla bir yeni an).
// Yeni misafirler kuralları açık, temiz kişilerdir; yerlerine geçtikleri kalabalık grubu da temizdir, zorluk değişmez.
// Sadece uğrayan (visit) kişi hangi kararda olursa olsun girmez ve sayılmaz.

// kurallara göre sorunsuz, sıradan bir kalabalık grubu
function cleanCrowd(p: Party, cfg: NightConfig) {
  if (p.story || p.vip || p.mustRead || p.coach || p.visit || p.beats || p.after || p.bribe || p.claim || p.comeback) return false;
  if (p.members.some((m) => m.regular || m.mem || m.clueOn)) return false;
  const f = cfg.features;
  // liste gecelerinde sadece listedeki grup her saatte temizdir
  if (f.list && !p.listed) return false;
  return p.members.every((m) =>
    !!m.card && !m.fakeId && !m.forged && !m.drunk && !m.weapon && !m.blacklisted && m.age >= (f.minAge ?? 18) &&
    !(f.dress && (m.look.outfit === "kapusonlu" || m.look.outfit === "tisort")) && !(f.noCap && m.look.cap) &&
    !(f.ticket && (!m.ticket || m.ticket.name !== m.card.name)),
  );
}

// [from, to) oranları arasında yerine geçilebilecek ilk temiz grup
function slot(cfg: NightConfig, from: number, to: number, not: number[] = []) {
  const n = cfg.parties.length;
  for (let i = Math.floor(n * from); i < Math.min(n, Math.ceil(n * to)); i++) if (!not.includes(i) && cleanCrowd(cfg.parties[i], cfg)) return i;
  return -1;
}

// kapı önü anı: hikaye misafirinden sonra düşmez
function momentAt(cfg: NightConfig, text: string, beat: [string, string]) {
  const n = cfg.parties.length;
  for (let i = Math.floor(n * 0.35); i < Math.floor(n * 0.8); i++) {
    const p = cfg.parties[i];
    if (!p.story && !p.mustRead && !p.vip && !p.visit) {
      cfg.moment = { at: i, text, beat };
      return;
    }
  }
}

const speak = (p: Party, by: (Person | undefined)[]) => {
  p.lineBy = by.map((m) => m?.key);
  p.speaker = by[0]?.key;
  return p;
};
const findReg = (cfg: NightConfig, reg: string) => cfg.parties.find((p) => p.members.some((m) => m.regular === reg));

function addArcs(cfg: NightConfig, flags: Flags) {
  const key = `${cfg.venue}-${cfg.n}`;
  const r = makeRng(cfg.n * 4099 + cfg.venue.length * 613);
  const selin = (look: Partial<Look> = {}) => cast(r, { ...CAST.selin, ...look }, "Selin Akın", 28, { mem: "selin", vibe: 2 });
  const mert = (look: Partial<Look> = {}) => cast(r, { ...CAST.mert, ...look }, "Mert Yalçın", 30, { mem: "mert", vibe: 2 });
  const nurLine = (p: Party | undefined, line: string, beat: string) => {
    if (!p) return;
    const silent = everRejected(flags, "nur");
    p.lines = [...p.lines, silent ? t("arcs.nur.silent") : line];
    p.beats = [["nur", silent ? "sus" : beat]];
  };

  if (key === "arkasoda-2") momentAt(cfg, t("arcs.hasan.a2"), ["hasan", "a2"]);
  else if (key === "arkasoda-4") momentAt(cfg, t("arcs.hasan.a4"), ["hasan", "a4"]);
  else if (key === "arkasoda-5") {
    // hep son dakika gelen çift (şapka kuralının şapkalı misafirlerinin yerine geçmez)
    const n = cfg.parties.length;
    const i = slot(cfg, 0.7, 1, [...Array(n).keys()].filter((k) => k % 4 === 1));
    if (i >= 0) {
      const s = selin({ outfit: "tisort", outfitColor: "#2f6f8f" });
      const m = mert();
      cfg.parties[i] = speak(party([m, s], [t("arcs.selin.a5.1"), t("arcs.selin.a5.2")], { beats: [["selin", "a5"]] }), [m, s]);
    }
  } else if (key === "arkasoda-6") {
    // Cem içeri alınmazsa arkadaşıyla karşıdan dinler; Kaan Arka Soda'nın el değiştirdiğini anlatır
    const p = cfg.parties.find((x) => x.members.some((m) => m.mem === "can"));
    const cem = p?.members.find((m) => m.mem === "can");
    if (p && cem) p.after = { key: cem.key, out: { text: t("arcs.cem.a6out"), say: true, beat: ["can", "a6"] } };
    momentAt(cfg, t("arcs.kaan.a6"), ["bora", "a6"]);
  } else if (key === "loca-2") momentAt(cfg, t("arcs.volkan.l2"), ["volkan", "l2"]);
  else if (key === "loca-4") {
    const i = slot(cfg, 0.7, 1);
    if (i >= 0) {
      const s = selin();
      const m = mert();
      cfg.parties[i] = speak(party([s, m], [t("arcs.selin.l4.1"), t("arcs.selin.l4.2")], { beats: [["selin", "l4"]], listed: true }), [s, m]);
      cfg.guestList = [...cfg.guestList, { name: "Selin Akın", count: 2 }].sort((a, b) => a.name.localeCompare(b.name, "tr"));
    }
  } else if (key === "loca-5") {
    nurLine(findReg(cfg, "nur"), t("arcs.nur.l5"), "l5");
    // Volkan uğrar: Mavi kapandı
    const i = slot(cfg, 0.3, 0.7);
    if (i >= 0) {
      const v = cast(r, CAST.volkan, "Volkan Sarı", 35, { mem: "volkan", vibe: 1 });
      cfg.parties[i] = speak(party([v], [t("arcs.volkan.l5.1"), t("arcs.volkan.l5.2")], { visit: t("arcs.volkan.l5.bye"), beats: [["volkan", "l5"]] }), [v]);
    }
  } else if (key === "bortie-1") {
    // ayrılmışlar: ayrı ayrı gelirler, biri diğerini sormaz
    const i = slot(cfg, 0.3, 0.55);
    const j = i >= 0 ? slot(cfg, (i + 3) / cfg.parties.length, 0.9, [i]) : -1;
    if (i >= 0 && j >= 0) {
      const s = selin();
      const m = mert({ outfit: "ceket", outfitColor: "#2a2a33" });
      cfg.parties[i] = speak(party([s], [t("arcs.selin.b1")], { beats: [["selin", "b1"]] }), [s]);
      cfg.parties[j] = speak(party([m], [t("arcs.mert.b1")], { beats: [["selin", "b1"]] }), [m]);
    }
  } else if (key === "bortie-3") {
    const oz = findReg(cfg, "ozan");
    const o = oz?.members.find((m) => m.regular === "ozan");
    if (oz && o) oz.after = { key: o.key, in: { text: t("arcs.ozan.b3in"), beat: ["ozan", "b3"] }, out: { text: t("arcs.ozan.b3out"), beat: ["ozan", "b3"] } };
    // Alperen sakat: koltuk değneğiyle
    const i = slot(cfg, 0.15, 0.4);
    if (i >= 0) {
      const a = npc.arda(r, {}, ARDA_HAIR.b3);
      const before = flags.m_arda_loca4;
      const lines = [t("arcs.alperen.b3.1"), ...(before === "al" ? [t("arcs.alperen.b3.al")] : before === "ret" ? [t("arcs.alperen.b3.ret")] : []), t("nights.alperenHair.b3")];
      cfg.parties[i] = speak(party([a], lines, { beats: [["arda", "b3"]] }), lines.map(() => a));
    }
  } else if (key === "bortie-5") {
    // Tamer taksiyle müşteri getirir, girmez
    const i = slot(cfg, 0.35, 0.7);
    if (i >= 0) {
      const tm = npc.tamer(r);
      const before = flags.m_tamer_loca4;
      const lines = [t("arcs.tamer.b5.1"), t("arcs.tamer.b5.2"), ...(before === "ret" ? [t("arcs.tamer.b5.ret")] : before === "al" ? [t("arcs.tamer.b5.al")] : [])];
      cfg.parties[i] = speak(party([tm], lines, { visit: t("arcs.tamer.b5.bye"), beats: [["tamer", "b5"]] }), lines.map(() => tm));
    }
  } else if (key === "bortie-6") {
    // Cem bugün 18: kendi kimliği ve biletiyle Kaan'ın grubunda
    const i = slot(cfg, 0.3, 0.6);
    if (i >= 0) {
      const look: Look = { ...CAST.can, outfit: "gomlek", outfitColor: "#2a2a33", mouth: "gulus" };
      const card = makeCard(r, "Cem Delik", 18, { ...look, mouth: "duz" });
      const cem: Person = { ...cast(r, look, "Cem Delik", 18, { mem: "can", vibe: 2 }), card: { ...card, birth: "17.12.2008", birthYear: 2008, birthMonth: 12 } };
      const kaan = npc.bora(r);
      const deniz = P(r, { gender: "k", age: 24, name: "Deniz Yüksel", look: { outfit: "elbise" } });
      [cem, kaan, deniz].forEach((m) => (m.ticket = { name: m.card!.name, no: `B${r.int(10000, 99999)}` }));
      const cemExtra = everAdmitted(flags, "can") ? [t("arcs.cem.b6.al")] : everRejected(flags, "can") ? [t("arcs.cem.b6.ret")] : [];
      const lines = [t("arcs.cem.b6.1"), ...cemExtra, everRejected(flags, "bora") ? t("arcs.kaan.b6.ret") : t("arcs.kaan.b6")];
      cfg.parties[i] = speak(party([cem, kaan, deniz], lines, { beats: [["can", "b6"], ["bora", "b6"]] }), [cem, ...cemExtra.map(() => cem), kaan]);
    }
  } else if (key === "klinik-1") {
    nurLine(findReg(cfg, "nur"), t("arcs.nur.k1"), "k1");
    momentAt(cfg, t("arcs.sevgi.k1"), ["sevgi", "k1"]);
  } else if (key === "klinik-2") {
    const d = findReg(cfg, "duru");
    if (d) {
      d.lines = [...d.lines, t("arcs.duru.k2")];
      d.beats = [["duru", "k2"]];
    }
  } else if (key === "klinik-5") momentAt(cfg, t("arcs.volkan.k5"), ["volkan", "k5"]);
  else if (key === "klinik-6") {
    const p = cfg.parties.find((x) => x.members.some((m) => m.regular === "ozan") && x.members.some((m) => m.regular === "duru"));
    const o = p?.members.find((m) => m.regular === "ozan");
    if (p && o) p.after = { key: o.key, in: { text: t("arcs.ozan.k6in"), beat: ["ozan", "k6"] } };
  }
}
