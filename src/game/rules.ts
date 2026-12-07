import { t } from "../i18n";
import type { NightConfig, Person, Reward, Violation } from "./types";

export type Issue = "kimliksiz" | "sahte" | "resit" | "yas" | "sarhos" | "karaliste" | "bicak" | "kiyafet" | "liste" | "bilet" | "uye" | "sapka";

export interface Ctx {
  afterOne: boolean; // saat 01:00'i geçti mi
  listed: boolean; // grup rezervasyon listesinde mi
  vip: boolean;
}
export const NO_CTX: Ctx = { afterOne: false, listed: true, vip: false };
export type RiskCode = Issue | "kapasite" | "erkekgrup";

// Klinik'te bugün Aralık 2026: süresi bu aydan önce dolan kart geçmez
export function memberOk(p: Person) {
  const m = p.member;
  if (!m || !p.card) return false;
  if (m.name !== p.card.name) return false;
  if (m.untilY < 2026 || (m.untilY === 2026 && m.untilM < 12)) return false;
  return true;
}

export function issuesOf(p: Person, cfg: NightConfig, ctx: Ctx = NO_CTX): Issue[] {
  const out: Issue[] = [];
  if (ctx.vip) return out;
  if (!p.card) out.push("kimliksiz");
  if (p.fakeId || p.forged) out.push("sahte");
  if (p.age < 18) out.push("resit");
  else if (p.age < (cfg.features.minAge ?? 18)) out.push("yas");
  if (p.drunk) out.push("sarhos");
  if (cfg.features.blacklist && p.blacklisted) out.push("karaliste");
  if (p.weapon) out.push("bicak");
  if (cfg.features.dress && (p.look.outfit === "kapusonlu" || p.look.outfit === "tisort")) out.push("kiyafet");
  if (cfg.features.list && ctx.afterOne && !ctx.listed) out.push("liste");
  if (cfg.features.ticket && (!p.ticket || !p.card || p.ticket.name !== p.card.name)) out.push("bilet");
  if (cfg.features.member && !memberOk(p)) out.push("uye");
  if (cfg.features.noCap && p.look.cap) out.push("sapka");
  return out;
}

// Her risk olaya dönmez. Olay olasılığı, nadir ödül olasılığı
const ODDS: Record<RiskCode, { olay: number; odul: number }> = {
  sarhos: { olay: 0.4, odul: 0.1 },
  resit: { olay: 0.35, odul: 0 },
  kimliksiz: { olay: 0.3, odul: 0.12 },
  sahte: { olay: 0.35, odul: 0 },
  karaliste: { olay: 0.65, odul: 0 },
  bicak: { olay: 0.5, odul: 0 },
  kapasite: { olay: 0.5, odul: 0 },
  erkekgrup: { olay: 0.4, odul: 0.1 },
  kiyafet: { olay: 0.35, odul: 0.05 },
  liste: { olay: 0.3, odul: 0.1 },
  yas: { olay: 0.3, odul: 0 },
  sapka: { olay: 0.35, odul: 0 },
  bilet: { olay: 0.3, odul: 0.05 },
  uye: { olay: 0.35, odul: 0 },
};

const OLAY: Record<RiskCode, (p?: Person) => Violation> = {
  kimliksiz: (p) => ({ code: "kimliksiz", text: t("rules.OLAY.1"), money: 2000, rep: 3, risk: 1, who: p?.name }),
  sahte: (p) => p?.forged
    ? { code: "sahte", text: t("rules.OLAY.2", { age: p.age }), money: 4000, rep: 6, risk: 1, who: p.name }
    : { code: "sahte", text: t("rules.OLAY.3"), money: 2000, rep: 4, risk: 1, who: p?.name },
  resit: (p) => ({ code: "resit", text: t("rules.OLAY.4", { age: p?.age }), money: 4000, rep: 6, risk: 1, who: p?.name }),
  sarhos: (p) => ({ code: "sarhos", text: t("rules.OLAY.5"), money: 1200, rep: 8, risk: 1, who: p?.name }),
  karaliste: (p) => ({ code: "karaliste", text: t("rules.OLAY.6"), money: 3200, rep: 10, risk: 2, who: p?.name }),
  bicak: (p) => ({ code: "bicak", text: t("rules.OLAY.7"), money: 4000, rep: 12, risk: 2, who: p?.name }),
  kapasite: () => ({ code: "kapasite", text: t("rules.OLAY.8"), money: 1600, rep: 3, risk: 0 }),
  erkekgrup: () => ({ code: "erkekgrup", text: t("rules.OLAY.9"), money: 0, rep: 5, risk: 0 }),
  kiyafet: (p) => ({ code: "kiyafet", text: t("rules.OLAY.10"), money: 0, rep: 4, risk: 0, who: p?.name }),
  liste: (p) => ({ code: "liste", text: t("rules.OLAY.11"), money: 2400, rep: 4, risk: 1, who: p?.name }),
  sapka: (p) => ({ code: "sapka", text: t("rules.OLAY.sapka"), money: 0, rep: 4, risk: 0, who: p?.name }),
  yas: (p) => ({ code: "yas", text: t("rules.OLAY.12", { age: p?.age }), money: 3200, rep: 4, risk: 1, who: p?.name }),
  bilet: (p) => ({ code: "bilet", text: t("rules.OLAY.13"), money: 2000, rep: 3, risk: 0, who: p?.name }),
  uye: (p) => ({ code: "uye", text: t("rules.OLAY.14"), money: 3200, rep: 4, risk: 0, who: p?.name }),
};

