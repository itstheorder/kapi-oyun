// Başlık ekranındaki Ayarlar (çark): ses seçenekleri üç düğme yan yana, kapalı olanın üstü kırmızı çizili.
// Uygulamada ayrıca titreşim, satın alımları geri yükleme ve gizlilik politikası.
// Mağaza kuralı (Apple 3.1.1): geri yükleme ve gizlilik politikası uygulamanın içinden kolayca bulunmalı.
import { t } from "../i18n";
import { useState } from "react";
import { sound, useSoundSettings } from "../audio";
import { useBack } from "../back";
import { CAN_BUZZ } from "../haptics";
import { IS_NATIVE } from "../native";
import { DEMO } from "../edition";
import { restore } from "../unlock";

const ICONS: Record<"music" | "sfx" | "crowd" | "vibe", JSX.Element> = {
  music: <><path d="M9 17V5l10-2v12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="6.5" cy="17" r="2.6" fill="currentColor" /><circle cx="16.5" cy="15" r="2.6" fill="currentColor" /></>,
  sfx: <><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></>,
  crowd: <><circle cx="8" cy="8" r="3" fill="currentColor" /><circle cx="16.5" cy="9" r="2.5" fill="currentColor" /><path d="M2.5 20c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5z" fill="currentColor" /><path d="M14 20c0-2.6-.6-4.6-1.8-5.8 1-.8 2.4-1.2 4.3-1.2 2.8 0 5 2.2 5 7z" fill="currentColor" /></>,
  vibe: <><rect x="8" y="3" width="8" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M4 8v8M20 8v8M1.5 10v4M22.5 10v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>,
};

function Toggle({ k, label }: { k: keyof typeof ICONS; label: string }) {
  const s = useSoundSettings();
  const on = s[k];
  return (
    <button className={`set-snd ${on ? "" : "off"}`} aria-pressed={on} onClick={() => { sound.unlock(); sound.toggle(k); }}>
      <svg viewBox="0 0 24 24" aria-hidden>{ICONS[k]}</svg>
      <span>{label}</span>
    </button>
  );
}

export default function Settings({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const app = IS_NATIVE && !DEMO;
  useBack(open && !privacy, () => setOpen(false));
  useBack(privacy, () => setPrivacy(false));

  const doRestore = async () => {
    if (busy) return;
    sound.sfx("tap");
    setBusy(true);
    setNote("");
    const ok = await restore();
    setBusy(false);
    setNote(ok ? t("ui.Settings.restored") : t("ui.Screens.Unlock.none"));
  };

  return (
    <>
      <button className={`set-btn ${className ?? ""}`} onClick={() => { sound.unlock(); sound.sfx("tap"); setNote(""); setOpen(true); }} aria-label={t("ui.Settings.title")}>
        {/* çark */}
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
          <path fill="currentColor" fillRule="evenodd" d="M10.3 2h3.4l.5 2.6a8 8 0 0 1 1.9 1.1l2.5-.9 1.7 2.9-2 1.7a8 8 0 0 1 0 2.2l2 1.7-1.7 2.9-2.5-.9a8 8 0 0 1-1.9 1.1l-.5 2.6h-3.4l-.5-2.6a8 8 0 0 1-1.9-1.1l-2.5.9-1.7-2.9 2-1.7a8 8 0 0 1 0-2.2l-2-1.7 1.7-2.9 2.5.9a8 8 0 0 1 1.9-1.1zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" />
        </svg>
      </button>
      {open && (
        <div className="ask-wrap" onClick={() => !busy && setOpen(false)}>
          <div className="ask paper settings" onClick={(e) => e.stopPropagation()}>
            <div className="paper-head">{t("ui.Settings.title")}</div>
            <div className="set-snds">
              <Toggle k="music" label={t("ui.SoundButton.SoundButton.2")} />
              <Toggle k="sfx" label={t("ui.SoundButton.SoundButton.3")} />
              <Toggle k="crowd" label={t("ui.SoundButton.SoundButton.4")} />
            </div>
            {app && CAN_BUZZ && (
              <div className="set-snds one">
                <Toggle k="vibe" label={t("ui.SoundButton.SoundButton.5")} />
              </div>
            )}
            {app && <button className="set-row" disabled={busy} onClick={doRestore}>{t("ui.Settings.restore")}</button>}
            {note && <p className="set-note">{note}</p>}
            {app && <button className="set-row" onClick={() => { sound.sfx("tap"); setPrivacy(true); }}>{t("ui.Settings.privacy")}</button>}
            <div className="ask-row end">
              <button className="link-btn dark" disabled={busy} onClick={() => setOpen(false)}>{t("ui.Settings.close")}</button>
            </div>
          </div>
        </div>
      )}
      {privacy && (
        <div className="ask-wrap privacy-wrap" onClick={() => setPrivacy(false)}>
          <div className="privacy-box" onClick={(e) => e.stopPropagation()}>
            {/* uygulamanın içindeki kopya: internet olmadan da açılır */}
            <iframe src="/gizlilik.html" title={t("ui.Settings.privacy")} />
            <button className="big-btn" onClick={() => setPrivacy(false)}>{t("ui.Settings.close")}</button>
          </div>
        </div>
      )}
    </>
  );
}
