import { t } from "../i18n";
import { ITEM } from "./save";
import { CAST, type CastKey } from "./cast";
import { NAMES } from "./story";
import { gtext } from "./gender";
import type { Gender, Look, Party, Person } from "./types";

// Kapıda gösterilen mesajlar
export type Msg =
  | { kind: "slip"; lines: string[] }
  | { kind: "reward"; lines: string[] }
  | { kind: "say"; look: Look; name: string; text: string; accent?: boolean; hold?: boolean }
  | { kind: "note"; text: string; hold?: boolean };

export interface ReactionCtx {
  party: Party;
  admitted: Person[];
  rejected: Person[];
  rejectedProfesor: boolean;
  mentorHere: boolean;
  mentor: CastKey;
  g: Gender;
  name: string;
}

export interface Reaction {
  msgs: Msg[];
  flags: [string, string][];
  item?: string;
  toast?: string;
  leave?: boolean; // Süleyman bu kararla kapıdan ayrılır
}

// Hikaye misafirine verilen kararın kapıdaki sonucu: kim ne der, hangi seçim deftere yazılır
export function storyReaction(c: ReactionCtx): Reaction {
  const { party, admitted, rejected, rejectedProfesor, mentorHere, mentor, g, name } = c;
  const r: Reaction = { msgs: [], flags: [] };
  const msgs = r.msgs;
  const flag = (id: string, v: string) => r.flags.push([id, v]);
  const sule = (text: string): Msg => ({ kind: "say", look: CAST[mentor], name: NAMES[mentor], text, accent: true });
  const s = party.story;
  if (s?.startsWith("profesor") && rejectedProfesor) {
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
    flag("defne_kapi", admitted.length ? "al" : "ret");
    msgs.push(
      admitted.length
        ? { kind: "note", text: t("ui.Night.decide.15") }
        : { kind: "note", text: t("ui.Night.decide.16") },
    );
  } else if (s === "agabey_k4") {
    const friendIn = admitted.some((m) => m.regular !== "profesor");
    flag("k4", friendIn ? "al" : "ret");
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
    r.item = ITEM.kartvizit;
    r.toast = (t("ui.Night.decide.26"));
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
    r.item = ITEM.deniz;
    r.toast = (t("ui.Night.decide.36"));
  } else if (s === "tamer_loca") {
    msgs.push(
      rejected.length
        ? { kind: "say", look: CAST.tamer, name: t("ui.Night.decide.37"), text: t("ui.Night.decide.38") }
        : { kind: "say", look: CAST.tamer, name: t("ui.Night.decide.37"), text: t("ui.Night.decide.39") },
    );
  } else if (s === "orhan_deniz") {
    msgs.push({ kind: "note", text: t("ui.Night.decide.40") });
  } else if (s === "canta") {
    flag("canta", admitted.length ? "al" : "ret");
    msgs.push(
      admitted.length
        ? { kind: "note", text: t("ui.Night.decide.41") }
        : sule(t("ui.Night.decide.42")),
    );
  } else if (s === "agabey_iyilik") {
    flag("iyilik", admitted.some((m) => m.regular !== "profesor") ? "evet" : "hayir");
    msgs.push(
      admitted.some((m) => m.regular !== "profesor")
        ? { kind: "say", look: CAST.profesor, name: NAMES.profesor, text: t("ui.Night.decide.43") }
        : { kind: "say", look: CAST.profesor, name: NAMES.profesor, text: t("ui.Night.decide.44") },
    );
  } else if (s === "orhan_kerem") {
    // Orhan çevrilse de Kerem Bey onu kendisi içeri alır; sonraki sahne buna göre konuşur
    flag("orhan_b2", admitted.length ? "al" : "ret");
    msgs.push({ kind: "note", text: admitted.length ? t("ui.Night.decide.45") : t("ui.Night.decide.45ret") });
  } else if (s === "kerem_b5") {
    msgs.push({ kind: "note", text: t("ui.Night.decide.46") });
  } else if (s === "suleyman_leaves") {
    r.leave = true;
    msgs.push(sule(t("ui.Night.decide.47", { name })));
  }
  return r;
}