const ODUL: Partial<Record<RiskCode, (p?: Person) => Reward>> = {
  sarhos: (p) => ({ code: "sarhos", text: t("rules.ODUL.1", { p0: p?.name.split(" ")[0] ?? t("rules.ODUL.7") }), money: 2400, tip: 0 }),
  kimliksiz: (p) => ({ code: "kimliksiz", text: t("rules.ODUL.2", { p0: p?.name.split(" ")[0] ?? t("rules.ODUL.8") }), money: 0, tip: 1200 }),
  erkekgrup: () => ({ code: "erkekgrup", text: t("rules.ODUL.3"), money: 2800, tip: 0 }),
  kiyafet: (p) => ({ code: "kiyafet", text: t("rules.ODUL.4", { p0: p?.name.split(" ")[0] ?? t("rules.ODUL.8") }), money: 6000, tip: 0 }),
  liste: (p) => ({ code: "liste", text: t("rules.ODUL.5", { p0: p?.name.split(" ")[0] ?? "misafir" }), money: 8000, tip: 0 }),
  bilet: (p) => ({ code: "bilet", text: t("rules.ODUL.6", { p0: p?.name.split(" ")[0] ?? t("rules.ODUL.8") }), money: 4800, tip: 0 }),
};

export const RISK_LABEL: Record<RiskCode, string> = {
  sarhos: t("rules.RISK_LABEL.1"),
  resit: t("rules.RISK_LABEL.2"),
  kimliksiz: t("rules.RISK_LABEL.3"),
  sahte: t("rules.RISK_LABEL.4"),
  karaliste: t("rules.RISK_LABEL.5"),
  bicak: t("rules.RISK_LABEL.6"),
  kapasite: t("rules.RISK_LABEL.7"),
  erkekgrup: t("rules.RISK_LABEL.8"),
  kiyafet: t("rules.RISK_LABEL.9"),
  liste: t("rules.RISK_LABEL.10"),
  yas: t("rules.RISK_LABEL.11"),
  sapka: t("rules.RISK_LABEL.sapka"),
  bilet: t("rules.RISK_LABEL.12"),
  uye: t("rules.RISK_LABEL.13"),
};

export const RISK_ADVICE: Record<RiskCode, string> = {
  sarhos: t("rules.RISK_ADVICE.1"),
  resit: t("rules.RISK_ADVICE.2"),
  kimliksiz: t("rules.RISK_ADVICE.3"),
  sahte: t("rules.RISK_ADVICE.4"),
  karaliste: t("rules.RISK_ADVICE.5"),
  bicak: t("rules.RISK_ADVICE.6"),
  kapasite: t("rules.RISK_ADVICE.7"),
  erkekgrup: t("rules.RISK_ADVICE.8"),
  kiyafet: t("rules.RISK_ADVICE.9"),
  liste: t("rules.RISK_ADVICE.10"),
  yas: t("rules.RISK_ADVICE.11"),
  sapka: t("rules.RISK_ADVICE.sapka"),
  bilet: t("rules.RISK_ADVICE.12"),
  uye: t("rules.RISK_ADVICE.13"),
};

export interface RiskEvent {
  code: RiskCode;
  outcome: "olay" | "odul" | "yok";
  person?: Person;
}

export interface DecisionOutcome {
  violations: Violation[];
  rewards: Reward[];
  events: RiskEvent[];
  revenue: number;
  tips: number;
  repGain: number;
  wrongRejects: number;
  missedRevenue: number;
  rejectedProfesor: boolean;
  repPenaltyNotes: Violation[];
  risky: number;
}

