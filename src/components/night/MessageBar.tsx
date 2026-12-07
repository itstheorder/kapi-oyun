import { t } from "../../i18n";
import Avatar from "../Avatar";
import { T } from "../Text";
import { CAST, type CastKey } from "../../game/cast";
import { NAMES } from "../../game/story";
import { gtext } from "../../game/gender";
import type { Msg } from "../../game/reactions";
import type { Gender } from "../../game/types";

const Next = () => (
  <span className="tap-next" aria-hidden><svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
);

// Kapının üst bölmesi: mekan tabelası, sıradaki mesaj (tutanak, ödül, not, konuşma) ya da Süleyman'ın ipucu
export default function MessageBar({ title, msg, coach, mentor, g, onNext, onCloseCoach, k }: { title: string; msg?: Msg; coach: string | null; mentor: CastKey; g: Gender; onNext: () => void; onCloseCoach: () => void; k?: number }) {
  return (
    <div className={`door-top ${msg || coach ? "busy" : ""}`}>
      <div className="neon">{title.toLocaleUpperCase("tr-TR")}</div>
      {msg ? (
        msg.kind === "slip" || msg.kind === "reward" ? (
          <div className={`citation ${msg.kind === "reward" ? "good" : ""}`} onClick={(e) => { e.stopPropagation(); onNext(); }} key={k}>
            <div className="citation-head">{msg.kind === "reward" ? t("ui.Night.Night.8") : t("ui.Night.Night.9")}</div>
            {msg.lines.map((l, i) => (
              <div key={i} className="citation-line"><T text={l} /></div>
            ))}
            <Next />
          </div>
        ) : msg.kind === "note" ? (
          <div className="coach note" onClick={(e) => { e.stopPropagation(); onNext(); }} key={k}>
            <div className="coach-text"><T text={gtext(msg.text, g)} /></div>
            <Next />
          </div>
        ) : (
          <div className={`coach ${msg.accent ? "" : "reaction"}`} onClick={(e) => { e.stopPropagation(); onNext(); }} key={k}>
            <div className="coach-face"><Avatar look={msg.look} face /></div>
            <div className="coach-text"><b>{msg.name}</b><T text={gtext(msg.text, g)} /></div>
            <Next />
          </div>
        )
      ) : (
        coach && (
          <div className="coach" onClick={onCloseCoach}>
            <div className="coach-face"><Avatar look={CAST[mentor]} face /></div>
            <div className="coach-text"><b>{NAMES[mentor]}</b><T text={coach} /></div>
            <Next />
          </div>
        )
      )}
    </div>
  );
}
