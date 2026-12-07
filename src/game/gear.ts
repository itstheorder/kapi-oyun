import { t } from "../i18n";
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
  { id: "uv", icon: "◐", title: t("gear.GEAR.1"), desc: t("gear.GEAR.2"), price: 10_000 },
  { id: "dedektor", icon: "⌁", title: t("gear.GEAR.3"), desc: t("gear.GEAR.4"), price: 12_000 },
  { id: "takim", icon: "▲", title: t("gear.GEAR.5"), desc: t("gear.GEAR.6"), price: 18_000 },
  { id: "kayit", icon: "●", title: t("gear.GEAR.7"), desc: t("gear.GEAR.8"), price: 24_000, from: ["bortie", "klinik"] },
  { id: "senet", icon: "■", title: t("gear.GEAR.9"), desc: t("gear.GEAR.10"), price: 120_000, from: ["klinik"], needFlag: "senet_k2" },
];

export const gearFor = (venue: VenueKey, flags: Record<string, string> = {}) =>
  GEAR.filter((g) => (!g.from || g.from.includes(venue)) && (!g.needFlag || flags[g.needFlag]));
export const gearLeft = (owned: string[], venue: VenueKey, flags: Record<string, string> = {}) => gearFor(venue, flags).filter((g) => !owned.includes(g.id));
