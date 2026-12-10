import { describe, test, expect, beforeEach } from "vitest";
import { loadSave, writeSave, newGame, SAVE_VERSION } from "../save";
import fs from "node:fs";
import path from "node:path";

const store: Record<string, string> = {};
beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  (globalThis as any).localStorage = {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => (store[k] = v),
    removeItem: (k: string) => delete store[k],
  };
});
const put = (s: unknown) => (store["kapi-save"] = JSON.stringify(s));
const fixtures = path.resolve(__dirname, "../../../tools/test/fixtures");

describe("kayıt", () => {
  test("yaz ve oku aynı durumu verir", () => {
    const g = { ...newGame("Emir", 2), cep: 12_345, flags: { zarf: "sus" } };
    writeSave(g);
    const s = loadSave()!;
    expect(s.v).toBe(SAVE_VERSION);
    const { v: _v, savedAt: _t, ...rest } = s;
    expect(rest).toEqual(g);
  });

  test("tam oyun kilidinden önceki kayıt (v6) cihazda tam oyunu açar, yenisi açmaz", () => {
    put({ ...newGame("E"), v: 6, cp: { at: "night", venue: "arkasoda", n: 2, extra: 0 } });
    expect(loadSave()).not.toBeNull();
    expect(store["kapi-unlock"]).toBe("1");
    delete store["kapi-unlock"];
    writeSave(newGame("Yeni"));
    expect(loadSave()).not.toBeNull();
    expect(store["kapi-unlock"]).toBeUndefined();
  });

  test("bozuk ya da gelecekteki kayıt yok sayılır", () => {
    store["kapi-save"] = "{bozuk";
    expect(loadSave()).toBeNull();
    put({ ...newGame("E"), v: SAVE_VERSION + 1 });
    expect(loadSave()).toBeNull();
  });

  test("bütün örnek kayıtlar açılır ve eksik alan kalmaz", () => {
    const keys = Object.keys(newGame());
    for (const f of fs.readdirSync(fixtures)) {
      put(JSON.parse(fs.readFileSync(path.join(fixtures, f), "utf8")));
      const s = loadSave();
      expect(s, f).not.toBeNull();
      for (const k of keys) expect(s![k as keyof typeof s], `${f}: ${k}`).toBeDefined();
    }
  });

  test("v4 kayıtta paralar 4 ile çarpılır, v1 kayıt Bortie başına taşınır", () => {
    put({ v: 4, cp: { at: "night", venue: "loca", n: 2, extra: 0 }, name: "E", kasa: 1000, cep: 250, debt: 10, bribeTotal: 5, history: [{ title: "Arka Soda", kasa: 100, rep: 90, nights: 6 }] });
    const s = loadSave()!;
    expect([s.kasa, s.cep, s.debts.suleyman, s.bribeTotal, s.history[0].kasa]).toEqual([4000, 1000, 40, 20, 400]);
    expect(s.warned).toContain("swipe");
    put({ v: 1, cp: { at: "end" }, name: "E", kasa: 10, rep: 80 });
    const o = loadSave()!;
    expect(o.cp).toEqual({ at: "bortieIntro" });
    expect(o.history.map((h) => h.title)).toContain("Loca");
  });

  test("v5 kayıtta önceki seçimlerin parası işaretlenir (iki kez sayılmasın)", () => {
    put({ ...newGame("E"), v: 5, flags: { zarf: "soyle", senet_k2: "odedi", teklif: "kabul" } });
    const s = loadSave()!;
    expect(s.applied).toEqual({ zarf: { cep: 40_000 }, senet_k2: { cep: -120_000, gear: "senet" }, teklif: { cep: 60_000 } });
  });

  test("v7 kayıttaki tek borç Süleyman'a yazılır, eski debt alanı kalkar, kayıt her yerinden açılır", () => {
    const { debts: _d, repaid: _r, ...old } = newGame("E");
    put({ ...old, v: 7, debt: 20_800, cp: { at: "night", venue: "bortie", n: 5, extra: 0 } });
    const s = loadSave()!;
    expect(s.v).toBe(SAVE_VERSION);
    expect(s.debts).toEqual({ suleyman: 20_800, kerem: 0, leyla: 0 });
    expect(s.repaid).toBe(0);
    expect("debt" in s).toBe(false);
    expect(s.cp).toEqual({ at: "night", venue: "bortie", n: 5, extra: 0 });
  });

  test("fixture kayıtları v8'e çevrilir, borç Süleyman'da", () => {
    for (const f of fs.readdirSync(fixtures).filter((x) => x.endsWith(".json"))) {
      const raw = JSON.parse(fs.readFileSync(path.join(fixtures, f), "utf8"));
      put(raw);
      const s = loadSave()!;
      expect(s, f).not.toBeNull();
      expect(s.debts.kerem + s.debts.leyla, f).toBe(0);
      expect(s.debts.suleyman, f).toBe(raw.v < 5 ? Math.round((raw.debt ?? 0) * 4) : raw.debt ?? 0);
    }
  });
});
