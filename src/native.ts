// Mobil uygulama katmanı. Webde hiçbir şey yapmaz.
// Uygulamada kayıt iki yerde tutulur: WebView'in localStorage'ı ve telefonun kalıcı ayarları (Preferences).
// iOS yer daralınca WebView verisini silebilir; açılışta localStorage boşsa kayıt Preferences'tan geri yüklenir.
import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";

export const IS_NATIVE = Capacitor.isNativePlatform();

// Kalıcı tutulan anahtarlar: oyun kaydı, demo kaydı, ses ayarları, dil, tam oyun kilidi.
const KEYS = ["kapi-save", "kapi-demo-save", "kapi-settings", "kapi-lang", "kapi-unlock", "kapi-played"];

export async function bootNative(): Promise<void> {
  if (!IS_NATIVE) return;
  try {
    for (const key of KEYS) {
      const local = localStorage.getItem(key);
      const { value } = await Preferences.get({ key });
      if (local === null && value !== null) localStorage.setItem(key, value);
      else if (local !== null && local !== value) await Preferences.set({ key, value: local });
    }
  } catch {
    /* Preferences yoksa localStorage ile devam */
  }
  // Bundan sonra her yazma Preferences'a da gider.
  const proto = Storage.prototype;
  const set = proto.setItem;
  const remove = proto.removeItem;
  proto.setItem = function (key: string, value: string) {
    set.call(this, key, value);
    if (this === localStorage && KEYS.includes(key)) void Preferences.set({ key, value }).catch(() => {});
  };
  proto.removeItem = function (key: string) {
    remove.call(this, key);
    if (this === localStorage && KEYS.includes(key)) void Preferences.remove({ key }).catch(() => {});
  };
}
