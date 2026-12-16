import { t } from "../i18n";
import type { Gender, IdCard, Look, Person, HairStyle, Outfit, Eyes, Mouth, Facial } from "./types";
import { makeRng, type Rng } from "./rng";

export const GAME_YEAR = 2026;
export const GAME_MONTH = 10;

export const SKINS = ["#f6d3b3", "#eebf98", "#d9a272", "#b97f52", "#8d5a36", "#f3c9a5"];
export const HAIRS = ["#1d1a1f", "#3b2a20", "#6b4428", "#b9772f", "#d9b05a", "#a83a2a", "#2b2b33"];
export const OUTFITS = ["#e04f3c", "#2f8f83", "#f2b134", "#3c5fa8", "#8e4fa0", "#2a2a33", "#f0eadc", "#d96a9a", "#4b7d3a", "#ef7f2e"];
const LIPS = ["#c2304a", "#a8325e", "#d4505a", "#8a2a3c"];

// Kalabalığın adları birbirine benzemesin diye: baş harfleri ve sesleri dağınık, birbirinin içinde geçmeyen
// (Arslan/Aslan, Demir/Özdemir, Emre/Eren gibi) adlar. Hikaye karakterlerinin adları ve soyadları burada yok
// (Kerem, Selim, Murat, Hakan, Tolga, Defne, Leyla...; Kaya, Arslan, Polat, Erdem, Koç, Aksoy, Ünal...).
const F_NAMES = ["Zeynep", "Merve", "Nehir", "Ceren", "Buse", "İrem", "Damla", "Gizem", "Pınar", "Seda", "Ayça", "Aslı", "Tuğçe", "Ebru", "Yasemin", "Elif", "Hande", "Bahar", "Çağla", "Dilara", "Feride", "Gamze", "Işıl", "Jale", "Lale", "Meltem", "Neslihan", "Özge", "Petek", "Rana", "Şule", "Tülin", "Ülkü", "Vildan", "Yonca", "Zuhal", "Sibel", "Figen", "Hülya", "Oya"];
const M_NAMES = ["Emre", "Burak", "Tuna", "Alp", "Onur", "Serkan", "Barış", "Umut", "Oğuz", "Yiğit", "Koray", "Efe", "Doruk", "Batu", "Bora", "Cihan", "Çağan", "Ferhat", "Gökhan", "Halil", "İlker", "Kemal", "Levent", "Metin", "Necati", "Rüzgar", "Selçuk", "Taylan", "Ufuk", "Vedat", "Yavuz", "Zafer", "Ercan", "Cenk", "Erol", "Ümit", "Şenol", "Nail", "Göktuğ", "İsmail"];
export const SURNAMES = ["Yılmaz", "Demir", "Şahin", "Çelik", "Aydın", "Öztürk", "Doğan", "Kılıç", "Ateş", "Kurt", "Uçar", "Tekin", "Güneş", "Karaca", "Bulut", "Korkmaz", "Acar", "Balcı", "Cengiz", "Duman", "Fidan", "Işık", "Keskin", "Mutlu", "Oral", "Toprak", "Yazıcı", "Varol", "Zengin", "Sönmez", "Altun", "Ekinci", "Kalkan", "Bilgin", "Turan", "Akbaş", "Özkan", "Pehlivan", "Gümüş", "Şimşek"];

const F_HAIR: HairStyle[] = ["uzun", "uzun", "dalgali", "kakul", "topuz", "atkuyrugu", "kesik", "kesik", "afro", "orgu", "pixie", "uzun", "kivircikuzun", "yantaraf"];
const M_HAIR: HairStyle[] = ["kisa", "kisa", "kazinmis", "yanayatik", "kivircik", "dazlak", "ibik", "kisa", "kabarik", "ortaayrik", "erkektopuz", "kabarik", "geritarama", "kirpi", "yanayrik"];
const F_OUT: Outfit[] = ["elbise", "elbise", "tisort", "ceket", "deri", "triko", "gomlek"];
const M_OUT: Outfit[] = ["tisort", "gomlek", "ceket", "kapusonlu", "deri", "triko"];
const EYES: Eyes[] = ["normal", "normal", "iri", "kisik", "uykulu"];
const MOUTHS: Mouth[] = ["gulus", "duz", "sirit", "acik", "asik", "gulus"];
const FACIAL: Facial[] = ["yok", "yok", "yok", "biyik", "sakal", "kirli", "kecisakal", "kirli", "kisasakal", "palabiyik", "cenesakal", "vandyke", "favori", "uzunsakal"];

