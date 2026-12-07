import { t } from "../i18n";
import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import type { Look } from "../game/types";

// Telefon ekranı: "arıyor" (çalıyor, titriyor) ya da "görüşme" (süre işliyor, ses dalgası)
// aynı görüşmede araya başka görsel girince süre sıfırlanmasın
let call = { key: "", at: 0 };

export default function CallVisual({ talk, look, time = "05:10", callKey = "" }: { talk?: boolean; look?: Look | null; time?: string; callKey?: string }) {
  if (talk && call.key !== callKey) call = { key: callKey, at: Date.now() };
  const since = () => Math.floor((Date.now() - call.at) / 1000);
  const [sec, setSec] = useState(talk ? since() : 0);
  useEffect(() => {
    if (!talk) return;
    setSec(since());
    const iv = setInterval(() => setSec(since()), 1000);
    return () => clearInterval(iv);
  }, [talk]); // eslint-disable-line react-hooks/exhaustive-deps
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  return (
    <div className={`cv ${talk ? "talk" : "ring"}`}>
      <div className="cv-body">
        <div className="cv-notch" />
        <div className="cv-wall">
          {Array.from({ length: 9 }, (_, i) => <i key={i} className={`b${i}`} />)}
        </div>
        <div className="cv-status">
          <b>{time}</b>
          <span className="cv-sig"><i /><i /><i /><i /></span>
          <span className="cv-bat"><i /></span>
        </div>
        <div className="cv-top">
          <span className="cv-kind">{talk ? t("ui.CallVisual.CallVisual.1") : t("ui.CallVisual.CallVisual.2")}</span>
          <b className="cv-name">{t("ui.CallVisual.CallVisual.3")}</b>
          <span className="cv-sub">{talk ? `${mm}:${ss}` : <>{t("ui.CallVisual.CallVisual.4")}<em><i>{t("ui.CallVisual.CallVisual.5")}</i><i>{t("ui.CallVisual.CallVisual.5")}</i><i>{t("ui.CallVisual.CallVisual.5")}</i></em></>}</span>
        </div>
        <div className="cv-face-wrap">
          {!talk && (
            <div className="cv-rings">
              <span /><span /><span />
            </div>
          )}
          <div className="cv-face">
            {talk && look ? (
              <Avatar look={look} face />
            ) : (
              <svg viewBox="0 0 40 40" width="46" height="46" aria-hidden>
                <circle cx="20" cy="15" r="7.5" fill="#8d86a0" />
                <path d="M6 36 q2 -12 14 -12 q12 0 14 12z" fill="#8d86a0" />
              </svg>
            )}
          </div>
          {talk && (
            <div className="cv-wave">
              {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 0.13) % 0.9}s` }} />)}
            </div>
          )}
        </div>
        {talk ? (
          <div className="cv-grid">
            {["sessiz", t("ui.CallVisual.CallVisual.6"), t("ui.CallVisual.CallVisual.7")].map((l) => (
              <div key={l} className="cv-g"><i />{l}</div>
            ))}
            <div className="cv-end"><Handset /></div>
          </div>
        ) : (
          <>
            <div className="cv-mini">
              <span><i className="clock" />{t("ui.CallVisual.CallVisual.8")}</span>
              <span><i className="msg" />{t("ui.CallVisual.CallVisual.9")}</span>
            </div>
            <div className="cv-btns">
              <div className="cv-btn no"><Handset /><small>{t("ui.CallVisual.CallVisual.10")}</small></div>
              <div className="cv-btn yes"><Handset /><small>{t("ui.CallVisual.CallVisual.11")}</small></div>
            </div>
          </>
        )}
        <div className="cv-home" />
      </div>
    </div>
  );
}

function Handset() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" fill="currentColor" />
    </svg>
  );
}
