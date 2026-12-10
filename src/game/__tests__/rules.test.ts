import { describe, test, expect } from "vitest";
import { issuesOf, evaluate, bribeOutcome, memberOk } from "../rules";
import { trustOf } from "../story";
import { buildNight, VENUES } from "../nights";
import type { Person } from "../types";

const cfg = buildNight("loca", 2, "Emir", 0, {}, "e");
const clean = (): Person => {
  for (const p of cfg.parties) for (const m of p.members) if (!issuesOf(m, cfg).length) return m;
  throw new Error("temiz misafir yok");
};
const never = () => 0.999;
const always = () => 0;

describe("kurallar", () => {
  test("kimliksiz, reşit olmayan ve sarhoş yakalanır", () => {
    const p = clean();
    expect(issuesOf({ ...p, card: null }, cfg)).toContain("kimliksiz");
    expect(issuesOf({ ...p, age: 17 }, cfg)).toContain("resit");
    expect(issuesOf({ ...p, drunk: true }, cfg)).toContain("sarhos");
    expect(issuesOf({ ...p, drunk: true }, cfg, { afterOne: false, listed: true, vip: true })).toEqual([]);
  });

  test("temiz misafir harcamasını kasaya yazar, risk yok", () => {
    const p = clean();
    const o = evaluate(cfg, [p], [], [], false, 0, undefined, always);
    expect(o.revenue).toBe(p.spend);
    expect(o.violations).toHaveLength(0);
  });

  test("risk olasılıklı: şanslı gece olay çıkmaz, şanssız gece çıkar", () => {
    const p = { ...clean(), drunk: true };
    expect(evaluate(cfg, [p], [], [], false, 0, undefined, never).violations).toHaveLength(0);
    const bad = evaluate(cfg, [p], [], [], false, 0, undefined, always).violations;
    expect(bad[0].code).toBe("sarhos");
    expect(bad[0].money).toBe(1200);
  });

  test("rüşvet: görülmezse cebe girer, görülürse geri verilir", () => {
    const p = clean();
    const b = { key: p.key, amount: 4000 };
    expect(bribeOutcome(b, [p], 0.25, never).kept).toBe(4000);
    const c = bribeOutcome(b, [p], 0.25, always);
    expect(c.kept).toBe(0);
    expect(c.caught?.rep).toBe(6);
    expect(bribeOutcome(b, [], 0.25, always).kept).toBe(0);
  });

  test("üye kartı: süresi dolmuş geçmez", () => {
    const k = buildNight("klinik", 1, "Emir", 0, {}, "e");
    const withCard = k.parties.flatMap((p) => p.members).find((m) => m.member && memberOk(m))!;
    expect(memberOk({ ...withCard, member: { ...withCard.member!, untilY: 2026, untilM: 11 } })).toBe(false);
  });

  test("hedefler 2026 fiyatlarıyla", () => {
    expect([VENUES.arkasoda.goalKasa, VENUES.loca.goalKasa, VENUES.bortie.goalKasa]).toEqual([232_000, 480_000, 920_000]);
  });
});

describe("Nazlı'nın güveni", () => {
  const ctx = { cep: 0, gear: [], bribeTotal: 0 };
  test("artı en az eksi kadarsa mikrofon", () => {
    expect(trustOf({}, ctx).ok).toBe(true);
    expect(trustOf({ zarf: "soyle" }, ctx).ok).toBe(false);
    expect(trustOf({ zarf: "soyle", canta: "ret" }, ctx).ok).toBe(true);
  });
  test("₺32.000 ve üstü rüşvet eksi sayılır", () => {
    expect(trustOf({}, { ...ctx, bribeTotal: 31_999 }).minus).toHaveLength(0);
    expect(trustOf({}, { ...ctx, bribeTotal: 32_000 }).minus).toHaveLength(1);
  });
});

describe("tek gecelik kurallar ve sıra sabrı", () => {
  test("Arka Soda 5: şapkayla girilmez, birkaç misafir şapkalı gelir", () => {
    const c = buildNight("arkasoda", 5, "Emir", 0, {}, "e");
    expect(c.special).toBeTruthy();
    expect(c.rules[0]).toBe(c.special);
    const capped = c.parties.flatMap((p) => p.members).filter((m) => m.look.cap);
    expect(capped.length).toBeGreaterThan(1);
    expect(issuesOf(capped[0], c)).toContain("sapka");
    // ertesi gece kural yok
    expect(issuesOf(capped[0], buildNight("arkasoda", 6, "Emir", 0, {}, "e"))).not.toContain("sapka");
  });
  test("Loca 3 listesi 00:00'da, Bortie 3 25 yaş", () => {
    expect(buildNight("loca", 3, "E", 0, {}, "e").listFrom).toBe(60);
    expect(buildNight("loca", 4, "E", 0, {}, "e").listFrom).toBeUndefined();
    const b = buildNight("bortie", 3, "E", 0, {}, "e");
    expect(b.features.minAge).toBe(25);
    const p = { ...b.parties[0].members[0], age: 23 };
    expect(issuesOf(p, b)).toContain("yas");
  });
  test("kural kâğıdı tek gecelik kuralla çelişmez", () => {
    const l3 = buildNight("loca", 3, "E", 0, {}, "e").rules.join(" ");
    expect(l3).toContain("Gece yarısından");
    expect(l3).not.toContain("Saat birden");
    expect(buildNight("loca", 4, "E", 0, {}, "e").rules.join(" ")).toContain("Saat birden");
    const b3 = buildNight("bortie", 3, "E", 0, {}, "e").rules.join(" ");
    expect(b3).toContain("25 yaşından");
    expect(b3).not.toContain("18 yaşından");
    // her gecenin kâğıdında denge anlatılır
    for (const [v, n] of [["arkasoda", 1], ["arkasoda", 3], ["loca", 1], ["bortie", 4], ["klinik", 1]] as const) {
      expect(buildNight(v, n, "E", 0, {}, "e").rules.some((r) => r.includes("dengeli"))).toBe(true);
    }
  });
  test("ilk gece süre yok, sonrakilerde var; ekstra vardiyada özel kural yok", () => {
    expect(buildNight("arkasoda", 1, "E", 0, {}, "e").patience).toBe(false);
    expect(buildNight("arkasoda", 2, "E", 0, {}, "e").patience).toBe(true);
    expect(buildNight("arkasoda", 0, "E", 1, {}, "e").special).toBeUndefined();
  });
});
