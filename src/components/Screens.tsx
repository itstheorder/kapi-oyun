import type { BillLine, Lender } from "../game/flow";
import { gearFor } from "../game/gear";
import type { VenueKey } from "../game/types";
import { Fragment, useEffect, useState } from "react";
import Avatar from "./Avatar";
import SceneVisual from "./Visuals";
import { T } from "./Text";
import { CAST, PLAYER_LOOKS, familyLook } from "../game/cast";
import { NAMES, ROLES, FINAL_MESSAGES, ENDINGS, sceneVisualFor, type SceneDef, type Beat, type ChoiceOption } from "../game/story";
import { gtext } from "../game/gender";
import { sound } from "../audio";
import SoundButton from "./SoundButton";
import type { Look, NightResult } from "../game/types";
import type { SaveData } from "../game/save";
import "./title.css";

export interface Goal { goalKasa: number; goalRep: number; next: string; nextDesc: string; title: string }

function iosBrowser() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = (navigator as unknown as { standalone?: boolean }).standalone || window.matchMedia("(display-mode: standalone)").matches;
  return ios && !standalone;
}

const TITLE_VENUES: { key: VenueKey; title: string }[] = [
  { key: "arkasoda", title: "Arka Soda" },
  { key: "loca", title: "Loca" },
  { key: "bortie", title: "Bortie" },
  { key: "klinik", title: "Klinik" },
];

// kayıttaki yerin mekan sırası; 4 = hikaye bitti
function venueStep(cp: SaveData["cp"]): number {
  switch (cp.at) {
    case "intro": return 0;
    case "night": case "after": case "gate": return TITLE_VENUES.findIndex((v) => v.key === cp.venue);
    case "locaIntro": return 1;
    case "bortieIntro": return 2;
    case "klinikIntro": case "final": return 3;
    case "end": return 4;
  }
}

