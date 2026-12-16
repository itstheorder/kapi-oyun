import { t } from "./i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import Night from "./components/Night";
import { Title, NameInput, PickLook, Scene, Summary, Phone, End, ExtraGate, Bills, Shop, PLAYED_KEY } from "./components/Screens";
import Notebook, { NotebookButton } from "./components/Notebook";
import { buildNight, VENUES } from "./game/nights";
import { finaleScene, type SceneDef, type ChoiceOption } from "./game/story";
import { PLAYER_LOOKS } from "./game/cast";
import { SCENE_CLUES, choiceClues, sceneExtraClues } from "./game/notebook";
import { loadSave, writeSave, clearSave, newGame, debtTotal, type GameState, type SaveData } from "./game/save";
import {
  phaseAfter, phaseFromCheckpoint, upcomingBill, checkpointLabel, introPhase, venueOfIntro, introCheckpoint, choiceIds, applyChoice, VENUE_ORDER,
  type Phase, type Run,
} from "./game/flow";
import { sound } from "./audio";
import { DEMO } from "./edition";
import { App as CapApp } from "@capacitor/app";
import { IS_NATIVE } from "./native";
import { closeTop, useBack } from "./back";
import { askReview, shouldAskReview } from "./review";
import type { NightResult, VenueKey } from "./game/types";
import { extraShift, screen, startAnalytics, track } from "./analytics";

const clamp = (v: number) => Math.max(0, Math.min(100, v));
const runOf = (s: GameState): Run => ({ name: s.name, ext: s.ext, kasa: s.kasa, rep: s.rep, flags: s.flags, paid: s.paid, gear: s.gear, debts: s.debts, repaid: s.repaid });

