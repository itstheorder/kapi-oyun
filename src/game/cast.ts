import type { Look } from "./types";

const base: Look = {
  gender: "e", skin: "#eebf98", head: 0, hair: "kisa", hairColor: "#1d1a1f", eyes: "normal", brows: 0, nose: 0,
  mouth: "duz", facial: "yok", outfit: "tisort", outfitColor: "#2a2a33", glasses: false, cap: false, earrings: false,
  chain: false, makeup: false, lip: "#c2304a", old: false, young: false, drunk: false,
};

const L = (o: Partial<Look>): Look => ({ ...base, ...o });

export const CAST = {
  // babanın arkadaşı, babası yaşında: açık ten, yuvarlak yüz, çekik gözler, temiz yüz, düz lacivert kazak, geriye taranmış saç, kır şakaklar
  suleyman: L({ head: 1, hair: "geritarama", hairColor: "#18161a", gray: true, brows: 1, nose: 4, outfit: "triko", outfitColor: "#3d4256", plain: true, skin: "#f1cba6", mouth: "duz", eyes: "kisik" }),
  profesor: L({ head: 1, hair: "kisa", hairColor: "#3b2a20", facial: "sakal", gray: true, outfit: "triko", outfitColor: "#1d1a22", nose: 0, brows: 1, mouth: "sirit", eyes: "kisik", skin: "#eebf98" }),
  tamer: L({ head: 1, hair: "kisa", facial: "biyik", hairColor: "#2b2b33", outfit: "gomlek", outfitColor: "#3c5fa8", nose: 0, mouth: "gulus", brows: 1, chain: true, skin: "#d9a272" }),
  kenan: L({ head: 3, hair: "kazinmis", facial: "kirli", hairColor: "#3b2a20", outfit: "deri", outfitColor: "#2a2a33", nose: 4, brows: 2, mouth: "sirit", eyes: "kisik", skin: "#eebf98" }),
  sinan: L({ head: 1, hair: "ibik", hairColor: "#1d1a1f", outfit: "kapusonlu", outfitColor: "#4b7d3a", nose: 1, brows: 2, mouth: "duz", skin: "#b97f52" }),
  ece: L({ gender: "k", head: 2, hair: "kesik", hairColor: "#1d1a1f", outfit: "ceket", outfitColor: "#f2b134", nose: 3, brows: 1, mouth: "duz", earrings: true, makeup: true, lip: "#a8325e", eyes: "iri", skin: "#f3c9a5" }),
  anne: L({ gender: "k", head: 0, hair: "topuz", hairColor: "#9a958e", old: true, earrings: true, makeup: true, lip: "#a8325e", outfit: "triko", outfitColor: "#8a2a3c", nose: 0, brows: 3, mouth: "asik", skin: "#eebf98" }),
  defne: L({ gender: "k", head: 0, hair: "uzun", hairColor: "#6b4428", outfit: "tisort", outfitColor: "#2f8f83", nose: 3, brows: 1, mouth: "gulus", earrings: true, makeup: true, eyes: "iri", freckles: true, skin: "#eebf98" }),
  riza: L({ head: 1, hair: "yanayatik", hairColor: "#2b2b33", outfit: "gomlek", outfitColor: "#f0eadc", nose: 2, brows: 0, mouth: "sirit", facial: "palabiyik", chain: true, skin: "#d9a272" }),
  selim: L({ head: 2, hair: "yanayatik", hairColor: "#3b2a20", outfit: "ceket", outfitColor: "#1f2b3a", nose: 1, brows: 0, mouth: "duz", glasses: true, skin: "#f3c9a5" }),
  haluk: L({ head: 1, hair: "kazinmis", hairColor: "#1d1a1f", facial: "sakal", outfit: "gomlek", outfitColor: "#1d1a1f", nose: 4, brows: 2, mouth: "sirit", chain: true, eyes: "kisik", skin: "#d9a272" }),
  orhan: L({ head: 1, hair: "yanayatik", hairColor: "#2b2b33", outfit: "ceket", outfitColor: "#2a2a33", nose: 2, brows: 0, mouth: "duz", facial: "kirli", tattoo: 3, eyes: "kisik", skin: "#d9a272" }),
  melis: L({ gender: "k", head: 0, hair: "atkuyrugu", hairColor: "#d9b05a", outfit: "elbise", outfitColor: "#1d1a1f", nose: 3, brows: 1, mouth: "duz", earrings: true, makeup: true, lip: "#c2304a", eyes: "iri", skin: "#f6d3b3" }),
  nazli: L({ gender: "k", head: 2, hair: "atkuyrugu", hairColor: "#3b2a20", outfit: "deri", outfitColor: "#3a3a44", nose: 1, brows: 2, mouth: "duz", eyes: "kisik", skin: "#eebf98", makeup: true, lip: "#8a2a3c", earrings: true }),
  nur: L({ gender: "k", head: 0, hair: "kesik", hairColor: "#e6e3dc", old: true, outfit: "ceket", outfitColor: "#8e4fa0", nose: 2, brows: 1, mouth: "gulus", earrings: true, makeup: true, lip: "#a8325e", chain: true, skin: "#f3c9a5" }),
  duru: L({ gender: "k", head: 2, hair: "uzun", hairColor: "#d96a9a", outfit: "elbise", outfitColor: "#f2b134", nose: 3, brows: 1, mouth: "gulus", earrings: true, makeup: true, lip: "#d4505a", eyes: "iri", piercing: 1, skin: "#eebf98" }),
  arda: L({ head: 0, hair: "ibik", hairColor: "#f4d23c", outfit: "ceket", outfitColor: "#3c5fa8", nose: 1, brows: 1, mouth: "sirit", chain: true, facial: "kirli", skin: "#f6d3b3" }),
  bora: L({ head: 2, hair: "uzun", hairColor: "#3b2a20", outfit: "deri", outfitColor: "#2a2a33", nose: 2, brows: 3, mouth: "gulus", facial: "sakal", skin: "#eebf98" }),
  ozan: L({ head: 2, hair: "yanayatik", hairColor: "#1d1a1f", outfit: "deri", outfitColor: "#5a2a2a", nose: 1, brows: 0, mouth: "sirit", chain: true, glasses: true, shades: true, facial: "kirli", skin: "#d9a272" }),
  can: L({ head: 0, hair: "kivircik", hairColor: "#6b4428", outfit: "kapusonlu", outfitColor: "#ef7f2e", nose: 3, brows: 3, mouth: "acik", young: true, skin: "#f6d3b3" }),
  kerem: L({ head: 2, hair: "yanayrik", hairColor: "#6b6560", outfit: "gomlek", outfitColor: "#7a2a2a", nose: 2, brows: 3, mouth: "asik", facial: "kirli", eyes: "uykulu", skin: "#f3c9a5", chain: true }),
  mesut: L({ head: 0, hair: "kisa", hairColor: "#2a211c", outfit: "deri", outfitColor: "#3a3a44", nose: 2, brows: 2, mouth: "duz", eyes: "kisik", facial: "kirli", skin: "#e8b991" }),
  leyla: L({ gender: "k", head: 1, hair: "topuz", hairColor: "#1c1714", outfit: "ceket", outfitColor: "#14141a", nose: 1, brows: 2, mouth: "duz", eyes: "normal", skin: "#e9c3a3", makeup: true, lip: "#6b1f2a", earrings: true, glasses: true }),
  // NPC yolları (v19)
  hasan: L({ head: 3, hair: "kisa", hairColor: "#6b6560", gray: true, facial: "biyik", outfit: "triko", outfitColor: "#f0eadc", nose: 4, brows: 2, mouth: "gulus", old: true, skin: "#c98c5e" }),
  volkan: L({ head: 3, hair: "kazinmis", hairColor: "#1d1a1f", facial: "kirli", outfit: "ceket", outfitColor: "#14141a", nose: 3, brows: 2, mouth: "duz", eyes: "kisik", skin: "#d9a272" }),
  selin: L({ gender: "k", head: 0, hair: "kivircik", hairColor: "#3b2a20", outfit: "elbise", outfitColor: "#2f6f8f", nose: 2, brows: 1, mouth: "gulus", earrings: true, makeup: true, lip: "#c2304a", skin: "#f3c9a5" }),
  mert: L({ head: 2, hair: "kisa", hairColor: "#3b2a20", facial: "kirli", outfit: "gomlek", outfitColor: "#e9e4d8", nose: 1, brows: 1, mouth: "gulus", skin: "#eebf98" }),
  sevgi: L({ gender: "k", head: 1, hair: "topuz", hairColor: "#4a3a2a", outfit: "ceket", outfitColor: "#4a5a3a", nose: 2, brows: 2, mouth: "duz", glasses: true, earrings: true, skin: "#e8b991" }),
  polis: L({ head: 1, hair: "kisa", hairColor: "#2b2b33", outfit: "gomlek", outfitColor: "#5b7fa6", plain: true, nose: 0, brows: 0, mouth: "duz", facial: "biyik", eyes: "uykulu", skin: "#eebf98" }),
  // Klinik'in olaysız ünlü misafirleri
  hakan: L({ head: 1, hair: "kazinmis", hairColor: "#1a1512", outfit: "deri", outfitColor: "#151518", nose: 1, brows: 2, mouth: "sirit", facial: "kirli", chain: true, skin: "#d9a272", eyes: "kisik" }),
  ajda: L({ gender: "k", head: 2, hair: "topuz", hairColor: "#e8cf8a", outfit: "elbise", outfitColor: "#5b1428", nose: 2, brows: 2, mouth: "duz", earrings: true, makeup: true, lip: "#8e1d32", chain: true, old: true, skin: "#f3d0b0", shades: true }),
  ali: L({ head: 3, hair: "kisa", hairColor: "#8a8580", outfit: "ceket", outfitColor: "#1c2230", nose: 4, brows: 1, mouth: "duz", facial: "biyik", glasses: true, old: true, skin: "#e8b48a" }),
  murat: L({ head: 0, hair: "kisa", hairColor: "#4a3426", outfit: "ceket", outfitColor: "#2d3e5c", nose: 0, brows: 1, mouth: "gulus", eyes: "iri", facial: "kirli", skin: "#eebf98" }),
  ayhan: L({ head: 3, hair: "dazlak", hairColor: "#8a8580", outfit: "deri", outfitColor: "#18171c", nose: 4, brows: 2, mouth: "duz", eyes: "kisik", facial: "biyik", gray: true, old: true, chain: true, tattoo: 1, skin: "#c98c5e" }),
};
export type CastKey = keyof typeof CAST;

