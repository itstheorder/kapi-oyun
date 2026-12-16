import { describe, it, expect } from "vitest";
import { buildNight } from "../nights";
import type { VenueKey } from "../types";

// üst aramada kişiye uymayan eşya çıkmasın; yasaklı eşya kadında da çıkabilsin
describe("üst arama", () => {
  const all = (["arkasoda", "loca", "bortie", "klinik"] as VenueKey[]).flatMap((v) => [1, 2, 3, 4, 5, 6].flatMap((n) => buildNight(v, n, "Test").parties.flatMap((p) => p.members)));
  it("erkekten makyaj/toka, kelden tarak çıkmaz", () => {
    const fem = ["Ruj", "Toka", "Parfüm", "Makyaj aynası", "Rimel", "El kremi", "Dudak kremi"];
    expect(all.filter((m) => m.look.gender === "e" && m.items.some((i) => fem.includes(i))).map((m) => m.name)).toEqual([]);
    expect(all.filter((m) => (m.look.hair === "dazlak" || m.look.hair === "kazinmis") && m.items.includes("Tarak")).map((m) => m.name)).toEqual([]);
  });
  it("kadın da yasaklı eşya taşıyabilir", () => {
    expect(all.some((m) => m.weapon && m.look.gender === "k")).toBe(true);
    expect(all.some((m) => m.weapon && m.look.gender === "e")).toBe(true);
  });
});

// kapıda adlar karışmasın: bir gecede iki farklı kişi aynı adı taşımaz
describe("adlar ayrışır", () => {
  it("bir gecede aynı ad iki farklı kişide çıkmaz", () => {
    for (const v of ["arkasoda", "loca", "bortie", "klinik"] as VenueKey[])
      for (const n of [1, 2, 3, 4, 5, 6]) {
        const names = [...new Set(buildNight(v, n, "Test").parties.flatMap((p) => p.members.map((m) => m.name)))];
        const firsts = names.map((x) => x.split(" ")[0]);
        expect(firsts.filter((f, i) => firsts.indexOf(f) !== i), `${v}-${n}`).toEqual([]);
      }
  });
});