export default function App() {
  const [phase, setPhase] = useState<Phase>({ k: "title" });
  const [leaving, setLeaving] = useState(false);
  const [step, setStep] = useState(0);
  const busy = useRef(false);
  const [saved, setSaved] = useState<SaveData | null>(() => loadSave());
  // oyunun bütün kalıcı durumu; live iken her değişimde kaydedilir
  const [g, setG] = useState<GameState>(() => newGame());
  const [live, setLive] = useState(false);
  const [pendingName, setPendingName] = useState("");
  const [nbOpen, setNbOpen] = useState(false);
  const [nbSeen, setNbSeen] = useState(0);
  const [run, setRun] = useState(0);
  // Android geri tuşu: oyundayken önce "Çıkılsın mı?" sorulur
  const [quitAsk, setQuitAsk] = useState(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  useBack(quitAsk, () => setQuitAsk(false));
  useEffect(() => {
    if (!IS_NATIVE) return;
    const sub = CapApp.addListener("backButton", () => {
      if (closeTop()) return;
      if (phaseRef.current.k === "title") void CapApp.exitApp();
      else setQuitAsk(true);
    });
    return () => {
      void sub.then((h) => h.remove());
    };
  }, []);
  const upd = (f: (s: GameState) => Partial<GameState>) => setG((s) => ({ ...s, ...f(s) }));

  const player = PLAYER_LOOKS[g.look] ?? PLAYER_LOOKS[0];

  useEffect(() => {
    if (live) writeSave(g);
  }, [g, live]);

  // oyuncu paneli (anonim): hangi ekranda ne kadar kalındı
  useEffect(() => startAnalytics(), []);
  useEffect(() => screen(phase), [phase]);

  // müzik ve uğultu sadece kapıda
  useEffect(() => {
    sound.setVenue(phase.k === "night" ? phase.venue : phase.k === "title" ? "title" : null);
  }, [phase]);

  // Arka Soda 2. gecenin özetinde mağaza puanlama penceresi (sadece uygulama, bir kez)
  useEffect(() => {
    if (phase.k !== "summary" || !shouldAskReview(phase.venue, phase.n, phase.extra)) return;
    const id = setTimeout(askReview, 1500);
    return () => clearTimeout(id);
  }, [phase]);

  function go(next: Phase) {
    if (busy.current) return;
    busy.current = true;
    setLeaving(true);
    setTimeout(() => {
      setPhase(next);
      setStep((s) => s + 1);
      setLeaving(false);
      busy.current = false;
    }, 450);
  }

  const addClues = (ids: string[]) => upd((s) => (ids.every((i) => s.clues.includes(i)) ? {} : { clues: [...s.clues, ...ids.filter((i) => !s.clues.includes(i))] }));

  // sahnede daha önce (yarıda kalmış bir oynayışta) uygulanmış seçimlerin parası geri sayılır
  const cepBefore = (def: SceneDef) => g.cep - choiceIds(def).reduce((x, id) => x + (g.applied[id]?.cep ?? 0), 0);

  // final sahnesi girildiği andaki para, ekipman ve kararlarla bir kez kurulur
  const finalDef = useMemo(
    () => (phase.k === "final" ? finaleScene(g.name, g.flags, { cep: g.cep - (g.applied.son?.cep ?? 0), gear: g.gear, bribeTotal: g.bribeTotal, leylaDebt: g.debts.leyla }) : null),
    [phase], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const nightCfg = useMemo(
    () => (phase.k === "night" ? buildNight(phase.venue, phase.n, g.name, phase.extra, g.flags, player.gender, player) : null),
    [phase, run], // eslint-disable-line react-hooks/exhaustive-deps
  );

  function endNight(r: NightResult, got: string[]) {
    if (phase.k !== "night") return;
    const fines = r.violations.reduce((s, v) => s + v.money, 0);
    // Kerem'in avansı Klinik'te yevmiyenin yarısından kesilir (Kerem'in borçları da Doktor'un defterine geçti)
    // ilk gece bittiyse bir sonraki yeni oyunda giriş atlanabilir
    try { localStorage.setItem(PLAYED_KEY, "1"); } catch { /* depolama kapalı */ }
    const cut = phase.venue === "klinik" ? Math.min(g.debts.kerem, Math.round(r.wage / 2)) : 0;
    track("gece_bitti", {
      mekan: phase.venue, gece: phase.n, ekstra: phase.extra, kasa: r.revenue - fines, itibar: r.repDelta,
      iceri: r.admittedCount, hata: r.wrong, kacan: r.missed, ihlal: r.violations.length, olay: r.incidents, rusvet: r.bribes ?? 0,
    });
    // gecenin sonucu kayıt noktasıyla aynı anda yazılır, gece iki kez sayılmaz
    upd((s) => ({
      kasa: s.kasa + r.revenue - fines,
      cep: s.cep + r.wage - cut + r.tips + (r.bribes ?? 0),
      debts: cut ? { ...s.debts, kerem: s.debts.kerem - cut } : s.debts,
      bribeTotal: s.bribeTotal + (r.bribes ?? 0),
      rep: clamp(s.rep + r.repDelta),
      items: [...s.items, ...got],
      profRejected: s.profRejected + (r.rejectedProfesor ? 1 : 0),
      cp: { at: "after", venue: phase.venue, n: phase.n, extra: phase.extra },
    }));
    go({ k: "summary", r: cut ? { ...r, advanceCut: cut } : r, venue: phase.venue, n: phase.n, extra: phase.extra });
  }

  function afterSummary() {
    if (phase.k !== "summary") return;
    go(phaseAfter(runOf(g), phase.venue, phase.n, phase.extra));
  }

  function payBills(repay: boolean) {
    if (phase.k !== "bills") return;
    const total = phase.lines.reduce((x, l) => x + l.amount, 0);
    const id = phase.id;
    const s = g;
    const pay = Math.min(s.cep, total);
    const short = total - pay;
    let left = s.cep - pay;
    // eksik kalan, bu hesabın borç verenine yazılır. Geri ödeme de ona yapılır; Süleyman'a ödenen taksitlere gider (senet)
    const who = phase.lender.key;
    const debts = { ...s.debts, [who]: s.debts[who] + short };
    let repaid = s.repaid;
    if (repay && short === 0 && who !== "kerem") {
      const r = Math.min(left, debts[who]);
      left -= r;
      debts[who] -= r;
      if (who === "suleyman") repaid += r;
    }
    const flags = who === "kerem" && short > 0 ? { ...s.flags, kerem_avans: "1" } : s.flags;
    const patch = { cep: left, debts, repaid, flags, paid: [...s.paid, id] };
    upd(() => patch);
    // sonraki sahneler ödemeden sonraki duruma göre yeniden kurulur (borç ve avans sahneleri ödemeyi görsün)
    const [venue, n] = id.split("-");
    go(phaseAfter(runOf({ ...s, ...patch }), venue as VenueKey, Number(n), 0));
  }

  function sceneDone(def: SceneDef, next: Phase) {
    addClues([...(SCENE_CLUES[def.id] ?? []), ...sceneExtraClues(def.id, g.flags)]);
    enterPhase(next);
  }

  function choose(id: string, opt: ChoiceOption) {
    track("secim", { sahne: id, secim: opt.key });
    setG((s) => applyChoice(s, id, opt));
    addClues(choiceClues(id, opt.key));
  }

  function enterPhase(p: Phase) {
    const introOf = p.k === "scene" ? venueOfIntro(p.def.id) : null;
    if (introOf) {
      // mekan kapanınca bir sonrakine geçerken sayaçlar sıfırlanır
      const prev = VENUES[VENUE_ORDER[VENUE_ORDER.indexOf(introOf) - 1]];
      upd((s) => ({
        history: s.history.some((x) => x.title === prev.title) ? s.history : [...s.history, { title: prev.title, kasa: s.kasa, rep: s.rep, nights: prev.nights + s.ext }],
        kasa: 0,
        rep: s.gear.includes("takim") ? 60 : 50,
        ext: 0,
        cp: introCheckpoint(introOf),
      }));
    } else if (p.k === "final") {
      upd(() => ({ cp: { at: "final" } }));
    } else if (p.k === "night") {
      upd(() => ({ cp: { at: "night", venue: p.venue, n: p.n, extra: p.extra } }));
    } else if (p.k === "gate") {
      upd(() => ({ cp: { at: "gate", venue: p.venue } }));
    } else if (p.k === "end") {
      track("oyun_bitti", { son: g.flags.son ?? null });
      const last = DEMO ? VENUES.arkasoda : VENUES.klinik;
      upd((s) => ({
        history: s.history.some((x) => x.title === last.title) ? s.history : [...s.history, { title: last.title, kasa: s.kasa, rep: s.rep, nights: last.nights + (DEMO ? s.ext : 0) }],
        cp: { at: "end" },
      }));
    }
    go(p);
  }

  function resume(s: SaveData) {
    const { v: _v, savedAt: _t, ...state } = s;
    track("devam", { kayit: checkpointLabel(s.cp) });
    setG(state);
    setLive(true);
    setNbSeen(s.clues.length);
    setRun((x) => x + 1);
    go(phaseFromCheckpoint(runOf(state), s.cp));
  }

  function restart() {
    clearSave();
    setSaved(null);
    setLive(false);
    setG(newGame());
    setNbSeen(0);
    setRun((x) => x + 1);
    go({ k: "title" });
  }

  const openNb = () => {
    sound.sfx("page");
    setNbSeen(g.clues.length);
    setNbOpen(true);
    track("defter", { ipucu: g.clues.length });
  };
  const fresh = g.clues.length > nbSeen;
  const label = (p: { n: number; extra: number; venue: VenueKey }) =>
    p.extra ? t("ui.App.App.1", { title: VENUES[p.venue].title, extra: p.extra }) : t("ui.App.App.2", { title: VENUES[p.venue].title, n1: p.n });

  return (
    <div className="frame" onPointerDown={() => sound.unlock()}>
      <div className="device">
        <div className={`fader ${leaving ? "out" : ""}`} key={step}>
          {phase.k === "title" && (
            <Title
              save={saved ? { data: saved, label: checkpointLabel(saved.cp) } : null}
              onContinue={() => saved && resume(saved)}
              onStart={() => go({ k: "name" })}
            />
          )}
          {phase.k === "name" && (
            <NameInput
              onDone={(n) => {
                setPendingName(n);
                go({ k: "pick" });
              }}
            />
          )}
          {phase.k === "pick" && (
            <PickLook
              name={pendingName}
              onDone={(l) => {
                // yeni oyun burada başlar, eski kayıt bu noktada üzerine yazılır
                setG(newGame(pendingName, Math.max(0, PLAYER_LOOKS.indexOf(l))));
                track("yeni_oyun");
                setLive(true);
                setNbSeen(0);
                setRun((x) => x + 1);
                go(introPhase(pendingName));
              }}
            />
          )}
          {phase.k === "final" && finalDef && (
            <Scene key="final" def={finalDef} name={g.name} player={player} cep={cepBefore(finalDef)} onChoice={choose} onDone={() => sceneDone(finalDef, { k: "end" })} />
          )}
          {phase.k === "scene" && (
            <Scene key={phase.def.id} def={phase.def} name={g.name} player={player} cep={cepBefore(phase.def)} onChoice={choose} onDone={() => sceneDone(phase.def, phase.next)} />
          )}
          {phase.k === "night" && nightCfg && (
            <Night
              key={`${phase.venue}-${phase.n}-${phase.extra}-${run}`}
              cfg={nightCfg}
              name={g.name}
              rep={g.rep}
              warned={g.warned}
              onWarned={(c) => upd((s) => ({ warned: [...s.warned, c] }))}
              onEnd={endNight}
              g={player.gender}
              onClue={addClues}
              notebookFresh={fresh}
              onNotebook={openNb}
              gear={g.gear}
              onFlag={(id, v) => upd((s) => ({ flags: { ...s.flags, [id]: v } }))}
              paused={nbOpen || quitAsk}
            />
          )}
          {phase.k === "summary" && (
            <Summary
              r={phase.r}
              totalKasa={g.kasa}
              rep={g.rep}
              cep={g.cep}
              bill={upcomingBill(phase.venue, phase.n, phase.extra, g.paid)}
              goal={VENUES[phase.venue]}
              label={label(phase)}
              onNext={afterSummary}
              // Süleyman Bortie 4. gecenin sonunda gidiyor; sonraki özetlerde yok
              mentor={phase.venue === "arkasoda" || phase.venue === "loca" || (phase.venue === "bortie" && !phase.extra && phase.n <= 4)}
              boss={phase.venue === "arkasoda" ? "Rıza Bey" : phase.venue === "loca" ? "Selim Bey" : "Kerem Bey"}
              notebook={<NotebookButton fresh={fresh} onClick={openNb} />}
            />
          )}
          {phase.k === "bills" && <Bills title={phase.title} lines={phase.lines} cep={g.cep} debts={g.debts} onPay={payBills} lender={phase.lender} />}
          {phase.k === "shop" && (
            <Shop
              cep={g.cep}
              owned={g.gear}
              venue={phase.id.split("-")[0] as VenueKey}
              flags={g.flags}
              repaid={g.repaid}
              onBuy={(id, price) => upd((s) => ({ cep: s.cep - price, gear: [...s.gear, id], rep: id === "takim" ? clamp(s.rep + 5) : s.rep }))}
              onDone={() => {
                const id = phase.id;
                upd((s) => ({ paid: [...s.paid, `shop-${id}`] }));
                go(phase.next);
              }}
            />
          )}
          {phase.k === "gate" && (
            <ExtraGate
              kasa={g.kasa}
              rep={g.rep}
              goal={VENUES[phase.venue]}
              onGo={() => {
                const k = g.ext + 1;
                const venue = phase.venue;
                upd(() => ({ ext: k, cp: { at: "night", venue, n: 0, extra: k } }));
                extraShift(venue, k);
                go({ k: "night", venue, n: 0, extra: k });
              }}
            />
          )}
          {phase.k === "phone" && <Phone items={g.items} onDone={() => enterPhase(phase.next)} />}
          {phase.k === "end" && <End cep={g.cep} debt={debtTotal(g.debts)} profRejected={g.profRejected} stats={g.history} ending={g.flags.son} flags={g.flags} demo={DEMO} onRestart={restart} />}
        </div>
        {quitAsk && (
          <div className="ask-wrap" onClick={() => setQuitAsk(false)}>
            <div className="ask paper" onClick={(e) => e.stopPropagation()}>
              <div className="paper-head">{t("ui.App.quit.1")}</div>
              <p className="end-note">{phase.k === "night" ? t("ui.App.quit.night") : t("ui.App.quit.other")}</p>
              <div className="ask-row">
                <button className="link-btn dark" onClick={() => setQuitAsk(false)}>{t("ui.App.quit.stay")}</button>
                <button className="big-btn" onClick={() => void CapApp.exitApp()}>{t("ui.App.quit.go")}</button>
              </div>
            </div>
          </div>
        )}
        {nbOpen && <Notebook clues={g.clues} flags={g.flags} debts={g.debts} player={player} onClose={() => setNbOpen(false)} />}
      </div>
    </div>
  );
}
