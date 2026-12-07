import { m } from "./game/money";
import { useEffect, useMemo, useRef, useState } from "react";
import Night from "./components/Night";
import { Title, NameInput, PickLook, Scene, Summary, Phone, End, ExtraGate, Bills, Shop, type BillLine, type Lender } from "./components/Screens";
import { gearLeft } from "./game/gear";
import Notebook, { NotebookButton } from "./components/Notebook";
import { buildNight, VENUES } from "./game/nights";
import {
  introScene, briefing, afterNight1, afterNight2, afterNight3, afterNight4, afterNight5, verdictScene,
  locaIntro, afterLoca1, afterLoca2, afterLoca3, afterLoca4, afterLoca5, nazliScene, locaVerdict,
  klinikIntro, afterKlinik1, afterKlinik2, afterKlinik3, afterKlinik4, afterKlinik5, finaleScene,
  bortieIntro, afterBortie1, afterBortie2, afterBortie3, afterBortie4, afterBortie5, bortieVerdict, type SceneDef, type ChoiceOption,
} from "./game/story";
import { PLAYER_LOOKS } from "./game/cast";
import { SCENE_CLUES, choiceClues, sceneExtraClues } from "./game/notebook";
import { loadSave, writeSave, clearSave, type Checkpoint, type SaveData } from "./game/save";
import { sound } from "./audio";
import type { Look, NightResult, VenueKey } from "./game/types";

type Phase =
  | { k: "title" }
  | { k: "name" }
  | { k: "pick" }
  | { k: "scene"; def: SceneDef; next: Phase }
  | { k: "night"; venue: VenueKey; n: number; extra: number }
  | { k: "summary"; r: NightResult; venue: VenueKey; n: number; extra: number }
  | { k: "gate"; venue: VenueKey }
  | { k: "phone"; next: Phase }
  | { k: "bills"; id: string; title: string; lines: BillLine[]; next: Phase; lender?: Lender }
  | { k: "shop"; id: string; next: Phase }
  | { k: "final" }
  | { k: "end" };

const clamp = (v: number) => Math.max(0, Math.min(100, v));

// Haftalık zorunlu giderler: her mekanın 3. ve 6. gecesinden sonra
const BILLS: Record<string, { title: string; lines: BillLine[] }> = {
  "arkasoda-3": { title: "Ev hesabı, 1. hafta", lines: [{ label: "Kira payı", amount: m(3000) }, { label: "Faturalar", amount: m(1000) }, { label: "Mutfak", amount: m(900) }, { label: "Yol", amount: m(600) }] },
  "arkasoda-6": { title: "Ev hesabı, 2. hafta", lines: [{ label: "Kira payı", amount: m(3000) }, { label: "Faturalar", amount: m(1000) }, { label: "Mutfak", amount: m(900) }, { label: "Yol", amount: m(600) }, { label: "Defne'nin telefon faturası", amount: m(500) }] },
  "loca-3": { title: "Ev hesabı, 3. hafta", lines: [{ label: "Kira payı (zamlı)", amount: m(4500) }, { label: "Faturalar", amount: m(1400) }, { label: "Mutfak", amount: m(1100) }, { label: "Bebek'e taksi", amount: m(3000) }, { label: "Telefon faturası", amount: m(600) }] },
  "loca-6": { title: "Ev hesabı, 4. hafta", lines: [{ label: "Kira payı (zamlı)", amount: m(4500) }, { label: "Faturalar", amount: m(1400) }, { label: "Mutfak", amount: m(1100) }, { label: "Bebek'e taksi", amount: m(3000) }, { label: "Telefon faturası", amount: m(600) }, { label: "Kombi tamiri", amount: m(3500) }] },
  "bortie-3": { title: "Ev hesabı, 5. hafta", lines: [{ label: "Kira payı (zamlı)", amount: m(4500) }, { label: "Faturalar", amount: m(1600) }, { label: "Mutfak", amount: m(1300) }, { label: "Maslak'a yol", amount: m(2400) }, { label: "Annenin ilaçları", amount: m(1800) }] },
  "bortie-6": { title: "Ev hesabı, 6. hafta", lines: [{ label: "Kira payı (zamlı)", amount: m(4500) }, { label: "Faturalar (kış)", amount: m(2400) }, { label: "Mutfak", amount: m(1300) }, { label: "Maslak'a yol", amount: m(2400) }, { label: "Yılbaşı, anneye hediye", amount: m(2000) }] },
  "klinik-3": { title: "Ev hesabı, 7. hafta", lines: [{ label: "Kira payı (zamlı)", amount: m(4500) }, { label: "Faturalar (kış)", amount: m(2400) }, { label: "Mutfak", amount: m(1400) }, { label: "Nişantaşı'na taksi", amount: m(3200) }, { label: "Annenin ilaçları", amount: m(1800) }] },
  "klinik-6": { title: "Ev hesabı, 8. hafta", lines: [{ label: "Kira payı (zamlı)", amount: m(4500) }, { label: "Faturalar (kış)", amount: m(2400) }, { label: "Mutfak", amount: m(1400) }, { label: "Nişantaşı'na taksi", amount: m(3200) }, { label: "Yılbaşı sofrası", amount: m(1500) }] },
};
const LEYLA: Lender = { key: "leyla", name: "Leyla Hanım", line: "Avans veririm. Faizi yok, ama unutmam." };
const KEREM: Lender = { key: "kerem", name: "Kerem Bey", line: "Süleyman yok artık, biliyorum. Avans olsun, maaşından keseriz." };