function agoText(t: number): string {
  const min = Math.floor((Date.now() - t) / 60000);
  if (!t || min < 0) return "";
  if (min < 2) return "Az önce oynadın";
  if (min < 60) return `${min} dakika önce oynadın`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} saat önce oynadın`;
  const d = Math.floor(h / 24);
  return d === 1 ? "Dün oynadın" : `${d} gün önce oynadın`;
}

function SaveCard({ data, label }: { data: SaveData; label: string }) {
  const look = PLAYER_LOOKS[data.look] ?? PLAYER_LOOKS[0];
  const step = venueStep(data.cp);
  const done = step >= 4;
  const e = done ? ENDINGS[data.flags.son ?? ""] : undefined;
  const ago = agoText(data.savedAt);
  return (
    <div className={`save-card ${done ? "done" : ""}`}>
      <div className="sc-top">
        <div className="sc-face"><Avatar look={look} face /></div>
        <div className="sc-who">
          <b>{data.name}</b>
          <span>{done && e ? e.title : label}</span>
          {ago && <small>{ago}</small>}
        </div>
      </div>
      {done ? (
        <div className={`sc-end ${e?.kind ?? ""}`}>
          {e && <p>{e.text}</p>}
          <div className="sc-soon">Serbest mod yakında</div>
        </div>
      ) : (
        <div className="sc-stats">
          <div className="sc-stat">
            <span>Cep</span>
            <b>₺{data.cep.toLocaleString("tr-TR")}</b>
          </div>
          <div className="sc-stat grow">
            <span>İtibar</span>
            <div className="bar"><i style={{ width: `${Math.max(0, Math.min(100, data.rep))}%` }} /></div>
          </div>
        </div>
      )}
      <div className="sc-path">
        {TITLE_VENUES.map((v, i) => (
          <div key={v.key} className={`sc-venue ${i < step ? "past" : i === step ? "now" : "next"}`}>
            <i />
            <span>{i <= step ? v.title : "?"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// açılış ekranı arka planı: bulanık neon ışık lekeleri (bokeh), yavaşça süzülür
const BOKEH: [number, number, number, string, number, number, boolean?][] = [
  // sol %, üst %, boyut px, renk, süre sn, gecikme sn, arada söner mi
  [8, 12, 180, "#ff4f8b", 26, 0],
  [78, 6, 140, "#f2a23a", 31, -8],
  [55, 30, 220, "#7b3fe4", 36, -14],
  [-6, 46, 200, "#c23bd4", 29, -5],
  [86, 44, 160, "#ff4f8b", 24, -11, true],
  [30, 62, 120, "#ffd36b", 22, -3],
  [70, 72, 240, "#f2a23a", 38, -20],
  [12, 84, 170, "#7b3fe4", 33, -9],
  [44, 92, 130, "#ff4f8b", 27, -16, true],
  [92, 90, 110, "#c23bd4", 21, -6],
  [38, 8, 70, "#ffe3ee", 19, -2, true],
  [64, 54, 60, "#ffd36b", 17, -12],
  [20, 36, 56, "#ff8ab3", 20, -7],
  [84, 24, 48, "#ffd36b", 18, -4],
];

function Bokeh() {
  return (
    <div className="bokeh" aria-hidden>
      {BOKEH.map(([x, y, size, c, dur, delay, blink], i) => (
        <i
          key={i}
          className={blink ? "blink" : ""}
          style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, color: c, animationDuration: `${dur}s, ${blink ? 11 + i : dur}s`, animationDelay: `${delay}s, ${delay * 0.7}s` }}
        />
      ))}
    </div>
  );
}

export function Title({ save, onContinue, onStart }: { save: { data: SaveData; label: string } | null; onContinue: () => void; onStart: () => void }) {
  const [sure, setSure] = useState(false);
  const ios = iosBrowser();
  const done = save?.data.cp.at === "end";
  return (
    <div className={`screen title ${save ? "has-save" : ""}`}>
      <Bokeh />
      <SoundButton className="corner" />
      <div className="title-sign">
        <div className="title-neon ignite" aria-label="KAPI">
          <span>K</span><span>A</span><span className="weak">P</span><span>I</span>
        </div>
        <div className="title-tag">Burada herkes birini tanır.</div>
      </div>
      <div className="title-cast">
        <Avatar look={CAST.suleyman} />
      </div>
      {save ? (
        <>
          <SaveCard data={save.data} label={save.label} />
          <button className="big-btn" onClick={onContinue}>{done ? "Sonu tekrar gör" : "Devam et"}</button>
          <button className={`link-btn ${sure ? "warn" : ""}`} onClick={() => (sure ? onStart() : setSure(true))}>
            {sure ? "Kayıt yeni oyunda silinecek. Emin misin?" : "Yeni oyun"}
          </button>
        </>
      ) : (
        <button className="big-btn" onClick={onStart}>Başla</button>
      )}
      {ios && <div className="ios-hint">İlerlemen güvende kalsın diye: Paylaş → Ana Ekrana Ekle</div>}
    </div>
  );
}

export function NameInput({ onDone }: { onDone: (n: string) => void }) {
  const [v, setV] = useState("");
  const clean = v.trim().replace(/\s+/g, " ");
  const ok = clean.length >= 2 && clean.length <= 16;
  const submit = () => ok && onDone(clean.charAt(0).toLocaleUpperCase("tr-TR") + clean.slice(1));
  return (
    <div className="screen name">
      <div className="paper name-paper">
        <label>Adın</label>
        <input
          autoFocus
          maxLength={16}
          value={v}
          placeholder="Adını yaz"
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
      </div>
      <button className="big-btn" disabled={!ok} onClick={submit}>Devam</button>
    </div>
  );
}

export function PickLook({ name, onDone }: { name: string; onDone: (l: Look) => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const [gen, setGen] = useState<"e" | "k">("e");
  const shown = PLAYER_LOOKS.map((l, i) => ({ l, i })).filter((x) => x.l.gender === gen);
  return (
    <div className="screen pick">
      <div className="pick-title">
        <T text={`Hangisi sensin ${name}?`} />
      </div>
      <div className="seg">
        <button className={gen === "e" ? "on" : ""} onClick={() => { setGen("e"); setSel(null); }}>Erkek</button>
        <button className={gen === "k" ? "on" : ""} onClick={() => { setGen("k"); setSel(null); }}>Kadın</button>
      </div>
      <div className="pick-grid">
        {shown.map(({ l, i }) => (
          <button key={i} className={`pick-card ${sel === i ? "on" : ""}`} onClick={() => setSel(i)}>
            <Avatar look={l} />
          </button>
        ))}
      </div>
      <button className="big-btn" disabled={sel === null} onClick={() => sel !== null && onDone(PLAYER_LOOKS[sel])}>
        Bu benim
      </button>
    </div>
  );
}

export function Scene({ def, name, player, onDone, onChoice, cep = 0 }: { def: SceneDef; name: string; player: Look; onDone: () => void; onChoice?: (id: string, opt: ChoiceOption) => void; cep?: number }) {
  // para şartı seçim anındaki cebe göre
  const lockOf = (o: ChoiceOption) => o.locked ?? (o.needCep && cep < o.needCep ? `Cebinde ₺${o.needCep.toLocaleString("tr-TR")} yok` : undefined);
  const [i, setI] = useState(0);
  const [beats, setBeats] = useState<Beat[]>(def.beats);
  const [picked, setPicked] = useState<Record<number, boolean>>({});
  const b = beats[i];
  let place = "";
  for (let k = 0; k <= i; k++) if (beats[k].place) place = beats[k].place!;
  const look: Look | null =
    b.who === "anlati" ? null : b.who === "sen" ? player : b.who === "defne" || b.who === "anne" ? familyLook(b.who, player) : b.who === "nazli" && player.gender === "k" ? CAST.mesut : CAST[b.who];
  const waiting = !!b.choice && !picked[i];
  // seçim anında sahne boş kalmasın: son konuşan kişi ya da son görsel ekranda kalır
  let stageBeat: Beat = b;
  if (b.choice && b.who === "anlati" && !b.visual)
    for (let k = i - 1; k >= 0; k--) if (beats[k].visual || beats[k].who !== "anlati") { stageBeat = beats[k]; break; }
  // anlatı ekranında görsel yoksa yere göre ortam görseli
  if (stageBeat === b && b.who === "anlati" && !b.visual && !b.choice) stageBeat = { ...b, visual: sceneVisualFor(place, b.text) };
  else if (stageBeat.who === "anlati" && !stageBeat.visual) stageBeat = { ...stageBeat, visual: sceneVisualFor(place, stageBeat.text) };
  // gizli numaradan telefon görüşmesi: konuşulurken telefon ekranı kalır, süre işler
  const lookOf = (w: Beat["who"]): Look | null =>
    w === "anlati" ? null : w === "sen" ? player : w === "defne" || w === "anne" ? familyLook(w, player) : w === "nazli" && player.gender === "k" ? CAST.mesut : CAST[w];
  let clock = "05:10";
  for (let k = 0; k <= i; k++) {
    const mt = beats[k].place?.match(/\d\d:\d\d/);
    if (mt) clock = mt[0];
  }
  let talkLook: Look | null = null;
  if (/gizli numara/i.test(place)) {
    for (let k = i; k >= 0; k--) {
      if (beats[k].who !== "sen" && beats[k].who !== "anlati") { talkLook = lookOf(beats[k].who); break; }
      if (beats[k].place && !/gizli numara/i.test(beats[k].place!)) break;
    }
    if (b.who !== "anlati" && !b.visual && !b.choice) stageBeat = { ...b, visual: "gorusme" };
  }
  const stageLook: Look | null =
    stageBeat.who === b.who && stageBeat.text === b.text ? look : stageBeat.who === "anlati" ? null : stageBeat.who === "sen" ? player : stageBeat.who === "defne" || stageBeat.who === "anne" ? familyLook(stageBeat.who, player) : stageBeat.who === "nazli" && player.gender === "k" ? CAST.mesut : CAST[stageBeat.who];
  // isim ortaya çıktığı an
  useEffect(() => {
    if (stageBeat.visual === "oner" && (i === 0 || beats[i - 1].visual !== "oner")) sound.sfx("bad");
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    if (waiting) return;
    sound.sfx("page");
    if (i < beats.length - 1) setI(i + 1);
    else onDone();
  };
  const choose = (opt: ChoiceOption) => {
    if (!b.choice) return;
    sound.sfx("tap");
    setPicked((p) => ({ ...p, [i]: true }));
    setBeats((bs) => [...bs.slice(0, i + 1), ...opt.beats, ...bs.slice(i + 1)]);
    onChoice?.(b.choice.id, opt);
    setI(i + 1);
  };
  const who = b.who === "sen" ? name : b.who === "anlati" ? "" : gtext(b.name ?? NAMES[b.who], player.gender);
  // isimler akılda kalsın: kim olduğu adın yanında yazar (kimliği henüz bilinmiyorsa yazmaz)
  const role = b.who !== "sen" && b.who !== "anlati" && !b.name ? ROLES[b.who] : undefined;
  return (
    <div className="screen scene" onClick={next}>
      <SoundButton className="corner" />
      <div className="scene-place" key={place}>{place}</div>
      <div className="scene-stage">
        {stageBeat.visual ? (
          <div className="scene-visual" key={stageBeat.visual}>
            <SceneVisual v={stageBeat.visual} defne={familyLook("defne", player)} name={name} talkLook={talkLook} time={clock} callKey={`${def.id}|${place}`} text={gtext(stageBeat.text, player.gender)} />
          </div>
        ) : (
          stageLook && (
            <div className={`scene-face ${stageBeat.who === "sen" ? "me" : ""}`} key={stageBeat.who}>
              <Avatar look={stageLook} />
            </div>
          )
        )}
      </div>
      <div className={`scene-box ${b.who === "anlati" ? "narr" : ""}`} key={i}>
        {who && (
          <div className="scene-who">
            {b.visual && look && (
              <span className="scene-mini">
                <Avatar look={look} face />
              </span>
            )}
            {who}
            {role && <small className="scene-role">{role}</small>}
          </div>
        )}
        <div className="scene-text">
          <T text={gtext(b.text, player.gender)} para />
        </div>
        {waiting && (
          <div className="choices" onClick={(e) => e.stopPropagation()}>
            {b.choice!.options.map((o) => (
              <button key={o.key} className={`choice-btn ${lockOf(o) ? "locked" : ""}`} disabled={!!lockOf(o)} onClick={() => !lockOf(o) && choose(o)}>
                <span>{gtext(o.label, player.gender)}</span>
                {lockOf(o) && <small>{gtext(lockOf(o)!, player.gender)}</small>}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="scene-tap">{!waiting && i === 0 ? "Devam etmek için dokun" : ""}</div>
    </div>
  );
}

export function Summary({ r, totalKasa, rep, cep, goal, label, onNext, notebook, mentor, boss }: { r: NightResult; totalKasa: number; rep: number; cep: number; goal: Goal; label: string; onNext: () => void; notebook?: React.ReactNode; mentor: boolean; boss: string }) {
  const fines = r.violations.reduce((s, v) => s + v.money, 0);
  const kasa = r.revenue - fines;
  const bad = r.violations.filter((v) => v.risk > 0 || v.money > 0).length;
  const comment =
    bad === 0 ? "Temiz iş. Baban görse gurur duyardı." : bad <= 2 ? "Fena değil. Ama gözünü dört aç." : `Böyle giderse ${boss} ikimizi de kapı dışarı eder.`;
  return (
    <div className="screen summary">
      {notebook && <div className="corner-nb">{notebook}</div>}
      <div className="paper report">
        <div className="paper-head">{label}, kapanış raporu</div>
        <div className="rep-grid">
          <span>İçeri alınan</span><b>{r.admittedCount} kişi ({r.women} K / {r.men} E)</b>
          <span>Ciro</span><b>₺{r.revenue.toLocaleString("tr-TR")}</b>
          <span>Cezalar ve zararlar</span><b className="neg">-₺{fines.toLocaleString("tr-TR")}</b>
          <span>Gecenin kasası</span><b>₺{kasa.toLocaleString("tr-TR")}</b>
          <span>Haksız ret</span><b>{r.wrong ? `${r.wrong} kişi, kaçan ₺${r.missed.toLocaleString("tr-TR")}` : "Yok"}</b>
          <span>Riskli misafir</span><b>{r.risky}, olay çıkan {r.incidents}</b>
          <span>Ortam dengesi</span><b className={r.balanceBonus > 0 ? "pos" : r.balanceBonus < 0 ? "neg" : ""}>{r.balanceBonus > 0 ? "Dengeli +3" : r.balanceBonus < 0 ? "Erkek ağırlıklı -4" : "Normal"}</b>
          <span>İtibar değişimi</span><b className={r.repDelta >= 0 ? "pos" : "neg"}>{r.repDelta >= 0 ? "+" : ""}{r.repDelta}</b>
        </div>
        {r.violations.length > 0 && (
          <div className="cites">
            {r.violations.map((v, i) => (
              <div key={i} className="cite">
                <span>{v.text}{v.who ? ` (${v.who})` : ""}</span>
                <b>{[v.money ? `-₺${v.money.toLocaleString("tr-TR")}` : "", v.rep ? `-${v.rep} itibar` : ""].filter(Boolean).join(", ")}</b>
              </div>
            ))}
          </div>
        )}
        {r.rewards.length > 0 && (
          <div className="cites">
            {r.rewards.map((w, i) => (
              <div key={i} className="cite good">
                <span>{w.text}</span>
                <b>{w.money ? `+₺${w.money}` : ""}{w.tip ? ` cebine ₺${w.tip}` : ""}</b>
              </div>
            ))}
          </div>
        )}
        <div className="pay">
          <span>Yevmiye ₺{r.wage.toLocaleString("tr-TR")}, bahşiş ₺{r.tips.toLocaleString("tr-TR")}{r.bribes ? `, rüşvet ₺${r.bribes.toLocaleString("tr-TR")}` : ""}</span>
          <b>Cebin: ₺{cep.toLocaleString("tr-TR")}</b>
        </div>
      </div>
      {mentor && (
        <div className="coach static">
          <div className="coach-face"><Avatar look={CAST.suleyman} face /></div>
          <div className="coach-text"><b>Süleyman Ağabey</b><T text={comment} /></div>
        </div>
      )}
      <Gate kasa={totalKasa} rep={rep} goal={goal} />
      <button className="big-btn" onClick={onNext}>Devam</button>
    </div>
  );
}

export function Gate({ kasa, rep, goal }: { kasa: number; rep: number; goal: Goal }) {
  // son bölümde hedef yok, sadece sırada ne olduğu yazar
  // son bölümde hedef ve "sırada" bilgisi yok
  if (!goal.goalKasa) return null;
  const k = Math.max(0, Math.min(100, (kasa / goal.goalKasa) * 100));
  const rr = Math.max(0, Math.min(100, (rep / goal.goalRep) * 100));
  return (
    <div className="gate">
      <div className="gate-head">Sonraki mekan: <b>{goal.next}</b> <span>{goal.nextDesc}</span></div>
      <div className="gate-row"><span>Toplam kasa</span><div className="bar"><i style={{ width: `${k}%` }} /></div><b>₺{kasa.toLocaleString("tr-TR")} / {goal.goalKasa.toLocaleString("tr-TR")}</b></div>
      <div className="gate-row"><span>İtibar</span><div className="bar"><i style={{ width: `${rr}%` }} /></div><b>{rep} / {goal.goalRep}</b></div>
    </div>
  );
}

export function ExtraGate({ kasa, rep, goal, onGo }: { kasa: number; rep: number; goal: Goal; onGo: () => void }) {
  const needK = Math.max(0, goal.goalKasa - kasa);
  const needR = Math.max(0, goal.goalRep - rep);
  return (
    <div className="screen extra">
      <div className="title-neon small">Ekstra vardiya</div>
      <div className="paper report">
        <div className="paper-head">{goal.title}, eksikler</div>
        <div className="rep-grid">
          <span>Kasada eksik</span><b className={needK ? "neg" : "pos"}>{needK ? `₺${needK.toLocaleString("tr-TR")}` : "Tamam"}</b>
          <span>İtibarda eksik</span><b className={needR ? "neg" : "pos"}>{needR ? `${needR} puan` : "Tamam"}</b>
        </div>
        <p className="end-note">
          <T text="Hikaye bekliyor ama mekan seni henüz bırakmıyor. Bir gece daha kapıdasın. Hikaye olayı yok, sadece kapı." />
        </p>
      </div>
      <Gate kasa={kasa} rep={rep} goal={goal} />
      <button className="big-btn" onClick={onGo}>Vardiyaya başla</button>
    </div>
  );
}

export function Phone({ items, onDone }: { items: string[]; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const [after, setAfter] = useState(false);
  useEffect(() => {
    if (shown < FINAL_MESSAGES.length) {
      const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 1800 : 1500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setAfter(true), 1600);
    return () => clearTimeout(t);
  }, [shown]);
  return (
    <div className="screen phone-screen">
      <div className="phone-time">04:12, eve dönüş yolu</div>
      <div className="phone">
        <div className="phone-head">
          <b>Bilinmeyen numara</b>
          <span>+90 5•• ••• •• ••</span>
        </div>
        <div className="phone-body">
          {FINAL_MESSAGES.slice(0, shown).map((m, i) => (
            <div key={i} className="msg">{m}</div>
          ))}
          {shown < FINAL_MESSAGES.length && <div className="msg typing"><i /><i /><i /></div>}
        </div>
      </div>
      {after && (
        <div className="phone-after">
          <p><T text="Numarayı aradın. Kapalı." /></p>
          {items.includes("Loca kartviziti") && (
            <div className="card-item">
              <div className="card-front">LOCA</div>
              <div className="card-back"><T text={`Arkasında el yazısı: "Perşembe, 01:00. Arka kapı."`} /></div>
            </div>
          )}
          <button className="big-btn" onClick={onDone}>Devam</button>
        </div>
      )}
    </div>
  );
}

export function End({ cep, debt, profRejected, stats, ending, onRestart }: { cep: number; debt: number; profRejected: number; stats: { title: string; kasa: number; rep: number; nights: number }[]; ending?: string; onRestart: () => void }) {
  const e = ENDINGS[ending ?? ""];
  return (
    <div className={`screen end ${e ? e.kind : ""}`}>
      <div className="title-neon small">{e ? e.title : "Hikayenin sonu"}</div>
      <div className="paper report">
        <div className="paper-head">Kariyerin</div>
        <div className="rep-grid">
          {stats.map((v) => (
            <Fragment key={v.title}>
              <span>{v.title}, {v.nights} gece</span><b>₺{v.kasa.toLocaleString("tr-TR")}, {v.rep} itibar</b>
            </Fragment>
          ))}
          <span>Cebin</span><b>₺{cep.toLocaleString("tr-TR")}</b>
          {debt > 0 && (<><span>Borcun</span><b className="neg">₺{debt.toLocaleString("tr-TR")}</b></>)}
          <span>Ağabey'i geri çevirdin</span><b>{profRejected} kez</b>
        </div>
        <p className="end-note">
          <T text={e ? e.text : "Yılbaşı gecesi geçti. Klinik'in kapısı hâlâ açık."} />
        </p>
      </div>
      <button className="big-btn" onClick={onRestart}>Baştan oyna</button>
    </div>
  );
}


const SULEYMAN: Lender = { key: "suleyman", name: "Süleyman Ağabey", line: "Dert etme. Babanın hakkı var üstümde. Sonra ödersin." };

export function Bills({ title, lines, cep, debt, onPay, lender = SULEYMAN }: { title: string; lines: BillLine[]; cep: number; debt: number; onPay: (repay: boolean) => void; lender?: Lender }) {
  const total = lines.reduce((x, l) => x + l.amount, 0);
  const paid = Math.min(cep, total);
  const short = total - paid;
  const left = cep - paid;
  const canRepay = short === 0 && debt > 0 && left > 0;
  return (
    <div className="screen bills">
      <div className="paper report">
        <div className="paper-head">{title}</div>
        <div className="rep-grid">
          {lines.map((l) => (
            <Fragment key={l.label}><span>{l.label}</span><b>₺{l.amount.toLocaleString("tr-TR")}</b></Fragment>
          ))}
          <span><b>Toplam</b></span><b className="neg">₺{total.toLocaleString("tr-TR")}</b>
          <span>Cebindeki</span><b>₺{cep.toLocaleString("tr-TR")}</b>
        </div>
        {short > 0 ? (
          <p className="end-note"><T text={`Cebin yetmiyor. Eksik kalan ₺${short.toLocaleString("tr-TR")} için ${lender.name}'${lender.key === "kerem" ? "den avans istedin" : "i aradın"}.`} /></p>
        ) : (
          <p className="end-note"><T text={`Hesap kapandı. Cebinde ₺${left.toLocaleString("tr-TR")} kaldı.`} /></p>
        )}
        {debt > 0 && <p className="end-note bill-debt">Borcun: ₺{debt.toLocaleString("tr-TR")}</p>}
      </div>
      {short > 0 && (
        <div className="coach static">
          <div className="coach-face"><Avatar look={CAST[lender.key]} face /></div>
          <div className="coach-text"><b>{lender.name}</b><T text={lender.line} /></div>
        </div>
      )}
      <div className="bill-btns">
        <button className="big-btn" onClick={() => onPay(false)}>{short > 0 ? "Borçlanarak öde" : "Öde"}</button>
        {canRepay && (
          <button className="link-btn" onClick={() => onPay(true)}>
            Borcundan ₺{Math.min(left, debt).toLocaleString("tr-TR")} öde
          </button>
        )}
      </div>
    </div>
  );
}

