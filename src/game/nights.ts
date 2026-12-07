import { m } from "./money";
import { makeRng, type Rng } from "./rng";
import { makePerson, makeCard, randomLook, randomName, type PersonOpts } from "./people";
import { CAST, familyLook } from "./cast";
import type { NightConfig, Party, Person, Look, VenueKey, BlackEntry, Features, Outfit, Gender, MemberCard } from "./types";
import { gtext } from "./gender";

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
    items: ["Cüzdan", "Telefon", "Anahtar"],
    weapon: false,
    spend: 700,
    vibe: 2,
    ...extra,
  };
}

// ---------------- kalıcı NPC'ler ----------------
const npc = {
  tamer: (r: Rng, extra: Partial<Person> = {}) => cast(r, CAST.tamer, "Tamer Koç", 44, { regular: "tamer", tip: 200, spend: 900, ...extra }),
  prof: (r: Rng, extra: Partial<Person> = {}) =>
    cast(r, CAST.profesor, "Öner Tüter", 41, { regular: "profesor", spend: 1200, vibe: 2, items: ["Cüzdan", "Dolma kalem", "Termos bardak"], ...extra }),
  bora: (r: Rng) => cast(r, CAST.bora, "Kaan Erdem", 29, { regular: "bora", spend: 300, vibe: 2, items: ["Gitar penası", "Telefon", "Kablo"] }),
  can: (r: Rng, fakeAge: number) => {
    const p = makePerson(r, "can" + uid++, { gender: "e", age: 17, fakeId: true, fakeAge, look: CAST.can, name: "Can Demir" });
    p.look = { ...CAST.can };
    return p;
  },
  nur: (r: Rng) => cast(r, CAST.nur, "Nur Erdem", 71, { regular: "nur", tip: 1000, spend: 2400, vibe: 2, items: ["Cüzdan", "Yelpaze", "İnci kolye kutusu"] }),
  duru: (r: Rng, extra: Partial<Person> = {}) => cast(r, CAST.duru, "Duru Aksoy", 23, { regular: "duru", spend: 1800, vibe: 2, items: ["Telefon", "Halka ışık", "Ruj"], ...extra }),
  ozan: (r: Rng, extra: Partial<Person> = {}) =>
    cast(r, CAST.ozan, "Ozan Dehmen", 27, { regular: "ozan", tip: 500, spend: 2500, vibe: 2, items: ["Cüzdan", "Güneş gözlüğü kılıfı", "Araç anahtarı", "Vape"], ...extra }),
  arda: (r: Rng, extra: Partial<Person> = {}) => cast(r, CAST.arda, "Arda Kurt", 26, { regular: "arda", tip: 600, spend: 3000, vibe: 2, items: ["Cüzdan", "Telefon", "Araba anahtarı"], ...extra }),
};

// ---------------- rastgele kalabalık ----------------
const GREET1 = ["İyi akşamlar.", "Selam, tek kişiyim.", "Bu gece kim çalıyor?", "Selam {abi}. İçeride arkadaşlar var.", "Girebilir miyim?", "Kuyruk bu kadar mı uzun?", "Merhaba. Biri beni bekliyor içeride."];
const GREETN = ["Selam, {n} kişiyiz.", "{n} kişiyiz, girebilir miyiz?", "Merhaba, biz {n} kişiyiz.", "İçeride masamız var, {n} kişiyiz.", "Biz hep geliyoruz aslında. {n} kişiyiz."];
const DRUNK = ["{Abiiii}... bi bira daha içip çıkcam...", "Hiç sarhoş değilim, sadece mutluyum!", "Kapı neden dönüyor {abi}?", "Bir tek daha içeceğim, söz."];
const YOUNG = ["{Abi} ben 18'im ya.", "Annem biliyor geldiğimi, sorun yok.", "Kimliğim burada, bak."];
const NOID = ["Kimliğimi evde unuttum. Yüzüme bak, büyüğüm!", "Çantam arabada kaldı, kimlik içinde.", "Kimlik mi? Hiç yanımda taşımam."];
// evli çiftlerde soyadı aynı olur (kimlik de)
function wed(husband: Person, wife: Person, first?: string): Person {
  const sur = husband.name.split(" ").slice(1).join(" ");
  const nn = `${first ?? wife.name.split(" ")[0]} ${sur}`;
  wife.name = nn;
  if (wife.card && !wife.fakeId) wife.card = { ...wife.card, name: nn };
  return wife;
}

const COUPLE_BOND = ["Sevgilim girmiyorsa ben de girmem.", "O yoksa ben de yokum, kusura bakma."];
export const FRIEND_BOND = ["Arkadaşım yoksa ben de yokum.", "Birlikte geldik, ayrı girmem.", "Birimizi almıyorsan ben de girmem."];
// sadece grubundan bir tek o içeri alınınca söylenir
export const ALONE_LINE = "Tek başıma içeride ne yapayım?";
const NUM = ["", "bir", "iki", "üç", "dört"];

interface FillOpts { group: boolean; search: boolean; risk: number; formal?: boolean; bribe?: number; forged?: boolean; spendMul?: number }

const BRIBE_LINES = ["{Abi}, şunu cebine koy. Aramızda kalsın.", "Bak, bu senin. Kimse görmedi.", "Hadi ama, bunu da al, mesele kapansın.", "Cebine bir şey bırakayım, sen de görmemiş ol."];

function filler(r: Rng, o: FillOpts): Party {
  const x = r.next();
  const size = x < 0.35 ? 1 : x < 0.75 ? 2 : x < 0.92 ? 3 : 4;
  const members: Person[] = [];
  let line = "";
  let lineKey = "";
  for (let i = 0; i < size; i++) {
    const gender = size === 2 && i === 1 && r.chance(0.65) ? (members[0].look.gender === "k" ? "e" : "k") : r.chance(0.5) ? "k" : "e";
    if (r.chance(o.risk)) {
      const kinds = ["sarhos", "resit", "kimliksiz", "sahte", ...(o.search ? ["bicak"] : [])];
      const k = r.pick(kinds);
      if (k === "sarhos") { members.push(P(r, { gender, age: r.int(22, 45), drunk: true })); if (!line) { line = r.pick(DRUNK); lineKey = members[members.length - 1].key; } }
      else if (k === "resit") { members.push(P(r, { gender, age: r.int(15, 17), look: { young: true } })); if (!line) { line = r.pick(YOUNG); lineKey = members[members.length - 1].key; } }
      else if (k === "kimliksiz") { members.push(P(r, { gender, age: r.int(20, 35), noId: true })); if (!line) { line = r.pick(NOID); lineKey = members[members.length - 1].key; } }
      else if (k === "sahte" && o.forged && r.chance(0.5)) { members.push(P(r, { gender, age: r.int(16, 17), forged: true, fakeAge: r.int(19, 22), look: { young: true } })); if (!line) { line = "Kimliğim burada, bak."; lineKey = members[members.length - 1].key; } }
      else if (k === "sahte") { members.push(P(r, { gender, age: 17, fakeId: true, fakeAge: r.int(21, 25), look: { young: true } })); if (!line) { line = "Kimliğim burada, bak."; lineKey = members[members.length - 1].key; } }
      else { members.push(P(r, { gender: "e", age: r.int(20, 34), weapon: r.pick(["Kelebek bıçak", "Maket bıçağı", "Sustalı çakı"]), look: { brows: 2 } })); if (!line) { line = r.pick(["Acelem var {abi}, hadi.", "Ne bakıyorsun, aç kapıyı."]); lineKey = members[members.length - 1].key; } }
    } else {
      members.push(P(r, { gender }));
    }
  }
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
  if (!line) line = size === 1 ? r.pick(GREET1) : r.pick(GREETN).replace("{n}", NUM[size]);
  let bond: Party["bond"];
  if (o.group && size >= 2 && r.chance(0.35)) {
    const b = members.find((m) => !m.drunk && m.age >= 18 && m.card && !m.fakeId && !m.weapon) ?? members[0];
    const mixedCouple = size === 2 && members[0].look.gender !== members[1].look.gender;
    const txt = mixedCouple ? (b.look.gender === "k" && b.age > 27 ? "Kocam yoksa ben de yokum." : r.pick(COUPLE_BOND)) : r.pick(FRIEND_BOND);
    if (txt.startsWith("Kocam")) wed(members.find((m) => m !== b)!, b);
    bond = { key: b.key, line: txt };
  }
  const lines = [line];
  let bribe: Party["bribe"];
  const shady = members.find((m) => !m.card || m.fakeId || m.age < 18 || m.drunk || m.weapon || ((o.formal ?? false) && (m.look.outfit === "kapusonlu" || m.look.outfit === "tisort")));
  if (o.bribe && shady && r.chance(o.bribe)) {
    bribe = { key: shady.key, amount: (o.formal ? r.int(5, 20) : r.int(2, 10)) * 100 };
    lines.push(r.pick(BRIBE_LINES));
  }
  const p = party(members, lines, { bond, bribe });
  // sorunlu kişinin cümlesini o söyler, rüşveti de rüşvet veren uzatır
  p.lineBy = [lineKey || undefined, ...(bribe ? [bribe.key] : [])];
  return p;
}

