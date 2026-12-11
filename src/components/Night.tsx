import { t } from "../i18n";
import { storyReaction, type Msg } from "../game/reactions";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import { FRIEND_BOND, ALONE_LINE } from "../game/nights";
import { T } from "./Text";
import { CAST } from "../game/cast";
import { NAMES } from "../game/story";
import { evaluate, bribeOutcome, RISK_ADVICE, RISK_LABEL, type RiskCode } from "../game/rules";
import { STORY_CLUES } from "../game/notebook";
import { gtext } from "../game/gender";
import { sound } from "../audio";
import SoundButton from "./SoundButton";
import MessageBar from "./night/MessageBar";
import Patience from "./night/Patience";
import Rope from "./night/Rope";
import DocsPanel, { type Tab } from "./night/DocsPanel";
import { MarkCtx } from "./Docs";
import { DOC_CLUES } from "../game/nights";
import Backdrop from "./night/Backdrop";
import { NotebookButton } from "./Notebook";
import { afterNote, reactionLine, backLines } from "../game/chatter";
import { memoryFlags } from "../game/arcs";
import type { Gender, Look, NightConfig, NightResult, Person, Reward, Violation } from "../game/types";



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
  paused?: boolean; // defter açıkken süre durur
}

function clock(min: number) {
  const tt = (23 * 60 + min) % (24 * 60);
  const h = Math.floor(tt / 60), m = Math.floor(tt % 60);
  return `${h < 10 ? "0" : ""}${h}:${m < 10 ? "0" : ""}${m}`;
}

const first = (p: Person) => p.name.split(" ")[0];

const DOC_EXTRA_MAX = 90;

