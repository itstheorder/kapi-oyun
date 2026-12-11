// Titreşim. Uygulamada telefonun kendi titreşim motoru (iPhone'da Taptic Engine), webde navigator.vibrate.
// iPhone'da web titreşimi hiç yok; Android uygulamasında da izin olmadan çalışmıyordu.
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { IS_NATIVE } from "./native";

// menüde Titreşim anahtarı sadece titreşebilen yerde görünür
export const CAN_BUZZ = IS_NATIVE || (typeof navigator !== "undefined" && typeof navigator.vibrate === "function");

export type Buzz = "stamp" | "reject" | "bad" | "cash";

export function buzz(kind: Buzz) {
  if (IS_NATIVE) {
    const p =
      kind === "stamp" ? Haptics.impact({ style: ImpactStyle.Medium })
      : kind === "reject" ? Haptics.impact({ style: ImpactStyle.Heavy })
      : kind === "bad" ? Haptics.notification({ type: NotificationType.Warning })
      : Haptics.notification({ type: NotificationType.Success });
    void p.catch(() => {});
    return;
  }
  if (typeof navigator === "undefined" || !navigator.vibrate) return;
  if (kind === "stamp" || kind === "reject") navigator.vibrate(20);
  else if (kind === "bad") navigator.vibrate([25, 50, 25]);
}