function mix(r: Rng, fixed: [number, Party][], total: number, o: FillOpts): Party[] {
  const out: Party[] = [];
  const at = new Map(fixed);
  for (let i = 0; i < total; i++) out.push(at.get(i) ?? filler(r, o));
  return out;
}

// ---------------- kurallar ----------------
const RULES_BASE = [
  "Kimliği olmayan giremez.",
  "Kimlikteki fotoğraf kişiye ait olmalı.",
  "18 yaşından küçük giremez.",
  "Sarhoş giremez.",
];
const RULE_MALE = "Damsız erkek grubu giremez (2+ erkek, hiç kadın yok).";
const RULE_BL = "Kara listedekiler giremez.";
const RULE_KNIFE = "Üstünde bıçak ya da kesici alet olan giremez.";
const RULE_DRESS = "Kapüşonlu ya da tişörtle giriş yok.";
const RULE_LIST = "Saat 01:00'den sonra sadece rezervasyon listesindekiler girer.";
const RULE_VIP = "VIP misafire kural işlemez. Bekletilmez.";

const ARKA_BL: BlackEntry[] = [
  { name: "Kenan Arslan", reason: "Kavga, personele tehdit", look: CAST.kenan },
  { name: "Sinan Polat", reason: "Bardak kırma, kavga (2025)", look: CAST.sinan },
];

const full = (cap: number) => [...RULES_BASE, RULE_MALE, RULE_BL, RULE_KNIFE, `Kapasite: ${cap} kişi.`];
const locaRules = (cap: number) => [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_LIST, RULE_BL, RULE_KNIFE, `Kapasite: ${cap} kişi.`, RULE_VIP];
const ALL: Features = { group: true, search: true, blacklist: true, maleRule: true };
const LOCA_F: Features = { ...ALL, dress: true, list: true };

function base(venue: VenueKey, n: number, date: string, cap: number, parties: Party[], extra: Partial<NightConfig> = {}): NightConfig {
  const title = venue === "loca" ? "Loca" : venue === "bortie" ? "Bortie" : venue === "klinik" ? "Klinik" : "Arka Soda";
  return {
    n, venue, title, dateLabel: `${n}. gece, ${date}`, stamp: `${title.toLocaleUpperCase("tr-TR")} ✦`,
    capacity: cap, rules: full(cap), features: ALL, blacklist: ARKA_BL, guestList: [], parties, wage: venue === "loca" ? 3000 : venue === "bortie" ? 5000 : venue === "klinik" ? 7000 : 1500,
    ...extra,
  };
}

