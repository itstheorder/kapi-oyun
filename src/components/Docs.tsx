import Avatar from "./Avatar";
import type { BlackEntry, Person } from "../game/types";

export function IdCardView({ p, uv = false }: { p: Person; uv?: boolean }) {
  if (!p.card)
    return (
      <div className="paper nocard">
        <div className="nocard-x">KİMLİK YOK</div>
        <div className="nocard-t">"{p.name.split(" ")[0]}" kimlik gösteremiyor.</div>
      </div>
    );
  const c = p.card;
  return (
    <div className={`idcard ${uv ? "uv" : ""}`}>
      <div className="idcard-top">
        <span>TÜRKİYE CUMHURİYETİ</span>
        <span className="idcard-sub">KİMLİK KARTI</span>
      </div>
      <div className="idcard-body">
        <div className="idcard-photo">
          <Avatar look={c.photo} />
        </div>
        <dl>
          <dt>Adı Soyadı</dt>
          <dd>{c.name}</dd>
          <dt>Doğum Tarihi</dt>
          <dd className="big">{c.birth}</dd>
          <dt>Kimlik No</dt>
          <dd>{c.idNo}</dd>
        </dl>
      </div>
      {uv && <div className={`uv-mark ${p.forged ? "bad" : ""}`}>{p.forged ? "HOLOGRAM YOK" : "✦ T.C. ✦ T.C. ✦"}</div>}
      <div className="idcard-mrz">&lt;&lt;TUR{c.idNo}&lt;&lt;{c.name.toUpperCase().replace(/ /g, "<")}&lt;&lt;&lt;</div>
    </div>
  );
}

export function RulesView({ rules, today }: { rules: string[]; today: string }) {
  return (
    <div className="paper rules">
      <div className="paper-head">Kapı kuralları</div>
      <ol>
        {rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <div className="paper-foot">{today}</div>
    </div>
  );
}

export function BlacklistView({ list }: { list: BlackEntry[] }) {
  return (
    <div className="paper blacklist">
      <div className="paper-head red">Kara liste</div>
      <div className="bl-grid">
        {list.map((b) => (
          <div className="bl-item" key={b.name}>
            <div className="bl-photo">
              <Avatar look={b.look} />
            </div>
            <div>
              <b>{b.name}</b>
              <div className="bl-reason">{b.reason}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SearchView({ members, done }: { members: Person[]; done: boolean }) {
  if (!done) return <div className="paper"><i>Henüz üst araması yapılmadı.</i></div>;
  return (
    <div className="paper search">
      <div className="paper-head">ÜST ARAMASI</div>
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

export function GuestListView({ list, afterOne }: { list: { name: string; count: number }[]; afterOne: boolean }) {
  return (
    <div className="paper rules">
      <div className="paper-head">Rezervasyon listesi</div>
      <div className={`list-note ${afterOne ? "on" : ""}`}>{afterOne ? "Saat 01:00'i geçti: sadece listedekiler." : "01:00'e kadar herkes girebilir."}</div>
      <div className="glist">
        {list.map((g, i) => (
          <div key={i} className="glist-row">
            <span>{g.name}</span>
            <b>{g.count} kişi</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TicketView({ members }: { members: Person[] }) {
  return (
    <div className="paper tickets">
      <div className="paper-head">Biletler</div>
      {members.map((m) => (
        <div key={m.key} className="ticket-row">
          <span className="search-face"><Avatar look={m.look} face /></span>
          {m.ticket ? (
            <div className="ticket">
              <span className="ticket-ev">Bortie, canlı konser</span>
              <b>{m.ticket.name}</b>
              <em>No {m.ticket.no}</em>
            </div>
          ) : (
            <div className="ticket none">Bileti yok</div>
          )}
        </div>
      ))}
    </div>
  );
}

export function MemberView({ members }: { members: Person[] }) {
  return (
    <div className="paper members-doc">
      <div className="paper-head">Üye kartları</div>
      {members.map((m) => (
        <div key={m.key} className="mcard-row">
          <span className="search-face"><Avatar look={m.look} face /></span>
          {m.member ? (
            <div className={`mcard ${m.member.founder ? "founder" : ""}`}>
              <div className="mcard-photo"><Avatar look={m.member.photo} face /></div>
              <div className="mcard-tx">
                <span className="mcard-brand">KLİNİK{m.member.founder ? ", kurucu üye" : ""}</span>
                <b>{m.member.name}</b>
                <em>Geçerlilik {String(m.member.untilM).padStart(2, "0")}/{m.member.untilY}</em>
              </div>
            </div>
          ) : (
            <div className="ticket none">Üye kartı yok</div>
          )}
        </div>
      ))}
    </div>
  );
}
