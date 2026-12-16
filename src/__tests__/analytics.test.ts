import { beforeEach, describe, expect, it, vi } from "vitest";
const store: Record<string, string> = {};
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => void (store[k] = v),
  removeItem: (k: string) => void delete store[k],
  clear: () => Object.keys(store).forEach((k) => delete store[k]),
});
const fetchMock = vi.fn(() => Promise.resolve(new Response()));
vi.stubGlobal("fetch", fetchMock);
import { extraShift, flush, isOff, OFF_KEY, screen, screenOf, setOff, track } from "../analytics";
import { loadSave, writeSave, newGame } from "../game/save";

describe("oyuncu istatistikleri", () => {
  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockClear();
  });
  it("ekran adları ve yer bilgisi", () => {
    expect(screenOf({ k: "night", venue: "loca", n: 3, extra: 0 })).toEqual({ ekran: "Kapı (gece)", mekan: "loca", gece: 3, ekstra: 0 });
    expect(screenOf({ k: "gate", venue: "bortie" }).ekran).toBe("Ekstra vardiya kararı");
    expect(screenOf({ k: "title" }).ekran).toBe("Ana ekran");
  });
  it("testte ve geliştirmede hiçbir şey göndermez", () => {
    screen({ k: "title" });
    track("deneme");
    extraShift("arkasoda", 1);
    flush();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("Ayarlar'dan kapatılıp açılabilir", () => {
    expect(isOff()).toBe(false);
    setOff(true);
    expect(localStorage.getItem(OFF_KEY)).toBe("1");
    setOff(false);
    expect(isOff()).toBe(false);
  });
  it("kayda dokunmaz", () => {
    const g = newGame("Barış", 1);
    writeSave(g);
    const before = localStorage.getItem("kapi-save");
    screen({ k: "night", venue: "arkasoda", n: 1, extra: 0 });
    extraShift("arkasoda", 1);
    setOff(true);
    setOff(false);
    expect(localStorage.getItem("kapi-save")).toBe(before);
    expect(loadSave()?.name).toBe("Barış");
  });
});