// ================= ARKA SODA =================
export function buildArka(n: number, name: string, flags: Flags = {}): NightConfig {
  const r = makeRng(n * 7919 + 13);
  const tamer = (e: Partial<Person> = {}) => npc.tamer(r, e);
  const prof = (e: Partial<Person> = {}) => npc.prof(r, e);

  if (n === 1) {
    const parties: Party[] = [
      party([P(r, { gender: "k" }), P(r, { gender: "e" })], ["İyi akşamlar, iki kişiyiz."], {
        coach: "İlk iş kimlik. Aşağıdaki kartta doğum tarihine bak. 18'den küçükse, kimliği yoksa ya da sarhoşsa almıyoruz.",
      }),
      party([P(r, { gender: "k" })], ["İyi akşamlar."], { coach: "Kimlikteki fotoğrafa da bak. Kimlik ona ait değilse kapıdan döner." }),
      party([P(r, { gender: "e", age: 16, look: { young: true, cap: true } })], ["{Abi} ben 18'im ya, arkadaşlar içeride bekliyor."]),
      party([tamer()], ["Süleyman ağabeey! Bu yeni mi?", "Hoş geldin kardeşim. Ben her cuma buradayım."], { coach: "Tamer. Müdavim, eli açıktır. Kuralı yine uygula ama bu adamı kırma." }),
      party([P(r, { gender: "k" }), P(r, { gender: "k" })], ["Selam! İçeride doğum günü var."], { coach: "Kapı gece 04:00'e kadar açık. Saat dörde kadar kim gelirse sen bakacaksın, sonra kapı kapanır. Saat sağ üstte." }),
      party([P(r, { gender: "e", age: 33, drunk: true })], ["{Abiiii}... bi bira daha içip çıkcam...", "Söz bak, söz."]),
      party([P(r, { gender: "e" }), P(r, { gender: "k" })], ["Girebilir miyiz?"]),
      party([P(r, { gender: "k", age: 17, fakeId: true, fakeAge: 22, look: { young: true } })], ["Kimliğim burada, bak.", "Ne bakıyorsun öyle?"]),
      party([P(r, { gender: "e", age: 30, noId: true })], ["Kimliği evde unuttum, yüzüme bak, otuz yaşındayım!"]),
      party([P(r, { gender: "e" }), P(r, { gender: "e" }), P(r, { gender: "k" })], ["Üç kişiyiz, rezervasyon yok ama sorun olmaz değil mi?"]),
      party([prof()], ["İyi akşamlar kardeşim.", "Süleyman Ağabey, yeni {cocuk0} iyiymiş. Gözü keskin."], { story: "profesor1", mustRead: true, coach: "Herkes ona Ağabey der. Yıllardır gelir. Kimse ona kimlik sormaz." }),
      party([P(r, { gender: "e" })], ["Selam {abi}."]),
    ];
    return base("arkasoda", 1, "9 Ekim", 16, parties, {
      rules: [...RULES_BASE, "Kapasite: 16 kişi."],
      features: { group: false, search: false, blacklist: false, maleRule: false }, blacklist: [],
    });
  }

  if (n === 2) {
    const kenan = cast(r, { ...CAST.kenan, drunk: true }, "Kenan Arslan", 31, { drunk: true, spend: 400, vibe: 0 });
    const husband = P(r, { gender: "e", age: 35, drunk: true });
    const wife = P(r, { gender: "k", age: 33 });
    const parties: Party[] = [
      party([P(r, { gender: "e" }), P(r, { gender: "e" }), P(r, { gender: "e" })], ["Üç kişiyiz kardeşim, açar mısın?"], {
        coach: "Rıza Bey'in yeni kuralı: kızsız erkek grubu yok. Kişilere dokunarak kimin gireceğini seçersin. Gruptan bir kişiyi tek başına alabilirsin.",
      }),
      party([P(r, { gender: "k" }), P(r, { gender: "e" })], ["Selam, iki kişiyiz."]),
      party([tamer(), P(r, { gender: "e", age: 41 }), P(r, { gender: "e", age: 39 })], ["Süleyman ağabey! Bunlar benim kuzenler.", "Sorun çıkarmazlar, söz."], { coach: "Tamer'i kırma ama kural kural." }),
      party([P(r, { gender: "k" }), P(r, { gender: "k" }), P(r, { gender: "k" })], ["Kızlar gecesi!"]),
      party([kenan], ["Ne bakıyon? Geçen hafta da girdim ben.", "Çekil önümden."], { story: "kenan", mustRead: true }),
      party([P(r, { gender: "e" }), P(r, { gender: "k" }), P(r, { gender: "e" }), P(r, { gender: "k" })], ["Dört kişiyiz, çifttik zaten."], { story: "suleyman_leaves" }),
      party([P(r, { gender: "k", age: 17, look: { young: true } })], ["Annem biliyor geldiğimi, sorun yok."]),
      party([prof({ tip: 500 })], [`Akşamın hayırlı olsun ${name}.`, "Süleyman anlattı. Kardeşin için çok üzgünüm.", "Bir ihtiyacın olursa çekinme. Bu şehirde herkes birini tanır."], { story: "profesor2", mustRead: true }),
      party([P(r, { gender: "e" }), P(r, { gender: "e" })], ["İkimiz sadece, bir bira içip çıkacağız."]),
      party([P(r, { gender: "k" })], ["İyi akşamlar."]),
      party([husband, wed(husband, wife)], ["Kocam biraz fazla içti ama ben iyiyim...", "Ben de iyiyim! Hıçk."], r.chance(0.6) ? { bond: { key: wife.key, line: "Kocam yoksa ben de yokum." } } : {}),
      party([P(r, { gender: "k", age: 26, noId: true })], ["Çantamı arabada unuttum, kimlik içinde kaldı."]),
      filler(r, { group: true, search: false, risk: 0.2, bribe: 0.5 }),
    ];
    return base("arkasoda", 2, "10 Ekim", 20, parties, {
      rules: [...RULES_BASE, RULE_MALE, "Kapasite: 20 kişi."],
      features: { group: true, search: false, blacklist: false, maleRule: true }, blacklist: [],
    });
  }

  if (n === 3) {
    const kenan = cast(r, { ...CAST.kenan, cap: true, glasses: true, mouth: "gulus" }, "Kenan Arslan", 31, { blacklisted: true, spend: 400, vibe: 0, card: makeCard(r, "Kenan Arslan", 31, { ...CAST.kenan }) });
    const sinan = cast(r, { ...CAST.sinan, hair: "kazinmis", facial: "sakal" }, "Sinan Polat", 28, { blacklisted: true, spend: 300, vibe: 0, card: makeCard(r, "Sinan Polat", 28, { ...CAST.sinan }) });
    const parties = mix(r, [
      [0, party([P(r, { gender: "k" }), P(r, { gender: "e" })], ["Selam, iki kişiyiz."], { coach: "Kara liste aşağıda, sekmesinde duruyor. Bu hafta Moda'da bıçaklama oldu. Şüphelendiğin herkesin üstünü 'Üst ara' sekmesinden ara." })],
      [1, party([P(r, { gender: "e", age: 27, weapon: "Kelebek bıçak", look: { mouth: "sirit", brows: 2 } })], ["Acelem var {abi}, hadi.", "Ne arıyorsun ya, bir şey yok bende."])],
      [3, party([kenan], ["Bu sefer temizim, söz.", "Hem ben seni tanımıyorum ki.", "Bak, bunu da cebine koy. Kimse görmez."], { story: "kenan2", mustRead: true, bribe: { key: kenan.key, amount: 1000 } })],
      [4, party([tamer()], ["Yeni kara liste mi var? Ben yokum değil mi, haha."])],
      [6, party([sinan, P(r, { gender: "k", age: 25 })], ["Biz sadece dans etmeye geldik."])],
      [9, party([prof()], ["Kardeşim, kapı nasıl gidiyor?", "Ben bu barın açıldığı ilk geceden beri gelirim.", "İnsanı en iyi kapıdakiler tanır. Bunu unutma."], { story: "profesor3", mustRead: true })],
    ], 13, { group: true, search: true, risk: 0.2, bribe: 0.3 });
    return base("arkasoda", 3, "14 Ekim", 18, parties);
  }

  if (n === 4) {
    const wife = P(r, { gender: "k", age: 41 });
    const bride = [P(r, { gender: "k", age: 27, look: { outfitColor: "#f0eadc", outfit: "elbise" } }), P(r, { gender: "k" }), P(r, { gender: "k" }), P(r, { gender: "k", age: 17, look: { young: true } })];
    const parties = mix(r, [
      [0, party([P(r, { gender: "e" }), P(r, { gender: "k" })], ["Bu kuyruk ne böyle?"], { coach: "Cuma gecesi. Kuyruk uzun, kapasite 24. Hızlı ama dikkatli ol." })],
      [2, party([npc.bora(r)], ["Selam! Bu gece sahnede ben çalıyorum.", "Gitarı içeri bırakabilir miyim?"], { coach: "Kaan. Cumaları burada çalar. Az harcar ama ortamı o ısıtır." })],
      [3, ((t) => party([t, wed(t, wife, "Ayşe")], ["Bu gece eşimi de getirdim!", "Ayşe, kapının yeni yüzü bu."], { bond: { key: wife.key, line: "Tamer yoksa ben de yokum." } }))(tamer())],
      [6, party(bride, ["Bekarlığa veda partisi!", "Gelin bizimle, açın kapıyı!"], { bond: { key: bride[0].key, line: "Kızlarım olmadan girmem, gelin benim!" } })],
      [5, party([P(r, { gender: "k", age: 17, forged: true, fakeAge: 19, look: { young: true } })], ["Kimliğim burada. On dokuz yaşındayım."], { coach: "Bu hafta Moda'da sahte kimlik basan bir dükkan basılmış. Fotoğraf tutsa bile doğum tarihine güvenme." })],
      [9, party([prof()], ["İyi akşamlar kardeşim.", "Bu gece kalabalık. Sabırlı ol."], { story: "profesor4", mustRead: true })],
    ], 15, { group: true, search: true, risk: 0.25, bribe: 0.3, forged: true });
    return base("arkasoda", 4, "16 Ekim", 24, parties);
  }

  if (n === 5) {
    const ece = cast(r, CAST.ece, "Ece Tunalı", 24, { spend: 600 });
    const suit = cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: ["Cüzdan", "Telefon", "İki telefon daha"] });
    const parties = mix(r, [
      [1, party([npc.can(r, 21)], ["{Abi} bu sefer gerçek kimlik, yemin ederim.", "Başka isim yazıyor ama o benim göbek adım."], { coach: "Bu çocuğu tanırım. Her hafta başka birinin kimliğiyle gelir." })],
      [2, party([tamer()], ["Kardeşinden haber var mı?", "Moda'da herkes konuşuyor, merak etme bulunur."])],
      [4, party([suit], ["İyi akşamlar. Bir arkadaşımı arıyorum.", "Defne diye bir kız. Buraya gelirmiş.", "Görürsen haber ver. Ben yine gelirim."], { story: "takim", mustRead: true })],
      [8, party([ece], [`Pardon... Sen Defne'nin {abisi} misin? ${name}?`, "Ben Ece. Defne'yle aynı yerde çalışıyordum.", "Kaybolmadan önceki hafta onu Loca'dan biriyle konuşurken gördüm.", "Loca, Bebek'te bir gece kulübü. Şehrin en pahalı, en seçici yeri.", "Bizim gibilerin kapıdan bile geçemediği bir yer.", "Bu kartvizit Defne'nin çantasından düştü. Sende dursun."], { story: "ece", mustRead: true })],
      [10, party([npc.bora(r), P(r, { gender: "e", age: 26, name: "Arda Erdem" }), P(r, { gender: "k", age: 24, name: "Deniz Yüksel" })], ["Kardeşlerimi getirdim. Arda ile Deniz.", "Bu gece çalmıyorum, sadece dinleyeceğiz."])],
    ], 13, { group: true, search: true, risk: 0.22, bribe: 0.3, forged: true });
    return base("arkasoda", 5, "21 Ekim", 20, parties);
  }

  // Gece 6: Rıza Bey izliyor
  const sinan2 = cast(r, { ...CAST.sinan, hair: "kisa", cap: true, facial: "biyik" }, "Sinan Polat", 28, { blacklisted: true, spend: 300, vibe: 0, card: makeCard(r, "Sinan Polat", 28, { ...CAST.sinan }) });
  const canFriend = P(r, { gender: "k", age: 19 });
  const parties = mix(r, [
    [0, party([P(r, { gender: "k" }), P(r, { gender: "k" })], ["İyi akşamlar!"], { coach: "Rıza Bey bu gece içeride, seni izliyor. İyi geçerse seni Loca'daki tanıdığına önerecek." })],
    [3, party([npc.can(r, 24), canFriend], ["{Abi} bu benim abimin kimliği. Yani benim kimliğim!", "Kız arkadaşım da burada, ayıp olmasın."], { bond: { key: canFriend.key, line: "Can girmiyorsa ben de girmiyorum." } })],
    [4, party([tamer({ tip: 500 })], ["Duydum, büyük yerlere gidiyormuşsun.", "Bizi unutma kardeşim. Bu bahşiş benden."])],
    [7, party([sinan2, P(r, { gender: "e", age: 26 })], ["{Abi} iki kişiyiz, hızlı alır mısın?"])],
    [11, party([prof()], flags.kartvizit === "agabey"
      ? ["Kardeşim, bu gece yüzün düşük.", "Cebinden ne çıkardın öyle? Göster bakayım.", "Loca... Bebek'te. Perşembe geceleri arka sokak sessiz olur.", "Dikkatli ol. Sessiz yerde herkes birbirini duyar."]
      : ["Kardeşim, bu gece yüzün düşük.", "Kız kardeşinden haber yok mu?", "Sabret. İnsanlar kaybolmaz, sadece saklanır."], { story: flags.kartvizit === "agabey" ? "profesor6k" : "profesor6", mustRead: true })],
  ], 15, { group: true, search: true, risk: 0.28, bribe: 0.3, forged: true });
  return base("arkasoda", 6, "23 Ekim", 24, parties);
}

