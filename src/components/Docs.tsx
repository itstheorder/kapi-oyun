import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { t } from "../i18n";
import Avatar from "./Avatar";
import type { BlackEntry, DocClue, Person } from "../game/types";

// makine okunur satır gerçek kimlikteki gibi Türkçe harfsiz yazılır (ÖZDEMİR -> OZDEMIR)
const MRZ: Record<string, string> = { Ç: "C", Ğ: "G", İ: "I", I: "I", Ö: "O", Ş: "S", Ü: "U" };
const mrzName = (n: string) => n.toLocaleUpperCase("tr-TR").replace(/[ÇĞİIÖŞÜ]/g, (ch) => MRZ[ch]).replace(/ /g, "<");

// Belgedeki bir alana basılı tutunca alan daire içine alınır; alan bir ipucuysa deftere yazılır.
export const MarkCtx = createContext<(clue?: string) => void>(() => {});
const HOLD_MS = 450;

export function Mark({ clue, children, className = "" }: { clue?: string; children: ReactNode; className?: string }) {
  const onMark = useContext(MarkCtx);
  const [hit, setHit] = useState(false);
  const tm = useRef<number>();
  const stop = () => window.clearTimeout(tm.current);
  const down = () => {
    stop();
    tm.current = window.setTimeout(() => {
      setHit(true);
      onMark(clue);
      window.setTimeout(() => setHit(false), 1800);
    }, HOLD_MS);
  };
  return (
    <span className={`mark ${hit ? "hit" : ""} ${className}`} onPointerDown={down} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}>
      {children}
    </span>
  );
}

const clueOf = (p: Person, field: DocClue["field"], item?: string) =>
  p.clueOn && p.clueOn.field === field && (field !== "item" || p.clueOn.item === item) ? p.clueOn.clue : undefined;

export function IdCardView({ p, uv = false }: { p: Person; uv?: boolean }) {
  if (!p.card)
    return (
      <div className="paper nocard">
        <div className="nocard-x">{t("ui.Docs.IdCardView.1")}</div>
        <div className="nocard-t">"{p.name.split(" ")[0]}{t("ui.Docs.IdCardView.2")}</div>
      </div>
    );
  const c = p.card;
  return (
    <div className={`idcard ${uv ? "uv" : ""}`}>
      <div className="idcard-top">
        <span>{t("ui.Docs.IdCardView.3")}</span>
        <span className="idcard-sub">{t("ui.Docs.IdCardView.4")}</span>
      </div>
      <div className="idcard-body">
        <div className="idcard-photo">
          <Avatar look={c.photo} />
        </div>
        <dl>
          <dt>{t("ui.Docs.IdCardView.5")}</dt>
          <dd><Mark clue={clueOf(p, "name")}>{c.name}</Mark></dd>
          <dt>{t("ui.Docs.IdCardView.6")}</dt>
          <dd className="big"><Mark clue={clueOf(p, "birth")}>{c.birth}</Mark></dd>
          <dt>{t("ui.Docs.IdCardView.7")}</dt>
          <dd>{c.idNo}</dd>
        </dl>
      </div>
      {uv && <div className={`uv-mark ${p.forged ? "bad" : ""}`}>{p.forged ? t("ui.Docs.IdCardView.8") : t("ui.Docs.IdCardView.9")}</div>}
      <div className="idcard-mrz">&lt;&lt;TUR{c.idNo}&lt;&lt;{mrzName(c.name)}&lt;&lt;&lt;</div>
    </div>
  );
}

// son satırda tek kelime kalmasın: son iki kelime birbirinden ayrılmaz
const noOrphan = (x: string) => x.replace(/ (\S+)$/, "\u00a0$1");

export function RulesView({ rules }: { rules: string[] }) {
  return (
    <div className="paper rules">
      <div className="paper-head">{t("ui.Docs.RulesView.1")}</div>
      <ol>
        {rules.map((r) => (
          <li key={r}>{noOrphan(r)}</li>
        ))}
      </ol>
    </div>
  );
}

