import { describe, test, expect } from "vitest";
import { phaseAfter, phaseFromCheckpoint, applyChoice, upcomingBill, choiceIds, CHAPTERS, VENUE_ORDER, type Phase, type Run } from "../flow";
import { afterLoca5, afterKlinik2, afterKlinik5, finaleScene } from "../story";
import { newGame } from "../save";
import { VENUES } from "../nights";

const run = (o: Partial<Run> = {}): Run => ({ name: "Emir", ext: 0, kasa: 0, rep: 50, flags: {}, paid: [], gear: [], ...o });
// faz zincirini sahne/gece görene kadar yürür
function chain(p: Phase): string[] {
  const out: string[] = [];
  let q: Phase | undefined = p;
  while (q) {
    out.push(q.k === "scene" ? `scene:${q.def.id}` : q.k === "night" ? `night:${q.venue}${q.n}` : q.k === "bills" || q.k === "shop" ? `${q.k}:${q.id}` : q.k);
    q = "next" in q ? q.next : undefined;
  }
  return out;
}

describe("akış", () => {
  test("her mekan sırayla bir sonrakine bağlanır", () => {
    for (const [i, v] of VENUE_ORDER.entries()) expect(CHAPTERS[v].next).toBe(VENUE_ORDER[i + 1] ?? null);
    for (const v of VENUE_ORDER) expect(CHAPTERS[v].after(run()).length).toBe(VENUES[v].nights - 1);
  });

  test("Arka Soda 3. geceden sonra ev hesabı, dükkan, telefon, sahne, 4. gece", () => {
    expect(chain(phaseAfter(run(), "arkasoda", 3, 0))).toEqual(["bills:arkasoda-3", "shop:arkasoda-3", "phone", "scene:n3", "night:arkasoda4"]);
  });

  test("ödenen hesap ve bakılan dükkan tekrar açılmaz", () => {
    expect(chain(phaseAfter(run({ paid: ["arkasoda-3", "shop-arkasoda-3"] }), "arkasoda", 3, 0))[0]).toBe("phone");
  });

  test("hedef tutarsa bir sonraki mekan, tutmazsa ekstra vardiya", () => {
    const pass = chain(phaseAfter(run({ kasa: 1e9, rep: 100, paid: ["loca-6", "shop-loca-6"] }), "loca", 6, 0));
    expect(pass).toEqual(["scene:nazli", "scene:lkarar", "scene:bortieintro", "night:bortie1"]);
    const fail = chain(phaseAfter(run({ paid: ["loca-6", "shop-loca-6"] }), "loca", 6, 0));
    expect(fail.slice(-1)).toEqual(["gate"]);
  });

  test("Klinik 6. geceden sonra dükkan yok, final gelir", () => {
    expect(chain(phaseAfter(run({ gear: [] }), "klinik", 6, 0))).toEqual(["bills:klinik-6", "final"]);
  });

  test("her kayıt noktasından devam edilebilir", () => {
    const cps = [{ at: "intro" }, { at: "locaIntro" }, { at: "bortieIntro" }, { at: "klinikIntro" }, { at: "final" }, { at: "end" }, { at: "gate", venue: "loca" }, { at: "night", venue: "bortie", n: 3, extra: 0 }, { at: "after", venue: "klinik", n: 2, extra: 0 }] as const;
    for (const cp of cps) expect(phaseFromCheckpoint(run(), cp)).toBeTruthy();
  });
});

describe("seçimler bir kez sayılır", () => {
  const zarf = afterLoca5().beats.find((b) => b.choice?.id === "zarf")!.choice!;
  const soyle = zarf.options.find((o) => o.key === "soyle")!;
  const sus = zarf.options.find((o) => o.key === "sus")!;

  test("aynı seçim tekrar yapılırsa para bir kez girer", () => {
    let s = { ...newGame("E"), cep: 1000 };
    s = applyChoice(s, "zarf", soyle);
    s = applyChoice(s, "zarf", soyle);
    expect(s.cep).toBe(1000 + soyle.cep!);
  });

  test("yeniden oynanırken başka seçenek seçilirse önceki para geri alınır", () => {
    let s = { ...newGame("E"), cep: 1000 };
    s = applyChoice(s, "zarf", soyle);
    s = applyChoice(s, "zarf", sus);
    expect(s.cep).toBe(1000);
    expect(s.flags.zarf).toBe("sus");
  });

  test("senet: iki kez ödenmez, vazgeçilirse eşya da geri alınır", () => {
    const opts = afterKlinik2().beats.find((b) => b.choice?.id === "senet_k2")!.choice!.options;
    const odedi = opts.find((o) => o.gear === "senet")!;
    const sonra = opts.find((o) => o.gear !== "senet")!;
    let s = { ...newGame("E"), cep: 200_000 };
    s = applyChoice(s, "senet_k2", odedi);
    s = applyChoice(s, "senet_k2", odedi);
    expect(s.cep).toBe(80_000);
    expect(s.gear.filter((g) => g === "senet")).toHaveLength(1);
    s = applyChoice(s, "senet_k2", sonra);
    expect(s.cep).toBe(200_000);
    expect(s.gear).not.toContain("senet");
  });

  test("sahnedeki seçim kimlikleri bulunur", () => {
    expect(choiceIds(afterKlinik5({}, false))).toContain("teklif");
    expect(choiceIds(finaleScene("E", {}, { cep: 0, gear: [], bribeTotal: 0 }))).toContain("son");
  });
});

test("sıradaki gider: kaç gece kaldı, ne kadar", () => {
  expect(upcomingBill("arkasoda", 1, 0, [])).toEqual({ in: 2, total: 22_000 });
  expect(upcomingBill("arkasoda", 3, 0, [])?.in).toBe(0);
  expect(upcomingBill("arkasoda", 4, 0, ["arkasoda-3"])).toEqual({ in: 2, total: 24_000 });
  expect(upcomingBill("arkasoda", 2, 1, [])).toBeNull();
});