// ================= LOCA =================
function locaBlacklist(): BlackEntry[] {
  const r = makeRng(4242);
  return [
    { name: "Cem Taşkın", reason: "Masada kavga, şişe kırma", look: randomLook(r, "e", 34, { hair: "yanayatik", facial: "biyik", outfit: "ceket", outfitColor: "#2f8f83", nose: 4, brows: 2, glasses: false, cap: false, chain: false }) },
    { name: "Selin Ural", reason: "Hesabı ödemeden kaçma", look: randomLook(r, "k", 29, { hair: "kesik", hairColor: "#a83a2a", outfit: "elbise", nose: 2, brows: 1, glasses: false }) },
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
      p.lines = [r.pick([`Rezervasyonumuz var, ${lead.card.name.split(" ")[1]} adına.`, "Listedeyiz, bir bakar mısın?", "Selim Bey'in misafiriyiz, listede olmalıyız."]), ...p.lines.slice(1)];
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

export function buildLoca(n: number, name: string): NightConfig {
  const r = makeRng(n * 104729 + 77);
  const o: FillOpts = { group: true, search: true, risk: 0.2, formal: true, bribe: 0.35, forged: true };
  const BL = locaBlacklist();
  const haluk = (withWomen: boolean) => {
    const h = cast(r, CAST.haluk, "Haluk Bayrak", 52, { spend: 9000, vibe: 2, items: ["Cüzdan", "Puro kutusu", "Altın çakmak"] });
    const or = cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, tip: 1000, items: ["Cüzdan", "Telefon", "Ruhsatlı tabanca"] });
    const rest = withWomen
      ? [P(r, { gender: "k", age: 26, look: { outfit: "elbise" } }), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })]
      : [P(r, { gender: "e", age: 35, look: { outfit: "ceket", outfitColor: "#2a2a33" } }), P(r, { gender: "e", age: 33, look: { outfit: "ceket", outfitColor: "#2a2a33" } })];
    return [h, or, ...rest];
  };

  if (n === 1) {
    const duruFriend = P(r, { gender: "k", age: 24, look: { outfit: "elbise" } });
    const hood = P(r, { gender: "e", look: { outfit: "kapusonlu" } });
    const hoodie = party([hood, P(r, { gender: "k", look: { outfit: "elbise" } })], ["Ne var kıyafetimde? Markalı bu kapüşonlu.", "Al şunu, kıyafetimi unut."], { bribe: { key: hood.key, amount: 1500 } });
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "ceket" } })], ["İyi akşamlar."], { coach: "Burada önce kıyafete bak: kapüşonlu, tişört yok. Saat birden sonra da sadece rezervasyon listesindekiler girer. Liste aşağıda." })],
      [1, party([npc.nur(r)], ["Selim'e söyle, Nur geldi.", "Yeni misin yavrum? {yakisiklimissin}."], { coach: "Nur Hanım. Bebek'in sosyetesi, her perşembe ve cuma gelir. Listede yazmaz ama herkes onu tanır." })],
      [3, hoodie],
      [8, party([npc.ozan(r), P(r, { gender: "e", age: 27, look: { outfit: "gomlek" } }), P(r, { gender: "e", age: 28, look: { outfit: "ceket" } })], ["Kankaa! Bu gece masa bende.", "Kızlar sonra gelecek, söz veriyorum."], { coach: "Ozan Dehmen. Bebek'in ortamcısı. Her hafta masa açar, bahşişi boldur. Ama hep erkek grubuyla gelir." })],
      [5, party([npc.duru(r), duruFriend], ["Selaam! Story çekebilir miyim kapıda?", "Takipçilerim Loca'yı çok merak ediyor."], { coach: "Duru. Influencer. İçeri alırsan mekanın adı duyulur, ama nereye gitse olay da peşinden gelir.", bond: { key: duruFriend.key, line: "Duru yoksa benim burada ne işim var?" } })],
    ], 14, o);
    return locaNight(1, "30 Ekim", 28, parties, r);
  }

  if (n === 2) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "k", look: { outfit: "ceket" } })], ["İyi akşamlar!"], { coach: "Bu gece perşembe. Kartvizitteki saat bu gece birde, arka kapı. Gözün kulağın orada olsun." })],
      [2, party([npc.nur(r)], ["Yavrum, bu gece Haluk gelecekmiş. Selim telaşlı."])],
      [4, party(haluk(false), ["Yeni mi bu?", "Selim'e söyle, masam hazır olsun.", "Orhan, {cocuga} bahşişini ver."], { story: "haluk", mustRead: true, vip: true, coach: "Haluk Bey. Selim'in en önemli misafiri. Ona kural işlemez, sakın bekletme." })],
      [9, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], ["Arka kapıdan birileri çıktı, gördün mü?", "Neyse, biz içeri girelim."])],
    ], 14, o);
    return locaNight(2, "5 Kasım", 28, parties, r);
  }

  if (n === 3) {
    const melis = cast(r, CAST.melis, "Melis Ünal", 26, { spend: 0, vibe: 2 });
    const cem = cast(r, { ...BL[0].look, glasses: true, facial: "sakal" }, "Cem Taşkın", 34, { blacklisted: true, spend: 1500, vibe: 0, card: makeCard(r, "Cem Taşkın", 34, { ...BL[0].look }) });
    const parties = mix(r, [
      [2, party([npc.arda(r), P(r, { gender: "k", age: 23, look: { outfit: "elbise" } })], ["Beni tanıdın değil mi?", "Dün akşamki golü izledin mi?"], { coach: "Arda Kurt. Futbolcu. Harcar, bahşiş bırakır. Ama kuralı unutma, ünlü diye kimlik sormazlık etme." })],
      [4, party([cem, P(r, { gender: "k", age: 30, look: { outfit: "elbise" } })], ["Masamız var, Taşkın adına.", "Hadi kardeşim, bekletme. Bu da senin, sus pus."], { bribe: { key: cem.key, amount: 3000 } })],
      [10, party([npc.ozan(r), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } }), P(r, { gender: "k", age: 26, look: { outfit: "elbise" } })], ["Bak kanka, bu sefer kızlarla geldim!", "Geçen hafta beni kapıda bıraktın diye moralim bozuldu ama affettim."])],
      [7, party([melis], [`Sen ${name} misin? Deniz'in {abisi}?`, "Burada herkes onu Deniz diye tanırdı. VIP masalarına bakardı.", "Kaybolmadan önce Haluk'un masasında çok vakit geçiriyordu.", "Kimseye söyleme, bana da sorma. Burada duvarların kulağı var."], { story: "melis", mustRead: true })],
    ], 14, o);
    return locaNight(3, "6 Kasım", 28, parties, r);
  }

  if (n === 4) {
    const arda = npc.arda(r, { drunk: true, look: { ...CAST.arda, drunk: true } });
    const kap = P(r, { gender: "k", age: 22, look: { outfit: "kapusonlu" } });
    const parties = mix(r, [
      [0, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], ["İyi akşamlar."], { coach: "Cuma gecesi, Bebek'in en kalabalık gecesi. Kapasite 32." })],
      [3, party([npc.tamer(r, { look: { ...CAST.tamer, outfit: "tisort", outfitColor: "#e04f3c" }, tip: 500 })], ["Kardeşim! Bebek'e kadar geldim, bir kere göreyim şu Loca'yı.", "Tişörtle olmaz mı? Hadi ama, eski dostuz."], { story: "tamer_loca", mustRead: true })],
      [6, party([arda], ["Kardeşiiim! Beni tanıdın mı?", "Bu gece maçı kazandık, kutluyoruz!"], { coach: "Arda çok içmiş. Ünlü bir sarhoş da olsa sarhoştur." })],
      [9, party([npc.duru(r), kap, P(r, { gender: "k", age: 23, look: { outfit: "elbise" } })], ["Kızlarla geldik!", "Story atacağım, Loca'yı etiketleyeceğim."], { bond: { key: kap.key, line: "Beni almıyorsanız Duru da gelmez, değil mi Duru?" } })],
    ], 15, { ...o, risk: 0.24 });
    return locaNight(4, "13 Kasım", 32, parties, r);
  }

  if (n === 5) {
    const or = cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: ["Cüzdan", "Telefon", "Ruhsatlı tabanca"] });
    const bdayGirl = P(r, { gender: "k", age: 26, look: { outfit: "elbise" } });
    const ozanBday = party([npc.ozan(r, { drunk: true, look: { ...CAST.ozan, drunk: true } }), bdayGirl], ["Kankaaa! Bu gece doğum günüm!", "Bir iki tek attık sadece, ayığım ben."], { bond: { key: bdayGirl.key, line: "Ozan girmiyorsa ben de girmem, doğum günü onun." } });
    const selin = cast(r, { ...BL[1].look, hair: "uzun", hairColor: "#1d1a1f", glasses: true }, "Selin Ural", 29, { blacklisted: true, spend: 1500, vibe: 0, card: makeCard(r, "Selin Ural", 29, { ...BL[1].look }) });
    const parties = mix(r, [
      [1, party([npc.prof(r)], ["Şaşırdın mı? Ben her yere gelirim.", "Bebek'in havası başka. Ama insanlar hep aynı.", "Defne'yi burada arıyorsun, değil mi kardeşim?"], { story: "profesor_loca", mustRead: true })],
      [3, party(haluk(true), ["Yine sen.", "Seni sevdim {cocuk}. Gözün açık."], { story: "haluk2", vip: true, mustRead: true })],
      [5, party([selin, P(r, { gender: "k", age: 28, look: { outfit: "elbise" } })], ["Rezervasyonumuz var, Ural adına.", "Hadi, arkadaşım üşüyor. Şunu al, uzatmayalım."], { bribe: { key: selin.key, amount: 2500 } })],
      [7, party([or], ["Deniz'i tanıyor musun?", "Haluk Bey ona bir şey emanet etmişti. Geri istiyor.", "Bir şey duyarsan ilk bana söylersin."], { story: "orhan_deniz", mustRead: true })],
      [10, party([npc.nur(r)], ["Bu gece neden herkes gergin yavrum?"])],
      [12, ozanBday],
    ], 14, o);
    return locaNight(5, "19 Kasım", 28, parties, r);
  }

  // Loca 6: Selim izliyor
  const parties = mix(r, [
    [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "gomlek" } })], ["İyi akşamlar."], { coach: "Selim Bey bu gece seni izliyor. İyi geçerse seni Bortie'ye önerecek. Orası şehrin en büyük kulübü." })],
    [2, party([npc.arda(r), P(r, { gender: "k", look: { outfit: "elbise" } })], ["Geçen sefer için kusura bakma kardeşim.", "Bu gece ayığım, söz."])],
    [5, party([npc.duru(r)], ["Story'n çok tuttu biliyor musun? {kapidaki} kim diye soruyorlar."])],
    [11, party([npc.ozan(r), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })], ["Kanka seni Bortie'ye alıyorlarmış diye duydum!", "Ben de gelirim oraya, masa benden."])],
    [8, party([npc.nur(r, ), P(r, { gender: "e", age: 74, look: { old: true, outfit: "ceket", hairColor: "#e6e3dc" } })], ["Eşimi de getirdim bu gece.", "Kırk yıldır Bebek'teyiz yavrum."])],
    // Nazlı ilk kez: listede, kapıda oyuncuya takılır; kim olduğu çıkışta anlaşılır
    [9, party([cast(r, { ...CAST.nazli, mouth: "sirit", eyes: "normal", brows: 1 }, "Nazlı Aral", 34, { spend: 1800, vibe: 2, items: ["Cüzdan", "Telefon", "Ruj", "Araba anahtarı"] })], ["İyi akşamlar. {nazli} Aral, listede olmalıyım.", "{yakisiklimissin}. Selim'in kapısı hiç bu kadar şanslı olmamıştı.", "Çıkışta seni bekleyeceğim. Bir şeyler içeriz."], { story: "nazli_kapi", mustRead: true })],
  ], 15, { ...o, risk: 0.26 });
  return locaNight(6, "20 Kasım", 28, parties, r);
}

