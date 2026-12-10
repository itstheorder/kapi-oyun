import { t } from "../../i18n";
import { useEffect, useRef, useState } from "react";

// Sıra sabrı: misafir PATIENCE_MS'den uzun bekletilirse sıra söylenir, sonra her STEP_MS'de bir itibar düşer.
// Hikaye misafirleri, mesajlar, defter ve uygulama arka plandayken süre durur.
export const PATIENCE_MS = 25_000;
export const STEP_MS = 10_000;
const TICK = 200;

// slow: termos çay alındıysa sıra daha geç sabırsızlanır (sabır süresi uzar)
export default function Patience({ active, resetKey, onOverdue, teach = false, slow = 1 }: { active: boolean; resetKey: string | number; onOverdue: (step: number) => void; teach?: boolean; slow?: number }) {
  const elapsed = useRef(0);
  const fired = useRef(-1);
  const [pct, setPct] = useState(100);
  const cb = useRef(onOverdue);
  cb.current = onOverdue;

  useEffect(() => {
    elapsed.current = 0;
    fired.current = -1;
    setPct(100);
  }, [resetKey]);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      if (document.visibilityState === "hidden") return;
      elapsed.current += TICK;
      const e = elapsed.current;
      const limit = PATIENCE_MS * slow;
      setPct(Math.max(0, 100 - (e / limit) * 100));
      if (e >= limit) {
        // 0: sıra söylenmeye başlar; 1, 2, ...: her adımda itibar -1
        const k = Math.floor((e - limit) / STEP_MS);
        if (k > fired.current) {
          fired.current = k;
          cb.current(k);
        }
      }
    }, TICK);
    return () => clearInterval(id);
  }, [active, resetKey, slow]);

  return (
    <div className={`patience ${pct <= 0 ? "over" : pct < 35 ? "warn" : pct < 65 ? "mid" : ""} ${active ? "" : "paused"} ${teach ? "teach" : ""}`} aria-hidden>
      <span>{t("ui.Night.wait.label")}</span>
      <b><i style={{ width: `${pct}%` }} /></b>
    </div>
  );
}