export function Shop({ cep, owned, venue, flags, onBuy, onDone }: { cep: number; owned: string[]; venue: VenueKey; flags: Record<string, string>; onBuy: (id: string, price: number) => void; onDone: () => void }) {
  return (
    <div className="screen bills shop-screen">
      <div className="paper report">
        <div className="paper-head">Kapı ekipmanı</div>
        <p className="end-note">Cebinde ₺{cep.toLocaleString("tr-TR")} var. Bir şey almak zorunda değilsin.</p>
      </div>
      <div className="shop">
        {gearFor(venue, flags).map((g) => {
          const has = owned.includes(g.id);
          return (
            <div key={g.id} className={`shop-item ${has ? "owned" : ""}`}>
              <div className="ic"><GearIcon id={g.id} /></div>
              <div className="tx">
                <b>{g.title}</b>
                <span>{g.desc}</span>
              </div>
              {has ? (
                <em>Sende</em>
              ) : (
                <button className="seg-btn" disabled={cep < g.price} onClick={() => { sound.sfx("cash"); onBuy(g.id, g.price); }}>
                  ₺{g.price.toLocaleString("tr-TR")}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="bill-btns">
        <button className="big-btn" onClick={onDone}>Devam</button>
      </div>
    </div>
  );
}

function GearIcon({ id }: { id: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (id === "uv")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <rect x="3" y="9" width="11" height="6" rx="1.5" />
        <path d="M14 8 L19 5 V19 L14 16 Z" />
        <path d="M21 9 L23 8 M21 12 H23.5 M21 15 L23 16" />
      </svg>
    );
  if (id === "kayit")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <rect x="6" y="2" width="12" height="20" rx="3" />
        <circle cx="12" cy="9" r="3" />
        <path d="M9 16 H15 M9 18.5 H13" />
      </svg>
    );
  if (id === "senet")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <path d="M6 3 H15 L19 7 V21 H6 Z" />
        <path d="M15 3 V7 H19 M9 11 H16 M9 14 H16 M9 17 H13" />
      </svg>
    );
  if (id === "dedektor")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <rect x="9.5" y="13" width="5" height="9" rx="2" />
        <ellipse cx="12" cy="7.5" rx="5.5" ry="5.5" />
        <ellipse cx="12" cy="7.5" rx="2.5" ry="2.5" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
      <path d="M8 3 L12 8 L16 3 L21 6 L19 21 H5 L3 6 Z" />
      <path d="M12 8 V21 M10 11 L12 14 L14 11" />
    </svg>
  );
}