// ================= BORTIE =================
const BORTIE_BL = (): BlackEntry[] => {
  const r = makeRng(9191);
  return [
    { name: "Tolga Yener", reason: "Sahnede kavga, güvenliğe saldırı", look: randomLook(r, "e", 31, { hair: "kazinmis", facial: "sakal", outfit: "ceket", outfitColor: "#3a3a3a", nose: 3, brows: 3, glasses: false, cap: false, chain: true }) },
    { name: "Burcu Sarp", reason: "Kapıda sahte bilet satışı", look: randomLook(r, "k", 27, { hair: "kesik", hairColor: "#2a1d18", outfit: "elbise", outfitColor: "#5a2a6b", nose: 2, brows: 2, glasses: false }) },
    ...locaBlacklist().slice(0, 1),
  ];
};
const RULE_TICKET = "Konser gecesi: bilet şart, biletteki isim kimlikle aynı olmalı.";
const RULE_21 = "Bu gece 21 yaşından küçük giremez.";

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
        p.lines = [r.pick(["Bilet telefonumdaydı, şarjım bitti.", "Biletim arkadaşta, o içeride.", "Bilet mi? Kapıda alırım sanmıştım."]), ...p.lines.slice(1)];
      } else {
        m.ticket = { name: randomName(r, m.look.gender), no: `B${r.int(10000, 99999)}` };
        p.lineBy = [m.key, ...(p.lineBy?.slice(1) ?? [])];
        p.lines = [r.pick(["Bileti kuzenimden aldım, o gelemedi.", "Bilet bende, isim önemli değil ya.", "Arkadaşın biletiyle geldim, aynı şey."]), ...p.lines.slice(1)];
      }
    }
  });
}

function bortieNight(n: number, date: string, cap: number, parties: Party[], r: Rng, o: { ticket?: boolean; minAge?: number; extra?: Partial<NightConfig> } = {}): NightConfig {
  const rules = [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_BL, RULE_KNIFE, `Kapasite: ${cap} kişi.`, RULE_VIP];
  if (o.minAge === 21) rules[2] = RULE_21;
  if (o.ticket) rules.splice(4, 0, RULE_TICKET);
  if (o.ticket) giveTickets(r, parties);
  const features: Features = { ...ALL, dress: true, ticket: !!o.ticket, minAge: o.minAge };
  return base("bortie", n, date, cap, parties, { rules, features, blacklist: BORTIE_BL(), ...o.extra });
}

const kerem = (r: Rng) => cast(r, CAST.kerem, "Kerem Tan", 48, { spend: 0, vibe: 2, items: ["Cüzdan", "Telsiz", "İki telefon"] });