// Akışı kuran saf fonksiyonlar: hem oyun içinde hem kayıttan dönerken aynı yol izlenir
interface Run { name: string; ext: number; kasa: number; rep: number; flags: Record<string, string>; paid: string[]; gear: string[] }

const night = (venue: VenueKey, n: number): Phase => ({ k: "night", venue, n, extra: 0 });

function introPhase(name: string): Phase {
  return { k: "scene", def: introScene(name), next: { k: "scene", def: briefing(name), next: night("arkasoda", 1) } };
}

function locaIntroPhase(name: string): Phase {
  return { k: "scene", def: locaIntro(name), next: night("loca", 1) };
}

function bortieIntroPhase(name: string): Phase {
  return { k: "scene", def: bortieIntro(name), next: night("bortie", 1) };
}

function klinikIntroPhase(name: string): Phase {
  return { k: "scene", def: klinikIntro(name), next: night("klinik", 1) };
}

function verdictFor(c: Run, venue: VenueKey, passed: boolean): SceneDef {
  if (venue === "arkasoda") return verdictScene(passed, c.name, c.ext);
  if (venue === "loca") return locaVerdict(passed, c.name, c.ext);
  return bortieVerdict(passed, c.name, c.ext, c.flags);
}

function closeVenue(c: Run, venue: VenueKey, passed: boolean): Phase {
  const def = verdictFor(c, venue, passed);
  if (!passed) return { k: "scene", def, next: { k: "gate", venue } };
  if (venue === "arkasoda") return { k: "scene", def, next: locaIntroPhase(c.name) };
  if (venue === "loca") return { k: "scene", def, next: bortieIntroPhase(c.name) };
  return { k: "scene", def, next: klinikIntroPhase(c.name) };
}

function phaseAfter(c: Run, venue: VenueKey, n: number, extra: number): Phase {
  const core = coreAfter(c, venue, n, extra);
  const id = extra ? `${venue}-x${extra}` : `${venue}-${n}`;
  // her gecenin sonunda, alınacak bir şey kaldıysa ekipman dükkanı (ev hesabı varsa ondan sonra)
  const shop: Phase = !c.paid.includes(`shop-${id}`) && gearLeft(c.gear, venue, c.flags).length && !(venue === "klinik" && n === 6) ? { k: "shop", id, next: core } : core;
  if (extra || !BILLS[id]) return shop;
  if (!c.paid.includes(id)) return { k: "bills", id, title: BILLS[id].title, lines: BILLS[id].lines, next: shop, lender: id === "bortie-6" ? KEREM : venue === "klinik" ? LEYLA : undefined };
  return shop;
}

