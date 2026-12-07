import type { Gender } from "./types";

// Metinlerdeki {anahtar} işaretleri oyuncunun cinsiyetine göre doldurulur: [erkek, kadın]
const WORDS: Record<string, [string, string]> = {
  abi: ["abi", "abla"],
  Abi: ["Abi", "Abla"],
  Abiiii: ["Abiiii", "Ablaaaa"],
  abisi: ["abisi", "ablası"],
  cocuk: ["çocuk", "kızım"],
  cocuk0: ["çocuk", "kız"],
  cocuga: ["çocuğa", "kıza"],
  adam: ["adam", "kadın"],
  yakisiklimissin: ["Yakışıklıymışsın", "Güzelmişsin"],
  kapidaki: ["Kapıdaki yakışıklı", "Kapıdaki havalı kız"],
  // oyuncu kadınsa komiser Nazlı yerine Mesut olur
  nazli: ["Nazlı", "Mesut"],
  nazlinin: ["Nazlı'nın", "Mesut'un"],
  nazliya: ["Nazlı'ya", "Mesut'a"],
  karsi: ["kadın", "adam"],
};

export function gtext(s: string, g: Gender): string {
  if (!s || s.indexOf("{") < 0) return s;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (WORDS[k] ? WORDS[k][g === "k" ? 1 : 0] : m));
}