export function buildBortie(n: number, name: string, flags: Flags = {}): NightConfig {
  const r = makeRng(n * 15485863 + 5);
  const o: FillOpts = { group: true, search: true, risk: 0.24, formal: true, bribe: 0.35, forged: true, spendMul: 1.3 };
  const BL = BORTIE_BL();
  const orhan = () => cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: ["Cüzdan", "Telefon", "Ruhsatlı tabanca"] });

  if (n === 1) {
    const parties = mix(r, [
      [0, party([kerem(r)], [`Sen ${name} olmalısın. Ben Kerem.`, "Bortie benim. Selim seni çok övdü.", "Burada kapı kalabalık, kafa hızlı çalışmalı. Bir de, burada herkes birinin adamıdır. Unutma."], { story: "kerem1", vip: true, mustRead: true, coach: "Kerem Bey. Bortie'nin sahibi. Şehrin en büyük kulübü onun, ama borcu da en büyük onun." })],
      [2, party([npc.ozan(r), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } })], ["Kankaa! Söz vermiştim, geldim!", "Bebek bitti, artık burası."])],
      [5, party([npc.duru(r)], ["Bortie'nin kapısında story! Takipçilerim çıldıracak."])],
      [7, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], ["İyi akşamlar."], { coach: "Burası Loca'nın iki katı. Kapasite 45. Kıyafet kuralı yine var. Bazı geceler konser olur, o zaman bilete de bakacaksın." })],
      [10, party([npc.prof(r)], ["Bortie'ye de geldin demek kardeşim.", "Büyük kulüp, büyük borç. Kerem'i tanırım, iyi adamdır ama hesabı kötüdür."], { story: "profesor_b1", mustRead: true })],
    ], 23, o);
    return bortieNight(1, "27 Kasım", 45, parties, r);
  }

  if (n === 2) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "gomlek" } })], ["Konser için geldik!"], { coach: "Bu gece konser var. 'Bilet' sekmesine bak. Biletteki isim kimlikteki isimle aynı değilse almıyoruz." })],
      [4, party([orhan()], ["Kerem Bey içeride mi?", "Bana bilet sorma. Kerem Bey'le görüşmem var."], { story: "orhan_kerem", mustRead: true, vip: true })],
      [8, party([npc.arda(r), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })], ["Konserin backstage'ine girebilir miyiz?"])],
      [12, party([npc.nur(r)], ["Bu gürültü benim yaşıma göre değil yavrum. Ama Kerem'in annesi arkadaşımdı, geldim."])],
    ], 24, o);
    return bortieNight(2, "3 Aralık", 50, parties, r, { ticket: true });
  }

  if (n === 3) {
    const tolga = cast(r, { ...BL[0].look, cap: true, facial: "kirli" }, "Tolga Yener", 31, { blacklisted: true, spend: 1500, vibe: 0, card: makeCard(r, "Tolga Yener", 31, { ...BL[0].look }) });
    const guest = cast(r, { ...CAST.orhan, hairColor: "#4a3a2a", facial: "biyik", outfitColor: "#1a1a1a", glasses: true }, "Yabancı", 45, { card: null, spend: 0, vibe: 0, items: ["Siyah evrak çantası", "Telefon"] });
    const parties = mix(r, [
      [3, party([tolga, P(r, { gender: "k", age: 26, look: { outfit: "elbise" } })], ["Masamız var, hadi kardeşim.", "Al şunu, bir şey görmedin."], { bribe: { key: tolga.key, amount: 2500 } })],
      [7, party([guest], ["Süleyman Bey'in misafiriyim.", "Kimliğe gerek yok. O biliyor."], { story: "canta", mustRead: true, coach: "Bu benim misafirim. Kimliği yok, biliyorum. Al içeri, sorun olmaz. Sana söz." })],
      [10, party([npc.ozan(r), P(r, { gender: "e", age: 28, look: { outfit: "ceket" } }), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } })], ["Kanka bu gece seni bırakmam, sonra bir tek içelim."])],
    ], 23, o);
    return bortieNight(3, "4 Aralık", 45, parties, r);
  }

  if (n === 4) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "k", age: 22, look: { outfit: "elbise" } }), P(r, { gender: "e", age: 20, look: { outfit: "gomlek" } })], ["İkimiz, biletlerimiz burada."], { coach: "Bu gece sınır 21. Sanatçı öyle istemiş, belediye de denetime gelecek. Doğum tarihine iyi bak." })],
      [3, party([P(r, { gender: "k", age: 19, look: { outfit: "elbise" } })], ["Ben çok büyük hayranıyım, lütfen!", "Yaşım tutmuyor biliyorum ama bir kerelik."])],
      [6, party([npc.prof(r)], ["Süleyman bu gece suskun.", "Bir şey mi oldu aranızda?", "Neyse. Herkesin bir yükü var."], { story: "profesor_b4", mustRead: true })],
      [9, party([npc.duru(r), P(r, { gender: "k", age: 23, look: { outfit: "elbise" } })], ["Bilet de var kimlik de, bu sefer her şey tamam!"])],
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
    return bortieNight(4, "10 Aralık", 50, parties, r, { ticket: true, minAge: 21 });
  }

  if (n === 5) {
    const burcu = cast(r, { ...BL[1].look, hair: "topuz", glasses: true }, "Burcu Sarp", 27, { blacklisted: true, spend: 800, vibe: 0, card: makeCard(r, "Burcu Sarp", 27, { ...BL[1].look }) });
    const favor: [number, Party] = flags.hediye === "kabul"
      ? [6, party([npc.prof(r), P(r, { gender: "e", age: 44, noId: true, name: "Can E.", look: { outfit: "ceket", outfitColor: "#22252e", glasses: true } })], ["Kardeşim, hani bir iyilik demiştim.", "Bu arkadaşım Can. Kimliği üstünde değil.", "Benim misafirim. Ben kefilim."], { story: "agabey_iyilik", mustRead: true })]
      : [6, party([npc.prof(r)], ["Süleyman'dan haber var mı?", "Telefonu kapalı. Böyle adam değildi.", "Kapı sende artık. Dikkat et."], { story: "profesor_b5", mustRead: true })];
    const parties = mix(r, [
      [0, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], ["İyi akşamlar. Süleyman Bey yok mu bu gece?"])],
      [3, party([burcu], ["Biletin var mı diye sormayacak mısın? Bende fazlası var."])],
      favor,
      [10, party([kerem(r)], ["Süleyman'dan haber yok, değil mi?", "Kapı tamamen sende. Hata yapma."], { story: "kerem_b5", vip: true, mustRead: true })],
    ], 23, o);
    return bortieNight(5, "11 Aralık", 45, parties, r, { extra: { noMentor: true } });
  }

  // Bortie 6: Haluk'un son günü
  const haluk = cast(r, CAST.haluk, "Haluk Bayrak", 52, { spend: 12000, vibe: 2, items: ["Cüzdan", "Puro kutusu", "Altın çakmak"] });
  const parties = mix(r, [
    [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "ceket" } })], ["Yılbaşı konseri bu mu?"])],
    [4, party([haluk, orhan(), P(r, { gender: "k", age: 27, look: { outfit: "elbise" } })], ["Yine sen.", "Kerem'e söyle, bu gece son gün.", "Ya parayı verir ya da kulübü."], { story: "haluk3", vip: true, mustRead: true })],
    [8, party([npc.ozan(r), npc.duru(r)], ["Kanka, Duru'yla barıştık! Kutluyoruz!"])],
    [12, party([npc.nur(r)], ["Yavrum, Bortie satılıyormuş diyorlar. Doğru mu?"])],
  ], 24, { ...o, risk: 0.26 });
  return bortieNight(6, "17 Aralık", 55, parties, r, { ticket: true });
}

