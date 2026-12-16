// Oyuncu paneli (PostHog, Avrupa sunucusu). Tamamen anonim:
// - her cihaza rastgele bir numara verilir (kapi-anon-id); oyuncunun adı, kaydı, IP'si ya da konumu gönderilmez
// - reklam kimliği, takip ve başka uygulamalarla eşleştirme yok (iOS'ta izin penceresi gerekmez)
// - Ayarlar'dan kapatılabilir (kapi-anon-off)
// Kayda dokunmaz: kendi anahtarlarıyla tutulur, kayıt sürümü değişmez.
// Sadece canlı oyunda gönderir: geliştirme, testler, localhost ve otomatik tarayıcılar (video çekimi) hiçbir şey göndermez.
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { IS_NATIVE } from "./native";
import { DEMO } from "./edition";
import type { Phase } from "./game/flow";

// PostHog proje anahtarı: herkese açık, sadece veri göndermeye yarar (panel okunamaz). Boşsa hiçbir şey gönderilmez.
export const POSTHOG_KEY = "phc_wB3UtGJohKXzfATdWmfakq4m6GtyhH7LWb5dWh96zKmW";
const HOST = "https://eu.i.posthog.com";

export const ID_KEY = "kapi-anon-id";
export const OFF_KEY = "kapi-anon-off";
const EXTRA_KEY = "kapi-anon-ext";
// bir ekranda bundan uzun kalınırsa (telefon açık bırakılmış) süre bu kadar sayılır
const MAX_SEC = 30 * 60;

type Props = Record<string, unknown>;
interface Ev { event: string; properties: Props; timestamp: string }

const get = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const put = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* depolama kapalı */
  }
};

export function isOff() {
  return get(OFF_KEY) === "1";
}
export function setOff(off: boolean) {
  if (off) {
    queue.length = 0;
    put(OFF_KEY, "1");
  } else {
    put(OFF_KEY, null);
    startAnalytics();
  }
}

function canSend() {
  if (!POSTHOG_KEY || !import.meta.env.PROD || isOff()) return false;
  if (typeof window === "undefined" || typeof fetch !== "function") return false;
  if (navigator.webdriver) return false;
  // uygulama içi WebView de "localhost" adresinden açılır, o sayılır
  if (!IS_NATIVE && /^(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.)/.test(location.hostname)) return false;
  return true;
}

function anonId() {
  let id = get(ID_KEY);
  if (!id) {
    id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    put(ID_KEY, id);
  }
  return id;
}

// Panelde gösterilen ekran adı ve yeri
export function screenOf(p: Phase): { ekran: string; mekan?: string; gece?: number; ekstra?: number; sahne?: string } {
  switch (p.k) {
    case "title": return { ekran: "Ana ekran" };
    case "name": return { ekran: "İsim" };
    case "pick": return { ekran: "Karakter seçimi" };
    case "scene": return { ekran: "Hikaye", sahne: p.def.id };
    case "night": return { ekran: "Kapı (gece)", mekan: p.venue, gece: p.n, ekstra: p.extra };
    case "summary": return { ekran: "Gece özeti", mekan: p.venue, gece: p.n, ekstra: p.extra };
    case "gate": return { ekran: "Ekstra vardiya kararı", mekan: p.venue };
    case "phone": return { ekran: "Telefon" };
    case "bills": return { ekran: "Faturalar", sahne: p.id };
    case "shop": return { ekran: "Market", sahne: p.id };
    case "final": return { ekran: "Final" };
    case "end": return { ekran: "Son" };
  }
}

const queue: Ev[] = [];
let version = "web";
let cur: { s: ReturnType<typeof screenOf>; t: number } | null = null;
let sessionStart = Date.now();
let started = false;

function person(): Props {
  const s = cur?.s;
  return {
    platform: IS_NATIVE ? Capacitor.getPlatform() : DEMO ? "web-demo" : "web",
    surum: version,
    son_ekran: s?.ekran,
    ...(s?.mekan ? { son_mekan: s.mekan, son_gece: s.ekstra ? `ekstra ${s.ekstra}` : s.gece } : {}),
    toplam_ekstra: Number(get(EXTRA_KEY) ?? 0),
  };
}

export function track(event: string, props: Props = {}) {
  if (!canSend()) return;
  queue.push({
    event,
    // $geoip_disable: konum (şehir/ülke) hesaplanmaz
    properties: { distinct_id: anonId(), $geoip_disable: true, $set: person(), ...props },
    timestamp: new Date().toISOString(),
  });
  if (queue.length >= 20) flush();
}

export function flush() {
  if (!queue.length || !canSend()) return;
  const batch = queue.splice(0, queue.length);
  void fetch(`${HOST}/batch/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: POSTHOG_KEY, batch }),
    // uygulama arka plana geçerken de gitsin
    keepalive: true,
  }).catch(() => {
    /* internet yoksa bu paket kaybolur; oyun etkilenmez */
  });
}

// ekranın süresi kapanırken yazılır
function closeScreen() {
  if (!cur) return;
  const sec = Math.min(MAX_SEC, Math.round((Date.now() - cur.t) / 1000));
  track("ekran_bitti", { ...cur.s, sure_sn: sec });
  cur = { ...cur, t: Date.now() };
}

export function screen(p: Phase) {
  if (!canSend()) return;
  closeScreen();
  cur = { s: screenOf(p), t: Date.now() };
  track("ekran", cur.s);
}

export function extraShift(venue: string, k: number) {
  put(EXTRA_KEY, String(Number(get(EXTRA_KEY) ?? 0) + 1));
  track("ekstra_vardiya", { mekan: venue, kacinci: k });
}

export function startAnalytics() {
  if (started || !canSend()) return;
  started = true;
  sessionStart = Date.now();
  // arka planda açılan sekme görünür olunca oturum başlar (aşağıda)
  let visible = document.visibilityState !== "hidden";
  if (visible) track("oturum_basladi");
  if (IS_NATIVE) {
    void CapApp.getInfo()
      .then((i) => (version = `${i.version} (${i.build})`))
      .catch(() => {});
  }
  // uygulama arka plana geçince ekranın ve oturumun süresi kapanır; dönünce yeniden başlar
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (!visible) return;
      visible = false;
      closeScreen();
      track("oturum_bitti", { sure_sn: Math.min(6 * 3600, Math.round((Date.now() - sessionStart) / 1000)) });
      flush();
    } else {
      if (visible) return;
      visible = true;
      sessionStart = Date.now();
      if (cur) cur = { ...cur, t: Date.now() };
      track("oturum_basladi");
    }
  });
  setInterval(flush, 15_000);
}
