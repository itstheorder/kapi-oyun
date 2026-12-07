import { m } from "./money";
import type { NightConfig, Person, Reward, Violation } from "./types";

export type Issue = "kimliksiz" | "sahte" | "resit" | "yas" | "sarhos" | "karaliste" | "bicak" | "kiyafet" | "liste" | "bilet" | "uye";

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
  bilet: { olay: 0.3, odul: 0.05 },
  uye: { olay: 0.35, odul: 0 },
};

const OLAY: Record<RiskCode, (p?: Person) => Violation> = {
  kimliksiz: (p) => ({ code: "kimliksiz", text: "Denetim geldi, kimliksiz misafir yakalandı", money: 500, rep: 3, risk: 1, who: p?.name }),
  sahte: (p) => p?.forged
    ? { code: "sahte", text: `Sahte kimlikle giren biri yakalandı, ${p.age} yaşındaymış`, money: 1000, rep: 6, risk: 1, who: p.name }
    : { code: "sahte", text: "Başkasının kimliğiyle giren biri yakalandı", money: 500, rep: 4, risk: 1, who: p?.name },
  resit: (p) => ({ code: "resit", text: `Denetimde reşit olmayan yakalandı (${p?.age} yaşında). Ceza yazıldı`, money: 1000, rep: 6, risk: 1, who: p?.name }),
  sarhos: (p) => ({ code: "sarhos", text: "Sarhoş misafir kavga çıkardı, bardaklar kırıldı", money: 300, rep: 8, risk: 1, who: p?.name }),
  karaliste: (p) => ({ code: "karaliste", text: "Kara listedeki misafir içeride olay çıkardı", money: 800, rep: 10, risk: 2, who: p?.name }),
  bicak: (p) => ({ code: "bicak", text: "İçeride bıçak çekildi, polis geldi", money: 1000, rep: 12, risk: 2, who: p?.name }),
  kapasite: () => ({ code: "kapasite", text: "İçerisi tıklım tıklım, komşular şikayet etti", money: 400, rep: 3, risk: 0 }),
  erkekgrup: () => ({ code: "erkekgrup", text: "Erkek grubu içeride ortamı gerdi, kızlar erken çıktı", money: 0, rep: 5, risk: 0 }),
  kiyafet: (p) => ({ code: "kiyafet", text: "Selim Bey içerideki kıyafeti gördü, kapıya hesap sordu", money: 0, rep: 4, risk: 0, who: p?.name }),
  liste: (p) => ({ code: "liste", text: "Listede olmayan grup masası olmayınca olay çıkardı", money: 600, rep: 4, risk: 1, who: p?.name }),
  yas: (p) => ({ code: "yas", text: `Konser için yaş sınırı vardı, denetimde ${p?.age} yaşında biri yakalandı`, money: 800, rep: 4, risk: 1, who: p?.name }),
  bilet: (p) => ({ code: "bilet", text: "Biletsiz giren biri içeride yakalandı, organizatör kapıya hesap sordu", money: 500, rep: 3, risk: 0, who: p?.name }),
  uye: (p) => ({ code: "uye", text: "Üye olmayan biri salonda fark edildi, Leyla Hanım kapıya indi", money: 800, rep: 4, risk: 0, who: p?.name }),
};

const ODUL: Partial<Record<RiskCode, (p?: Person) => Reward>> = {
  sarhos: (p) => ({ code: "sarhos", text: `${p?.name.split(" ")[0] ?? "Sarhoş misafir"} bütün bara içki ısmarladı`, money: 600, tip: 0 }),
  kimliksiz: (p) => ({ code: "kimliksiz", text: `${p?.name.split(" ")[0] ?? "Misafir"} çıkarken eline bahşiş sıkıştırdı`, money: 0, tip: 300 }),
  erkekgrup: () => ({ code: "erkekgrup", text: "Erkek grubu yüklü bir hesap ödedi", money: 700, tip: 0 }),
  kiyafet: (p) => ({ code: "kiyafet", text: `${p?.name.split(" ")[0] ?? "Misafir"} kıyafetine rağmen masaya şişe açtırdı`, money: 1500, tip: 0 }),
  liste: (p) => ({ code: "liste", text: `Listede olmayan ${p?.name.split(" ")[0] ?? "misafir"} masaya şişe açtı`, money: 2000, tip: 0 }),
  bilet: (p) => ({ code: "bilet", text: `${p?.name.split(" ")[0] ?? "Misafir"} içeride bara bol para bıraktı`, money: 1200, tip: 0 }),
};

