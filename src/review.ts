// Mağaza puanlama penceresi (iOS: SKStoreReviewController, Android: Play In-App Review).
// Sadece uygulamada ve bir kez: Arka Soda'nın 2. gecesinin özet ekranı açılınca.
// Pencerenin gerçekten çıkıp çıkmayacağına Apple/Google karar verir (iOS'ta yılda en fazla 3 kez).
// Kayda yazılmaz: ayrı anahtar, kayıt sürümü değişmez.
import { CapgoInAppReview } from "@capgo/capacitor-in-app-review";
import { IS_NATIVE } from "./native";

export const REVIEW_KEY = "kapi-review-asked";

export function shouldAskReview(venue: string, n: number, extra: number, native = IS_NATIVE): boolean {
  if (!native || venue !== "arkasoda" || n !== 2 || extra) return false;
  try {
    return localStorage.getItem(REVIEW_KEY) !== "1";
  } catch {
    return false;
  }
}

export function askReview() {
  try {
    localStorage.setItem(REVIEW_KEY, "1");
  } catch {
    /* depolama yoksa yine de bir kez dene */
  }
  void CapgoInAppReview.requestReview().catch(() => {});
}