export function evaluate(
  cfg: NightConfig,
  admitted: Person[],
  rejected: Person[],
  voluntary: Person[],
  searched: boolean,
  insideBefore: number,
  ctx: Ctx = NO_CTX,
  rnd: () => number = Math.random,
): DecisionOutcome {
  const violations: Violation[] = [];
  const rewards: Reward[] = [];
  const events: RiskEvent[] = [];
  const notes: Violation[] = [];
  let revenue = 0, tips = 0, repGain = 0, wrongRejects = 0, missedRevenue = 0, risky = 0;

  const roll = (code: RiskCode, p?: Person) => {
    risky++;
    const o = ODDS[code];
    const x = rnd();
    if (x < o.olay) {
      const v = OLAY[code](p);
      violations.push(v);
      events.push({ code, outcome: "olay", person: p });
    } else if (x < o.olay + o.odul && ODUL[code]) {
      const r = ODUL[code]!(p);
      rewards.push(r);
      revenue += r.money;
      tips += r.tip;
      events.push({ code, outcome: "odul", person: p });
    } else {
      events.push({ code, outcome: "yok", person: p });
    }
  };

  admitted.forEach((p, i) => {
    const iss = issuesOf(p, cfg, ctx);
    revenue += p.spend;
    tips += p.tip ?? 0;
    if (iss.length === 0) repGain += p.regular ? 2 : p.vibe >= 2 ? 1 : 0;
    // en ağır sorun belirleyici: reşit değilse sahte kimlik ayrıca sayılmaz
    const order: Issue[] = ["bicak", "karaliste", "resit", "sahte", "kimliksiz", "yas", "sarhos", "liste", "bilet", "uye", "kiyafet", "sapka"];
    const main = order.find((x) => iss.includes(x));
    if (main) roll(main, p);
    if (insideBefore + i + 1 > cfg.capacity) roll("kapasite", p);
  });

  if (!ctx.vip && cfg.features.maleRule && admitted.length >= 2 && admitted.every((p) => p.look.gender === "e")) roll("erkekgrup");

  const party = [...admitted, ...rejected];
  const isValid = (p: Person) => issuesOf(p, cfg, ctx).length === 0;
  const counted = rejected.filter((p) => !voluntary.includes(p));
  const validWomen = party.filter((p) => isValid(p) && p.look.gender === "k").length;
  const validMen = party.filter((p) => isValid(p) && p.look.gender === "e").length;
  const admittedValidMen = admitted.filter((p) => isValid(p) && p.look.gender === "e").length;
  const menCap = !ctx.vip && cfg.features.maleRule && validWomen === 0 ? Math.min(1, validMen) : validMen;
  let menWrong = Math.max(0, menCap - admittedValidMen);

  let rejectedProfesor = false;
  // içeride yer yoksa geri çevirmek haksızlık sayılmaz
  let free = Math.max(0, cfg.capacity - insideBefore - admitted.length);
  const wrong = (p: Person) => {
    if (free <= 0) return;
    free--;
    wrongRejects++;
    missedRevenue += p.spend;
  };
  counted.forEach((p) => {
    if (p.regular === "profesor") rejectedProfesor = true;
    if (!isValid(p)) return;
    if (p.regular) notes.push({ code: "muda", text: t("rules.evaluate.1", { name: p.name }), money: 0, rep: 3, risk: 0, who: p.name });
    if (p.look.gender === "e") {
      if (menWrong > 0) {
        menWrong--;
        wrong(p);
      }
    } else wrong(p);
  });

  // haksız ret de konuşulur: her biri itibardan 1 götürür
  repGain -= wrongRejects;
  if (ctx.vip && counted.length) {
    notes.push({ code: "vip", text: t("rules.evaluate.2"), money: 0, rep: 8, risk: 0 });
  }

  if (searched && party.some((p) => p.regular)) {
    notes.push({ code: "arama", text: t("rules.evaluate.3"), money: 0, rep: 2, risk: 0 });
  }

  // Bortie'de patron Kerem Bey
  if (cfg.venue === "bortie") [...violations, ...notes].forEach((v) => (v.text = v.text.replace("Selim Bey", "Kerem Bey")));
  if (cfg.venue === "klinik") [...violations, ...notes].forEach((v) => (v.text = v.text.replace("Selim Bey", "Leyla Hanım")));
  return { violations, rewards, events, revenue, tips, repGain, wrongRejects, missedRevenue, rejectedProfesor, repPenaltyNotes: notes, risky };
}

// Rüşvet: rüşvet veren içeri alınırsa para cebe girer; görülürse para gider, itibar düşer
export function bribeOutcome(
  bribe: { key: string; amount: number } | undefined,
  admitted: Person[],
  caughtChance: number,
  rnd: () => number = Math.random,
): { kept: number; caught: Violation | null; offered: number } {
  if (!bribe) return { kept: 0, caught: null, offered: 0 };
  if (!admitted.some((p) => p.key === bribe.key)) return { kept: 0, caught: null, offered: bribe.amount };
  if (rnd() < caughtChance) {
    return { kept: 0, caught: { code: "rusvet", text: t("rules.bribeOutcome.1"), money: 0, rep: 6, risk: 0 }, offered: bribe.amount };
  }
  return { kept: bribe.amount, caught: null, offered: bribe.amount };
}