export const RISK_LABEL: Record<RiskCode, string> = {
  sarhos: "Sarhoş birini",
  resit: "Reşit olmayan birini",
  kimliksiz: "Kimliksiz birini",
  sahte: "Başkasının kimliğiyle gelen birini",
  karaliste: "Kara listedeki birini",
  bicak: "Üstünde bıçak olan birini",
  kapasite: "Kapasitenin üstünde misafir",
  erkekgrup: "Kızsız bir erkek grubunu",
  kiyafet: "Kıyafet kuralına uymayan birini",
  liste: "Listede olmayan birini",
  yas: "Yaş sınırının altında birini",
  bilet: "Bileti tutmayan birini",
  uye: "Üye kartı geçersiz birini",
};

export const RISK_ADVICE: Record<RiskCode, string> = {
  sarhos: "Sarhoş adam her zaman kavga çıkarmaz. Ama çıkardığında faturası bize kesilir.",
  resit: "Reşit olmayanı içeride yakalarlarsa ceza mekana yazılır. Doğum tarihine iyi bak.",
  kimliksiz: "Kimliksiz adamı içeri almak kumar. Denetim gelirse cezayı biz öderiz.",
  sahte: "Kimlikteki fotoğrafla yüzü karşılaştır. Başkasının kimliğiyle gelen çok olur.",
  karaliste: "Kara listedekiler bir sebepten orada. Kağıda bakmadan kimseyi alma.",
  bicak: "Şüphelendiğin adamın üstünü aramadan içeri alma. Bir gün biri yaralanır.",
  kapasite: "İçerisi dolunca kapı kapanır. Fazlası hem şikayet hem ceza demek.",
  erkekgrup: "Kuralı belli. Kızsız erkek grubu ortamı gerer.",
  kiyafet: "Burası Loca. Kapüşonlu, tişörtlü adam içeride görünürse Selim Bey kapıya gelir.",
  liste: "Saat birden sonra liste dışına kapı kapalı. Masası olmayan içeride sorun çıkarır.",
  yas: "Bu gece sınır 21. Doğum tarihine iyi bak, 18 yetmez.",
  bilet: "Biletteki isim kimlikteki isimle aynı olmalı. Başkasının biletiyle gelen çok olur.",
  uye: "Üye kartındaki isim ve fotoğraf kişinin kendisi olmalı. Geçerlilik tarihine de bak, süresi dolan kart geçmez.",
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
      violations.push({ ...v, money: m(v.money) });
      events.push({ code, outcome: "olay", person: p });
    } else if (x < o.olay + o.odul && ODUL[code]) {
      const r0 = ODUL[code]!(p);
      const r = { ...r0, money: m(r0.money), tip: m(r0.tip) };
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
    const order: Issue[] = ["bicak", "karaliste", "resit", "sahte", "kimliksiz", "yas", "sarhos", "liste", "bilet", "uye", "kiyafet"];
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
    if (p.regular) notes.push({ code: "muda", text: `Müdavim geri çevrildi: ${p.name}`, money: 0, rep: 3, risk: 0, who: p.name });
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
    notes.push({ code: "vip", text: "VIP misafir kapıda geri çevrildi, Selim Bey çok kızdı", money: 0, rep: 8, risk: 0 });
  }

  if (searched && party.some((p) => p.regular)) {
    notes.push({ code: "arama", text: "Müdavimin üstünü aradın, bozuldu", money: 0, rep: 2, risk: 0 });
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
    return { kept: 0, caught: { code: "rusvet", text: "Rüşvet alırken görüldün, para geri verildi", money: 0, rep: 6, risk: 0 }, offered: bribe.amount };
  }
  return { kept: bribe.amount, caught: null, offered: bribe.amount };
}