// yaşlı biri tişört/kapüşonlu giymez (kadın deri ceket de giymez); çekiliş sayısı aynı kalsın diye eşleme
function ageWear(o: Outfit, g: Gender, old: boolean): Outfit {
  if (!old) return o;
  if (o === "tisort") return g === "k" ? "triko" : "gomlek";
  if (o === "kapusonlu") return "triko";
  if (o === "deri" && g === "k") return "ceket";
  return o;
}

// Kalabalık sıradan durmasın ama yaşına ve tipine uysun. Hepsi çekilen değerlerden türetilir (ek çekiliş yok),
// gecelerin kalabalığı, kasası ve kapı kuralları aynı kalır. Kimlik fotoğrafı aynı görünüşten çıkar.
const DYED = ["#d96a9a", "#4a7fd0", "#e8e0c8", "#d0602a", "#8e4fa0", "#2f8f83"];
const AGED_M: Partial<Record<HairStyle, HairStyle>> = { ibik: "yanayrik", erkektopuz: "geritarama", kirpi: "kisa", kabarik: "ortaayrik" };
const YOUNG_M: Partial<Record<HairStyle, HairStyle>> = { geritarama: "kirpi", yanayatik: "kabarik" };
function flavor(l: Look, age: number): Look {
  const h = (l.skin.charCodeAt(2) * 7 + l.head * 13 + l.nose * 29 + l.brows * 31 + l.hair.length * 17 + l.outfitColor.charCodeAt(3) * 11 + age * 3) % 1009;
  const out = { ...l };
  if (l.gender === "e" && age >= 40 && AGED_M[l.hair]) out.hair = AGED_M[l.hair]!;
  if (l.gender === "e" && age <= 25 && h % 2 && YOUNG_M[l.hair]) out.hair = YOUNG_M[l.hair]!;
  if (l.gender === "k" && age >= 45 && l.hair === "orgu") out.hair = "topuz";
  if (age <= 22 && (l.facial === "uzunsakal" || l.facial === "favori")) out.facial = "kirli";
  if (age >= 45 && !l.old) out.gray = true;
  if (age <= 32 && !l.old && h % (l.gender === "k" ? 6 : 10) === 0) out.hairColor = DYED[(h >> 3) % DYED.length];
  const light = l.skin === "#f6d3b3" || l.skin === "#f3c9a5" || l.skin === "#eebf98";
  if (light && h % 7 === 3) out.freckles = true;
  if (h % 9 === 4) out.mole = 1 + ((h >> 2) % 3);
  if (age <= 35 && h % 11 === 5) out.piercing = 1 + ((h >> 4) % 3);
  if (age <= 45 && h % 13 === 6) out.tattoo = 1 + ((h >> 3) % 3);
  return out;
}

export function randomLook(r: Rng, gender: Gender, age: number, extra: Partial<Look> = {}): Look {
  const old = age >= 55;
  const young = age <= 19;
  const hair = r.pick(gender === "k" ? F_HAIR : M_HAIR);
  return { ...flavor({
    gender,
    skin: r.pick(SKINS),
    head: r.int(0, 3),
    // yaşlı erkeğin yarısı kel; kellerin bir kısmında yanlar kalmış (açılmış)
    hair: old && gender === "e" && r.chance(0.5) ? (hair.length % 2 ? "acilmis" : "dazlak") : hair,
    hairColor: old ? r.pick(["#bdbab4", "#e6e3dc", "#8a8580"]) : r.pick(HAIRS),
    eyes: r.pick(EYES),
    brows: r.int(0, 3),
    nose: r.int(0, 4),
    mouth: r.pick(MOUTHS),
    facial: gender === "e" && !young ? r.pick(FACIAL) : "yok",
    outfit: ageWear(r.pick(gender === "k" ? F_OUT : M_OUT), gender, old),
    outfitColor: r.pick(OUTFITS),
    glasses: r.chance(0.18),
    cap: gender === "e" && r.chance(0.1),
    earrings: gender === "k" ? r.chance(0.75) : r.chance(0.05),
    chain: r.chance(0.15),
    makeup: gender === "k" && r.chance(0.95),
    lip: r.pick(LIPS),
    old,
    young,
    drunk: false,
  }, age), ...extra };
}

