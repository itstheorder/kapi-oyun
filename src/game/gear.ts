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
  // 2026-12-11: paraya ikinci yarıda da anlam katan, kapı işine ait ekipmanlar
  { id: "fener", icon: "✦", title: t("gear.fener.1"), desc: t("gear.fener.2"), price: 6000 },
  { id: "telsiz", icon: "⌇", title: t("gear.telsiz.1"), desc: t("gear.telsiz.2"), price: 16_000, from: ["loca", "bortie", "klinik"] },
  { id: "cay", icon: "♨", title: t("gear.cay.1"), desc: t("gear.cay.2"), price: 8000, from: ["bortie", "klinik"] },
  { id: "cip", icon: "▣", title: t("gear.cip.1"), desc: t("gear.cip.2"), price: 30_000, from: ["bortie", "klinik"] },
  { id: "kayit", icon: "●", title: t("gear.GEAR.7"), desc: t("gear.GEAR.8"), price: 24_000, from: ["bortie", "klinik"] },
  { id: "senet", icon: "■", title: t("gear.GEAR.9"), desc: t("gear.GEAR.10"), price: 120_000, from: ["klinik"], needFlag: "senet_k2" },
];

// Klinik'teki senet: Süleyman'a geri ödenen para onun yatırdığı taksitlere gitti, kalan borç o kadar azalır
export const SENET = 120_000;
export const senetDue = (repaid: number) => Math.max(20_000, SENET - repaid);
export const priceOf = (g: GearItem, repaid: number) => (g.id === "senet" ? senetDue(repaid) : g.price);

export const gearFor = (venue: VenueKey, flags: Record<string, string> = {}) =>
  GEAR.filter((g) => (!g.from || g.from.includes(venue)) && (!g.needFlag || flags[g.needFlag]));
export const gearLeft = (owned: string[], venue: VenueKey, flags: Record<string, string> = {}) => gearFor(venue, flags).filter((g) => !owned.includes(g.id));
