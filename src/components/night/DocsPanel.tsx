import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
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
  // panel boyu sınırları (Night.tsx hesaplar): en az taban, en çok kişileri küçültmeyecek kadar
  fit: { min: number; max: number };
}

// Kapı ekranının alt yarısı: kimlik, kurallar, kara liste, rezervasyon, üye kartı, bilet ve üst arama sekmeleri
export default function DocsPanel({ cfg, party, members, person, gear, docRef, tab, setTab, idTab, setIdTab, uv, setUv, searched, setSearched, scanned, setScanned, afterOne, listFrom, onEmpty, fit }: Props) {
  // el feneri ve çip okuyucu: kimliğin altına kısa bir not düşer, kişi değişince kapanır
  const [probe, setProbe] = useState<"fener" | "cip" | null>(null);
  useEffect(() => setProbe(null), [person?.key]);
  const tools = [gear.includes("uv") && person?.card ? "uv" : "", gear.includes("fener") ? "fener" : "", gear.includes("cip") && person?.card ? "cip" : ""].filter(Boolean);
  const probeText = !person || !probe ? "" : probe === "fener"
    ? (person.drunk ? t("ui.Night.probe.drunk") : t("ui.Night.probe.sober"))
    : person.forged ? t("ui.Night.probe.forged") : person.fakeId ? t("ui.Night.probe.other") : t("ui.Night.probe.ok");
  const toggle = (k: "fener" | "cip") => { sound.sfx("tap"); setProbe((p) => (p === k ? null : k)); };
  // Panel içeriği kadar uzar. Aynı misafirde sadece büyür (kısa bir sekmeye geçince kişiler aşağı kaymasın);
  // kurallar kâğıdı uzun, onda panel boyu değişmez, kâğıt kayar. Misafir değişince yeniden ölçülür.
  const innerRef = useRef<HTMLDivElement>(null);
  const floor = useRef(0);
  const [nat, setNat] = useState(0);
  const pid = party?.id;
  useLayoutEffect(() => { floor.current = 0; }, [pid]);
  useLayoutEffect(() => {
    const d = docRef.current, inn = innerRef.current;
    if (!d || !inn) return;
    const measure = () => {
      if (tab === "kurallar" || !pid) return;
      const cs = getComputedStyle(d);
      const h = Math.ceil(inn.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom));
      floor.current = Math.max(floor.current, h);
      setNat(floor.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inn);
    return () => ro.disconnect();
  }, [tab, pid, docRef]);
  const height = fit.max ? Math.min(fit.max, Math.max(fit.min, nat)) : undefined;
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
        <div className={`doc-body ${tab === "kurallar" ? "note-tab" : ""}`} ref={docRef} style={height ? { height } : undefined}>
          <div className="doc-inner" ref={innerRef}>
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
              {tools.map((k, i) => (
                <button key={k} className={`uv-btn tool-${k} ${(k === "uv" ? uv : probe === k) ? "on" : ""}`} style={{ bottom: 8 + i * 36 }}
                  onClick={() => (k === "uv" ? (sound.sfx("tap"), setUv((v) => !v)) : toggle(k as "fener" | "cip"))}>
                  {k === "uv" ? "UV" : k === "fener" ? t("ui.Night.probe.fener") : t("ui.Night.probe.cip")}
                </button>
              ))}
              {probeText && <div className={`probe-note ${probe}`} onClick={() => setProbe(null)}>{probeText}</div>}
            </div>
          )}
          {!party && tab === "kimlik" && <div className="doc-empty" onClick={onEmpty}>{t("ui.Night.Night.25")}</div>}
          {tab === "kurallar" && (
            <RulesView rules={cfg.rules} />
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
        </div>
      </section>
  );
}
