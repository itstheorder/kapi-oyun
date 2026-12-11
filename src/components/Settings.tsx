// Başlık ekranındaki Ayarlar (sadece mobil uygulamada, webde ve demoda yok):
// tam oyun durumu, satın alma, satın alımları geri yükleme ve gizlilik politikası.
// Mağaza kuralı: geri yükleme ve gizlilik politikası uygulamanın içinden kolayca bulunmalı.
import { t } from "../i18n";
import { useEffect, useState } from "react";
import { sound } from "../audio";
import { useBack } from "../back";
import { buy, owned, priceText, restore } from "../unlock";

export default function Settings() {
  const [open, setOpen] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [has, setHas] = useState(owned());
  const [price, setPrice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  useBack(open && !privacy, () => setOpen(false));
  useBack(privacy, () => setPrivacy(false));
  useEffect(() => {
    if (!open) return;
    setHas(owned());
    setNote("");
    if (!owned()) void priceText().then(setPrice);
  }, [open]);

  const doBuy = async () => {
    if (busy) return;
    sound.sfx("tap");
    setBusy(true);
    setNote("");
    const r = await buy();
    setBusy(false);
    if (r === "ok") {
      sound.sfx("cash");
      setHas(true);
      setNote(t("ui.Settings.bought"));
    } else if (r === "pending") setNote(t("ui.Screens.Unlock.pending"));
    else if (r === "error") setNote(t("ui.Screens.Unlock.error"));
  };
  const doRestore = async () => {
    if (busy) return;
    sound.sfx("tap");
    setBusy(true);
    setNote("");
    const ok = await restore();
    setBusy(false);
    setHas(ok);
    setNote(ok ? t("ui.Settings.restored") : t("ui.Screens.Unlock.none"));
  };

  return (
    <>
      <button className="set-btn corner-left" onClick={() => { sound.sfx("tap"); setOpen(true); }} aria-label={t("ui.Settings.title")}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      {open && (
        <div className="ask-wrap" onClick={() => !busy && setOpen(false)}>
          <div className="ask paper settings" onClick={(e) => e.stopPropagation()}>
            <div className="paper-head">{t("ui.Settings.title")}</div>
            <p className="end-note">{has ? t("ui.Settings.owned") : t("ui.Settings.free")}</p>
            {!has && (
              <button className="big-btn" disabled={busy} onClick={doBuy}>
                {price ? t("ui.Screens.Unlock.buyPrice", { price }) : t("ui.Screens.Unlock.buy")}
              </button>
            )}
            <button className="set-row" disabled={busy} onClick={doRestore}>{t("ui.Settings.restore")}</button>
            {note && <p className="set-note">{note}</p>}
            <button className="set-row" onClick={() => { sound.sfx("tap"); setPrivacy(true); }}>{t("ui.Settings.privacy")}</button>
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
