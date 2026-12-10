import { t } from "../i18n";
import { useState } from "react";
import Avatar from "./Avatar";
import { CAST, familyLook } from "../game/cast";
import { visibleEntries } from "../game/notebook";
import { knownPeople } from "../game/arcs";
import { gtext } from "../game/gender";
import type { Look } from "../game/types";
import { useBack } from "../back";
import type { Debts, LenderKey } from "../game/save";

// defterde borç verenin sayfasında ona olan borç yazar
const DEBT_OF: Record<string, LenderKey> = { kisi_suleyman: "suleyman", kisi_kerem: "kerem", kisi_leyla: "leyla" };

export default function Notebook({ clues, flags, debts, player, onClose }: { clues: string[]; flags: Record<string, string>; debts: Debts; player: Look; onClose: () => void }) {
  const [tab, setTab] = useState<"kisi" | "ipucu" | "tanidik">("kisi");
  const [closing, setClosing] = useState(false);
  const g = player.gender;
  const list = tab === "tanidik" ? [] : visibleEntries(clues).filter((e) => e.kind === tab);
  const known = tab === "tanidik" ? knownPeople(flags) : [];
  // kapanırken de yumuşak bir geçiş
  const close = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(onClose, 220);
  };
  useBack(true, close);
  return (
    <div className={`nb-wrap ${closing ? "closing" : ""}`} onClick={close}>
      <div className="nb" onClick={(e) => e.stopPropagation()}>
        <div className="nb-head">
          <b>{t("ui.Notebook.Notebook.1")}</b>
          <button className="nb-x" onClick={close} aria-label={t("ui.Notebook.Notebook.2")}>×</button>
        </div>
        <div className="nb-tabs">
          <button className={tab === "kisi" ? "on" : ""} onClick={() => setTab("kisi")}>{t("ui.Notebook.Notebook.3")}</button>
          <button className={tab === "ipucu" ? "on" : ""} onClick={() => setTab("ipucu")}>{t("ui.Notebook.Notebook.4")}</button>
          <button className={tab === "tanidik" ? "on" : ""} onClick={() => setTab("tanidik")}>{t("arcs.tab")}</button>
        </div>
        <div className="nb-body">
          {list.length === 0 && known.length === 0 && <div className="nb-empty">{t("ui.Notebook.Notebook.5")}</div>}
          {known.map((k) => (
            <div key={k.key} className="nb-item">
              <span className="nb-face"><Avatar look={CAST[k.look]} face /></span>
              <div className="nb-text">
                <b>{k.name}</b>
                <p>{gtext(k.text, g)}</p>
              </div>
            </div>
          ))}
          {list.map((e) => (
            <div key={e.id} className="nb-item">
              {e.look && (
                <span className="nb-face">
                  <Avatar look={e.look === "defne" ? familyLook("defne", player) : e.look === "nazli" && g === "k" ? CAST.mesut : CAST[e.look]} face />
                </span>
              )}
              <div className="nb-text">
                <b>{gtext(e.title, g)}</b>
                <p>{gtext(e.text(flags), g)}</p>
                {e.extrasOn.map((x) => (
                  <p key={x.id} className="nb-extra">{gtext(x.text, g)}</p>
                ))}
                {DEBT_OF[e.id] && debts[DEBT_OF[e.id]] > 0 && <p className="nb-extra debt">{t("ui.Notebook.Notebook.6")}{debts[DEBT_OF[e.id]].toLocaleString("tr-TR")}{" "}{t("ui.Notebook.Notebook.7")}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NotebookButton({ fresh, onClick }: { fresh: boolean; onClick: () => void }) {
  return (
    <button className={`nb-btn ${fresh ? "fresh" : ""}`} onClick={onClick} aria-label={t("ui.Notebook.Notebook.1")}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
        <rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M9 8h6M9 12h6M9 16h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