// Bir gecede aynı ad ya da aynı soyad iki kez çıkmasın (kapıda "Elif Arslan, Emre Arslan, Elif Polat" karışıyordu).
// Çekiliş sayısı aynı kalır (ad ve soyad için birer çekiliş), alınmışsa listede sıradaki boş ada geçilir;
// böylece gecenin kalabalığı, görünüşleri, kuralları ve kasası değişmez, yalnız adlar ayrışır.
// Kayıtta kalabalığın adı tutulmaz (gece her açılışta aynı tohumdan yeniden kurulur), kayıtlar etkilenmez.
const used = { k: new Set<string>(), e: new Set<string>(), s: new Set<string>() };
export function resetNames() {
  used.k.clear();
  used.e.clear();
  used.s.clear();
}
function freeFrom(arr: readonly string[], i: number, taken: Set<string>) {
  // havuz biterse (çok kalabalık gece) baştan, tekrarlı olarak devam eder
  if (taken.size >= arr.length) taken.clear();
  for (let k = 0; k < arr.length; k++) {
    const v = arr[(i + k) % arr.length];
    if (!taken.has(v)) {
      taken.add(v);
      return v;
    }
  }
  return arr[i];
}
export function randomName(r: Rng, g: Gender) {
  const pool = g === "k" ? F_NAMES : M_NAMES;
  const fi = Math.floor(r.next() * pool.length);
  const si = Math.floor(r.next() * SURNAMES.length);
  return `${freeFrom(pool, fi, used[g])} ${freeFrom(SURNAMES, si, used.s)}`;
}

function pad(n: number) {
  return n < 10 ? "0" + n : "" + n;
}

export function makeCard(r: Rng, name: string, age: number, photo: Look): IdCard {
  const birthMonth = r.int(1, 10); // Ekim-Kasım arası yaş hesabı şaşmasın
  const birthYear = GAME_YEAR - age - (birthMonth > GAME_MONTH ? 1 : 0);
  const day = r.int(1, 28);
  let idNo = String(r.int(1, 9));
  for (let i = 0; i < 10; i++) idNo += r.int(0, 9);
  return { name, birth: t("people.makeCard.1", { p0: pad(day), p1: pad(birthMonth), birthYear }), birthYear, birthMonth, idNo, photo };
}

export function ageFromCard(c: IdCard) {
  return GAME_YEAR - c.birthYear - (c.birthMonth > GAME_MONTH ? 1 : 0);
}

// Üst aramada çıkanlar kişiye uysun: erkekte ruj/toka, kelde tarak olmaz. Yaş ipucu vermesin diye reşit olmayana
// ayrı eşya yok (yalnız yaşlılara ilaç, gözlüklüye gözlük bezi gibi). Kişi başı yine iki çekiliş + telefon.
const COMMON = [t("people.POCKET.1"), t("people.POCKET.3"), t("people.POCKET.5"), t("people.POCKET.6"), t("people.POCKET.8"), t("people.POCKET.11"), t("people.POCKET.12"), t("people.POCKET.13"), t("people.POCKET.14"), t("people.POCKET.15"), t("people.POCKET.16"), t("people.POCKET.17"), t("people.POCKET.18")];
const SMOKE = [t("people.POCKET.4"), t("people.POCKET.9")];
export function pocket(r: Rng, l: Look): string[] {
  const pool = [...COMMON, ...SMOKE];
  if (l.gender === "k") {
    pool.push(t("people.POCKET.10"), t("people.POCKET.19"), t("people.POCKET.20"));
    pool.push(...(l.makeup ? [t("people.POCKET.7"), t("people.POCKET.21"), t("people.POCKET.22")] : [t("people.POCKET.23")]));
  } else {
    pool.push(t("people.POCKET.24"), t("people.POCKET.25"));
    if (l.hair !== "dazlak" && l.hair !== "kazinmis") pool.push(t("people.POCKET.26"));
  }
  if (l.glasses && !l.shades) pool.push(t("people.POCKET.27"));
  if (l.shades) pool.push(t("people.POCKET.28"));
  if (l.old) pool.push(t("people.POCKET.29"), t("people.POCKET.30"), t("people.POCKET.31"));
  return [r.pick(pool), r.pick(pool), t("people.POCKET.2")].filter((v, i, a) => a.indexOf(v) === i);
}