function coreAfter(c: Run, venue: VenueKey, n: number, extra: number): Phase {
  const v = VENUES[venue];
  const passed = c.kasa >= v.goalKasa && c.rep >= v.goalRep;
  if (extra) return closeVenue(c, venue, passed);
  if (venue === "arkasoda") {
    const scenes = [null, afterNight1(c.name), afterNight2(), afterNight3(), afterNight4(c.name), afterNight5(c.name)];
    // Defne'nin mesajı 3. geceden sonra gelir
    if (n === 3) return { k: "phone", next: { k: "scene", def: scenes[3]!, next: night("arkasoda", 4) } };
    if (n < v.nights) return { k: "scene", def: scenes[n]!, next: night("arkasoda", n + 1) };
    return closeVenue(c, "arkasoda", passed);
  }
  if (venue === "loca") {
    const scenes = [null, afterLoca1(c.flags), afterLoca2(c.name, c.flags), afterLoca3(c.name), afterLoca4(), afterLoca5()];
    if (n < v.nights) return { k: "scene", def: scenes[n]!, next: night("loca", n + 1) };
    return { k: "scene", def: nazliScene(c.name, c.flags), next: closeVenue(c, "loca", passed) };
  }
  if (venue === "bortie") {
    const scenes = [null, afterBortie1(), afterBortie2(), afterBortie3(c.flags), afterBortie4(c.name, c.flags), afterBortie5(c.flags)];
    if (n < v.nights) return { k: "scene", def: scenes[n]!, next: night("bortie", n + 1) };
    return closeVenue(c, "bortie", passed);
  }
  // Klinik: son bölüm, hedef yok; 6. geceden sonra final
  const scenes = [null, afterKlinik1(), afterKlinik2(), afterKlinik3(c.flags), afterKlinik4(c.flags), afterKlinik5(c.flags, c.gear.includes("kayit"))];
  if (n < v.nights) return { k: "scene", def: scenes[n]!, next: night("klinik", n + 1) };
  return { k: "final" };
}

function phaseFromCheckpoint(c: Run, cp: Checkpoint): Phase {
  switch (cp.at) {
    case "intro": return introPhase(c.name);
    case "night": return { k: "night", venue: cp.venue, n: cp.n, extra: cp.extra };
    case "after": return phaseAfter(c, cp.venue, cp.n, cp.extra);
    case "gate": return { k: "gate", venue: cp.venue };
    case "locaIntro": return locaIntroPhase(c.name);
    case "bortieIntro": return bortieIntroPhase(c.name);
    case "klinikIntro": return klinikIntroPhase(c.name);
    case "final": return { k: "final" };
    case "end": return { k: "end" };
  }
}

export function checkpointLabel(s: SaveData): string {
  const cp = s.cp;
  const t = (v: VenueKey) => VENUES[v].title;
  switch (cp.at) {
    case "intro": return "Hikayenin başı";
    case "night": return cp.extra ? `${t(cp.venue)}, ekstra vardiya ${cp.extra}` : `${t(cp.venue)}, ${cp.n}. gece`;
    case "after": return cp.extra ? `${t(cp.venue)}, ekstra vardiya sonrası` : `${t(cp.venue)}, ${cp.n}. gecenin sonrası`;
    case "gate": return `${t(cp.venue)}, ekstra vardiya`;
    case "locaIntro": return "Loca'ya geçiş";
    case "bortieIntro": return "Bortie'ye geçiş";
    case "klinikIntro": return "Klinik'e geçiş";
    case "final": return "Yılbaşı gecesi, final";
    case "end": return "Hikayenin sonu";
  }
}

