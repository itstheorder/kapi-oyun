// Mobil uygulamada kaydın Preferences yedeği: geri yükleme ve her yazmada eşleme.
import { describe, test, expect, vi, beforeEach } from "vitest";

const prefs: Record<string, string> = {};
vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => true } }));
vi.mock("@capacitor/preferences", () => ({
  Preferences: {
    get: async ({ key }: { key: string }) => ({ value: prefs[key] ?? null }),
    set: async ({ key, value }: { key: string; value: string }) => void (prefs[key] = value),
    remove: async ({ key }: { key: string }) => void delete prefs[key],
  },
}));

class FakeStorage {
  data: Record<string, string> = {};
  getItem(k: string) { return this.data[k] ?? null; }
  setItem(k: string, v: string) { this.data[k] = v; }
  removeItem(k: string) { delete this.data[k]; }
}

async function boot() {
  vi.resetModules();
  (globalThis as any).Storage = class extends FakeStorage {};
  (globalThis as any).localStorage = new (globalThis as any).Storage();
  return (globalThis as any).localStorage as FakeStorage;
}
const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => { for (const k of Object.keys(prefs)) delete prefs[k]; });

describe("uygulama kaydı", () => {
  test("WebView verisi silinmişse kayıt Preferences'tan geri gelir", async () => {
    prefs["kapi-save"] = '{"v":6,"cep":5}';
    prefs["kapi-settings"] = '{"music":false}';
    const ls = await boot();
    const { bootNative } = await import("../native");
    await bootNative();
    expect(ls.getItem("kapi-save")).toBe('{"v":6,"cep":5}');
    expect(ls.getItem("kapi-settings")).toBe('{"music":false}');
  });

  test("localStorage'daki kayıt Preferences'a yazılır, sonraki her yazma da", async () => {
    const ls = await boot();
    ls.setItem("kapi-save", '{"v":6,"cep":1}');
    const { bootNative } = await import("../native");
    await bootNative();
    expect(prefs["kapi-save"]).toBe('{"v":6,"cep":1}');
    ls.setItem("kapi-save", '{"v":6,"cep":2}');
    ls.setItem("baska", "x");
    await flush();
    expect(prefs["kapi-save"]).toBe('{"v":6,"cep":2}');
    expect(prefs["baska"]).toBeUndefined();
    ls.removeItem("kapi-save");
    await flush();
    expect(prefs["kapi-save"]).toBeUndefined();
  });

  test("ikisi de varsa localStorage kazanır (en son yazılan)", async () => {
    prefs["kapi-save"] = '{"v":6,"cep":1}';
    const ls = await boot();
    ls.setItem("kapi-save", '{"v":6,"cep":9}');
    const { bootNative } = await import("../native");
    await bootNative();
    expect(ls.getItem("kapi-save")).toBe('{"v":6,"cep":9}');
    expect(prefs["kapi-save"]).toBe('{"v":6,"cep":9}');
  });
});