export function BlacklistView({ list }: { list: BlackEntry[] }) {
  return (
    <div className="paper blacklist">
      <div className="paper-head red">{t("ui.Docs.BlacklistView.1")}</div>
      <div className="bl-grid">
        {list.map((b) => (
          <div className="bl-item" key={b.name}>
            <div className="bl-photo">
              <Avatar look={b.look} />
            </div>
            <div>
              <b>{b.name}</b>
              <div className="bl-reason">{noOrphan(b.reason)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SearchView({ members, done }: { members: Person[]; done: boolean }) {
  if (!done) return <div className="paper"><i>{t("ui.Docs.SearchView.1")}</i></div>;
  return (
    <div className="paper search">
      <div className="paper-head">{t("ui.Docs.SearchView.2")}</div>
      {members.map((m) => (
        <div key={m.key} className="search-row">
          <b>{m.name.split(" ")[0]}</b>
          <div className="search-items">
            {m.items.map((it) => (
              <span key={it} className="chip">
                {it}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function GuestListView({ list, afterOne, midnight = false }: { list: { name: string; count: number; clue?: string }[]; afterOne: boolean; midnight?: boolean }) {
  return (
    <div className="paper guestlist">
      <div className="paper-head">{t("ui.Docs.GuestListView.1")}</div>
      <div className={`list-note ${afterOne ? "on" : ""}`}>{midnight ? (afterOne ? t("ui.Docs.GuestListView.after0") : t("ui.Docs.GuestListView.before0")) : afterOne ? t("ui.Docs.GuestListView.2") : t("ui.Docs.GuestListView.3")}</div>
      <div className="glist">
        {list.map((g, i) => (
          <div key={i} className={`glist-row ${g.name.length > 20 ? "wide" : ""}`}>
            <span className="glist-name"><Mark clue={g.clue}>{g.name}</Mark></span>
            <b>{g.count}{" "}{t("ui.Docs.GuestListView.4")}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TicketView({ members }: { members: Person[] }) {
  return (
    <div className={`paper tickets ${members.length >= 3 ? "many" : ""}`}>
      <div className="paper-head">{t("ui.Docs.TicketView.1")}</div>
      {members.map((m) => (
        <div key={m.key} className="ticket-row">
          <span className="search-face"><Avatar look={m.look} face /></span>
          {m.ticket ? (
            <div className="ticket">
              <span className="ticket-ev">{t("ui.Docs.TicketView.2")}</span>
              <b><Mark clue={clueOf(m, "ticket")}>{m.ticket.name}</Mark></b>
              <em>{t("ui.Docs.TicketView.3")}{" "}{m.ticket.no}</em>
            </div>
          ) : (
            <div className="ticket none">{t("ui.Docs.TicketView.4")}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export function MemberView({ members }: { members: Person[] }) {
  return (
    <div className={`paper members-doc ${members.length >= 3 ? "many" : ""}`}>
      <div className="paper-head">{t("ui.Docs.MemberView.1")}</div>
      {members.map((m) => (
        <div key={m.key} className="mcard-row">
          <span className="search-face"><Avatar look={m.look} face /></span>
          {m.member ? (
            <Mark clue={clueOf(m, "member")} className="mark-card"><div className={`mcard ${m.member.founder ? "founder" : ""}`}>
              <div className="mcard-photo"><Avatar look={m.member.photo} face /></div>
              <div className="mcard-tx">
                <span className="mcard-brand">{t("ui.Docs.MemberView.2")}{m.member.founder ? t("ui.Docs.MemberView.3") : ""}</span>
                <b>{m.member.name}</b>
                <em>{t("ui.Docs.MemberView.4")}{" "}{String(m.member.untilM).padStart(2, "0")}/{m.member.untilY}</em>
              </div>
            </div></Mark>
          ) : (
            <div className="ticket none">{t("ui.Docs.MemberView.5")}</div>
          )}
        </div>
      ))}
    </div>
  );
}
