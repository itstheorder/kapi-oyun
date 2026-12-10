import { t } from "../i18n";
import { useEffect, useState } from "react";
import { sound, useSoundSettings } from "../audio";
import { CAN_BUZZ } from "../haptics";
import { useBack } from "../back";

export default function SoundButton({ className }: { className?: string }) {
  const s = useSoundSettings();
  const [open, setOpen] = useState(false);
  useBack(open, () => setOpen(false));
  const off = !s.music && !s.sfx && !s.crowd;
  // dışarı dokununca kapanır
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);
  return (
    <div className={`snd ${className ?? ""}`} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
      <button className="snd-btn" onClick={() => { sound.unlock(); setOpen((o) => !o); }} aria-label={t("ui.SoundButton.SoundButton.1")}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
          {off ? (
            <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          )}
        </svg>
      </button>
      {/* menü hep yerinde; açılıp kapanırken yumuşak geçiş */}
      {(
        <div className={`snd-menu ${open ? "open" : ""}`} aria-hidden={!open}>
          <button className={s.music ? "on" : ""} onClick={() => sound.toggle("music")}>
            <span>{t("ui.SoundButton.SoundButton.2")}</span><i />
          </button>
          <button className={s.sfx ? "on" : ""} onClick={() => sound.toggle("sfx")}>
            <span>{t("ui.SoundButton.SoundButton.3")}</span><i />
          </button>
          <button className={s.crowd ? "on" : ""} onClick={() => sound.toggle("crowd")}>
            <span>{t("ui.SoundButton.SoundButton.4")}</span><i />
          </button>
          {CAN_BUZZ && (
            <button className={s.vibe ? "on" : ""} onClick={() => sound.toggle("vibe")}>
              <span>{t("ui.SoundButton.SoundButton.5")}</span><i />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
