// Kapı ekipmanı: haftalık hesaptan sonra cepteki parayla alınır
import type { VenueKey } from "./types";

export interface GearItem {
  id: string;
  from?: VenueKey[]; // sadece bu mekanlarda satılır
  icon: string;
  title: string;
  desc: string;
  price: number;
}

export const GEAR: GearItem[] = [
  { id: "uv", icon: "◐", title: "UV kimlik lambası", desc: "Kimliği mor ışıkta gösterir. Hologramı olmayan sahte kimlikler hemen belli olur.", price: 2500 },
  { id: "dedektor", icon: "⌁", title: "El tipi metal dedektör", desc: "Üst aramadan önce tarar. Müdavimin üstünü aramadan bıçak var mı anlarsın.", price: 3000 },
  { id: "takim", icon: "▲", title: "Takım elbise", desc: "Kapıda ciddiye alınırsın. Hemen +5 itibar, sonraki mekanlara 60 itibarla başlarsın.", price: 4500 },
  { id: "kayit", icon: "●", title: "Ses kayıt cihazı", desc: "Cebe sığar, saatlerce kaydeder. Bir gün birinin ne dediğini kanıtlaman gerekebilir.", price: 6000, from: ["bortie", "klinik"] },
  { id: "senet", icon: "■", title: "Babanın senedi", desc: "Klinik'in kasasındaki senedi kapat. Annenin evi kimsenin elinde koz olmaz.", price: 30000, from: ["klinik"] },
];

export const gearFor = (venue: VenueKey) => GEAR.filter((g) => !g.from || g.from.includes(venue));
export const gearLeft = (owned: string[], venue: VenueKey) => gearFor(venue).filter((g) => !owned.includes(g.id));
