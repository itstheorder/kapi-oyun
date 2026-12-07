import type { RefObject } from "react";
import { t } from "../../i18n";
import Avatar from "../Avatar";
import { Mark, IdCardView, RulesView, BlacklistView, GuestListView, TicketView, MemberView } from "../Docs";
import { sound } from "../../audio";
import type { NightConfig, Party, Person } from "../../game/types";

export type Tab = "kimlik" | "kurallar" | "liste" | "arama" | "rez" | "bilet" | "uye";

interface Props {
  cfg: NightConfig;
  party?: Party;
  members: Person[];
  person?: Person;
  gear: string[];
  docRef: RefObject<HTMLDivElement>;
  tab: Tab;
  setTab: (t: Tab) => void;
  idTab: number;
  setIdTab: (i: number) => void;
  uv: boolean;
  setUv: (f: (v: boolean) => boolean) => void;
  searched: boolean;
  setSearched: (v: boolean) => void;
  scanned: boolean;
  setScanned: (v: boolean) => void;
  afterOne: boolean;
  listFrom: number;
  onEmpty: () => void;
}

// Kapı ekranının alt yarısı: kimlik, kurallar, kara liste, rezervasyon, üye kartı, bilet ve üst arama sekmeleri
export default function DocsPanel({ cfg, party, members, person, gear, docRef, tab, setTab, idTab, setIdTab, uv, setUv, searched, setSearched, scanned, setScanned, afterOne, listFrom, onEmpty }: Props) {
  return (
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
          {!party && tab === "kimlik" && <div className="doc-empty" onClick={onEmpty}>{t("ui.Night.Night.25")}</div>}
          {tab === "kurallar" && (
            <RulesView
              rules={cfg.rules}
              today={t("ui.Night.today", { month: cfg.venue === "arkasoda" ? t("ui.Night.month.10") : cfg.venue === "loca" ? t("ui.Night.month.11") : t("ui.Night.month.12"), age: cfg.features.minAge ?? 18, year: 2026 - (cfg.features.minAge ?? 18) })}
            />
          )}
          {party && tab === "bilet" && <TicketView members={members} />}
          {party && tab === "uye" && <MemberView members={members} />}
          {tab === "liste" && <BlacklistView list={cfg.blacklist} />}
          {tab === "rez" && <GuestListView list={cfg.guestList} afterOne={afterOne} midnight={listFrom === 60} />}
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
                      {m.items.map((it) => <Mark key={it} clue={m.clueOn?.field === "item" && m.clueOn.item === it ? m.clueOn.clue : undefined}><span className="chip">{it}</span></Mark>)}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
  );
}
