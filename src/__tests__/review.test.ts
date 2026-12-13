import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@capgo/capacitor-in-app-review", () => ({ CapgoInAppReview: { requestReview: vi.fn(() => Promise.resolve()) } }));
const store: Record<string, string> = {};
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => void (store[k] = v),
  clear: () => Object.keys(store).forEach((k) => delete store[k]),
});
import { askReview, REVIEW_KEY, shouldAskReview } from "../review";

describe("puanlama penceresi", () => {
  beforeEach(() => localStorage.clear());
  it("sadece uygulamada, Arka Soda 2. gece özetinde", () => {
    expect(shouldAskReview("arkasoda", 2, 0, true)).toBe(true);
    expect(shouldAskReview("arkasoda", 2, 0, false)).toBe(false);
    expect(shouldAskReview("arkasoda", 1, 0, true)).toBe(false);
    expect(shouldAskReview("arkasoda", 2, 1, true)).toBe(false);
    expect(shouldAskReview("loca", 2, 0, true)).toBe(false);
  });
  it("bir kez sorar", () => {
    askReview();
    expect(localStorage.getItem(REVIEW_KEY)).toBe("1");
    expect(shouldAskReview("arkasoda", 2, 0, true)).toBe(false);
  });
});
