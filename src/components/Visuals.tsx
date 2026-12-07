import Avatar from "./Avatar";
import VenueArt from "./VenueArt";
import CallVisual from "./CallVisual";
import { CAST } from "../game/cast";
import type { Look } from "../game/types";
import type { Visual } from "../game/story";

export default function SceneVisual({ v, defne, name, talkLook, time, callKey, text }: { v: Visual; defne: Look; name: string; talkLook?: Look | null; time?: string; callKey?: string; text?: string }) {
  switch (v) {
    case "defne":
      return (
        <div className="v-polaroid">
          <div className="v-polaroid-img">
            <Avatar look={defne} />
          </div>
          <div className="v-polaroid-cap">Defne, Moda, yaz</div>
        </div>
      );
    case "phone":
      return (
        <div className="v-phone">
          <div className="v-phone-head">
            <b>Defne</b>
            <span>son görülme: 5 gün önce</span>
          </div>
          <div className="v-phone-body">
            <div className="v-phone-day">Cuma</div>
            <div className="v-msg">Arka Soda'dayım. Geç gelirim, annem sorarsa uyuyorum de.<i>23:48</i></div>
            <div className="v-msg me">Tamam. Dikkat et.<i>23:51</i></div>
            <div className="v-msg me">Defne? Neredesin?<i>Cmt 11:02</i></div>
            <div className="v-msg me">Ara beni lütfen.<i>Paz 09:30</i></div>
          </div>
        </div>
      );
    case "dosya":
      return (
        <div className="v-file">
          <div className="v-file-tab">KAYIP BAŞVURUSU</div>
          <div className="v-file-body">
            <div>Dosya no: 2026/4471</div>
            <div>Adı: Defne ({name}'in kardeşi)</div>
            <div>Yaş: 24</div>
            <div>Not: Kendi isteğiyle ayrıldığı değerlendirilmektedir.</div>
            <div className="v-file-stamp">BEKLEMEDE</div>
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
          <div className="v-knock k1">TAK</div>
          <div className="v-knock k2">TAK</div>
        </div>
      );
    case "arkasoda":
      return (
        <div className="v-bar-wrap">
          <VenueArt v="arkasoda" />
          <div className="v-bar-sign">Moda, Kadıköy</div>
        </div>
      );
    case "sonuc":
      return (
        <div className="v-rows">
          <div className="v-row good"><b>Doğru misafir</b><span>Kasa ve itibar artar</span></div>
          <div className="v-row bad"><b>Sarhoş</b><span>Kavga çıkar, itibar düşer</span></div>
          <div className="v-row bad"><b>Reşit değil</b><span>Polis gelir, ceza yazılır</span></div>
          <div className="v-row bad"><b>Kimliksiz</b><span>Denetimde ceza</span></div>
        </div>
      );
    case "hud":
      return (
        <div className="v-hud">
          <div className="stat"><span>Kasa</span><b>₺0</b></div>
          <div className="stat"><span>İtibar</span><div className="bar"><i style={{ width: "50%" }} /></div></div>
          <div className="stat"><span>Risk</span><b>0</b></div>
          <div className="stat"><span>İçeride</span><b>0/16</b></div>
        </div>
      );
    case "loca":
      return (
        <div className="v-ladder">
          <div className="v-step on"><b>Arka Soda</b><span>Moda, küçük bar</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>Loca</b><span>Bebek, lüks kulüp</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>?</b><span>daha büyük mekanlar</span></div>
        </div>
      );
    case "takvim":
    case "takvim3":
    case "takvim4":
      return (
        <div className="v-cal">
          {(v === "takvim" ? ["11", "12", "13"] : v === "takvim3" ? ["15", "16"] : ["17", "18", "19", "20"]).map((d) => (
            <div key={d} className="v-cal-page"><span>EKİM</span><b>{d}</b></div>
          ))}
        </div>
      );
    case "locadis":
      return (
        <div className="v-bar-wrap">
          <VenueArt v="loca" />
          <div className="v-bar-sign">Bebek, Cevdet Paşa Cd.</div>
        </div>
      );
    case "ladder2":
      return (
        <div className="v-ladder">
          <div className="v-step done"><b>Arka Soda</b><span>Moda, küçük bar</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step on"><b>Loca</b><span>Bebek, lüks kulüp</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>Bortie</b><span>şehrin en büyük kulübü</span></div>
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
          <div className="v-zarf-cash">₺40.000</div>
        </div>
      );
    case "bortiedis":
      return (
        <div className="v-bar-wrap">
          <VenueArt v="bortie" />
          <div className="v-bar-sign">Maslak, eski fabrika</div>
        </div>
      );
    case "ladder3":
      return (
        <div className="v-ladder">
          <div className="v-step done"><b>Loca</b><span>Bebek, lüks kulüp</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step on"><b>Bortie</b><span>Maslak, şehrin en büyüğü</span></div>
          <div className="v-arrow">▼</div>
          <div className="v-step lock"><b>?</b><span>kimsenin adını anmadığı yer</span></div>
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
            <b>+90 5** *** ** **</b>
            <span>şimdi</span>
          </div>
          <div className="v-phone-body">
            <div className="v-phone-day">Bugün</div>
            <div className="v-msg">Süleyman'a güvenme.<i>05:14</i></div>
          </div>
        </div>
      );
    case "klinik":
      return (
        <div className="v-match">
          <div className="v-match-box"><b>KLİNİK</b><span>Nişantaşı, yalnızca üyeler</span></div>
        </div>
      );
    case "arama":
      return <CallVisual time={time} />;
    case "gorusme":
      return <CallVisual talk look={talkLook} time={time} callKey={callKey} />;
    case "mesaj": {
      const q = text?.match(/"([^"]+)"/)?.[1] ?? "";
      const from = /Defne/.test(text ?? "") ? "Defne" : /Süleyman/.test(text ?? "") ? "Süleyman Ağabey" : "Bilinmeyen numara";
      return (
        <div className="v-lock">
          <div className="v-lock-time">{time ?? "05:30"}</div>
          <div className="v-lock-date">Perşembe</div>
          <div className="v-lock-note">
            <div className="v-lock-head"><i /> <b>Mesajlar</b><span>şimdi</span></div>
            <b>{from}</b>
            <p>{q}</p>
          </div>
        </div>
      );
    }
    case "kurucular":
      return (
        <div className="v-file founders">
          <div className="v-file-tab">KLİNİK, KURUCU ÜYELER</div>
          <div className="v-file-body">
            <div>1. Selim Gür</div>
            <div>2. Haluk Bayrak</div>
            <div className="blur">3. ████████ (yurt dışı)</div>
            <div className="blur">4. ████████ (yurt dışı)</div>
            <div className="hit">5. Öner Tüter</div>
          </div>
        </div>
      );
    case "oner":
      return (
        <div className="v-oner">
          <div className="v-oner-photo">
            <Avatar look={CAST.profesor} />
          </div>
          <div className="v-oner-name">ÖNER TÜTER</div>
          <div className="v-oner-tag">Üye no: K-0001, kurucu</div>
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
          <div className="v-cab-sign">TAKSİ</div>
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
          <div className="v-bar-sign">Nişantaşı, tabelasız kapı</div>
        </div>
      );
    case "kartvizit":
      return (
        <div className="card-item big">
          <div className="card-front">LOCA</div>
          <div className="card-back">Bebek</div>
        </div>
      );
    default:
      return null;
  }
}
