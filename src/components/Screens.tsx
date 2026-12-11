import { t, srcText } from "../i18n";
import { ITEM, type Debts, type LenderKey } from "../game/save";
import type { BillLine, Lender } from "../game/flow";
import { gearFor, priceOf } from "../game/gear";
import type { VenueKey } from "../game/types";
import { Fragment, useEffect, useState } from "react";
import Avatar from "./Avatar";
import SceneVisual from "./Visuals";
import SceneBackdrop from "./scene/SceneBackdrop";
import { T } from "./Text";
import { CAST, PLAYER_LOOKS, familyLook } from "../game/cast";
import { NAMES, roleOf, FINAL_MESSAGES, ENDINGS, sceneVisualFor, backdropFor, type SceneDef, type Beat, type ChoiceOption } from "../game/story";
import { gtext } from "../game/gender";
import { epilogue } from "../game/arcs";
import { DEMO } from "../edition";
import { sound } from "../audio";
import SoundButton from "./SoundButton";
import Settings from "./Settings";
import type { Look, NightResult } from "../game/types";
import type { SaveData } from "../game/save";
import "./title.css";
import TitleBG from "./TitleBG";
import { IS_NATIVE } from "../native";
import { buy, restore, priceText } from "../unlock";

export interface Goal { goalKasa: number; goalRep: number; next: string; nextDesc: string; title: string }

function iosBrowser() {
  if (IS_NATIVE) return false; // mobil uygulamada "Ana Ekrana Ekle" ipucu yok
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = (navigator as unknown as { standalone?: boolean }).standalone || window.matchMedia("(display-mode: standalone)").matches;
  return ios && !standalone;
}

