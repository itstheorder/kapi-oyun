import { t } from "../i18n";
import { ITEM } from "../game/save";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import { IdCardView, RulesView, BlacklistView, GuestListView, TicketView, MemberView } from "./Docs";
import { FRIEND_BOND, ALONE_LINE } from "../game/nights";
import { T } from "./Text";
import { CAST } from "../game/cast";
import { NAMES } from "../game/story";
import { evaluate, bribeOutcome, RISK_ADVICE, RISK_LABEL, type RiskCode } from "../game/rules";
import { STORY_CLUES } from "../game/notebook";
import { gtext } from "../game/gender";
import { sound } from "../audio";
import SoundButton from "./SoundButton";
import { NotebookButton } from "./Notebook";
import type { Gender, Look, NightConfig, NightResult, Person, Reward, Violation } from "../game/types";

type Tab = "kimlik" | "kurallar" | "liste" | "arama" | "rez" | "bilet" | "uye";

type Msg =
  | { kind: "slip"; lines: string[] }
  | { kind: "reward"; lines: string[] }
  | { kind: "say"; look: Look; name: string; text: string; accent?: boolean; hold?: boolean }
  | { kind: "note"; text: string; hold?: boolean };

interface Props {
  cfg: NightConfig;
  name: string;
  rep: number;
  warned: string[];
  onWarned: (code: string) => void;
  onEnd: (r: NightResult, items: string[]) => void;
  g: Gender;
  onClue: (ids: string[]) => void;
  notebookFresh: boolean;
  onNotebook: () => void;
  gear: string[];
  onFlag: (id: string, v: string) => void;
}

function clock(min: number) {
  const tt = (23 * 60 + min) % (24 * 60);
  const h = Math.floor(tt / 60), m = Math.floor(tt % 60);
  return `${h < 10 ? "0" : ""}${h}:${m < 10 ? "0" : ""}${m}`;
}

const first = (p: Person) => p.name.split(" ")[0];

