import { t } from "../i18n";
import Avatar from "./Avatar";
import VenueArt from "./VenueArt";
import CallVisual from "./CallVisual";
import { CAST } from "../game/cast";
import type { Look } from "../game/types";
import type { Visual } from "../game/story";

// kilit ekranındaki gün: sahneye göre (b4: Süleyman'ın vedası, k4: Defne otelde, final)
function lockDate(callKey?: string) {
  const id = (callKey ?? "").split("|")[0];
  return id === "b4" ? t("ui.Visuals.lockDate.b4") : id === "k4" ? t("ui.Visuals.lockDate.k4") : id === "final" ? t("ui.Visuals.lockDate.final") : "";
}

export default function SceneVisual({ v, defne, name, talkLook, time, callKey, text }: { v: Visual; defne: Look; name: string; talkLook?: Look | null; time?: string; callKey?: string; text?: string }) {
  switch (v) {
    case "defne":
      return (
        <div className="v-polaroid">
          <div className="v-polaroid-img">
            <Avatar look={defne} />
          </div>
          <div className="v-polaroid-cap">{t("ui.Visuals.SceneVisual.1")}</div>
        </div>
      );
    case "phone":
      return (
        <div className="v-phone">
          <div className="v-phone-head">
            <b>{t("ui.Visuals.SceneVisual.2")}</b>
            <span>{t("ui.Visuals.SceneVisual.3")}</span>
          </div>
          <div className="v-phone-body">
            <div className="v-phone-day">{t("ui.Visuals.SceneVisual.4")}</div>
            <div className="v-msg">{t("ui.Visuals.SceneVisual.5")}<i>23:48</i></div>
            <div className="v-msg me">{t("ui.Visuals.SceneVisual.6")}<i>23:51</i></div>
            <div className="v-msg me">{t("ui.Visuals.SceneVisual.7")}<i>{t("ui.Visuals.SceneVisual.8")}</i></div>
            <div className="v-msg me">{t("ui.Visuals.SceneVisual.9")}<i>{t("ui.Visuals.SceneVisual.10")}</i></div>
          </div>
        </div>
      );
    case "dosya":
      return (
        <div className="v-file">
          <div className="v-file-tab">{t("ui.Visuals.SceneVisual.11")}</div>
          <div className="v-file-body">
            <div>{t("ui.Visuals.SceneVisual.12")}</div>
            <div>{t("ui.Visuals.SceneVisual.13")}{name}{t("ui.Visuals.SceneVisual.14")}</div>
            <div>{t("ui.Visuals.SceneVisual.15")}</div>
            <div>{t("ui.Visuals.SceneVisual.16")}</div>
            <div className="v-file-stamp">{t("ui.Visuals.pending")}</div>
          </div>
        </div>
      );
    case "door":
      return (
        <div className="v-door">
          <div className="v-door-leaf">
            <span className="v-door-knob" />
            <span className="v-door-eye" />
          </div>
          <div className="v-knock k1">{t("ui.Visuals.knock")}</div>
          <div className="v-knock k2">{t("ui.Visuals.knock")}</div>
        </div>
      );
    case "arkasoda":
      return (
        <div className="v-bar-wrap">
          <VenueArt v="arkasoda" />
          <div className="v-bar-sign">{t("ui.Visuals.SceneVisual.17")}</div>
        </div>
      );
    case "sonuc":
      return (
        <div className="v-rows">
          <div className="v-row good"><b>{t("ui.Visuals.SceneVisual.18")}</b><span>{t("ui.Visuals.SceneVisual.19")}</span></div>
          <div className="v-row bad"><b>{t("ui.Visuals.SceneVisual.20")}</b><span>{t("ui.Visuals.SceneVisual.21")}</span></div>
          <div className="v-row bad"><b>{t("ui.Visuals.SceneVisual.22")}</b><span>{t("ui.Visuals.SceneVisual.23")}</span></div>
          <div className="v-row bad"><b>{t("ui.Visuals.SceneVisual.24")}</b><span>{t("ui.Visuals.SceneVisual.25")}</span></div>
        </div>
      );
    case "hud":
      return (
        <div className="v-hud">
          <div className="stat"><span>{t("ui.Visuals.SceneVisual.26")}</span><b>{t("ui.Visuals.SceneVisual.27")}</b></div>
          <div className="stat"><span>{t("ui.Visuals.SceneVisual.28")}</span><div className="bar"><i style={{ width: "50%" }} /></div></div>
          <div className="stat"><span>{t("ui.Visuals.SceneVisual.29")}</span><b>0</b></div>
          <div className="stat"><span>{t("ui.Visuals.SceneVisual.30")}</span><b>0/16</b></div>
        </div>
      );
    case "loca":
      return (
        <div className="v-ladder">
          <div className="v-step on"><b>{t("ui.Visuals.SceneVisual.31")}</b><span>{t("ui.Visuals.SceneVisual.32")}</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>{t("ui.Visuals.SceneVisual.33")}</b><span>{t("ui.Visuals.SceneVisual.34")}</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>{t("ui.Visuals.SceneVisual.35")}</b><span>{t("ui.Visuals.SceneVisual.36")}</span></div>
        </div>
      );
    case "takvim":
    case "takvim3":
    case "takvim4":
      return (
        <div className="v-cal">
          {(v === "takvim" ? ["11", "12", "13"] : v === "takvim3" ? ["15", "16"] : ["17", "18", "19", "20"]).map((d) => (
            <div key={d} className="v-cal-page"><span>{t("ui.Visuals.SceneVisual.37")}</span><b>{d}</b></div>
          ))}
        </div>
      );
    case "locadis":
      return (
        <div className="v-bar-wrap">
          <VenueArt v="loca" />
          <div className="v-bar-sign">{t("ui.Visuals.SceneVisual.38")}</div>
        </div>
      );
    case "ladder2":
      return (
        <div className="v-ladder">
          <div className="v-step done"><b>{t("ui.Visuals.SceneVisual.31")}</b><span>{t("ui.Visuals.SceneVisual.32")}</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step on"><b>{t("ui.Visuals.SceneVisual.33")}</b><span>{t("ui.Visuals.SceneVisual.34")}</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>{t("ui.Visuals.SceneVisual.39")}</b><span>{t("ui.Visuals.SceneVisual.40")}</span></div>
        </div>
      );
    case "arkakapi":
      return (
        <div className="v-door back">
          <div className="v-door-leaf" />
          <div className="v-smoke" />
          <div className="v-butt" />
        </div>
      );
    case "zarf":
      return (
        <div className="v-zarf">
          <div className="v-zarf-flap" />
          <div className="v-zarf-cash">{t("ui.Visuals.SceneVisual.41")}</div>
        </div>
      );
    case "bortiedis":
      return (
        <div className="v-bar-wrap">
          <VenueArt v="bortie" />
          <div className="v-bar-sign">{t("ui.Visuals.SceneVisual.42")}</div>
        </div>
      );
    case "ladder3":
      return (
        <div className="v-ladder">
          <div className="v-step done"><b>{t("ui.Visuals.SceneVisual.33")}</b><span>{t("ui.Visuals.SceneVisual.34")}</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step on"><b>{t("ui.Visuals.SceneVisual.39")}</b><span>{t("ui.Visuals.SceneVisual.43")}</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>{t("ui.Visuals.SceneVisual.35")}</b><span>{t("ui.Visuals.SceneVisual.44")}</span></div>
        </div>
      );
    case "otopark":
      return (
        <div className="v-lot">
          <div className="v-lot-lamp" />
          <div className="v-car lot1" />
          <div className="v-car lot2"><i /></div>
          <div className="v-lot-line" />
        </div>
      );
    case "uyari":
      return (
        <div className="v-phone">
          <div className="v-phone-head">
            <b>{t("ui.Visuals.SceneVisual.45")}</b>
            <span>{t("ui.Visuals.SceneVisual.46")}</span>
          </div>
          <div className="v-phone-body">
            <div className="v-phone-day">{t("ui.Visuals.SceneVisual.47")}</div>
            <div className="v-msg">{t("ui.Visuals.SceneVisual.48")}<i>05:14</i></div>
          </div>
        </div>
      );
    case "klinik":
      return (
        <div className="v-match">
          <div className="v-match-box"><b>{t("ui.Visuals.SceneVisual.49")}</b><span>{t("ui.Visuals.SceneVisual.50")}</span></div>
        </div>
      );
    case "arama":
      return <CallVisual time={time} />;
    case "gorusme":
      return <CallVisual talk look={talkLook} time={time} callKey={callKey} />;
    case "mesaj": {
      const q = text?.match(/"([^"]+)"/)?.[1] ?? "";
      const from = /Defne/.test(text ?? "") ? t("ui.Visuals.SceneVisual.2") : /Süleyman/.test(text ?? "") ? t("ui.Visuals.SceneVisual.51") : t("ui.Visuals.SceneVisual.52");
      return (
        <div className="v-lock">
          <div className="v-lock-time">{time ?? "05:30"}</div>
          <div className="v-lock-date">{lockDate(callKey)}</div>
          <div className="v-lock-note">
            <div className="v-lock-head"><i /> <b>{t("ui.Visuals.SceneVisual.54")}</b><span>{t("ui.Visuals.SceneVisual.46")}</span></div>
            <b>{from}</b>
            <p>{q}</p>
          </div>
        </div>
      );
    }
    case "kurucular":
      return (
        <div className="v-file founders">
          <div className="v-file-tab">{t("ui.Visuals.SceneVisual.55")}</div>
          <div className="v-file-body">
            <div>{t("ui.Visuals.SceneVisual.56")}</div>
            <div>{t("ui.Visuals.SceneVisual.57")}</div>
            <div className="blur">{t("ui.Visuals.SceneVisual.58")}</div>
            <div className="blur">{t("ui.Visuals.SceneVisual.59")}</div>
            <div className="hit">{t("ui.Visuals.SceneVisual.60")}</div>
          </div>
        </div>
      );
    case "oner":
      return (
        <div className="v-oner">
          <div className="v-oner-photo">
            <Avatar look={CAST.profesor} />
          </div>
          <div className="v-oner-name">{t("ui.Visuals.SceneVisual.61")}</div>
          <div className="v-oner-tag">{t("ui.Visuals.SceneVisual.62")}</div>
        </div>
      );
    case "sokak":
      return (
        <div className="v-scene v-street">
          <div className="v-street-lamp"><i /></div>
          <div className="v-street-glow" />
          <div className="v-street-wall" />
          <div className="v-street-door" />
          <div className="v-street-ground" />
        </div>
      );
    case "sahil":
      return (
        <div className="v-scene v-shore">
          <div className="v-shore-moon" />
          <div className="v-shore-lights" />
          <div className="v-shore-sea" />
          <div className="v-shore-rail" />
        </div>
      );
    case "taksi":
      return (
        <div className="v-scene v-cab">
          <div className="v-cab-lights" />
          <div className="v-cab-window" />
          <div className="v-cab-sign">{t("ui.Visuals.SceneVisual.63")}</div>
          <div className="v-cab-seat" />
        </div>
      );
    case "ev":
      return (
        <div className="v-scene v-home">
          <div className="v-home-window"><i /><i /><i /><i /></div>
          <div className="v-home-lamp" />
          <div className="v-home-sofa" />
        </div>
      );
    case "bar":
      // kulübün içi, kapanıştan sonra: raf, şişeler, tezgah, boş tabureler
      return (
        <div className="v-scene v-barin">
          <div className="v-barin-shelf">{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ height: 18 + ((k * 7) % 12), background: ["#3f7d5a", "#a8742f", "#6b2a3c", "#c9c2b0", "#2f5f8f"][k % 5] }} />)}</div>
          <div className="v-barin-shelf two">{Array.from({ length: 12 }, (_, k) => <i key={k} style={{ height: 16 + ((k * 5) % 10), background: ["#a8742f", "#2f5f8f", "#c9c2b0", "#6b2a3c"][k % 4] }} />)}</div>
          <div className="v-barin-lamp l1" />
          <div className="v-barin-lamp l2" />
          <div className="v-barin-top" />
          <div className="v-barin-counter" />
          <div className="v-barin-glass" />
          <div className="v-barin-stool s1" />
          <div className="v-barin-stool s2" />
          <div className="v-barin-stool s3" />
        </div>
      );
    case "ofis":
      return (
        <div className="v-scene v-office">
          <div className="v-office-window" />
          <div className="v-office-lamp" />
          <div className="v-office-desk"><i /></div>
        </div>
      );
    case "klinikdis":
      return (
        <div className="v-bar-wrap">
          <VenueArt v="klinik" />
          <div className="v-bar-sign">{t("ui.Visuals.SceneVisual.64")}</div>
        </div>
      );
    case "kartvizit":
      return (
        <div className="card-item big">
          <div className="card-front">LOCA</div>
          <div className="card-back">{t("ui.Visuals.SceneVisual.65")}</div>
        </div>
      );
    default:
      return null;
  }
}