export default function Night({ cfg, name, rep, warned, onWarned, onEnd, g, onClue, notebookFresh, onNotebook, gear, onFlag, paused = false }: Props) {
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
  // sıra: geri çevrilen misafir birkaç kişi sonra tekrar gelebilir
  const [parties, setParties] = useState(cfg.parties);
  const backIds = useRef(new Set<string>());
  // parayı ancak geri çevrilince uzatan misafir
  const [lateOpen, setLateOpen] = useState(false);
  // karar sonrası kısa tepki (sırayı bekletmez)
  const [react, setReact] = useState<{ text: string; name: string; side: "in" | "out"; k: number } | null>(null);
  const reactStreak = useRef(0);
  // riskli kabulün sonucu birkaç misafir sonra kapıda görünür (gecede en fazla bir kez)
  const decisions = useRef(0);
  const after = useRef<{ at: number; text: string } | null>(null);
  const afterUsed = useRef(false);
  const momentId = useRef(cfg.moment ? cfg.parties[cfg.moment.at]?.id : undefined);

  const acc = useRef({
    inside: 0, women: 0, men: 0, revenue: 0, tips: 0, rep: 0, risk: 0,
    violations: [] as Violation[], rewards: [] as Reward[], wrong: 0, missed: 0, profRejected: false, risky: 0, incidents: 0, bribes: 0, bribesCaught: 0, waitLoss: 0,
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
  // Belge paneli içeriği kadar uzar: altında boş kâğıt kalmaz, artan yer sahneye geçer.
  // En az eski taban boyu (sekmeler arasında kişiler zıplamasın), en çok kapıdaki kişileri küçültmeyecek kadar:
  // bir-iki kişilik grubun tam boyu ve balon payı sahnede kalır (taban + en çok DOC_EXTRA_MAX).
  const [docFit, setDocFit] = useState({ min: 0, max: 0 });
  useEffect(() => {
    const need = Math.min(250, (stage.w - 12) / 1.8) * 1.2 + 96 + 4;
    const panel = docRef.current?.offsetHeight ?? 0;
    const min = Math.round(Math.max(168, Math.min(186, window.innerHeight * 0.22)));
    const max = Math.round(Math.max(min, Math.min(min + DOC_EXTRA_MAX, stage.h + panel - need)));
    if (Math.abs(max - docFit.max) > 1 || min !== docFit.min) setDocFit({ min, max });
  }, [stage.w, stage.h]); // eslint-disable-line react-hooks/exhaustive-deps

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
    const tm = setTimeout(() => setIntro(false), cfg.mood ? 3200 : 2200);
    return () => clearTimeout(tm);
  }, []);

  const party = waiting ? undefined : parties[idx];
  const done = idx >= parties.length;
  const minutesPer = 300 / cfg.parties.length;
  // belgede işaretlenince deftere düşen ipuçları
  const hasDocClue = cfg.guestList.some((x) => x.clue) || cfg.parties.some((p) => p.members.some((m) => m.clueOn));
  const marked = useRef(new Set<string>());
  const onMark = (clue?: string) => {
    sound.sfx("tap");
    if (!clue || marked.current.has(clue)) return;
    marked.current.add(clue);
    onClue([clue]);
    const fl = DOC_CLUES[clue];
    if (fl) onFlag(fl[0], fl[1]);
    setToast(t("ui.Night.mark.found"));
  };

  // rezervasyon listesinin başladığı an (çoğu gece 01:00)
  const listFrom = cfg.listFrom ?? 120;
  const afterOne = idx * minutesPer >= listFrom;

  useEffect(() => {
    const p = parties[idx];
    if (!p) return;
    setLine(0);
    setLateOpen(false);
    if (backIds.current.has(p.id)) setToast(backLines.toast(first(p.members[0])));
    setSel(p.members.map(() => true));
    setSearched(false);
    setScanned(false);
    setUv(false);
    setIdTab(0);
    setTab("kimlik");
    setDx(0);
    if (p.coach && mentorHere) setCoach(p.coach);
    else if (p.coachElse && !mentorHere) {
      const ce = p.coachElse;
      setQueue((q) => [...q, { kind: "say", look: CAST[ce.who as keyof typeof CAST], name: NAMES[ce.who] ?? ce.who, text: ce.text }]);
    }
    else if (p.bribe && !p.bribe.late && mentorHere && !warnedRef.current.has("rusvet")) {
      warnedRef.current.add("rusvet");
      onWarned("rusvet");
      setCoach(
        cfg.venue === "loca"
          ? t("ui.Night.Night.1")
          : t("ui.Night.Night.2"),
      );
    }
    else if (mentorHere && hasDocClue && !warnedRef.current.has("isaret")) {
      warnedRef.current.add("isaret");
      onWarned("isaret");
      setCoach(t("ui.Night.mark.hint"));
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

  // gece içi mesajlar kendiliğinden kapanmaz: oyuncu dokunarak geçer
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
    if (a.waitLoss) a.violations.push({ code: "bekleme", text: t("ui.Night.wait.slip"), money: 0, rep: a.waitLoss, risk: 0 });
    const tm = setTimeout(() => {
      onEnd(
        {
          n: cfg.n, revenue: a.revenue, tips: a.tips, wage: cfg.wage, violations: a.violations,
          repDelta: a.rep + balanceBonus, risk: a.risk, admittedCount: total, women: a.women, men: a.men,
          rejectedProfesor: a.profRejected, balanceBonus, wrong: a.wrong, missed: a.missed,
          rewards: a.rewards, risky: a.risky, incidents: a.violations.filter((v) => v.code !== "muda" && v.code !== "arama" && v.code !== "rusvet" && v.code !== "bekleme").length,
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
    // geri çevrilen rüşvetçi son bir kez parayı uzatır; karar yeniden verilir
    const late = party.bribe?.late;
    if (late && !lateOpen && !(admit && party.members.some((m, i) => chosen[i] && m.key === party.bribe!.key))) {
      party.lines = [...party.lines, late];
      const lb = [...(party.lineBy ?? [])];
      lb[party.lines.length - 1] = party.bribe!.key;
      party.lineBy = lb;
      setLateOpen(true);
      setLine(party.lines.length - 1);
      setDx(0);
      setShake((s) => s + 1);
      sound.sfx("msg");
      return;
    }
    const offer = party.bribe && (!party.bribe.late || lateOpen) ? party.bribe : undefined;
    let admitted = admit ? party.members.filter((_, i) => chosen[i]) : [];
    let rejected = party.members.filter((m) => !admitted.includes(m));
    const msgs: Msg[] = [];
    const voluntary: Person[] = [];

    // sadece uğrayan: hangi karar verilirse verilsin girmez, sayılmaz
    if (party.visit) {
      admitted = [];
      rejected = [...party.members];
      voluntary.push(...party.members);
      const who = party.members.find((m) => m.key === party.speaker) ?? party.members[0];
      msgs.push({ kind: "say", look: who.look, name: first(who), text: party.visit });
    }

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

    // içeri alınırken vazgeçip giden misafir (ret sayılmaz)
    const goer = admitted.find((m) => m.leaves);
    if (goer) {
      admitted = admitted.filter((m) => m !== goer);
      rejected = [...rejected, goer];
      voluntary.push(goer);
      msgs.push({ kind: "say", look: goer.look, name: goer.name, text: goer.leaves! });
    }

    const out = evaluate(cfg, admitted, rejected, voluntary, searched, acc.current.inside, { afterOne, listed: !!party.listed, vip: !!party.vip });
    // telsiz: içerideki güvenlik kavgayı büyümeden ayırır, sarhoşun ve kara listedekinin olayı yarı zararla biter
    if (gear.includes("telsiz"))
      out.violations = out.violations.map((v) => (v.code === "sarhos" || v.code === "karaliste" ? { ...v, money: Math.round(v.money / 2 / 100) * 100, rep: Math.ceil(v.rep / 2) } : v));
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
    const br = bribeOutcome(offer, admitted, caughtChance);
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
    const re = storyReaction({ party, admitted, rejected, rejectedProfesor: out.rejectedProfesor, mentorHere, mentor, g, name });
    msgs.push(...re.msgs);
    re.flags.forEach(([id, v]) => onFlag(id, v));
    if (re.item) setItems((it) => [...it, re.item!]);
    if (re.toast) setToast(re.toast);
    const leave = !!re.leave;
    const crowd = !party.story && !party.mustRead && !party.vip && !party.visit && !party.beats && !party.after && !party.members.some((m) => m.regular || m.mem);

    // NPC yolları: karar sonrası satır, deftere düşen an, müdavim hafızası
    const beat = (b?: [string, string]) => b && onFlag(`t_${b[0]}`, b[1]);
    party.beats?.forEach(beat);
    if (party.after) {
      const who = party.members.find((m) => m.key === party.after!.key);
      const al = party.after[who && admitted.includes(who) ? "in" : "out"];
      if (al && who) {
        msgs.push(al.say ? { kind: "say", look: who.look, name: first(who), text: gtext(al.text, g) } : { kind: "note", text: gtext(al.text, g) });
        beat(al.beat);
      }
    }
    if (!party.visit) memoryFlags(party.members, admitted, cfg.venue, cfg.n, !!cfg.extra).forEach(([id, v]) => onFlag(id, v));

    // geri çevrilen misafir birkaç kişi sonra yeni haliyle gelir
    if (party.comeback && admitted.length === 0) {
      const cb = party.comeback;
      backIds.current.add(cb.id);
      setParties((ps) => {
        const at = Math.min(ps.length, idx + 3);
        return [...ps.slice(0, at), cb, ...ps.slice(at)];
      });
    }

    // riskli kabulün sonucu: birkaç misafir sonra kapıda kısa not
    decisions.current++;
    if (!afterUsed.current && !after.current && crowd) {
      const ev = out.events.find((e) => e.outcome !== "yok");
      if (ev && Math.random() < 0.6) {
        const text = afterNote(ev.code, ev.person ? first(ev.person) : "", ev.outcome === "odul");
        if (text) after.current = { at: decisions.current + 2 + Math.floor(Math.random() * 2), text };
      }
    }
    if (after.current && decisions.current >= after.current.at && crowd) {
      msgs.push({ kind: "note", text: after.current.text });
      after.current = null;
      afterUsed.current = true;
    }
    // kapı önü anı
    if (momentId.current && party.id === momentId.current && cfg.moment) {
      msgs.push({ kind: "note", text: cfg.moment.text });
      beat(cfg.moment.beat);
    }

    // karar sonrası kısa tepki: herkes vermez, arka arkaya ikiden fazla olmaz
    if (crowd && !msgs.length && reactStreak.current < 2 && Math.random() < 0.4) {
      const who = admitted[0] ?? rejected.find((m) => m.key === party.speaker) ?? rejected[0];
      if (who) {
        reactStreak.current++;
        setReact({ text: gtext(reactionLine(cfg.venue, admitted.length > 0, Math.random, admitted.length ? admitted.length > 1 : rejected.length > 1), g), name: first(who), side: admitted.length ? "in" : "out", k: Date.now() });
      }
    } else reactStreak.current = 0;
    if (out.tips > 0 && !out.rewards.some((r) => r.tip)) setToast(t("ui.Night.decide.48", { tips: out.tips.toLocaleString("tr-TR") }));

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
      setQueue((q) => [...q, ...msgs]);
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
    if (!react) return;
    const tm = setTimeout(() => setReact(null), 2300);
    return () => clearTimeout(tm);
  }, [react]);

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
        // kişiler yan yana biraz üst üste durduğu için dokunulan yere ortası en yakın kişi seçilir
        const els = [...(stageRef.current?.querySelectorAll<HTMLElement>("[data-m]") ?? [])];
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-m]");
        const dist = (x: HTMLElement) => { const r = x.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - e.clientX); };
        const el = hit ? els.reduce((a, b) => (dist(b) < dist(a) ? b : a)) : null;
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
    (window as unknown as { __kapi: unknown }).__kapi = { party, inside: acc.current.inside, cap: cfg.capacity, features: cfg.features, line, queue: queue.length, anim, intro, afterOne };
  });

  const members = party?.members ?? [];
  const count = Math.max(1, members.length);
  // Kapıdaki kişilerin yerleşimi. İki kişide yan yana biraz sokulurlar; üç ve dört kişide ön-arka dizilirler
  // (ön, arka, ön, arka): arkadakiler biraz küçük ve yukarıda, öndekilerin arasından görünür.
  // Tek kişi iki kişilik bir grubun bir kişisi kadar büyük olur. Balon ve isim etiketi için sahnede yer kalır.
  // grupta başların üstünde onay daireleri var: balon ve çıkıntısı onların üstünde durur
  const markRoom = cfg.features.group && members.length > 1 ? 24 : 0;
  const lay = (() => {
    const n = Math.max(2, count);
    const BACK = 0.88, RAISE = 0.08;
    // 1 = arkada. Üç kişi: ön, arka, ön. Dört kişi: ön, arka, ön, arka
    const pat = count === 3 ? "010" : count === 4 ? "0101" : "00";
    const back = Array.from({ length: n }, (_, i) => pat[i] === "1");
    const sc = back.map((b) => (b ? BACK : 1));
    // yan yana iki öndeki az, önle arka çok sokulur (arkadakinin kıyafeti biraz örtülür)
    const gap = (i: number) => (back[i - 1] !== back[i] ? 0.46 : 0.2);
    let wf = sc.reduce((x, y) => x + y, 0);
    for (let i = 1; i < n; i++) wf -= gap(i);
    const hf = Math.max(1.2, ...sc.map((k, i) => k * 1.2 + (back[i] ? RAISE : 0)));
    const base = [0, 250, 250, 210, 175][count];
    const size = Math.min(base, (stage.h * 0.86) / hf, (stage.h - 96 - markRoom) / hf, (stage.w - 12) / wf);
    const scales = sc.slice(0, count);
    const centers: number[] = [];
    const margins: number[] = [];
    let left = 0;
    scales.forEach((k, i) => { const m = i ? -gap(i) * size : 0; margins.push(m); left += m; centers.push(left + (k * size) / 2); left += k * size; });
    return { size, scales, margins, raise: scales.map((k) => (k < 1 ? RAISE * size : 0)), offsets: centers.map((c) => c - left / 2), top: hf * size };
  })();
  const size = lay.size;
  const bubbleBottom = lay.top + 10 + markRoom;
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
    // küçük ekranda uzun balon sahnenin üstünden taşmasın, isim etiketi kesilmesin: gerekirse başların üstüne iner
    if (b) b.style.bottom = `${Math.max(0, Math.min(bubbleBottom, stage.h - b.offsetHeight - 14))}px`;
  });
  const spkOffset = members.length > 1 ? lay.offsets[spk] ?? 0 : 0;
  const bubbleShift = spkOffset * 0.5;
  const a = acc.current;
  const person = members[Math.min(idTab, Math.max(0, members.length - 1))];
  const msg = queue[0];
  const nextMsg = () => setQueue((q) => q.slice(1));
  // sıra sabrı sadece kapıda gerçekten karar beklenirken işler
  const patienceOn = !!(cfg.patience && party && !party.story && !party.mustRead && !intro && !anim && !waiting && !queue.length && !(coach && mentorHere) && !tutorial && !paused);
  // sıra sabrı ilk kez işlemeye başlarken bir kez anlatılır; anlatılırken çubuk parlar
  const [teach, setTeach] = useState(false);
  useEffect(() => {
    if (!patienceOn || warnedRef.current.has("sabir")) return;
    warnedRef.current.add("sabir");
    onWarned("sabir");
    setTeach(true);
    setQueue((q) => [...q, mentorHere ? sule(t("ui.Night.wait.tutor")) : { kind: "note", text: t("ui.Night.wait.tutor") }]);
  }, [patienceOn]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (teach && !queue.length) setTeach(false);
  }, [queue, teach]);
  const onOverdue = (k: number) => {
    if (k === 0) {
      setToast(t("ui.Night.wait.grumble"));
      return;
    }
    acc.current.rep -= 1;
    acc.current.waitLoss += 1;
    sound.sfx("bad");
    setToast(t("ui.Night.wait.rep"));
  };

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
          <div className="stat mix"><span>{t("ui.Night.women", { n: a.women })}</span><span>{t("ui.Night.men", { n: a.men })}</span></div>
        </div>
      </header>

      <section className={`door ${cfg.venue}`} onClick={() => { if (queue.length && !party) nextMsg(); }}>
        <div className="wall"><Backdrop venue={cfg.venue} /></div>
        <MessageBar k={queue.length} msg={msg} coach={coach && mentorHere && party ? coach : null} mentor={mentor} g={g} onNext={nextMsg} onCloseCoach={() => setCoach(null)} />

        <div className={`stage ${anim ? "flying" : ""}`} ref={stageRef}>
          {/* arkada bekleyen sıra: sonraki misafirler bulanık */}
          <div className="queue-bg">
            {parties.slice(idx + 1, idx + 4).flatMap((p) => p.members).slice(0, 5).map((m, i) => (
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
                {speaker && <span className="bubble-name" ref={tagRef}>{speaker.name}{speaker.title && <small className="bubble-title"> · {speaker.title}</small>}</span>}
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
                <div className={`members ${members.length >= 3 ? "stagger" : ""}`}>
                  {members.map((m, i) => (
                    <div key={m.key} data-m={i} className={`member ${lay.scales[i] < 1 ? "back" : ""} ${cfg.features.group && members.length > 1 ? (sel[i] ? "on" : "off") : ""}`} style={{ width: size * (lay.scales[i] ?? 1), marginLeft: lay.margins[i] ?? 0, marginBottom: lay.raise[i] ?? 0 }}>
                      <Avatar look={m.look} />
                      {cfg.features.group && members.length > 1 && <span className="mark">{sel[i] ? "✓" : "✕"}</span>}
                    </div>
                  ))}
                </div>
              </div>
              {!anim && (
                <>
                  <div className="swipe-stamp in" style={{ bottom: bubbleBottom }}>{t("ui.Night.Night.10")}</div>
                  <div className="swipe-stamp out" style={{ bottom: bubbleBottom }}>{t("ui.Night.reject")}</div>
                </>
              )}
              <div className="rope drawn"><Rope venue={cfg.venue} w={stage.w} h={Math.round(Math.max(62, stage.h * 0.16))} /></div>
              {hintShow && <div className="group-hint">{t("ui.Night.Night.11")}</div>}
              {party.vip && <div className="vip-pill">VIP</div>}
              {party.bribe && (!party.bribe.late || lateOpen) && !anim && (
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
        {/* sabır çubuğu sahnenin altında kendi şeridinde: misafirin kıyafetini kapatmasın (kıyafet kuralı okunabilsin) */}
        {cfg.patience && (
          <div className="patience-row">
            {party && !party.story && !party.mustRead && <Patience active={patienceOn} resetKey={party.id} onOverdue={onOverdue} teach={teach} slow={gear.includes("cay") ? 1.5 : 1} />}
          </div>
        )}

        {react && !queue.length && !(coach && mentorHere) && (
          <div key={react.k} className={`react-bubble ${react.side}`}>
            <b>{react.name}</b>
            <T text={react.text} />
          </div>
        )}
        {toast && <div className="toast">{toast}</div>}
        {intro && (
          <div className="night-intro" style={cfg.mood ? { animationDuration: "3.2s" } : undefined}>
            <span>{cfg.extra ? t("ui.Night.Night.16") : t("ui.Night.Night.17", { n0: cfg.n })}</span>
            <b>{cfg.title}</b>
            {!cfg.extra && <em>{cfg.dateLabel.split(", ")[1]}</em>}
            {cfg.mood && <small className="night-mood">{cfg.mood}</small>}
          </div>
        )}
      </section>

      <MarkCtx.Provider value={onMark}>
      <DocsPanel
        cfg={cfg} party={party} members={members} person={person} gear={gear} docRef={docRef}
        tab={tab} setTab={setTab} idTab={idTab} setIdTab={setIdTab} uv={uv} setUv={setUv}
        searched={searched} setSearched={setSearched} scanned={scanned} setScanned={setScanned}
        afterOne={afterOne} listFrom={listFrom} onEmpty={() => queue.length && nextMsg()} fit={docFit}
      />
      </MarkCtx.Provider>
    </div>
  );
}