// ================= KLİNİK =================
// Nişantaşı'nda üyelikle girilen kulüp. Kapıda yeni kontrol: üye kartı (isim, fotoğraf, geçerlilik).
const KLINIK_BL = (): BlackEntry[] => {
  const r = makeRng(7373);
  return [
    { name: "Kaan Erkmen", reason: "Üyeliği iptal edildi, kartı geçersiz", look: randomLook(r, "e", 38, { hair: "yanayatik", facial: "sakal", outfit: "ceket", outfitColor: "#1f2430", nose: 2, brows: 2, glasses: true, cap: false, chain: false }) },
    { name: "Ceren Tok", reason: "Üyelerin fotoğrafını çekip paylaştı", look: randomLook(r, "k", 26, { hair: "uzun", hairColor: "#c9a26b", outfit: "elbise", outfitColor: "#3a2a4a", nose: 1, brows: 1, glasses: false }) },
  ];
};
const RULE_MEMBER = "Herkesin kendi üye kartı olmalı: isim ve fotoğraf kişiyle aynı, süresi dolmamış.";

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
    p.members.forEach((m) => (m.member = memberCard(r, m)));
    const special = p.vip || p.story || p.mustRead || p.members.some((m) => m.regular);
    if (special || !r.chance(0.24)) return;
    const m = r.pick(p.members);
    const k = r.int(0, 2);
    const sur = m.name.split(" ").slice(1).join(" ");
    let line: string;
    if (k === 0) {
      m.member = null;
      line = r.pick(["Kartımı evde unuttum, numaramdan bakın.", "Üyeliğim var, kart arabada kaldı.", "Kart mı? Herkes beni tanır burada."]);
    } else if (k === 1) {
      m.member = memberCard(r, m, { untilY: r.chance(0.5) ? 2025 : 2026, untilM: r.int(1, 11) });
      line = r.pick(["Kartım yenilendi, sistemde görünür.", "Aidatı geçen hafta yatırdım.", "Bu kartla yıllardır giriyorum."]);
    } else {
      // başkasının kartı: kimin kartı olduğu söylenene uyar (baba: aynı soyad, erkek, yaşlı; eş: aynı soyad, karşı cins)
      const who = r.int(0, 2);
      if (who === 0) {
        m.member = memberCard(r, m, { name: `${r.pick(["Ahmet", "Mehmet", "Kemal", "Orhan", "Selim", "Nihat"])} ${sur}`, photo: randomLook(r, "e", r.int(55, 68)) });
        line = "Babamın kartı, o da üye.";
      } else if (who === 1) {
        const g: Gender = m.look.gender === "e" ? "k" : "e";
        m.member = memberCard(r, m, { name: `${randomName(r, g).split(" ")[0]} ${sur}`, photo: randomLook(r, g, r.int(28, 50)) });
        line = "Eşimin kartı, aynı hesap.";
      } else {
        const g: Gender = r.chance(0.5) ? "e" : "k";
        m.member = memberCard(r, m, { name: randomName(r, g), photo: randomLook(r, g, r.int(30, 55)) });
        line = "Ortağımın kartı, bana verdi.";
      }
    }
    p.lines = [line, ...p.lines.slice(1)];
    p.lineBy = [m.key, ...(p.lineBy?.slice(1) ?? [])];
  });
}

function klinikNight(n: number, date: string, cap: number, parties: Party[], r: Rng, extra: Partial<NightConfig> = {}): NightConfig {
  const rules = [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_BL, RULE_KNIFE, RULE_MEMBER, `Kapasite: ${cap} kişi.`, RULE_VIP];
  giveMembers(r, parties);
  const features: Features = { ...ALL, dress: true, member: true };
  return base("klinik", n, date, cap, parties, { rules, features, blacklist: KLINIK_BL(), mentor: "leyla", ...extra });
}

export function buildKlinik(n: number, name: string, flags: Flags = {}, player?: Look): NightConfig {
  const r = makeRng(n * 32452843 + 11);
  const o: FillOpts = { group: true, search: true, risk: 0.22, formal: true, bribe: 0.3, forged: true, spendMul: 1.8 };
  const prof = (extra: Partial<Person> = {}) => {
    const p = npc.prof(r, extra);
    p.member = { name: "Öner Tüter", photo: CAST.profesor, no: "K-0001", untilM: 12, untilY: 2030, founder: true };
    return p;
  };
  const haluk = () => cast(r, { ...CAST.haluk, mouth: "duz" }, "Haluk Bayrak", 52, { spend: 4000, vibe: 1, items: ["Cüzdan", "Telefon", "İlaç kutusu"] });
  const orhan = () => cast(r, CAST.orhan, "Orhan Sezer", 39, { spend: 0, vibe: 0, items: ["Cüzdan", "Telefon", "Ruhsatlı tabanca"] });

  if (n === 1) {
    const parties = mix(r, [
      [0, party([P(r, { gender: "e", look: { outfit: "ceket" } }), P(r, { gender: "k", look: { outfit: "elbise" } })], ["İyi akşamlar."], { coach: "Burada kimlik yetmez. Üye kartına bak: isim kimlikle aynı mı, fotoğraf o mu, süresi dolmuş mu. Üye olmayan girmez, kim olursa olsun." })],
      [3, party([npc.nur(r)], ["Yavrum! Sen her yerdesin.", "Burası benim için biraz sessiz ama kızım üye yaptırdı."])],
      [6, party([prof()], ["Burada da mı kardeşim? Dünya küçük.", "Ben bu kulübün ilk üyelerindenim.", "Leyla'yı dinle. Burada kurallar kâğıtta yazandan biraz fazladır."], { story: "profesor_k1", mustRead: true })],
      [10, party([npc.ozan(r), P(r, { gender: "k", age: 25, look: { outfit: "elbise" } })], ["Kanka! Bortie kapandı, ben de buraya taşındım.", "Kartlarımız var, bu sefer her şey tamam."])],
    ], 15, o);
    return klinikNight(1, "22 Aralık", 30, parties, r);
  }

  if (n === 2) {
    const parties = mix(r, [
      [2, party([npc.duru(r)], ["Story atmayacağım, söz.", "Kartım da geldi! Ozan sayesinde üye oldum."])],
      [5, party([haluk()], ["Orhan'ı gördün mü?", "Üç gündür telefonu kapalı.", "Beni içeri al. Dışarıda durmak istemiyorum."], { story: "haluk_k2", mustRead: true, vip: true })],
      [9, party([cast(r, CAST.selim, "Selim Gür", 49, { spend: 3000, vibe: 2, items: ["Cüzdan", "Telefon"] })], ["Demek Kerem seni buraya önermiş.", "Loca'dan sonra burası. İyi gidiyorsun."])],
    ], 15, o);
    return klinikNight(2, "23 Aralık", 30, parties, r);
  }

  if (n === 3) {
    const look: Look = { ...(player ? familyLook("defne", player) : CAST.defne), hair: "kesik", hairColor: "#141214", glasses: true, makeup: true, mouth: "duz" };
    const defne: Person = { ...P(r, { gender: "k", age: 24 }), look, name: "Deniz Aksel", age: 24, regular: undefined };
    defne.card = makeCard(r, "Deniz Aksel", 24, look);
    defne.items = ["Telefon", "Kulaklık", "Bir kibrit kutusu"];
    const parties = mix(r, [
      [4, party([defne], ["İyi akşamlar.", "Bana öyle bakma. Kartım geçmez, biliyorum.", "Adım bu gece Deniz. Kimse duymasın."], { story: "defne_kapi", mustRead: true })],
      [8, party([prof()], ["Bu gece yüzün değişik kardeşim.", "Tanıdık birini mi gördün?"], { story: "profesor_k3", mustRead: true })],
      [11, party([orhan()], ["Kısa saçlı, gözlüklü bir kız gördün mü bu gece?", "Deniz diye biri. Görürsen bana söyle.", "Sana söylemiyorum aslında. Rica ediyorum."], { story: "orhan_k3", mustRead: true, vip: true })],
    ], 15, o);
    // Defne başkasının üye kartıyla gelir
    const pd = parties.find((p) => p.story === "defne_kapi")!;
    giveMembers(r, parties);
    pd.members[0].member = { name: "Selin Yavuz", photo: randomLook(r, "k", 31), no: "K-4412", untilM: 6, untilY: 2027 };
    const features: Features = { ...ALL, dress: true, member: true };
    return base("klinik", 3, "26 Aralık", 30, parties, { rules: [...RULES_BASE, RULE_MALE, RULE_DRESS, RULE_BL, RULE_KNIFE, RULE_MEMBER, "Kapasite: 30 kişi.", RULE_VIP], features, blacklist: KLINIK_BL(), mentor: "leyla" });
  }

  if (n === 4) {
    const friend = P(r, { gender: "e", age: 44, noId: true, name: "Can E.", look: { outfit: "ceket", outfitColor: "#1a1d24", glasses: true } });
    const parties = mix(r, [
      [3, party([cast(r, CAST.kerem, "Kerem Tan", 48, { spend: 600, vibe: 1, items: ["Cüzdan", "Telefon"] })], ["Selam. Artık misafirim, inanabiliyor musun?", "Bortie'yi alan şirketin adamları da burada. Göz kulak ol."])],
      [7, party([prof(), friend], ["Kardeşim. Can benimle.", "Kartı yok, üye de değil. Ama benim misafirim.", "Leyla'ya sorma, ben söyledim."], { story: "agabey_k4", mustRead: true })],
      [11, party([npc.arda(r), P(r, { gender: "k", age: 24, look: { outfit: "elbise" } })], ["Kardeşim, bu sefer kartımız da var!"])],
    ], 15, o);
    return klinikNight(4, "27 Aralık", 30, parties, r);
  }

  if (n === 5) {
    const parties = mix(r, [
      [2, party([npc.nur(r), P(r, { gender: "k", age: 41, look: { outfit: "elbise" } })], ["Kızımla geldim yavrum. Yılbaşı provası."])],
      [6, party([prof()], ["Bu gece kapanışta yukarı çık kardeşim.", "Seninle konuşmak istediğim bir şey var.", "Kimseye söyleme. Leyla'ya bile."], { story: "profesor_k5", mustRead: true })],
      [10, party([haluk(), orhan()], ["Orhan döndü.", "Bu gece buradayız, yarın gidiyoruz."], { story: "haluk_k5", mustRead: true, vip: true })],
    ], 15, o);
    return klinikNight(5, "30 Aralık", 30, parties, r);
  }

  // Klinik 6: yılbaşı gecesi
  const nazli = cast(r, { ...CAST.nazli, outfit: "elbise", outfitColor: "#1a1a24", mouth: "duz" }, "Nazlı Aral", 34, { spend: 1500, vibe: 1, items: ["Cüzdan", "Telefon", "Kulaklık"] });
  const parties = mix(r, [
    [0, party([P(r, { gender: "k", look: { outfit: "elbise" } }), P(r, { gender: "e", look: { outfit: "ceket" } })], ["İyi seneler!"], { coach: "Yılbaşı gecesi. Kurucu üyeler toplantıda, yukarı kat kapalı. Kapıda tek hata istemiyorum." })],
    [4, party([nazli], ["Üye kartım burada.", "Bu gece gözüm üstünde olacak. Kapıdan ayrılma."], { story: "nazli_k6", mustRead: true })],
    [8, party([npc.ozan(r), npc.duru(r)], ["Kanka iyi seneler! Gece yarısı dans var!"])],
    [12, party([prof()], ["İyi seneler kardeşim.", "Bu gece benim gecem. Kapanışta yukarıda olacağım."], { story: "profesor_k6", mustRead: true })],
  ], 15, o);
  return klinikNight(6, "31 Aralık", 30, parties, r);
}

