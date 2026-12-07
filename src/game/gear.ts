import { m } from "./money";
// Kapı ekipmanı: haftalık hesaptan sonra cepteki parayla alınır
import type { VenueKey } from "./types";

export interface GearItem {
  id: string;
  from?: VenueKey[]; // sadece bu mekanlarda satılır
  needFlag?: string; // ancak bu seçim yapıldıktan sonra görünür
  icon: string;
  title: string;
  desc: string;
  price: number;
}

export const GEAR: GearItem[] = [
  { id: "uv", icon: "◐", title: "UV kimlik lambası", desc: "Kimliği mor ışıkta gösterir. Hologramı olmayan sahte kimlikler hemen belli olur.", price: m(2500) },
  { id: "dedektor", icon: "⌁", title: "El tipi metal dedektör", desc: "Üst aramadan önce tarar. Müdavimin üstünü aramadan bıçak var mı anlarsın.", price: m(3000) },
  { id: "takim", icon: "▲", title: "Takım elbise", desc: "Kapıda ciddiye alınırsın. Hemen +5 itibar, sonraki mekanlara 60 itibarla başlarsın.", price: m(4500) },
  { id: "kayit", icon: "●", title: "Ses kayıt cihazı", desc: "Cebe sığar, saatlerce kaydeder. Bir gün birinin ne dediğini kanıtlaman gerekebilir.", price: m(6000), from: ["bortie", "klinik"] },
  { id: "senet", icon: "■", title: "Senedin taksitleri", desc: "Babanın senedinde birikmiş üç taksit. Ödersen annenin evi icraya gitmez.", price: m(30000), from: ["klinik"], needFlag: "senet_k2" },
];

export const gearFor = (venue: VenueKey, flags: Record<string, string> = {}) =>
  GEAR.filter((g) => (!g.from || g.from.includes(venue)) && (!g.needFlag || flags[g.needFlag]));
export const gearLeft = (owned: string[], venue: VenueKey, flags: Record<string, string> = {}) => gearFor(venue, flags).filter((g) => !owned.includes(g.id));
