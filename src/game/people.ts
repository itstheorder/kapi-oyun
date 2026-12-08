import { t } from "../i18n";
import type { Gender, IdCard, Look, Person, HairStyle, Outfit, Eyes, Mouth, Facial } from "./types";
import type { Rng } from "./rng";

export const GAME_YEAR = 2026;
export const GAME_MONTH = 10;

export const SKINS = ["#f6d3b3", "#eebf98", "#d9a272", "#b97f52", "#8d5a36", "#f3c9a5"];
export const HAIRS = ["#1d1a1f", "#3b2a20", "#6b4428", "#b9772f", "#d9b05a", "#a83a2a", "#2b2b33"];
export const OUTFITS = ["#e04f3c", "#2f8f83", "#f2b134", "#3c5fa8", "#8e4fa0", "#2a2a33", "#f0eadc", "#d96a9a", "#4b7d3a", "#ef7f2e"];
const LIPS = ["#c2304a", "#a8325e", "#d4505a", "#8a2a3c"];

// hikaye karakterlerinin adları rastgele kalabalıkta çıkmasın (Selin, Mert, Kaan, Cem, Arda, Ozan, Volkan; Erdem, Koç, Aksoy)
const F_NAMES = ["Elif", "Zeynep", "Merve", "Nehir", "Ceren", "Buse", "İrem", "Ezgi", "Damla", "Gizem", "Pınar", "Seda", "Gül", "Ayça", "Derin", "Aslı", "Tuğçe", "Ebru", "Sena", "Yasemin"];
const M_NAMES = ["Emre", "Burak", "Tuna", "Alp", "Berk", "Onur", "Serkan", "Barış", "Tolga", "Umut", "Eren", "Oğuz", "Yiğit", "Koray", "Kutay", "Hakan", "Murat", "Efe", "Doruk", "Batu"];
export const SURNAMES = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Aydın", "Öztürk", "Arslan", "Doğan", "Kılıç", "Aslan", "Ateş", "Kurt", "Özdemir", "Polat", "Uçar", "Tekin", "Güneş", "Karaca", "Bulut", "Korkmaz"];

const F_HAIR: HairStyle[] = ["uzun", "uzun", "uzun", "topuz", "atkuyrugu", "kesik", "kesik", "afro"];
const M_HAIR: HairStyle[] = ["kisa", "kisa", "kazinmis", "yanayatik", "kivircik", "dazlak", "ibik", "kisa"];
const F_OUT: Outfit[] = ["elbise", "elbise", "tisort", "ceket", "deri", "triko", "gomlek"];
const M_OUT: Outfit[] = ["tisort", "gomlek", "ceket", "kapusonlu", "deri", "triko"];
const EYES: Eyes[] = ["normal", "normal", "iri", "kisik", "uykulu"];
const MOUTHS: Mouth[] = ["gulus", "duz", "sirit", "acik", "asik", "gulus"];
const FACIAL: Facial[] = ["yok", "yok", "biyik", "sakal", "kirli", "kecisakal", "kirli"];

export function randomLook(r: Rng, gender: Gender, age: number, extra: Partial<Look> = {}): Look {
  const old = age >= 55;
  const young = age <= 19;
  const hair = r.pick(gender === "k" ? F_HAIR : M_HAIR);
  return {
    gender,
    skin: r.pick(SKINS),
    head: r.int(0, 3),
    hair: old && gender === "e" && r.chance(0.5) ? "dazlak" : hair,
    hairColor: old ? r.pick(["#bdbab4", "#e6e3dc", "#8a8580"]) : r.pick(HAIRS),
    eyes: r.pick(EYES),
    brows: r.int(0, 3),
    nose: r.int(0, 4),
    mouth: r.pick(MOUTHS),
    facial: gender === "e" && !young ? r.pick(FACIAL) : "yok",
    outfit: r.pick(gender === "k" ? F_OUT : M_OUT),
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
    ...extra,
  };
}

export function randomName(r: Rng, g: Gender) {
  return `${r.pick(g === "k" ? F_NAMES : M_NAMES)} ${r.pick(SURNAMES)}`;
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

const POCKET = [t("people.POCKET.1"), t("people.POCKET.2"), t("people.POCKET.3"), t("people.POCKET.4"), t("people.POCKET.5"), t("people.POCKET.6"), t("people.POCKET.7"), t("people.POCKET.8"), t("people.POCKET.9"), t("people.POCKET.10"), t("people.POCKET.11")];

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
  const items = [r.pick(POCKET), r.pick(POCKET), t("people.POCKET.2")].filter((v, i, a) => a.indexOf(v) === i);
  if (o.weapon) items.push(o.weapon);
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
    spend: r.int(3, 9) * 400,
    vibe: r.int(0, 2),
  };
}