export interface PersonOpts {
  gender?: Gender;
  age?: number;
  drunk?: boolean;
  noId?: boolean;
  fakeId?: boolean;
  fakeAge?: number;
  weapon?: string;
  look?: Partial<Look>;
  name?: string;
  forged?: boolean; // kendi fotoğrafı, sahte doğum tarihi
}

export function makePerson(r: Rng, key: string, o: PersonOpts = {}): Person {
  const gender = o.gender ?? (r.chance(0.5) ? "k" : "e");
  const age = o.age ?? r.int(19, 42);
  const look = randomLook(r, gender, age, { drunk: !!o.drunk, ...(o.look ?? {}) });
  const name = o.name ?? randomName(r, gender);
  let card: IdCard | null = null;
  if (!o.noId) {
    if (o.forged) {
      card = makeCard(r, name, o.fakeAge ?? 19, { ...look, drunk: false, mouth: "duz" });
    } else if (o.fakeId) {
      // kimlik başka birine ait: fotoğraf farklı, yaş büyük
      const other = randomLook(r, gender, o.fakeAge ?? 23, {
        skin: look.skin,
        hair: r.pick((gender === "k" ? F_HAIR : M_HAIR).filter((h) => h !== look.hair)),
        hairColor: r.pick(HAIRS.filter((h) => h !== look.hairColor)),
        nose: (look.nose + 2) % 5,
        brows: (look.brows + 1) % 4,
        young: false,
      });
      card = makeCard(r, randomName(r, gender), o.fakeAge ?? 23, other);
    } else {
      card = makeCard(r, name, age, { ...look, drunk: false, mouth: "duz", eyes: look.eyes === "uykulu" ? "normal" : look.eyes });
    }
  }
  const items = pocket(r, look);
  if (o.weapon) items.push(o.weapon);
  const spend = r.int(3, 9) * 400;
  const vibe = r.int(0, 2);
  // yüz ifadesi kişinin tavrına uysun: huysuz gülmez, güler yüzlü asık durmaz (çekiliş yok)
  if (!o.look?.mouth) {
    if (vibe === 0 && (look.mouth === "gulus" || look.mouth === "sirit")) look.mouth = look.nose % 2 ? "duz" : "asik";
    if (vibe === 2 && look.mouth === "asik") look.mouth = "sirit";
  }
  return {
    key,
    name: card && !o.fakeId ? card.name : name,
    age,
    look,
    card,
    fakeId: !!o.fakeId,
    forged: !!o.forged,
    drunk: !!o.drunk,
    blacklisted: false,
    items,
    weapon: !!o.weapon,
    spend,
    vibe,
  };
}

// Yasaklı eşya taşıyan kadın: kişi önce erkek olarak üretilir (ana çekiliş sırası, dolayısıyla gecenin geri kalan
// kalabalığı ve kasası aynı kalsın), sonra kimlik numarasından tohumlanan ayrı bir akışla kadına çevrilir.
export function asWoman(p: Person, formal = false): Person {
  const rr = makeRng(Number((p.card?.idNo ?? p.key).replace(/\D/g, "").slice(-9)) || 7);
  const look = randomLook(rr, "k", p.age, { drunk: p.drunk, brows: p.look.brows });
  if (formal && look.outfit === "tisort") look.outfit = rr.pick(["elbise", "ceket", "gomlek"] as Outfit[]);
  const name = randomName(rr, "k");
  const card = p.card ? makeCard(rr, name, p.age, { ...look, drunk: false, mouth: "duz", eyes: look.eyes === "uykulu" ? "normal" : look.eyes }) : null;
  const items = pocket(rr, look);
  // kadında kelebek bıçak, muşta, sopa abartı kaçar: kendini korumak için taşınan biber gazı ya da şok cihazı olur
  // (yine sakıncalı eşya, kural ve zorluk aynı; çekiliş en sonda, diğer her şey aynı kalır)
  const extra = p.weapon ? [rr.pick([t("nights.filler.9"), t("nights.filler.9"), t("nights.filler.10")])] : [];
  return { ...p, look, name, card, items: [...items, ...extra] };
}
