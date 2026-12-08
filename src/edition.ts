// Sürüm: demo.html sayfası window.__KAPI_DEMO__ = true ile açar.
// Demo yalnızca Arka Soda'yı içerir: Arka Soda kapanınca oyun biter. Kaydı tam oyundan ayrı tutulur.
export const DEMO = typeof window !== "undefined" && (window as unknown as { __KAPI_DEMO__?: boolean }).__KAPI_DEMO__ === true;