// Oyuncunun seçebileceği 4 fenotip: kapı görevlisi kıyafeti siyah ceket
export const PLAYER_LOOKS: Look[] = [
  L({ skin: "#f6d3b3", hair: "kisa", hairColor: "#d9b05a", head: 0, nose: 3, brows: 1, facial: "yok", outfit: "ceket", outfitColor: "#22222b", mouth: "duz" }),
  L({ skin: "#eebf98", hair: "yanayatik", hairColor: "#1d1a1f", head: 2, nose: 1, brows: 0, facial: "kirli", outfit: "ceket", outfitColor: "#22222b", mouth: "duz" }),
  L({ skin: "#b97f52", hair: "kivircik", hairColor: "#1d1a1f", head: 1, nose: 0, brows: 2, facial: "sakal", outfit: "ceket", outfitColor: "#22222b", mouth: "duz" }),
  L({ skin: "#8d5a36", hair: "kazinmis", hairColor: "#1d1a1f", head: 3, nose: 4, brows: 0, facial: "kecisakal", outfit: "ceket", outfitColor: "#22222b", mouth: "duz" }),
  L({ gender: "k", skin: "#f6d3b3", hair: "atkuyrugu", hairColor: "#d9b05a", head: 0, nose: 3, brows: 1, outfit: "ceket", outfitColor: "#22222b", mouth: "duz", earrings: true, makeup: true, lip: "#a8325e" }),
  L({ gender: "k", skin: "#eebf98", hair: "kesik", hairColor: "#1d1a1f", head: 2, nose: 1, brows: 2, outfit: "ceket", outfitColor: "#22222b", mouth: "duz", earrings: true, makeup: true, lip: "#8a2a3c", eyes: "kisik" }),
  L({ gender: "k", skin: "#b97f52", hair: "afro", hairColor: "#1d1a1f", head: 1, nose: 0, brows: 1, outfit: "ceket", outfitColor: "#22222b", mouth: "duz", earrings: true, makeup: true, lip: "#c2304a" }),
  L({ gender: "k", skin: "#8d5a36", hair: "topuz", hairColor: "#1d1a1f", head: 0, nose: 4, brows: 3, outfit: "ceket", outfitColor: "#22222b", mouth: "duz", earrings: true, makeup: true, lip: "#8a2a3c" }),
];

// Kardeş ve anne oyuncuya benzesin
export function familyLook(key: "defne" | "anne", player: Look | null): Look {
  const l = CAST[key];
  if (!player) return l;
  return key === "defne" ? { ...l, skin: player.skin, hairColor: player.hairColor } : { ...l, skin: player.skin };
}