export default function App() {
  const [phase, setPhase] = useState<Phase>({ k: "title" });
  const [leaving, setLeaving] = useState(false);
  const [step, setStep] = useState(0);
  const busy = useRef(false);
  const [saved, setSaved] = useState<SaveData | null>(() => loadSave());
  const [cp, setCp] = useState<Checkpoint | null>(null);
  const [name, setName] = useState("");
  const [player, setPlayer] = useState<Look>(PLAYER_LOOKS[0]);
  // mekan bazlı ilerleme
  const [rep, setRep] = useState(50);
  const [kasa, setKasa] = useState(0);
  const [ext, setExt] = useState(0);
  const [history, setHistory] = useState<{ title: string; kasa: number; rep: number; nights: number }[]>([]);
  const [cep, setCep] = useState(0);
  const [debt, setDebt] = useState(0);
  const [paid, setPaid] = useState<string[]>([]);
  const [gear, setGear] = useState<string[]>([]);
  const [bribeTotal, setBribeTotal] = useState(0);
  const [items, setItems] = useState<string[]>([]);
  const [profRejected, setProfRejected] = useState(0);
  const [warned, setWarned] = useState<string[]>([]);
  const [flags, setFlags] = useState<Record<string, string>>({});
  const [clues, setClues] = useState<string[]>([]);
  const [nbOpen, setNbOpen] = useState(false);
  const [nbSeen, setNbSeen] = useState(0);
  const [run, setRun] = useState(0);

  // her kayıt noktasında ve her sayaç değişiminde tarayıcıya yazılır
  useEffect(() => {
    if (!cp) return;
    writeSave({ cp, name, look: Math.max(0, PLAYER_LOOKS.indexOf(player)), rep, kasa, ext, history, cep, items, profRejected, warned, flags, clues, debt, paid, gear, bribeTotal });
  }, [cp, name, player, rep, kasa, ext, history, cep, items, profRejected, warned, flags, clues, debt, paid, gear, bribeTotal]);

  // müzik ve uğultu sadece kapıda
  useEffect(() => {
    sound.setVenue(phase.k === "night" ? phase.venue : phase.k === "title" ? "title" : null);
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

  const addClues = (ids: string[]) => setClues((c) => (ids.every((i) => c.includes(i)) ? c : [...c, ...ids.filter((i) => !c.includes(i))]));

  // final sahnesi girildiği andaki para, ekipman ve kararlarla bir kez kurulur
  const finalDef = useMemo(() => (phase.k === "final" ? finaleScene(name, flags, { cep, gear, bribeTotal }) : null), [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const nightCfg = useMemo(
    () => (phase.k === "night" ? buildNight(phase.venue, phase.n, name, phase.extra, flags, player.gender, player) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phase, name, run],
  );

  function endNight(r: NightResult, got: string[]) {
    if (phase.k !== "night") return;
    const fines = r.violations.reduce((s, v) => s + v.money, 0);
    setKasa((k) => k + r.revenue - fines);
    setCep((c) => c + r.wage + r.tips + (r.bribes ?? 0));
    if (r.bribes) setBribeTotal((b) => b + r.bribes);
    setRep((x) => clamp(x + r.repDelta));
    setItems((it) => [...it, ...got]);
    if (r.rejectedProfesor) setProfRejected((p) => p + 1);
    // gecenin sonucu sayaçlarla aynı anda kaydedilir, gece iki kez sayılmaz
    setCp({ at: "after", venue: phase.venue, n: phase.n, extra: phase.extra });
    go({ k: "summary", r, venue: phase.venue, n: phase.n, extra: phase.extra });
  }

  const runCtx = (): Run => ({ name, ext, kasa, rep, flags, paid, gear });

  function afterSummary() {
    if (phase.k !== "summary") return;
    go(phaseAfter(runCtx(), phase.venue, phase.n, phase.extra));
  }

  function payBills(repay: boolean) {
    if (phase.k !== "bills") return;
    const total = phase.lines.reduce((x, l) => x + l.amount, 0);
    const pay = Math.min(cep, total);
    const short = total - pay;
    let left = cep - pay;
    let d = debt + short;
    if (repay && short === 0) {
      const r = Math.min(left, d);
      left -= r;
      d -= r;
    }
    setCep(left);
    setDebt(d);
    setPaid((p) => [...p, phase.id]);
    go(phase.next);
  }

  function sceneDone(def: SceneDef, next: Phase) {
    addClues([...(SCENE_CLUES[def.id] ?? []), ...sceneExtraClues(def.id, flags)]);
    enterPhase(next);
  }

  function choose(id: string, opt: ChoiceOption) {
    setFlags((f) => ({ ...f, [id]: opt.key }));
    if (opt.cep) setCep((c) => c + opt.cep!);
    if (opt.gear) setGear((g) => (g.includes(opt.gear!) ? g : [...g, opt.gear!]));
    addClues(choiceClues(id, opt.key));
  }

  function enterPhase(p: Phase) {
    if (p.k === "scene" && (p.def.id === "locaintro" || p.def.id === "bortieintro" || p.def.id === "klinikintro")) {
      // mekan kapanınca bir sonrakine geçerken sayaçlar sıfırlanır
      const prev = p.def.id === "locaintro" ? VENUES.arkasoda : p.def.id === "bortieintro" ? VENUES.loca : VENUES.bortie;
      setHistory((h) => (h.some((x) => x.title === prev.title) ? h : [...h, { title: prev.title, kasa, rep, nights: prev.nights + ext }]));
      setKasa(0);
      setRep(gear.includes("takim") ? 60 : 50);
      setExt(0);
      setCp(p.def.id === "locaintro" ? { at: "locaIntro" } : p.def.id === "bortieintro" ? { at: "bortieIntro" } : { at: "klinikIntro" });
    } else if (p.k === "final") {
      setCp({ at: "final" });
    } else if (p.k === "night") {
      setCp({ at: "night", venue: p.venue, n: p.n, extra: p.extra });
    } else if (p.k === "gate") {
      setCp({ at: "gate", venue: p.venue });
    } else if (p.k === "end") {
      setHistory((h) => (h.some((x) => x.title === VENUES.klinik.title) ? h : [...h, { title: VENUES.klinik.title, kasa, rep, nights: VENUES.klinik.nights }]));
      setCp({ at: "end" });
    }
    go(p);
  }

  function resume(s: SaveData) {
    setName(s.name);
    setPlayer(PLAYER_LOOKS[s.look] ?? PLAYER_LOOKS[0]);
    setRep(s.rep);
    setKasa(s.kasa);
    setExt(s.ext);
    setHistory(s.history);
    setCep(s.cep);
    setDebt(s.debt);
    setPaid(s.paid);
    setGear(s.gear);
    setBribeTotal(s.bribeTotal);
    setItems(s.items);
    setProfRejected(s.profRejected);
    setWarned(s.warned);
    setFlags(s.flags);
    setClues(s.clues);
    setNbSeen(s.clues.length);
    setCp(s.cp);
    setRun((x) => x + 1);
    go(phaseFromCheckpoint({ name: s.name, ext: s.ext, kasa: s.kasa, rep: s.rep, flags: s.flags, paid: s.paid, gear: s.gear }, s.cp));
  }

  function resetStats() {
    setRep(50);
    setKasa(0);
    setExt(0);
    setHistory([]);
    setCep(0);
    setDebt(0);
    setPaid([]);
    setGear([]);
    setBribeTotal(0);
    setItems([]);
    setProfRejected(0);
    setWarned([]);
    setFlags({});
    setClues([]);
    setNbSeen(0);
    setRun((x) => x + 1);
  }

  function restart() {
    clearSave();
    setSaved(null);
    setCp(null);
    resetStats();
    go({ k: "title" });
  }

  const openNb = () => {
    sound.sfx("page");
    setNbSeen(clues.length);
    setNbOpen(true);
  };
  const fresh = clues.length > nbSeen;
  const goalOf = (venue: VenueKey) => VENUES[venue];
  const label = (p: { n: number; extra: number; venue: VenueKey }) =>
    p.extra ? `${VENUES[p.venue].title}, ekstra vardiya ${p.extra}` : `${VENUES[p.venue].title}, ${p.n}. gece`;

  return (
    <div className="frame" onPointerDown={() => sound.unlock()}>
      <div className="device">
        <div className={`fader ${leaving ? "out" : ""}`} key={step}>
          {phase.k === "title" && (
            <Title
              save={saved ? { name: saved.name, label: checkpointLabel(saved) } : null}
              onContinue={() => saved && resume(saved)}
              onStart={() => go({ k: "name" })}
            />
          )}
          {phase.k === "name" && (
            <NameInput
              onDone={(n) => {
                setName(n);
                go({ k: "pick" });
              }}
            />
          )}
          {phase.k === "pick" && (
            <PickLook
              name={name}
              onDone={(l) => {
                // yeni oyun burada başlar, eski kayıt bu noktada üzerine yazılır
                resetStats();
                setPlayer(l);
                setCp({ at: "intro" });
                go(introPhase(name));
              }}
            />
          )}
          {phase.k === "final" && finalDef && (
            <Scene key="final" def={finalDef} name={name} player={player} cep={cep} onChoice={choose} onDone={() => sceneDone(finalDef, { k: "end" })} />
          )}
          {phase.k === "scene" && (
            <Scene key={phase.def.id} def={phase.def} name={name} player={player} cep={cep} onChoice={choose} onDone={() => sceneDone(phase.def, phase.next)} />
          )}
          {phase.k === "night" && nightCfg && (
            <Night
              key={`${phase.venue}-${phase.n}-${phase.extra}-${run}`}
              cfg={nightCfg}
              name={name}
              rep={rep}
              warned={warned}
              onWarned={(c) => setWarned((w) => [...w, c])}
              onEnd={endNight}
              g={player.gender}
              onClue={addClues}
              notebookFresh={fresh}
              onNotebook={openNb}
              gear={gear}
              onFlag={(id, v) => setFlags((f) => ({ ...f, [id]: v }))}
            />
          )}
          {phase.k === "summary" && (
            <Summary
              r={phase.r}
              totalKasa={kasa}
              rep={rep}
              cep={cep}
              goal={goalOf(phase.venue)}
              label={label(phase)}
              onNext={afterSummary}
              // Süleyman Bortie 4. gecenin sonunda gidiyor; sonraki özetlerde yok
              mentor={phase.venue === "arkasoda" || phase.venue === "loca" || (phase.venue === "bortie" && !phase.extra && phase.n <= 4)}
              boss={phase.venue === "arkasoda" ? "Rıza Bey" : phase.venue === "loca" ? "Selim Bey" : "Kerem Bey"}
              notebook={<NotebookButton fresh={fresh} onClick={openNb} />}
            />
          )}
          {phase.k === "bills" && <Bills title={phase.title} lines={phase.lines} cep={cep} debt={debt} onPay={payBills} lender={phase.lender} />}
          {phase.k === "shop" && (
            <Shop
              cep={cep}
              owned={gear}
              venue={phase.id.split("-")[0] as VenueKey}
              flags={flags}
              onBuy={(id, price) => {
                setCep((c) => c - price);
                setGear((g) => [...g, id]);
                if (id === "takim") setRep((x) => clamp(x + 5));
              }}
              onDone={() => {
                setPaid((p) => [...p, `shop-${phase.id}`]);
                go(phase.next);
              }}
            />
          )}
          {phase.k === "gate" && (
            <ExtraGate
              kasa={kasa}
              rep={rep}
              goal={goalOf(phase.venue)}
              onGo={() => {
                const k = ext + 1;
                setExt(k);
                setCp({ at: "night", venue: phase.venue, n: 0, extra: k });
                go({ k: "night", venue: phase.venue, n: 0, extra: k });
              }}
            />
          )}
          {phase.k === "phone" && <Phone items={items} onDone={() => enterPhase(phase.next)} />}
          {phase.k === "end" && <End cep={cep} debt={debt} profRejected={profRejected} stats={history} ending={flags.son} onRestart={restart} />}
        </div>
        {nbOpen && <Notebook clues={clues} flags={flags} debt={debt} player={player} onClose={() => setNbOpen(false)} />}
      </div>
    </div>
  );
}
