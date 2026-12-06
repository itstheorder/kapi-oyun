import { useState } from "react";
import Avatar from "./Avatar";
import { CAST, familyLook } from "../game/cast";
import { visibleEntries } from "../game/notebook";
import type { Look } from "../game/types";

export default function Notebook({ clues, flags, debt, player, onClose }: { clues: string[]; flags: Record<string, string>; debt: number; player: Look; onClose: () => void }) {
  const [tab, setTab] = useState<"kisi" | "ipucu">("kisi");
  const list = visibleEntries(clues).filter((e) => e.kind === tab);
  return (
    <div className="nb-wrap" onClick={onClose}>
      <div className="nb" onClick={(e) => e.stopPropagation()}>
        <div className="nb-head">
          <b>DEFTER</b>
          <button className="nb-x" onClick={onClose} aria-label="Kapat">×</button>
        </div>
        <div className="nb-tabs">
          <button className={tab === "kisi" ? "on" : ""} onClick={() => setTab("kisi")}>Kişiler</button>
          <button className={tab === "ipucu" ? "on" : ""} onClick={() => setTab("ipucu")}>İpuçları</button>
        </div>
        <div className="nb-body">
          {list.length === 0 && <div className="nb-empty">Henüz bir şey yazmadın.</div>}
          {list.map((e) => (
            <div key={e.id} className="nb-item">
              {e.look && (
                <span className="nb-face">
                  <Avatar look={e.look === "defne" ? familyLook("defne", player) : CAST[e.look]} face />
                </span>
              )}
              <div className="nb-text">
                <b>{e.title}</b>
                <p>{e.text(flags)}</p>
                {e.extrasOn.map((x) => (
                  <p key={x.id} className="nb-extra">{x.text}</p>
                ))}
                {e.id === "kisi_suleyman" && debt > 0 && <p className="nb-extra debt">Ona ₺{debt.toLocaleString("tr-TR")} borcun var.</p>}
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
    <button className={`nb-btn ${fresh ? "fresh" : ""}`} onClick={onClick} aria-label="Defter">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
        <rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M9 8h6M9 12h6M9 16h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