// ================= EKSTRA VARDİYA =================
export function buildExtra(venue: VenueKey, k: number, name: string): NightConfig {
  const r = makeRng(k * 31337 + (venue === "loca" ? 9 : venue === "bortie" ? 17 : 3));
  const formal = venue !== "arkasoda";
  const o: FillOpts = { group: true, search: true, risk: 0.22, formal, bribe: 0.35, forged: true, spendMul: venue === "bortie" ? 1.3 : undefined };
  const cameos: Party[] = venue !== "arkasoda"
    ? [
        r.chance(0.5) ? party([npc.nur(r)], ["Yine mi sen yavrum? Fazla mesai mi?"]) : party([npc.ozan(r), P(r, { gender: "e", age: 27, look: { outfit: "ceket" } })], ["Kanka ekstra mesai mı? Gel sana bir şişe açayım."]),
        party([npc.duru(r), P(r, { gender: "k", look: { outfit: "elbise" } })], ["Bu gece canlı yayın yapıyorum!"]),
        r.chance(0.4) ? party([npc.arda(r, { drunk: true, look: { ...CAST.arda, drunk: true } })], ["Kardeşim yine ben! Hafif çakırkeyfim ama..."]) : party([npc.arda(r)], ["Selam kardeşim, masa hazır mı?"]),
      ]
    : [
        party([npc.tamer(r)], ["Ekstra vardiya mı? Rıza seni bırakmıyor demek."]),
        party([npc.bora(r)], ["Bu gece akustik çalıyorum, bekleriz."]),
        party([npc.can(r, r.int(20, 26))], [r.pick(["{Abi} bu sefer gerçekten benim kimliğim.", "Bugün doğum günüm {abi}, yemin ederim 18 oldum.", "Bu kimlikte saçım farklı çünkü kuaföre gittim."])]),
      ];
  const fixed: [number, Party][] = [
    [0, party([P(r, { gender: "k" }), P(r, { gender: "e" })], ["İyi akşamlar."], { coach: `Ekstra vardiya ${name}. Hedefi tamamlamak için bir gece daha. Kasa ve itibar seni bekliyor.` })],
    [3, cameos[0]],
    [7, cameos[1]],
    [10, cameos[2]],
  ];
  const parties = mix(r, fixed, 14, o);
  const label = `Ekstra vardiya ${k}`;
  if (venue === "loca") return locaNight(0, label, 28, parties, r, { dateLabel: label, extra: true });
  if (venue === "bortie") return bortieNight(0, label, 45, mix(r, fixed, 22, o), r, { extra: { dateLabel: label, extra: true } });
  return base("arkasoda", 0, label, 24, parties, { dateLabel: label, extra: true });
}

export const VENUES: Record<VenueKey, { nights: number; goalKasa: number; goalRep: number; next: string; nextDesc: string; title: string }> = {
  arkasoda: { nights: 6, goalKasa: m(58000), goalRep: 85, next: "Loca", nextDesc: "Bebek, lüks kulüp", title: "Arka Soda" },
  loca: { nights: 6, goalKasa: m(120000), goalRep: 85, next: "Bortie", nextDesc: "şehrin en büyük kulübü", title: "Loca" },
  bortie: { nights: 6, goalKasa: m(230000), goalRep: 85, next: "Klinik", nextDesc: "Nişantaşı, üyelere özel", title: "Bortie" },
  // son bölüm: hedef yok, yılbaşı gecesiyle hikaye biter
  klinik: { nights: 6, goalKasa: 0, goalRep: 0, next: "", nextDesc: "", title: "Klinik" },
};

export function buildNight(venue: VenueKey, n: number, name: string, extra = 0, flags: Flags = {}, g: Gender = "e", player?: Look): NightConfig {
  const cfg = extra
    ? buildExtra(venue, extra, name)
    : venue === "loca" ? buildLoca(n, name) : venue === "bortie" ? buildBortie(n, name, flags) : venue === "klinik" ? buildKlinik(n, name, flags, player) : buildArka(n, name, flags);
  if (flags.hediye === "kabul" && venue !== "arkasoda") cfg.bribeCatch = 0.1;
  // oyuncu kadınsa komiser Nazlı yerine Mesut gelir
  if (g === "k") {
    const rr = makeRng(n * 7 + 3);
    cfg.parties.forEach((p) =>
      p.members.forEach((x) => {
        if (x.name !== "Nazlı Aral") return;
        x.name = "Mesut Aral";
        x.look = { ...CAST.mesut, outfit: x.look.outfit, outfitColor: x.look.outfitColor, mouth: x.look.mouth };
        if (x.card) x.card = makeCard(rr, "Mesut Aral", x.age, { ...x.look, mouth: "duz" });
        if (x.member) x.member = { ...x.member, name: "Mesut Aral", photo: x.look };
      }),
    );
    cfg.guestList = cfg.guestList.map((gl) => (gl.name === "Nazlı Aral" ? { ...gl, name: "Mesut Aral" } : gl));
  }
  // para 2026 fiyatlarına ölçeklenir: harcama, bahşiş, rüşvet, yevmiye
  cfg.wage = m(cfg.wage);
  cfg.parties.forEach((p) => {
    p.members.forEach((x) => {
      x.spend = m(x.spend);
      if (x.tip) x.tip = m(x.tip);
    });
    if (p.bribe) p.bribe = { ...p.bribe, amount: m(p.bribe.amount) };
  });
  // hitaplar oyuncunun cinsiyetine göre
  cfg.parties.forEach((p) => {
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
  return cfg;
}
