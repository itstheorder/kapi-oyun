import { describe, test, expect } from "vitest";
import { buildNight } from "../nights";
import { issuesOf } from "../rules";
import { epilogue, knownPeople, memoryFlags } from "../arcs";
import type { NightConfig, VenueKey } from "../types";

const beatsOf = (c: NightConfig) => [
  ...c.parties.flatMap((p) => [...(p.beats ?? []), ...(p.after?.in?.beat ? [p.after.in.beat] : []), ...(p.after?.out?.beat ? [p.after.out.beat] : [])]),
  ...(c.moment?.beat ? [c.moment.beat] : []),
].map((b) => b.join(":"));

// gece -> o gece görülebilecek NPC anları
const PLAN: [VenueKey, number, string[]][] = [
  ["arkasoda", 2, ["hasan:a2"]],
  ["arkasoda", 4, ["hasan:a4"]],
  ["arkasoda", 5, ["selin:a5"]],
  ["arkasoda", 6, ["can:a6", "bora:a6"]],
  ["loca", 2, ["volkan:l2"]],
  ["loca", 4, ["selin:l4"]],
  ["loca", 5, ["nur:l5", "volkan:l5"]],
  ["bortie", 1, ["selin:b1", "selin:b1"]],
  ["bortie", 3, ["ozan:b3", "ozan:b3", "arda:b3"]],
  ["bortie", 5, ["tamer:b5"]],
  ["bortie", 6, ["can:b6", "bora:b6"]],
  ["klinik", 1, ["nur:k1", "sevgi:k1"]],
  ["klinik", 2, ["duru:k2"]],
  ["klinik", 5, ["volkan:k5"]],
  ["klinik", 6, ["ozan:k6"]],
];

describe("NPC yolları", () => {
  test("her an planlanan gecede, başka gecede yok", () => {
    for (const v of ["arkasoda", "loca", "bortie", "klinik"] as VenueKey[])
      for (let n = 1; n <= 6; n++) {
        const want = PLAN.find(([pv, pn]) => pv === v && pn === n)?.[2] ?? [];
        expect(beatsOf(buildNight(v, n, "Emir")).sort(), `${v} ${n}`).toEqual([...want].sort());
      }
  });

  test("yeni misafirler kurala uygun; uğrayanlar hiç sayılmaz", () => {
    for (const [v, n] of PLAN) {
      const c = buildNight(v, n, "Emir");
      for (const p of c.parties) {
        if (!p.beats || p.story) continue;
        if (v === "klinik") continue; // Klinik'te mevcut müdavimlere satır eklenir
        for (const m of p.members) expect(issuesOf(m, c), `${v} ${n} ${m.name}`).toEqual([]);
      }
    }
  });

  test("Cem Bortie 6'da kendi kimliğiyle, bugün 18", () => {
    const c = buildNight("bortie", 6, "Emir");
    const cem = c.parties.flatMap((p) => p.members).find((m) => m.name === "Cem Delik")!;
    expect(cem.card?.birth).toBe("17.12.2008");
    expect(cem.fakeId).toBe(false);
    expect(cem.ticket?.name).toBe("Cem Delik");
  });

  test("karara göre satır: Loca 4'te alınan Alperen Bortie 3'te kavgayı anlatır", () => {
    const line = (f: Record<string, string>) => buildNight("bortie", 3, "Emir", 0, f).parties.find((p) => p.beats?.some((b) => b[0] === "arda"))!.lines;
    expect(line({ m_arda_loca4: "al" }).join(" ")).toContain("kavga");
    expect(line({ m_arda_loca4: "ret" }).join(" ")).toContain("gol");
    expect(line({})).toHaveLength(2); // sakatlık + saç sorusu
  });

  test("kapıda çevrilen Nur Hanım sonra bir şey anlatmaz", () => {
    const nur = (f: Record<string, string>) => buildNight("loca", 5, "Emir", 0, f).parties.find((p) => p.members.some((m) => m.regular === "nur"))!.lines.at(-1)!;
    expect(nur({})).toContain("Öner");
    expect(nur({ m_nur_loca2: "ret" })).not.toContain("Öner");
  });

  test("hafıza, defter ve son", () => {
    const c = buildNight("arkasoda", 5, "Emir");
    const p = c.parties.find((x) => x.beats)!;
    const f = Object.fromEntries(memoryFlags(p.members, [p.members[0]], "arkasoda", 5, false));
    expect(Object.keys(f).sort()).toEqual(["m_mert", "m_mert_arkasoda5", "m_selin", "m_selin_arkasoda5"]);
    expect(knownPeople({})).toEqual([]);
    expect(knownPeople({ m_tamer: "al", t_volkan: "l5" }).map((k) => k.key)).toEqual(["tamer", "volkan"]);
    const all = { t_can: "b6", t_bora: "b6", t_tamer: "b5", m_nur: "al", m_ozan: "al", t_volkan: "k5", t_selin: "b1", t_arda: "b3", t_hasan: "a4", son: "iyi" };
    expect(epilogue(all)).toHaveLength(6);
    expect(epilogue({ ...all, teklif: "kabul", son: "kotu_ajan" }).join(" ")).toContain("Volkan aşağı indi");
    expect(epilogue({})).toEqual([]);
  });
});
