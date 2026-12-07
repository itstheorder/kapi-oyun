// Kapı ekipmanı: haftalık hesaptan sonra cepteki parayla alınır
export interface GearItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
  price: number;
}

export const GEAR: GearItem[] = [
  { id: "uv", icon: "◐", title: "UV kimlik lambası", desc: "Kimliği mor ışıkta gösterir. Hologramı olmayan sahte kimlikler hemen belli olur.", price: 2500 },
  { id: "dedektor", icon: "⌁", title: "El tipi metal dedektör", desc: "Üst aramadan önce tarar. Müdavimin üstünü aramadan bıçak var mı anlarsın.", price: 3000 },
  { id: "takim", icon: "▲", title: "Takım elbise", desc: "Kapıda ciddiye alınırsın. Hemen +5 itibar, sonraki mekanlara 60 itibarla başlarsın.", price: 4500 },
];

export const gearLeft = (owned: string[]) => GEAR.filter((g) => !owned.includes(g.id));
