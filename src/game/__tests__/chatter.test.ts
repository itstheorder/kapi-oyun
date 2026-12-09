import { describe, test, expect } from "vitest";
import { buildNight } from "../nights";
import { makeChatter, reactionLine } from "../chatter";
import type { VenueKey } from "../types";

const VENUES: VenueKey[] = ["arkasoda", "loca", "bortie", "klinik"];
const lines = (v: VenueKey, n: number) => buildNight(v, n, "Emir").parties.map((p) => [p.lines.join("/"), p.bribe?.late ?? "", p.comeback?.lines[0] ?? ""].join("#"));

describe("kalabalığın cümleleri", () => {
  test("aynı gece her açılışta aynı kalabalık ve aynı cümleler", () => {
    for (const v of VENUES) for (let n = 1; n <= 6; n++) expect(lines(v, n)).toEqual(lines(v, n));
  });

  test("deste bitmeden aynı cümle gelmez", () => {
    const ch = makeChatter("loca", 3);
    const seen = new Set<string>();
    for (let i = 0; i < 8; i++) {
      const l = ch.line("vague");
      expect(seen.has(l)).toBe(false);
      seen.add(l);
    }
  });

  test("hiçbir rastgele cümlede doldurulmamış işaret kalmaz", () => {
    for (const v of VENUES)
      for (let n = 1; n <= 6; n++)
        for (const p of buildNight(v, n, "Emir", 0, {}, "k").parties) {
          for (const l of [...p.lines, p.bribe?.late ?? "", p.bond?.line ?? ""]) expect(l).not.toMatch(/\{\w+\}/);
          for (const l of p.lines) expect(l[0]).toBe(l[0].toLocaleUpperCase("tr-TR"));
        }
  });

  test("rüşvet teklifi sayısı değişmez, bir kısmı retten sonra gelir", () => {
    let all = 0, late = 0;
    for (const v of VENUES) for (let n = 1; n <= 6; n++) for (const p of buildNight(v, n, "Emir").parties) if (p.bribe) { all++; if (p.bribe.late) late++; }
    expect(late).toBeGreaterThan(all * 0.15);
    expect(late).toBeLessThan(all * 0.55);
  });

  test("geri dönen misafir sadece kalabalıktan ve tek kişilik gruptan", () => {
    for (const v of VENUES)
      for (let n = 1; n <= 6; n++)
        for (const p of buildNight(v, n, "Emir").parties)
          if (p.comeback) {
            expect(p.story).toBeUndefined();
            expect(p.members.length).toBe(1);
            expect(p.comeback.members[0].name).toBe(p.members[0].name);
          }
  });

  test("tek kişi girince ya da çevrilince tepki tekil konuşur", () => {
    const plural = /gidelim|geçelim|gideriz|anladık|mahalleliyiz|gidiyoruz/;
    for (const v of ["arkasoda", "loca", "bortie", "klinik"] as const)
      for (const admit of [true, false])
        for (let k = 0; k < 40; k++) {
          const line = reactionLine(v, admit, () => k / 40, false);
          expect(line).not.toMatch(plural);
          expect(line).not.toContain("~");
          expect(reactionLine(v, admit, () => k / 40, true)).not.toContain("~");
        }
  });
});