const TITLE_VENUES: { key: VenueKey; title: string }[] = [
  { key: "arkasoda", title: t("ui.Screens.TITLE_VENUES.1") },
  { key: "loca", title: t("ui.Screens.TITLE_VENUES.2") },
  { key: "bortie", title: t("ui.Screens.TITLE_VENUES.3") },
  { key: "klinik", title: t("ui.Screens.TITLE_VENUES.4") },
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

function agoText(at: number): string {
  const min = Math.floor((Date.now() - at) / 60000);
  if (!at || min < 0) return "";
  if (min < 2) return t("ui.Screens.agoText.1");
  if (min < 60) return t("ui.Screens.agoText.2", { min });
  const h = Math.floor(min / 60);
  if (h < 24) return t("ui.Screens.agoText.3", { h });
  const d = Math.floor(h / 24);
  return d === 1 ? t("ui.Screens.agoText.4") : t("ui.Screens.agoText.5", { d });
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
          <div className="sc-soon">{t("ui.Screens.SaveCard.1")}</div>
        </div>
      ) : (
        <div className="sc-stats">
          <div className="sc-stat">
            <span>{t("ui.Screens.SaveCard.2")}</span>
            <b>{t("ui.Screens.SaveCard.3")}{data.cep.toLocaleString("tr-TR")}</b>
          </div>
          <div className="sc-stat grow">
            <span>{t("ui.Screens.SaveCard.4")}</span>
            <div className="bar"><i style={{ width: `${Math.max(0, Math.min(100, data.rep))}%` }} /></div>
          </div>
        </div>
      )}
      <div className="sc-path">
        {TITLE_VENUES.map((v, i) => (
          <div key={v.key} className={`sc-venue ${i < step ? "past" : i === step ? "now" : "next"}`}>
            <i />
            <span>{i <= step ? v.title : t("ui.Screens.SaveCard.5")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Title({ save, onContinue, onStart }: { save: { data: SaveData; label: string } | null; onContinue: () => void; onStart: () => void }) {
  const [sure, setSure] = useState(false);
  const ios = iosBrowser();
  const done = save?.data.cp.at === "end";
  return (
    <div className={`screen title ${save ? "has-save" : ""}`}>
      <TitleBG />
      <SoundButton className="corner" />
      {IS_NATIVE && !DEMO && <Settings />}
      <div className="title-sign">
        <div className="title-neon ignite" aria-label="KAPI">
          <span>K</span><span>A</span><span className="weak">P</span><span>I</span>
        </div>
        <div className="title-tag">{t("ui.Screens.Title.1")}</div>
        {DEMO && <div className="title-demo">{t("ui.Screens.Title.demo")}</div>}
      </div>
      <div className="title-cast">
        <Avatar look={CAST.suleyman} />
      </div>
      {save ? (
        <>
          <SaveCard data={save.data} label={save.label} />
          <button className="big-btn" onClick={onContinue}>{done ? t("ui.Screens.Title.2") : t("ui.Screens.Title.3")}</button>
          <button className={`link-btn ${sure ? "warn" : ""}`} onClick={() => (sure ? onStart() : setSure(true))}>
            {sure ? t("ui.Screens.Title.4") : t("ui.Screens.Title.5")}
          </button>
        </>
      ) : (
        <button className="big-btn" onClick={onStart}>{t("ui.Screens.Title.6")}</button>
      )}
      {ios && <div className="ios-hint">{t("ui.Screens.Title.7")}</div>}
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
        <label>{t("ui.Screens.NameInput.1")}</label>
        <input
          autoFocus
          maxLength={16}
          value={v}
          placeholder={t("ui.Screens.NameInput.2")}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
      </div>
      <button className="big-btn" disabled={!ok} onClick={submit}>{t("ui.Screens.NameInput.3")}</button>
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
        <T text={t("ui.Screens.PickLook.1", { name })} />
      </div>
      <div className="seg">
        <button className={gen === "e" ? "on" : ""} onClick={() => { setGen("e"); setSel(null); }}>{t("ui.Screens.PickLook.2")}</button>
        <button className={gen === "k" ? "on" : ""} onClick={() => { setGen("k"); setSel(null); }}>{t("ui.Screens.PickLook.3")}</button>
      </div>
      <div className="pick-grid">
        {shown.map(({ l, i }) => (
          <button key={i} className={`pick-card ${sel === i ? "on" : ""}`} onClick={() => setSel(i)}>
            <Avatar look={l} />
          </button>
        ))}
      </div>
      <button className="big-btn" disabled={sel === null} onClick={() => sel !== null && onDone(PLAYER_LOOKS[sel])}>
        
        {t("ui.Screens.PickLook.4")}
      </button>
    </div>
  );
}

const DEFNE_DISGUISED = new Set(["k3", "k4", "final"]);

const SKIPPABLE = new Set(["intro", "brifing"]);
export const PLAYED_KEY = "kapi-played";
const playedBefore = () => { try { return localStorage.getItem(PLAYED_KEY) === "1"; } catch { return false; } };

// arka plan yeri zaten gösterdiğinde ayrıca çizilmeyen yer görselleri; mekan dış görselleri yalnız açıkça istendiğinde çıkar
const PLACE_V = new Set(["sokak", "sahil", "taksi", "ev", "bar", "ofis", "otopark", "arkakapi"]);
const VENUE_V = new Set(["arkasoda", "locadis", "bortiedis", "klinikdis"]);

export function Scene({ def, name, player, onDone, onChoice, cep = 0 }: { def: SceneDef; name: string; player: Look; onDone: () => void; onChoice?: (id: string, opt: ChoiceOption) => void; cep?: number }) {
  // para şartı seçim anındaki cebe göre
  const lockOf = (o: ChoiceOption) => o.locked ?? (o.needCep && cep < o.needCep ? t("ui.Screens.Scene.1", { p0: o.needCep.toLocaleString("tr-TR") }) : undefined);
  const [i, setI] = useState(0);
  const [beats, setBeats] = useState<Beat[]>(def.beats);
  const [picked, setPicked] = useState<Record<number, boolean>>({});
  const b = beats[i];
  let place = "";
  for (let k = 0; k <= i; k++) if (beats[k].place) place = beats[k].place!;
  // Klinik 3'ten sonra Defne saçını kesmiş, boyamış: sahnelerde de kapıdaki görünüşüyle çıkar
  const disguised = DEFNE_DISGUISED.has(def.id);
  const lookOf = (w: Beat["who"]): Look | null =>
    w === "anlati" ? null
    : w === "sen" ? player
    : w === "defne" ? (disguised ? { ...familyLook("defne", player), hair: "kesik", hairColor: "#141214", glasses: true } : familyLook("defne", player))
    : w === "anne" ? familyLook(w, player)
    : w === "nazli" && player.gender === "k" ? CAST.mesut
    : CAST[w];
  const look = lookOf(b.who);
  const waiting = !!b.choice && !picked[i];
  // seçim anında sahne boş kalmasın: son konuşan kişi ya da son görsel ekranda kalır
  let stageBeat: Beat = b;
  let stageIdx = i;
  if (b.choice && b.who === "anlati" && !b.visual)
    for (let k = i - 1; k >= 0; k--) if (beats[k].visual || beats[k].who !== "anlati") { stageBeat = beats[k]; stageIdx = k; break; }
  // sahnenin geçtiği yer konuşanların arkasında durur; yer görseli (sokak, ev, ofis...) artık bu arka plan
  const bd = backdropFor(place);
  let segStart = 0;
  for (let k = i; k >= 0; k--) if (beats[k].place) { segStart = k; break; }
  let segEnd = beats.length;
  for (let k = i + 1; k < beats.length; k++) if (beats[k].place) { segEnd = k; break; }
  let quiet = false;
  if (stageBeat.who === "anlati") {
    const auto = !stageBeat.visual;
    const v = stageBeat.visual ?? sceneVisualFor(place, stageBeat.text);
    if (bd && (PLACE_V.has(v) || (auto && VENUE_V.has(v)))) {
      // anlatı konuşmanın ortasındaysa az önce konuşanlar sahnede kalır, sessizce
      stageBeat = { ...stageBeat, visual: undefined };
      for (let k = stageIdx - 1; k >= segStart; k--)
        if (beats[k].visual) break;
        else if (beats[k].who !== "anlati") { stageBeat = beats[k]; stageIdx = k; quiet = true; break; }
    } else if (auto) stageBeat = { ...stageBeat, visual: v };
  }
  // gizli numaradan telefon görüşmesi: konuşulurken telefon ekranı kalır, süre işler
  let clock = "05:10";
  for (let k = 0; k <= i; k++) {
    const mt = beats[k].place?.match(/\d\d:\d\d/);
    if (mt) clock = mt[0];
  }
  let talkLook: Look | null = null;
  if (/gizli numara/i.test(srcText(place))) {
    for (let k = i; k >= 0; k--) {
      if (beats[k].who !== "sen" && beats[k].who !== "anlati") { talkLook = lookOf(beats[k].who); break; }
      if (beats[k].place && !/gizli numara/i.test(srcText(beats[k].place!))) break;
    }
    if (b.who !== "anlati" && !b.visual && !b.choice) stageBeat = { ...b, visual: "gorusme" };
  }
  // iki kişi konuşuyorsa ikisi de sahnede: konuşan önde ve aydınlık, dinleyen yanında, gölgede
  const speaker = !stageBeat.visual && stageBeat.who !== "anlati" ? stageBeat.who : null;
  let partner: Beat["who"] | null = null;
  if (speaker && !talkLook) {
    const other = (k: number) => beats[k].who !== "anlati" && beats[k].who !== speaker && !beats[k].visual;
    for (let k = stageIdx - 1; k >= segStart && !partner; k--) if (other(k)) partner = beats[k].who;
    for (let k = stageIdx + 1; k < segEnd && !partner; k++) if (other(k)) partner = beats[k].who;
  }
  // yerleri sabit: sen hep solda, yoksa sahneye önce giren solda
  let cast: Beat["who"][] = speaker ? [speaker] : [];
  if (speaker && partner) {
    const first = (w: Beat["who"]) => { for (let k = segStart; k < segEnd; k++) if (beats[k].who === w) return k; return segEnd; };
    cast = speaker === "sen" ? [speaker, partner] : partner === "sen" ? [partner, speaker] : first(partner) < first(speaker) ? [partner, speaker] : [speaker, partner];
  }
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
  // konuşma kutusunun çıkıntısı konuşanı gösterir: tek kişide ortada, iki kişide konuşanın altında
  const tail: "c" | "l" | "r" | null =
    !stageBeat.visual && b.who !== "anlati" && speaker === b.who && !quiet ? (cast.length > 1 ? (cast[0] === speaker ? "l" : "r") : "c") : null;
  const who = b.who === "sen" ? name : b.who === "anlati" ? "" : gtext(b.name ?? NAMES[b.who], player.gender);
  // isimler akılda kalsın: kim olduğu adın yanında yazar (kimliği henüz bilinmiyorsa yazmaz)
  const role = b.who !== "sen" && b.who !== "anlati" && !b.name ? roleOf(b.who, def.id, beats.slice(0, i + 1)) : undefined;
  // oyunu daha önce oynamış biri giriş hikayesini ve Süleyman'ın anlatımını atlayabilir
  const canSkip = SKIPPABLE.has(def.id) && playedBefore();
  return (
    <div className="screen scene" onClick={next}>
      <SoundButton className="corner" />
      {canSkip && <button className="skip-btn" onClick={(e) => { e.stopPropagation(); sound.sfx("page"); onDone(); }}>{t("ui.Screens.Scene.skip")}</button>}
      <div className="scene-place" key={place}>{place}</div>
      <div className="scene-stage">
        {bd && <SceneBackdrop k={bd} key={bd} />}
        {stageBeat.visual ? (
          <div className="scene-visual" key={stageBeat.visual}>
            <SceneVisual v={stageBeat.visual} defne={familyLook("defne", player)} name={name} talkLook={talkLook} time={clock} callKey={`${def.id}|${place}`} text={gtext(stageBeat.text, player.gender)} />
          </div>
        ) : (
          cast.length > 0 && (
            <div className={`scene-people ${cast.length > 1 ? "two" : ""}`} key={cast.length > 1 ? [...cast].sort().join("+") : cast[0]}>
              {cast.map((w) => {
                const lk = lookOf(w);
                return lk && (
                  <div className={`scene-face ${w === "sen" ? "me" : ""} ${cast.length > 1 ? (w === speaker && !quiet ? "talk" : "listen") : quiet ? "hush" : ""}`} key={w}>
                    <Avatar look={lk} />
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
      <div className={`scene-box ${b.who === "anlati" ? "narr" : ""} ${tail ? `tail tail-${tail}` : ""}`} key={i}>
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
      <div className="scene-tap">{!waiting && i === 0 ? t("ui.Screens.Scene.2") : ""}</div>
      {/* yer değişince kısa bir kararma: üst sahne, yer adı ve konuşma kutusu birlikte, tek geçişle açılır */}
      <div className="scene-cut" key={`cut|${place}`} />
    </div>
  );
}

export function Summary({ r, totalKasa, rep, cep, bill, goal, label, onNext, notebook, mentor, boss }: { r: NightResult; totalKasa: number; rep: number; cep: number; bill?: { in: number; total: number } | null; goal: Goal; label: string; onNext: () => void; notebook?: React.ReactNode; mentor: boolean; boss: string }) {
  const fines = r.violations.reduce((s, v) => s + v.money, 0);
  const kasa = r.revenue - fines;
  const bad = r.violations.filter((v) => v.risk > 0 || v.money > 0).length;
  const comment =
    bad === 0 ? t("ui.Screens.Summary.1") : bad <= 2 ? t("ui.Screens.Summary.2") : t("ui.Screens.Summary.3", { boss });
  return (
    <div className="screen summary">
      {notebook && <div className="corner-nb">{notebook}</div>}
      <div className="paper report">
        <div className="paper-head">{label}{t("ui.Screens.Summary.4")}</div>
        <div className="rep-grid">
          <span>{t("ui.Screens.Summary.5")}</span><b>{r.admittedCount}{" "}{t("ui.Screens.Summary.6")}{r.women}{" "}{t("ui.Screens.Summary.7")}{" "}{r.men} E)</b>
          <span>{t("ui.Screens.Summary.8")}</span><b>{t("ui.Screens.SaveCard.3")}{r.revenue.toLocaleString("tr-TR")}</b>
          <span>{t("ui.Screens.Summary.9")}</span><b className="neg">{t("ui.Screens.Summary.10")}{fines.toLocaleString("tr-TR")}</b>
          <span>{t("ui.Screens.Summary.11")}</span><b>{t("ui.Screens.SaveCard.3")}{kasa.toLocaleString("tr-TR")}</b>
          <span>{t("ui.Screens.Summary.12")}</span><b>{r.wrong ? t("ui.Screens.Summary.13", { wrong: r.wrong, p1: r.missed.toLocaleString("tr-TR") }) : t("ui.Screens.Summary.14")}</b>
          <span>{t("ui.Screens.Summary.15")}</span><b>{r.risky}{t("ui.Screens.Summary.16")}{" "}{r.incidents}</b>
          <span>{t("ui.Screens.Summary.17")}</span><b className={r.balanceBonus > 0 ? "pos" : r.balanceBonus < 0 ? "neg" : ""}>{r.balanceBonus > 0 ? t("ui.Screens.Summary.18") : r.balanceBonus < 0 ? t("ui.Screens.Summary.19") : t("ui.Screens.Summary.20")}</b>
          <span>{t("ui.Screens.Summary.21")}</span><b className={r.repDelta >= 0 ? "pos" : "neg"}>{r.repDelta >= 0 ? "+" : ""}{r.repDelta}</b>
        </div>
        {r.violations.length > 0 && (
          <div className="cites">
            {r.violations.map((v, i) => (
              <div key={i} className="cite">
                <span>{v.text}{v.who && !v.text.includes(v.who) ? ` (${v.who})` : ""}</span>
                <b>{[v.money ? t("ui.Screens.Summary.22", { p0: v.money.toLocaleString("tr-TR") }) : "", v.rep ? t("ui.Screens.Summary.23", { rep: v.rep }) : ""].filter(Boolean).join(", ")}</b>
              </div>
            ))}
          </div>
        )}
        {r.rewards.length > 0 && (
          <div className="cites">
            {r.rewards.map((w, i) => (
              <div key={i} className="cite good">
                <span>{w.text}</span>
                <b>{w.money ? t("ui.Screens.Summary.24", { money: w.money.toLocaleString("tr-TR") }) : ""}{w.tip ? t("ui.Screens.Summary.25", { tip: w.tip.toLocaleString("tr-TR") }) : ""}</b>
              </div>
            ))}
          </div>
        )}
        <div className="pay">
          <span>{t("ui.Screens.Summary.26")}{r.wage.toLocaleString("tr-TR")}{t("ui.Screens.Summary.27")}{r.tips.toLocaleString("tr-TR")}{r.bribes ? t("ui.Screens.Summary.28", { p0: r.bribes.toLocaleString("tr-TR") }) : ""}{r.advanceCut ? t("ui.Screens.Summary.cut", { p0: r.advanceCut.toLocaleString("tr-TR") }) : ""}</span>
          <b>{t("ui.Screens.Summary.29")}{cep.toLocaleString("tr-TR")}</b>
        </div>
        {bill && (
          <div className={`bill-next ${bill.in === 0 ? "now" : ""} ${cep < bill.total ? "short" : ""}`}>
            <span>{bill.in === 0 ? t("ui.Screens.Summary.billNow") : t("ui.Screens.Summary.billIn", { n: bill.in })}</span>
            <b>₺{bill.total.toLocaleString("tr-TR")}</b>
          </div>
        )}
      </div>
      {mentor && (
        <div className="coach static">
          <div className="coach-face"><Avatar look={CAST.suleyman} face /></div>
          <div className="coach-text"><b>{t("ui.Screens.Summary.30")}</b><T text={comment} /></div>
        </div>
      )}
      <Gate kasa={totalKasa} rep={rep} goal={goal} />
      <button className="big-btn" onClick={onNext}>{t("ui.Screens.NameInput.3")}</button>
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
      <div className="gate-head">{t("ui.Screens.Gate.1")}{" "}<b>{goal.next}</b> <span>{goal.nextDesc}</span></div>
      <div className="gate-row"><span>{t("ui.Screens.Gate.2")}</span><div className="bar"><i style={{ width: `${k}%` }} /></div><b>{t("ui.Screens.SaveCard.3")}{kasa.toLocaleString("tr-TR")} / {goal.goalKasa.toLocaleString("tr-TR")}</b></div>
      <div className="gate-row"><span>{t("ui.Screens.SaveCard.4")}</span><div className="bar"><i style={{ width: `${rr}%` }} /></div><b>{rep} / {goal.goalRep}</b></div>
    </div>
  );
}

export function ExtraGate({ kasa, rep, goal, onGo }: { kasa: number; rep: number; goal: Goal; onGo: () => void }) {
  const needK = Math.max(0, goal.goalKasa - kasa);
  const needR = Math.max(0, goal.goalRep - rep);
  return (
    <div className="screen extra">
      <div className="title-neon small">{t("ui.Screens.ExtraGate.1")}</div>
      <div className="paper report">
        <div className="paper-head">{goal.title}{t("ui.Screens.ExtraGate.2")}</div>
        <div className="rep-grid">
          <span>{t("ui.Screens.ExtraGate.3")}</span><b className={needK ? "neg" : "pos"}>{needK ? t("ui.Screens.ExtraGate.4", { p0: needK.toLocaleString("tr-TR") }) : t("ui.Screens.ExtraGate.5")}</b>
          <span>{t("ui.Screens.ExtraGate.6")}</span><b className={needR ? "neg" : "pos"}>{needR ? `${needR} puan` : t("ui.Screens.ExtraGate.5")}</b>
        </div>
        <p className="end-note">
          <T text={t("ui.Screens.ExtraGate.7")} />
        </p>
      </div>
      <Gate kasa={kasa} rep={rep} goal={goal} />
      <button className="big-btn" onClick={onGo}>{t("ui.Screens.ExtraGate.8")}</button>
    </div>
  );
}

// Arka Soda bitince (sadece uygulamada, satın alınmamışsa): hikayenin devamı tek seferlik satın alımla açılır
export function Unlock({ onUnlocked, onLater }: { onUnlocked: () => void; onLater: () => void }) {
  const [price, setPrice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    void priceText().then(setPrice);
  }, []);
  const doBuy = async () => {
    if (busy) return;
    sound.sfx("tap");
    setBusy(true);
    setNote("");
    const r = await buy();
    setBusy(false);
    if (r === "ok") {
      sound.sfx("cash");
      onUnlocked();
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
    if (ok) onUnlocked();
    else setNote(t("ui.Screens.Unlock.none"));
  };
  return (
    <div className="screen unlock">
      <div className="title-neon small">{t("ui.Screens.Unlock.1")}</div>
      <div className="paper report">
        <div className="paper-head">{t("ui.Screens.Unlock.2")}</div>
        <p className="end-note"><T text={t("ui.Screens.Unlock.3")} /></p>
        <p className="end-note"><T text={t("ui.Screens.Unlock.4")} /></p>
        <p className="end-note"><T text={t("ui.Screens.Unlock.5")} /></p>
      </div>
      {note && <div className="unlock-note">{note}</div>}
      <button className="big-btn" disabled={busy} onClick={doBuy}>
        {price ? t("ui.Screens.Unlock.buyPrice", { price }) : t("ui.Screens.Unlock.buy")}
      </button>
      <div className="unlock-row">
        <button className="link-btn" disabled={busy} onClick={doRestore}>{t("ui.Screens.Unlock.restore")}</button>
        <button className="link-btn" disabled={busy} onClick={() => { sound.sfx("tap"); onLater(); }}>{t("ui.Screens.Unlock.later")}</button>
      </div>
    </div>
  );
}

export function Phone({ items, onDone }: { items: string[]; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const [after, setAfter] = useState(false);
  useEffect(() => {
    if (shown < FINAL_MESSAGES.length) {
      const tm = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 1800 : 1500);
      return () => clearTimeout(tm);
    }
    const tm = setTimeout(() => setAfter(true), 1600);
    return () => clearTimeout(tm);
  }, [shown]);
  return (
    <div className="screen phone-screen">
      <div className="phone-time">{t("ui.Screens.Phone.1")}</div>
      <div className="phone">
        <div className="phone-head">
          <b>{t("ui.Screens.Phone.2")}</b>
          <span>{t("ui.Screens.Phone.3")}</span>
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
          <p><T text={t("ui.Screens.Phone.4")} /></p>
          {items.includes(ITEM.kartvizit) && (
            <div className="card-item">
              <div className="card-front">LOCA</div>
              <div className="card-back"><T text={t("ui.Screens.Phone.5")} /></div>
            </div>
          )}
          <button className="big-btn" onClick={onDone}>{t("ui.Screens.NameInput.3")}</button>
        </div>
      )}
    </div>
  );
}

export function End({ cep, debt, profRejected, stats, ending, flags = {}, demo = false, onRestart }: { cep: number; debt: number; profRejected: number; stats: { title: string; kasa: number; rep: number; nights: number }[]; ending?: string; flags?: Record<string, string>; demo?: boolean; onRestart: () => void }) {
  const e = demo ? { title: t("ui.Screens.End.demoTitle"), kind: "notr", text: t("ui.Screens.End.demoText") } : ENDINGS[ending ?? ""];
  const later = demo ? [] : epilogue(flags);
  return (
    <div className={`screen end ${e ? e.kind : ""}`}>
      <div className="title-neon small">{e ? e.title : t("ui.Screens.End.1")}</div>
      <div className="paper report">
        <div className="paper-head">{t("ui.Screens.End.2")}</div>
        <div className="rep-grid">
          {stats.map((v) => (
            <Fragment key={v.title}>
              <span>{t("ui.Screens.End.nights", { title: v.title, n: v.nights })}</span><b>{t("ui.Screens.End.stat", { kasa: v.kasa.toLocaleString("tr-TR"), rep: v.rep })}</b>
            </Fragment>
          ))}
          <span>{t("ui.Screens.End.3")}</span><b>{t("ui.Screens.SaveCard.3")}{cep.toLocaleString("tr-TR")}</b>
          {debt > 0 && (<><span>{t("ui.Screens.End.4")}</span><b className="neg">{t("ui.Screens.SaveCard.3")}{debt.toLocaleString("tr-TR")}</b></>)}
          <span>{t("ui.Screens.End.5")}</span><b>{t("ui.Screens.End.times", { n: profRejected })}</b>
        </div>
        <p className="end-note">
          <T text={e ? e.text : t("ui.Screens.End.6")} />
        </p>
      </div>
      {later.length > 0 && (
        <div className="paper report end-later">
          <div className="paper-head">{t("arcs.after")}</div>
          {later.map((l) => <p key={l} className="end-note">{l}</p>)}
        </div>
      )}
      <button className="big-btn" onClick={onRestart}>{t("ui.Screens.End.7")}</button>
    </div>
  );
}



// borç kimden alındıysa ona yazılır; geri ödeme sadece bu hesabın borç verenine yapılır (Kerem'in avansı Klinik'te yevmiyeden kesilir)
const LENDER_TO: Record<LenderKey, string> = { suleyman: t("flow.SULEYMAN.3"), kerem: t("flow.KEREM.3"), leyla: t("flow.LEYLA.3") };
export function Bills({ title, lines, cep, debts, onPay, lender }: { title: string; lines: BillLine[]; cep: number; debts: Debts; onPay: (repay: boolean) => void; lender: Lender }) {
  const total = lines.reduce((x, l) => x + l.amount, 0);
  const paid = Math.min(cep, total);
  const short = total - paid;
  const left = cep - paid;
  const owed = debts[lender.key];
  const canRepay = short === 0 && lender.key !== "kerem" && owed > 0 && left > 0;
  return (
    <div className="screen bills">
      <div className="paper report">
        <div className="paper-head">{title}</div>
        <div className="rep-grid">
          {lines.map((l) => (
            <Fragment key={l.label}><span>{l.label}</span><b>{t("ui.Screens.SaveCard.3")}{l.amount.toLocaleString("tr-TR")}</b></Fragment>
          ))}
          <span><b>{t("ui.Screens.Bills.1")}</b></span><b className="neg">{t("ui.Screens.SaveCard.3")}{total.toLocaleString("tr-TR")}</b>
          <span>{t("ui.Screens.Bills.2")}</span><b>{t("ui.Screens.SaveCard.3")}{cep.toLocaleString("tr-TR")}</b>
        </div>
        {short > 0 ? (
          <p className="end-note"><T text={t("ui.Screens.Bills.3", { p0: short.toLocaleString("tr-TR"), ask: lender.ask })} /></p>
        ) : (
          <p className="end-note"><T text={t("ui.Screens.Bills.4", { p0: left.toLocaleString("tr-TR") })} /></p>
        )}
        {(Object.keys(LENDER_TO) as LenderKey[]).filter((k) => debts[k] > 0).map((k) => (
          <p key={k} className="end-note bill-debt">{t("ui.Screens.Bills.5", { to: LENDER_TO[k], p0: debts[k].toLocaleString("tr-TR") })}</p>
        ))}
      </div>
      {short > 0 && (
        <div className="coach static">
          <div className="coach-face"><Avatar look={CAST[lender.key]} face /></div>
          <div className="coach-text"><b>{lender.name}</b><T text={lender.line} /></div>
        </div>
      )}
      <div className="bill-btns">
        <button className="big-btn" onClick={() => onPay(false)}>{short > 0 ? t("ui.Screens.Bills.6") : t("ui.Screens.Bills.7")}</button>
        {canRepay && (
          <button className="link-btn" onClick={() => onPay(true)}>
            {t("ui.Screens.Bills.8", { to: lender.to, p0: Math.min(left, owed).toLocaleString("tr-TR") })}
          </button>
        )}
      </div>
    </div>
  );
}

export function Shop({ cep, owned, venue, flags, repaid = 0, onBuy, onDone }: { cep: number; owned: string[]; venue: VenueKey; flags: Record<string, string>; repaid?: number; onBuy: (id: string, price: number) => void; onDone: () => void }) {
  return (
    <div className="screen bills shop-screen">
      <div className="paper report">
        <div className="paper-head">{t("ui.Screens.Shop.1")}</div>
        <p className="end-note">{t("ui.Screens.Shop.2")}{cep.toLocaleString("tr-TR")}{" "}{t("ui.Screens.Shop.3")}</p>
      </div>
      <div className="shop">
        {gearFor(venue, flags).map((g) => {
          const has = owned.includes(g.id);
          const price = priceOf(g, repaid);
          return (
            <div key={g.id} className={`shop-item ${has ? "owned" : ""}`}>
              <div className="ic"><GearIcon id={g.id} /></div>
              <div className="tx">
                <b>{g.title}</b>
                <span>{g.desc}</span>
              </div>
              {has ? (
                <em>{t("ui.Screens.Shop.4")}</em>
              ) : (
                <button className="seg-btn" disabled={cep < price} onClick={() => { sound.sfx("cash"); onBuy(g.id, price); }}>
                  {t("ui.Screens.SaveCard.3")}{price.toLocaleString("tr-TR")}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="bill-btns">
        <button className="big-btn" onClick={onDone}>{t("ui.Screens.NameInput.3")}</button>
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
  if (id === "fener")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <path d="M9.5 11 H14.5 V22 H9.5 Z" />
        <path d="M7 6 H17 L14.5 11 H9.5 Z" />
        <path d="M12 3.5 V1 M7.5 4 L6 2 M16.5 4 L18 2 M12 14 V16" />
      </svg>
    );
  if (id === "telsiz")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <rect x="7" y="7" width="10" height="15" rx="2" />
        <path d="M14 7 V2 M10 11 H14 M10 14 H14" />
        <circle cx="12" cy="18" r="1.5" />
      </svg>
    );
  if (id === "cay")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <path d="M7 4 H15 V21 H7 Z M7 8 H15" />
        <path d="M18 13 L19.5 21 H23 L22 13 Z" />
      </svg>
    );
  if (id === "cip")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" {...p}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <rect x="6" y="9" width="5" height="5" rx="1" />
        <path d="M14 10 H18 M14 13 H17" />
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