export default function Night({ cfg, name, rep, warned, onWarned, onEnd, g, onClue, notebookFresh, onNotebook, gear, onFlag }: Props) {
  const [idx, setIdx] = useState(0);
  const [line, setLine] = useState(0);
  const [sel, setSel] = useState<boolean[]>([]);
  const [searched, setSearched] = useState(false);
  const [tab, setTab] = useState<Tab>("kimlik");
  const [idTab, setIdTab] = useState(0);
  const [coach, setCoach] = useState<string | null>(null);
  const [mentorHere, setMentorHere] = useState(!cfg.noMentor);
  const [uv, setUv] = useState(false);
  const docRef = useRef<HTMLDivElement>(null);
  // sekme ya da misafir değişince belge en üstten başlar
  useEffect(() => {
    if (docRef.current) docRef.current.scrollTop = 0;
  }, [tab, idTab, idx]);
  const [scanned, setScanned] = useState(false);
  const [queue, setQueue] = useState<Msg[]>([]);
  const [waiting, setWaiting] = useState(false);
  const [anim, setAnim] = useState<null | "in" | "out">(null);
  const [dragging, setDragging] = useState(false);
  const [items, setItems] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [intro, setIntro] = useState(true);
  // kaydırma öğretimi oyunda bir kez gösterilir
  const [tutorial, setTutorial] = useState(cfg.n === 1 && !warned.includes("swipe"));
  const [shake, setShake] = useState(0);
  const warnedRef = useRef(new Set(warned));
  const [hintShow, setHintShow] = useState(false);

  const acc = useRef({
    inside: 0, women: 0, men: 0, revenue: 0, tips: 0, rep: 0, risk: 0,
    violations: [] as Violation[], rewards: [] as Reward[], wrong: 0, missed: 0, profRejected: false, risky: 0, incidents: 0, bribes: 0, bribesCaught: 0,
  });
  const drag = useRef<{ x: number; y: number; moved: boolean; d: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const dxNow = useRef(0);
  // sürükleme React yeniden çizimi olmadan, doğrudan stil değişkenleriyle akar
  const paint = (d: number) => {
    dxNow.current = d;
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--dx", `${d}px`);
    el.style.setProperty("--rot", `${d / 18}deg`);
    el.style.setProperty("--fade", `${Math.min(1, Math.abs(d) / 50)}`);
    el.style.setProperty("--pin", `${Math.max(0, Math.min(1, d / 70))}`);
    el.style.setProperty("--pout", `${Math.max(0, Math.min(1, -d / 70))}`);
  };
  const setDx = (d: number) => {
    cancelAnimationFrame(raf.current);
    paint(d);
  };
  const [stage, setStage] = useState({ w: 390, h: 320 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const upd = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    upd();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const tm = setTimeout(() => setIntro(false), 2200);
    return () => clearTimeout(tm);
  }, []);

  const party = waiting ? undefined : cfg.parties[idx];
  const done = idx >= cfg.parties.length;
  const minutesPer = 300 / cfg.parties.length;

  useEffect(() => {
    const p = cfg.parties[idx];
    if (!p) return;
    setLine(0);
    setSel(p.members.map(() => true));
    setSearched(false);
    setScanned(false);
    setUv(false);
    setIdTab(0);
    setTab("kimlik");
    setDx(0);
    if (p.coach && mentorHere) setCoach(p.coach);
    else if (p.bribe && mentorHere && !warnedRef.current.has("rusvet")) {
      warnedRef.current.add("rusvet");
      onWarned("rusvet");
      setCoach(
        cfg.venue === "loca"
          ? t("ui.Night.Night.1")
          : t("ui.Night.Night.2"),
      );
    }
    const learned = warnedRef.current.has("grouphint");
    setHintShow(!learned && cfg.features.group && p.members.length > 1 && !p.vip);
  }, [idx]);

  useEffect(() => {
    if (!hintShow) return;
    const tm = setTimeout(() => setHintShow(false), 4000);
    return () => clearTimeout(tm);
  }, [hintShow, idx]);

  // mesajlar bitmeden yeni misafir gelmez
  useEffect(() => {
    if (waiting && queue.length === 0) {
      setWaiting(false);
      setIdx((i) => i + 1);
    }
  }, [waiting, queue.length]);

  useEffect(() => {
    if (!queue.length) return;
    const m = queue[0];
    // hikayeyi etkileyen notlar dokunulmadan geçmez
    if ((m.kind === "say" || m.kind === "note") && m.hold) return;
    const ms = m.kind === "say" ? 4200 : 3400;
    const tm = setTimeout(() => setQueue((q) => q.slice(1)), ms);
    return () => clearTimeout(tm);
  }, [queue]);

  useEffect(() => {
    if (!done) return;
    const a = acc.current;
    const total = a.women + a.men;
    let balanceBonus = 0;
    if (total >= 8) {
      const ratio = a.women / total;
      if (ratio >= 0.4 && ratio <= 0.6) balanceBonus = 3;
      else if (ratio < 0.3) balanceBonus = -4;
    }
    const tm = setTimeout(() => {
      onEnd(
        {
          n: cfg.n, revenue: a.revenue, tips: a.tips, wage: cfg.wage, violations: a.violations,
          repDelta: a.rep + balanceBonus, risk: a.risk, admittedCount: total, women: a.women, men: a.men,
          rejectedProfesor: a.profRejected, balanceBonus, wrong: a.wrong, missed: a.missed,
          rewards: a.rewards, risky: a.risky, incidents: a.violations.filter((v) => v.code !== "muda" && v.code !== "arama" && v.code !== "rusvet").length,
          bribes: a.bribes, bribesCaught: a.bribesCaught,
        },
        items,
      );
    }, 1400);
    return () => clearTimeout(tm);
  }, [done]);

  const liveRep = Math.max(0, Math.min(100, rep + acc.current.rep));
  const fines = acc.current.violations.reduce((s, v) => s + v.money, 0);
  const mentor = cfg.mentor ?? "suleyman";
  const sule = (text: string): Msg => ({ kind: "say", look: CAST[mentor], name: NAMES[mentor], text, accent: true });

  function decide(admit: boolean) {
    if (!party || anim || intro || waiting) return;
    if (party.mustRead && line < party.lines.length - 1) {
      setDx(0);
      setShake((s) => s + 1);
      setToast(t("ui.Night.decide.1"));
      return;
    }
    const chosen = cfg.features.group ? sel : party.members.map(() => true);
    let admitted = admit ? party.members.filter((_, i) => chosen[i]) : [];
    let rejected = party.members.filter((m) => !admitted.includes(m));
    const msgs: Msg[] = [];
    const voluntary: Person[] = [];

    // gruptan biri alınmayınca, ona bağlı olan da girmez
    if (party.bond && admitted.length && rejected.length) {
      const b = admitted.find((m) => m.key === party.bond!.key);
      if (b) {
        admitted = admitted.filter((m) => m !== b);
        rejected = [...rejected, b];
        voluntary.push(b);
        // "tek başıma" sadece gruptan bir tek o alınmışsa söylenir; kural aynı
        const alone = admitted.length === 0;
        const bl = party.bond.line;
        const text = FRIEND_BOND.includes(bl) || bl === ALONE_LINE ? (alone ? ALONE_LINE : bl === ALONE_LINE ? FRIEND_BOND[0] : bl) : bl;
        msgs.push({ kind: "say", look: b.look, name: first(b), text });
      }
    }

    const afterOne = idx * minutesPer >= 120;
    const out = evaluate(cfg, admitted, rejected, voluntary, searched, acc.current.inside, { afterOne, listed: !!party.listed, vip: !!party.vip });
    const a = acc.current;
    a.inside += admitted.length;
    admitted.forEach((p) => (p.look.gender === "k" ? a.women++ : a.men++));
    a.revenue += out.revenue;
    a.tips += out.tips;
    a.rep += out.repGain - out.violations.reduce((s, v) => s + v.rep, 0) - out.repPenaltyNotes.reduce((s, v) => s + v.rep, 0);
    a.risk += out.risky;
    a.risky += out.risky;
    a.violations.push(...out.violations, ...out.repPenaltyNotes);
    a.rewards.push(...out.rewards);
    a.wrong += out.wrongRejects;
    a.missed += out.missedRevenue;
    if (out.rejectedProfesor) a.profRejected = true;

    // rüşvet
    const caughtChance = cfg.bribeCatch ?? (cfg.venue !== "arkasoda" ? 0.25 : mentorHere ? 0.2 : 0.1);
    const br = bribeOutcome(party.bribe, admitted, caughtChance);
    if (br.kept) {
      a.bribes += br.kept;
      sound.sfx("cash");
      setToast(t("ui.Night.decide.2", { p0: br.kept.toLocaleString("tr-TR") }));
    }
    if (br.caught) {
      a.bribesCaught++;
      a.rep -= br.caught.rep;
      a.violations.push(br.caught);
      msgs.push({ kind: "slip", lines: [t("ui.Night.decide.3", { text: br.caught.text, rep: br.caught.rep })] });
    }

    if (out.violations.length) msgs.push({ kind: "slip", lines: out.violations.map((v) => `${v.text}${v.money ? t("ui.Night.decide.4", { p0: v.money.toLocaleString("tr-TR") }) : ""}`) });
    if (out.rewards.length) msgs.push({ kind: "reward", lines: out.rewards.map((r) => `${r.text}${r.money ? t("ui.Night.decide.5", { p0: r.money.toLocaleString("tr-TR") }) : ""}${r.tip ? t("ui.Night.decide.6", { p0: r.tip.toLocaleString("tr-TR") }) : ""}`) });

    // Süleyman: her risk türünü sadece ilk seferde, ilk 3 gece açıklar
    if (mentorHere && cfg.n <= 3 && !cfg.extra) {
      const ev = out.events.find((e) => !warnedRef.current.has(e.code));
      if (ev) {
        warnedRef.current.add(ev.code);
        onWarned(ev.code);
        const c = ev.code as RiskCode;
        msgs.push(
          sule(
            ev.outcome === "olay"
              ? RISK_ADVICE[c]
              : ev.outcome === "odul"
                ? t("ui.Night.decide.7")
                : t("ui.Night.decide.8", { p0: RISK_LABEL[c] }),
          ),
        );
      }
    }

    const s = party.story;
    if (s && STORY_CLUES[s]) onClue(STORY_CLUES[s]);
    let leave = false;
    if (s?.startsWith("profesor") && out.rejectedProfesor) {
      msgs.push(
        mentorHere
          ? sule(mentor === "leyla" ? t("ui.Night.decide.9") : t("ui.Night.decide.10"))
          : { kind: "say", look: CAST.profesor, name: NAMES.profesor, text: t("ui.Night.decide.11") },
      );
    } else if (s === "profesor4" && admitted.length && mentorHere) {
      msgs.push({ kind: "note", text: t("ui.Night.decide.12") });
    } else if (s === "kenan" && rejected.length) {
      msgs.push({ kind: "say", look: CAST.kenan, name: t("ui.Night.decide.13"), text: t("ui.Night.decide.14") });
    } else if (s === "defne_kapi") {
      onFlag("defne_kapi", admitted.length ? "al" : "ret");
      msgs.push(
        admitted.length
          ? { kind: "note", text: t("ui.Night.decide.15") }
          : { kind: "note", text: t("ui.Night.decide.16") },
      );
    } else if (s === "agabey_k4") {
      const friendIn = admitted.some((m) => m.regular !== "profesor");
      onFlag("k4", friendIn ? "al" : "ret");
      msgs.push(
        friendIn
          ? { kind: "note", text: t("ui.Night.decide.17") }
          : { kind: "say", look: CAST.profesor, name: NAMES.profesor, text: t("ui.Night.decide.18") },
      );
    } else if (s === "orhan_k3") {
      msgs.push({ kind: "note", text: t("ui.Night.decide.19") });
    } else if (s === "haluk_k2" && admitted.length) {
      msgs.push({ kind: "note", text: t("ui.Night.decide.20") });
    } else if (s === "nazli_k6") {
      msgs.push({ kind: "note", text: t("ui.Night.decide.21") });
    } else if (s === "nazli_kapi") {
      msgs.push(
        admitted.length
          ? { kind: "note", text: t("ui.Night.decide.22") }
          : { kind: "say", look: g === "k" ? CAST.mesut : CAST.nazli, name: gtext("{nazli}", g), text: t("ui.Night.decide.23") },
      );
    } else if (s === "kenan2" && rejected.length) {
      msgs.push({ kind: "say", look: CAST.kenan, name: t("ui.Night.decide.13"), text: t("ui.Night.decide.24") });
    } else if (s === "ece") {
      setItems((it) => [...it, ITEM.kartvizit]);
      setToast(t("ui.Night.decide.26"));
      if (rejected.length) msgs.push({ kind: "say", look: CAST.ece, name: t("ui.Night.decide.27"), text: t("ui.Night.decide.28") });
    } else if (s === "takim") {
      const look = (party.members.find((m) => m.key === party.speaker) ?? party.members[0]).look;
      msgs.push(
        admitted.length
          ? { kind: "note", text: t("ui.Night.decide.29") }
          : { kind: "say", look, name: t("ui.Night.decide.30"), text: t("ui.Night.decide.31") },
      );
    } else if (s === "haluk" || s === "haluk2") {
      if (rejected.length) {
        msgs.push({ kind: "say", look: CAST.selim, name: NAMES.selim, text: t("ui.Night.decide.32") });
        msgs.push({ kind: "say", look: CAST.haluk, name: NAMES.haluk, text: t("ui.Night.decide.33") });
      } else if (s === "haluk") {
        msgs.push({ kind: "say", look: CAST.orhan, name: NAMES.orhan, text: t("ui.Night.decide.34") });
      }
    } else if (s === "melis") {
      setItems((it) => [...it, ITEM.deniz]);
      setToast(t("ui.Night.decide.36"));
    } else if (s === "tamer_loca") {
      msgs.push(
        rejected.length
          ? { kind: "say", look: CAST.tamer, name: t("ui.Night.decide.37"), text: t("ui.Night.decide.38") }
          : { kind: "say", look: CAST.tamer, name: t("ui.Night.decide.37"), text: t("ui.Night.decide.39") },
      );
    } else if (s === "orhan_deniz") {
      msgs.push({ kind: "note", text: t("ui.Night.decide.40") });
    } else if (s === "canta") {
      onFlag("canta", admitted.length ? "al" : "ret");
      msgs.push(
        admitted.length
          ? { kind: "note", text: t("ui.Night.decide.41") }
          : sule(t("ui.Night.decide.42")),
      );
    } else if (s === "agabey_iyilik") {
      onFlag("iyilik", admitted.some((m) => m.regular !== "profesor") ? "evet" : "hayir");
      msgs.push(
        admitted.some((m) => m.regular !== "profesor")
          ? { kind: "say", look: CAST.profesor, name: NAMES.profesor, text: t("ui.Night.decide.43") }
          : { kind: "say", look: CAST.profesor, name: NAMES.profesor, text: t("ui.Night.decide.44") },
      );
    } else if (s === "orhan_kerem") {
      msgs.push({ kind: "note", text: t("ui.Night.decide.45") });
    } else if (s === "kerem_b5") {
      msgs.push({ kind: "note", text: t("ui.Night.decide.46") });
    } else if (s === "suleyman_leaves") {
      leave = true;
      msgs.push(sule(t("ui.Night.decide.47", { name })));
    }
    if (out.tips > 0 && !out.rewards.some((r) => r.tip)) setToast(t("ui.Night.decide.48", { tips: out.tips }));

    sound.sfx(admitted.length ? "stamp" : "reject");
    if (admitted.length) sound.door();
    setAnim(admitted.length ? "in" : "out");
    setCoach(null);
    if (tutorial) {
      setTutorial(false);
      onWarned("swipe");
    }
    setTimeout(() => {
      if (leave) setMentorHere(false);
      setAnim(null);
      const storyParty = !!(party.story || party.mustRead);
      setQueue((q) => [...q, ...msgs.map((x) => (storyParty && (x.kind === "say" || x.kind === "note") ? { ...x, hold: true } : x))]);
      setWaiting(true);
    }, 650);
  }

  // mesaj sesleri
  const head = queue[0];
  useEffect(() => {
    if (!head) return;
    sound.sfx(head.kind === "slip" ? "bad" : head.kind === "reward" ? "cash" : "msg");
  }, [head]);

  useEffect(() => {
    if (!toast) return;
    const tm = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(tm);
  }, [toast]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") decide(true);
      if (e.key === "ArrowLeft") decide(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  function onDown(e: React.PointerEvent) {
    if (anim) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: false, d: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
  }
  function onMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const d = e.clientX - drag.current.x;
    if (Math.abs(d) > 6) drag.current.moved = true;
    drag.current.d = d;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => paint(d));
  }
  function onUp(e: React.PointerEvent) {
    if (!drag.current) return;
    const d = e.clientX - drag.current.x;
    const moved = drag.current.moved;
    drag.current = null;
    cancelAnimationFrame(raf.current);
    paint(d);
    setDragging(false);
    if (d > 90) decide(true);
    else if (d < -90) decide(false);
    else {
      setDx(0);
      if (!moved && cfg.features.group && party && party.members.length > 1) {
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-m]") as HTMLElement | null;
        if (el) {
          const i = Number(el.dataset.m);
          setSel((s) => s.map((v, j) => (j === i ? !v : v)));
          setHintShow(false);
          if (!warnedRef.current.has("grouphint")) {
            warnedRef.current.add("grouphint");
            onWarned("grouphint");
          }
        }
      }
    }
  }

  // test ve hata ayıklama için anlık durum
  useEffect(() => {
    (window as unknown as { __kapi: unknown }).__kapi = { party, inside: acc.current.inside, cap: cfg.capacity, features: cfg.features, line, queue: queue.length, anim, intro, afterOne: idx * minutesPer >= 120 };
  });

  const members = party?.members ?? [];
  const count = Math.max(1, members.length);
  const base = [0, 280, 180, 132, 104][count];
  const size = Math.min(base, (stage.h * 0.7) / 1.2, (stage.w - 12) / count);
  const bubbleBottom = size * 1.2 + 10;
  // balon konuşanın üstüne kayar; kalabalıkta konuşan zaten ortada
  const lineWho = party?.lineBy?.[Math.min(line, (party?.lines.length ?? 1) - 1)] ?? party?.speaker;
  const spk = Math.max(0, members.findIndex((m) => m.key === lineWho));
  const speaker = members[spk];
  // isim etiketi balondan taşmasın: balon en az etiket kadar geniş olur
  const bubbleRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const b = bubbleRef.current, t = tagRef.current;
    if (b) b.style.minWidth = t ? `${Math.ceil(t.offsetWidth) + 28}px` : "";
  });
  const spkOffset = members.length > 1 ? (spk - (members.length - 1) / 2) * size : 0;
  const bubbleShift = spkOffset * 0.5;
  const a = acc.current;
  const person = members[Math.min(idTab, Math.max(0, members.length - 1))];
  const msg = queue[0];
  const nextMsg = () => setQueue((q) => q.slice(1));

  return (
    <div className="night">
      <header className="hud">
        <div className="hud-row">
          <div className="hud-title">
            <span className="neon-mini">{cfg.title.toLocaleUpperCase("tr-TR")}</span>
            <span className="hud-date">{cfg.dateLabel}</span>
          </div>
          <div className="hud-right">
            <NotebookButton fresh={notebookFresh} onClick={onNotebook} />
            <SoundButton />
            <div className="hud-clock">{clock(Math.min(300, idx * minutesPer))}</div>
          </div>
        </div>
        <div className="hud-stats">
          <div className="stat"><span>{t("ui.Night.Night.3")}</span><b>{t("ui.Night.Night.4")}{(a.revenue - fines).toLocaleString("tr-TR")}</b></div>
          <div className="stat rep"><span>{t("ui.Night.Night.5")}</span><div className="bar"><i style={{ width: `${liveRep}%` }} /></div></div>
          <div className={`stat ${a.inside > cfg.capacity ? "warn" : ""}`}>
            <span>{t("ui.Night.Night.6")}</span>
            <b>{a.inside}<small>/{cfg.capacity}</small></b>
          </div>
          <div className="stat mix"><span>{a.women}{" "}{t("ui.Night.Night.7")}</span><span>{a.men} erkek</span></div>
        </div>
      </header>

      <section className={`door ${cfg.venue}`} onClick={() => { if (queue.length && !party) nextMsg(); }}>
        <div className="wall" />
        <div className={`door-top ${msg || (coach && mentorHere && party) ? "busy" : ""}`}>
          <div className="neon">{cfg.title.toLocaleUpperCase("tr-TR")}</div>
          {msg ? (
            msg.kind === "slip" || msg.kind === "reward" ? (
              <div className={`citation ${msg.kind === "reward" ? "good" : ""}`} onClick={(e) => { e.stopPropagation(); nextMsg(); }} key={queue.length}>
                <div className="citation-head">{msg.kind === "reward" ? t("ui.Night.Night.8") : t("ui.Night.Night.9")}</div>
                {msg.lines.map((l, i) => (
                  <div key={i} className="citation-line"><T text={l} /></div>
                ))}
                <span className="tap-next" aria-hidden><svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </div>
            ) : msg.kind === "note" ? (
              <div className="coach note" onClick={(e) => { e.stopPropagation(); nextMsg(); }} key={queue.length}>
                <div className="coach-text"><T text={gtext(msg.text, g)} /></div>
                <span className="tap-next" aria-hidden><svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </div>
            ) : (
              <div className={`coach ${msg.accent ? "" : "reaction"}`} onClick={(e) => { e.stopPropagation(); nextMsg(); }} key={queue.length}>
                <div className="coach-face"><Avatar look={msg.look} face /></div>
                <div className="coach-text"><b>{msg.name}</b><T text={gtext(msg.text, g)} /></div>
                <span className="tap-next" aria-hidden><svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </div>
            )
          ) : (
            coach && mentorHere && party && (
              <div className="coach" onClick={() => setCoach(null)}>
                <div className="coach-face"><Avatar look={CAST[mentor]} face /></div>
                <div className="coach-text"><b>{NAMES[mentor]}</b><T text={coach} /></div>
                <span className="tap-next" aria-hidden><svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </div>
            )
          )}
        </div>

        <div className={`stage ${anim ? "flying" : ""}`} ref={stageRef}>
          {/* arkada bekleyen sıra: sonraki misafirler bulanık */}
          <div className="queue-bg">
            {cfg.parties.slice(idx + 1, idx + 4).flatMap((p) => p.members).slice(0, 5).map((m, i) => (
              <div key={m.key} className={`qb qb${i}`} style={{ width: Math.min(150, size * 0.72) }}>
                <Avatar look={m.look} />
              </div>
            ))}
          </div>
          {party && (
            <>
              <div
                className={`bubble ${party.mustRead && line < party.lines.length - 1 ? "must" : ""} ${shake ? "shake" : ""}`}
                key={`b${shake}`}
                ref={bubbleRef}
                style={{ bottom: bubbleBottom, left: `calc(50% + ${bubbleShift}px)`, maxWidth: `calc(84% - ${Math.abs(bubbleShift) * 2}px)`, ["--tail" as string]: `${spkOffset - bubbleShift}px` }}
                onClick={() => { sound.sfx("tap"); setLine((l) => Math.min(party.lines.length - 1, l + 1)); }}
              >
                {speaker && <span className="bubble-name" ref={tagRef}>{speaker.name}</span>}
                <T text={party.lines[Math.min(line, party.lines.length - 1)]} />
                {line < party.lines.length - 1 && <span className="more">▸</span>}
              </div>
              <div
                key={party.id}
                className={`guest ${anim === "in" ? "fly-in" : anim === "out" ? "fly-out" : "enter"} ${dragging ? "dragging" : ""}`}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={() => { drag.current = null; setDragging(false); setDx(0); }}
              >
                <div className="members">
                  {members.map((m, i) => (
                    <div key={m.key} data-m={i} className={`member ${cfg.features.group && members.length > 1 ? (sel[i] ? "on" : "off") : ""}`} style={{ width: size }}>
                      <Avatar look={m.look} />
                      {cfg.features.group && members.length > 1 && <span className="mark">{sel[i] ? "✓" : "✕"}</span>}
                    </div>
                  ))}
                </div>
              </div>
              {!anim && (
                <>
                  <div className="swipe-stamp in" style={{ bottom: bubbleBottom }}>{t("ui.Night.Night.10")}</div>
                  <div className="swipe-stamp out" style={{ bottom: bubbleBottom }}>RET</div>
                </>
              )}
              <div className="rope" />
              {hintShow && <div className="group-hint">{t("ui.Night.Night.11")}</div>}
              {party.vip && <div className="vip-pill">VIP</div>}
              {party.bribe && !anim && (
                <div className="bribe-note" style={{ "--bb": `${bubbleBottom}px` } as React.CSSProperties}>
                  <span>{t("ui.Night.Night.12")}</span>
                  <b>{t("ui.Night.Night.4")}{party.bribe.amount.toLocaleString("tr-TR")}</b>
                </div>
              )}
              {tutorial && !intro && (
                <div className="swipe-tut">
                  <div className="swipe-hand" />
                  <div className="swipe-labels">
                    <span className="l">{t("ui.Night.Night.13")}</span>
                    <span className="r">{t("ui.Night.Night.14")}</span>
                  </div>
                </div>
              )}
            </>
          )}
          {anim === "in" && <div className="hand-stamp">{cfg.stamp}</div>}
          {done && <div className="closing">{t("ui.Night.Night.15")}</div>}
        </div>

        {toast && <div className="toast">{toast}</div>}
        {intro && (
          <div className="night-intro">
            <span>{cfg.extra ? t("ui.Night.Night.16") : t("ui.Night.Night.17", { n0: cfg.n })}</span>
            <b>{cfg.title}</b>
            {!cfg.extra && <em>{cfg.dateLabel.split(", ")[1]}</em>}
          </div>
        )}
      </section>

      <section className="docs">
        <div className={`doc-tabs t${[true, true, cfg.features.blacklist, cfg.features.list, cfg.features.ticket, cfg.features.member, cfg.features.search].filter(Boolean).length}`}>
          <button className={tab === "kimlik" ? "on" : ""} onClick={() => { sound.sfx("tap"); setTab("kimlik"); }}>{t("ui.Night.Night.18")}</button>
          <button className={tab === "kurallar" ? "on" : ""} onClick={() => { sound.sfx("tap"); setTab("kurallar"); }}>{t("ui.Night.Night.19")}</button>
          {cfg.features.blacklist && <button className={tab === "liste" ? "on" : ""} onClick={() => { sound.sfx("tap"); setTab("liste"); }}>{t("ui.Night.Night.20")}</button>}
          {cfg.features.list && <button className={tab === "rez" ? "on" : ""} onClick={() => { sound.sfx("tap"); setTab("rez"); }}>{t("ui.Night.Night.21")}</button>}
          {cfg.features.member && <button className={tab === "uye" ? "on" : ""} onClick={() => { sound.sfx("tap"); setTab("uye"); }}>{t("ui.Night.Night.22")}</button>}
          {cfg.features.ticket && <button className={tab === "bilet" ? "on" : ""} onClick={() => { sound.sfx("tap"); setTab("bilet"); }}>{t("ui.Night.Night.23")}</button>}
          {cfg.features.search && <button className={tab === "arama" ? "on" : ""} onClick={() => { sound.sfx("tap"); setTab("arama"); }}>{t("ui.Night.Night.24")}</button>}
        </div>
        <div className="doc-body" ref={docRef}>
          {party && tab === "kimlik" && person && (
            <div className="id-wrap">
              {members.length > 1 && (
                <div className="who-tabs">
                  {members.map((m, i) => (
                    <button key={m.key} className={idTab === i ? "on" : ""} onClick={() => setIdTab(i)}>
                      <Avatar look={m.look} face />
                    </button>
                  ))}
                </div>
              )}
              <IdCardView p={person} uv={uv} />
              {gear.includes("uv") && person.card && (
                <button className={`uv-btn ${uv ? "on" : ""}`} onClick={() => { sound.sfx("tap"); setUv((v) => !v); }}>UV</button>
              )}
            </div>
          )}
          {!party && tab === "kimlik" && <div className="doc-empty" onClick={() => queue.length && nextMsg()}>{t("ui.Night.Night.25")}</div>}
          {tab === "kurallar" && (
            <RulesView
              rules={cfg.rules}
              today={`Bugün: ${cfg.venue === "bortie" ? "Aralık" : cfg.venue === "loca" ? "Kasım" : "Ekim"} 2026. ${(cfg.features.minAge ?? 18) === 21 ? "21 yaş sınırı: 2005 ve öncesi doğumlu" : "18 yaş sınırı: 2008 ve öncesi doğumlu"}`}
            />
          )}
          {party && tab === "bilet" && <TicketView members={members} />}
          {party && tab === "uye" && <MemberView members={members} />}
          {tab === "liste" && <BlacklistView list={cfg.blacklist} />}
          {tab === "rez" && <GuestListView list={cfg.guestList} afterOne={idx * minutesPer >= 120} />}
          {party && tab === "arama" && (
            <div className="paper search">
              {gear.includes("dedektor") && !searched && (
                scanned ? (
                  <div className="scan">
                    {members.map((m) => (
                      <div key={m.key} className={`scan-row ${m.weapon ? "bip" : ""}`}>
                        <span className="search-face"><Avatar look={m.look} face /></span>
                        <b>{m.weapon ? t("ui.Night.Night.26") : t("ui.Night.Night.27")}</b>
                      </div>
                    ))}
                  </div>
                ) : (
                  <button className="search-btn det" onClick={() => { sound.sfx("tap"); setScanned(true); }}>{t("ui.Night.Night.28")}</button>
                )
              )}
              {!searched ? (
                <button className="search-btn" onClick={() => setSearched(true)}>{t("ui.Night.Night.29")}</button>
              ) : (
                members.map((m) => (
                  <div key={m.key} className="search-row">
                    <span className="search-face"><Avatar look={m.look} face /></span>
                    <div className="search-items">
                      {m.items.map((it) => <span key={it} className="chip">{it}</span>)}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
