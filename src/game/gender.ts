import type { Gender } from "./types";
import { t } from "../i18n";

// Metinlerdeki {anahtar} işaretleri oyuncunun cinsiyetine göre doldurulur (sözcükler dil dosyasında: gender.<anahtar>.e / .k)
// oyuncu kadınsa komiser Nazlı yerine Mesut olur
const KEYS = new Set(["abi", "Abi", "Abiiii", "abisi", "cocuk", "cocuk0", "cocuga", "adam", "yakisiklimissin", "kapidaki", "nazli", "nazlinin", "nazliya", "karsi"]);

export function gtext(s: string, g: Gender): string {
  if (!s || s.indexOf("{") < 0) return s;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (KEYS.has(k) ? t(`gender.${k}.${g === "k" ? "k" : "e"}`) : m));
}
