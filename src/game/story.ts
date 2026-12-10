import { t, srcText } from "../i18n";
import type { CastKey } from "./cast";
import { senetDue } from "./gear";

export type Visual = "bar" | "defne" | "phone" | "door" | "arkasoda" | "hud" | "sonuc" | "loca" | "dosya" | "takvim" | "takvim3" | "takvim4" | "kartvizit" | "locadis" | "ladder2" | "arkakapi" | "zarf" | "bortiedis" | "ladder3" | "otopark" | "uyari" | "klinik" | "arama" | "sokak" | "sahil" | "taksi" | "ev" | "ofis" | "klinikdis" | "gorusme" | "kurucular" | "oner" | "mesaj" | "senet" | "makbuz" | "kayit" | "kalem" | "zarfk";

export interface ChoiceOption {
  key: string;
  label: string;
  beats: Beat[];
  cep?: number;
  locked?: string; // seçilemiyorsa nedeni (önceki kararlar ya da para yetmiyor)
  needCep?: number; // cepte en az bu kadar para olmalı (seçilince ekrandaki cebe bakılır)
  gear?: string; // seçilince alınan şey (ör. senet ödendi)
}

export interface Beat {
  who: CastKey | "sen" | "anlati";
  text: string;
  place?: string;
  visual?: Visual;
  choice?: { id: string; options: ChoiceOption[] };
  name?: string; // konuşanın bu satırda görünen adı (kimliği henüz bilinmiyorsa)
}

export type Flags = Record<string, string>;
export interface SceneDef {
  id: string;
  beats: Beat[];
}

export function introScene(name: string): SceneDef {
  return {
    id: "intro",
    beats: [
      { place: t("story.introScene.1"), who: "anlati", visual: "defne", text: t("story.introScene.2") },
      { who: "anlati", visual: "defne", text: t("story.introScene.3") },
      { who: "anlati", visual: "phone", text: t("story.introScene.4") },
      { place: t("story.introScene.5"), who: "polis", text: t("story.introScene.6") },
      { who: "polis", text: t("story.introScene.7") },
      { who: "sen", text: t("story.introScene.8") },
      { who: "polis", text: t("story.introScene.9") },
      { who: "polis", text: t("story.introScene.10") },
      { who: "anlati", visual: "dosya", text: t("story.introScene.11") },
      { place: t("story.introScene.12"), who: "anne", text: t("story.introScene.13") },
      { who: "sen", text: t("story.introScene.14") },
      { who: "anne", text: t("story.introScene.15", { name }) },
      { who: "anne", text: t("story.introScene.16") },
      { who: "anlati", visual: "door", text: t("story.introScene.17") },
      { who: "suleyman", text: t("story.introScene.18") },
      { who: "suleyman", text: t("story.introScene.19") },
      { who: "sen", text: t("story.introScene.20") },
      { who: "suleyman", visual: "arkasoda", text: t("story.introScene.21") },
      { who: "suleyman", visual: "arkasoda", text: t("story.introScene.22") },
      { who: "suleyman", text: t("story.introScene.23") },
      { who: "sen", text: t("story.introScene.24") },
      { who: "suleyman", text: t("story.introScene.25") },
    ],
  };
}

export function briefing(name: string): SceneDef {
  return {
    id: "brifing",
    beats: [
      { place: t("story.briefing.1"), who: "anlati", visual: "arkasoda", text: t("story.briefing.2") },
      // Süleyman'ın anlatımı üç ekran (Emir 2026-12-11): kapının işi, para, sonraki mekan. Ayrıntıyı ilk misafirlerde notlarla öğretir
      { who: "suleyman", visual: "sonuc", text: t("story.briefing.3", { name }) },
      { who: "suleyman", visual: "hud", text: t("story.briefing.money") },
      { who: "suleyman", visual: "loca", text: t("story.briefing.7") },
    ],
  };
}

export function afterNight1(name: string): SceneDef {
  return {
    id: "n1",
    beats: [
      { place: t("story.afterNight1.1"), who: "anlati", visual: "defne", text: t("story.afterNight1.2") },
      { who: "anne", text: t("story.afterNight1.3") },
      { who: "anne", text: t("story.afterNight1.4", { name }) },
      { who: "sen", text: t("story.afterNight1.5") },
    ],
  };
}

export function afterNight2(): SceneDef {
  return {
    id: "n2",
    beats: [
      { place: t("story.afterNight2.1"), who: "anlati", visual: "takvim", text: t("story.afterNight2.2") },
      { who: "anne", text: t("story.afterNight2.3") },
      { who: "sen", text: t("story.afterNight2.4") },
      { place: t("story.afterNight2.5"), who: "riza", text: t("story.afterNight2.6") },
      { who: "riza", text: t("story.afterNight2.7") },
    ],
  };
}

export function afterNight3(): SceneDef {
  return {
    id: "n3",
    beats: [
      { place: t("story.afterNight3.1"), who: "anlati", visual: "takvim3", text: t("story.afterNight3.2") },
      { who: "anlati", visual: "ev", text: t("story.afterNight3.3") },
      { place: t("story.afterNight2.5"), who: "suleyman", text: t("story.afterNight3.4") },
      { who: "suleyman", text: t("story.afterNight3.5") },
    ],
  };
}

export function afterNight4(name: string): SceneDef {
  return {
    id: "n4",
    beats: [
      { place: t("story.afterNight4.1"), who: "anlati", visual: "takvim4", text: t("story.afterNight4.2") },
      { place: t("story.introScene.1"), who: "anne", text: t("story.afterNight4.3", { name }) },
      { who: "sen", text: t("story.afterNight4.4") },
      { who: "anne", text: t("story.afterNight4.5") },
      { who: "anne", text: t("story.afterNight4.5b") },
      { who: "anne", text: t("story.afterNight4.6") },
    ],
  };
}

export function afterNight5(name: string): SceneDef {
  const after: Beat[] = [
    { who: "suleyman", text: t("story.afterNight5.1", { name }) },
    { who: "sen", text: t("story.afterNight5.2") },
    { who: "suleyman", text: t("story.afterNight5.3") },
  ];
  const quiet: Beat = { who: "sen", text: t("story.afterNight5.4") };
  return {
    id: "n5",
    beats: [
      { place: t("story.afterNight5.5"), who: "anlati", visual: "kartvizit", text: t("story.afterNight5.6") },
      { who: "anlati", visual: "kartvizit", text: t("story.afterNight5.7") },
      { who: "suleyman", text: t("story.afterNight5.8") },
      {
        who: "anlati",
        visual: "kartvizit",
        text: t("story.afterNight5.9"),
        choice: {
          id: "kartvizit",
          options: [
            {
              key: "suleyman",
              label: t("story.afterNight5.10"),
              beats: [
                { who: "sen", text: t("story.afterNight5.11") },
                { who: "suleyman", text: t("story.afterNight5.12") },
                { who: "suleyman", text: t("story.afterNight5.13") },
                ...after,
              ],
            },
            {
              key: "agabey",
              label: t("story.afterNight5.14"),
              beats: [
                quiet,
                { who: "anlati", text: t("story.afterNight5.15") },
                ...after,
              ],
            },
            {
              key: "kimse",
              label: t("story.afterNight5.16"),
              beats: [
                quiet,
                { who: "suleyman", text: t("story.afterNight5.17") },
                { who: "anlati", text: t("story.afterNight5.18") },
                ...after,
              ],
            },
          ],
        },
      },
    ],
  };
}

export function verdictScene(pass: boolean, name: string, extra: number): SceneDef {
  const nights = extra ? t("story.verdictScene.1", { extra }) : t("story.verdictScene.2");
  return pass
    ? {
        id: "karar",
        beats: [
          { place: t("story.verdictScene.3"), who: "riza", text: t("story.verdictScene.4", { nights, name }) },
          { who: "riza", visual: "loca", text: t("story.verdictScene.5") },
          { who: "suleyman", text: t("story.verdictScene.6") },
        ],
      }
    : {
        id: "karar",
        beats: [
          { place: t("story.verdictScene.3"), who: "riza", text: t("story.verdictScene.7", { nights, name }) },
          { who: "riza", visual: "loca", text: t("story.verdictScene.8") },
          { who: "suleyman", text: t("story.verdictScene.9") },
        ],
      };
}

export function locaIntro(name: string): SceneDef {
  return {
    id: "locaintro",
    beats: [
      { place: t("story.locaIntro.1"), who: "anlati", visual: "locadis", text: t("story.locaIntro.2") },
      { who: "selim", text: t("story.locaIntro.3", { name }) },
      { who: "selim", text: t("story.locaIntro.4") },
      { who: "selim", text: t("story.locaIntro.5") },
      { who: "suleyman", text: t("story.locaIntro.6") },
      { who: "sen", text: t("story.locaIntro.7") },
      { who: "anlati", visual: "ladder2", text: t("story.locaIntro.8") },
    ],
  };
}

export function afterLoca1(flags: Flags = {}): SceneDef {
  const told = flags.kartvizit === "suleyman";
  return {
    id: "l1",
    beats: [
      { place: t("story.afterLoca1.1"), who: "anlati", text: t("story.afterLoca1.2") },
      { who: "suleyman", text: t("story.afterLoca1.3") },
      ...(told
        ? ([
            { who: "sen", text: t("story.afterLoca1.4") },
            { who: "suleyman", text: t("story.afterLoca1.5") },
          ] as Beat[])
        : ([
            { who: "anlati", visual: "kartvizit", text: t("story.afterLoca1.6") },
          ] as Beat[])),
    ],
  };
}

export function afterLoca2(name: string, flags: Flags = {}): SceneDef {
  const alone = flags.kartvizit === "kimse";
  const door: Beat[] = alone
    ? [
        { place: t("story.afterLoca2.1"), who: "anlati", visual: "arkakapi", text: t("story.afterLoca2.2") },
        { who: "anlati", text: t("story.afterLoca2.3") },
        { who: "anlati", text: t("story.afterLoca2.4") },
      ]
    : [
        { place: t("story.afterLoca2.1"), who: "anlati", visual: "arkakapi", text: t("story.afterLoca2.2") },
        { who: "anlati", text: t("story.afterLoca2.5") },
        { who: "anlati", text: t("story.afterLoca2.6") },
      ];
  return {
    id: "l2",
    beats: [
      ...door,
      { place: t("story.afterLoca2.7"), who: "sen", text: t("story.afterLoca2.8") },
      ...(flags.telefon ? ([{ who: "sen", text: t("story.clue.telefon.1") }] as Beat[]) : []),
      { who: "suleyman", text: t("story.afterLoca2.9", { name }) },
    ],
  };
}

export function afterLoca3(name: string): SceneDef {
  return {
    id: "l3",
    beats: [
      { place: t("story.afterLoca3.1"), who: "sen", text: t("story.afterLoca3.2") },
      { who: "suleyman", text: t("story.afterLoca3.3") },
      { who: "anlati", text: t("story.afterLoca3.4") },
      { who: "sen", text: t("story.afterLoca3.5") },
      { who: "suleyman", text: t("story.afterLoca3.6") },
      { who: "suleyman", text: t("story.afterLoca3.7", { name }) },
    ],
  };
}

export function afterLoca4(): SceneDef {
  return {
    id: "l4",
    beats: [
      { place: t("story.afterLoca4.1"), who: "anne", text: t("story.afterLoca4.2") },
      { who: "sen", text: t("story.afterLoca4.3") },
      { who: "anne", text: t("story.afterLoca4.4") },
    ],
  };
}

export function afterLoca5(): SceneDef {
  const tail: Beat[] = [
    { who: "anlati", text: t("story.afterLoca5.1") },
  ];
  return {
    id: "l5",
    beats: [
      { place: t("story.afterLoca2.7"), who: "suleyman", text: t("story.afterLoca5.2") },
      { place: t("story.afterLoca5.3"), who: "anlati", text: t("story.afterLoca5.bar") },
      { who: "profesor", text: t("story.afterLoca5.4") },
      { who: "profesor", text: t("story.afterLoca5.5") },
      { who: "profesor", text: t("story.afterLoca5.6") },
      {
        who: "anlati",
        text: t("story.afterLoca5.7"),
        choice: {
          id: "hediye",
          options: [
            {
              key: "kabul",
              label: t("story.afterLoca5.8"),
              beats: [
                { who: "sen", text: t("story.afterLoca5.9") },
                { who: "profesor", text: t("story.afterLoca5.10") },
              ],
            },
            {
              key: "ret",
              label: t("story.afterLoca5.11"),
              beats: [
                { who: "sen", text: t("story.afterLoca5.12") },
                { who: "profesor", text: t("story.afterLoca5.13") },
              ],
            },
          ],
        },
      },
      { place: t("story.afterLoca5.14"), who: "anlati", text: t("story.afterLoca5.15") },
      { who: "orhan", text: t("story.afterLoca5.16") },
      { who: "orhan", visual: "zarf", text: t("story.afterLoca5.17") },
      {
        who: "anlati",
        visual: "zarf",
        text: t("story.afterLoca5.18"),
        choice: {
          id: "zarf",
          options: [
            {
              key: "soyle",
              label: t("story.afterLoca5.19"),
              cep: 40_000,
              beats: [
                { who: "sen", text: t("story.afterLoca5.20") },
                { who: "orhan", text: t("story.afterLoca5.21") },
                { who: "anlati", text: t("story.afterLoca5.22") },
                ...tail,
              ],
            },
            {
              key: "sus",
              label: t("story.afterLoca5.23"),
              beats: [
                { who: "sen", text: t("story.afterLoca5.24") },
                { who: "orhan", text: t("story.afterLoca5.25") },
                { who: "anlati", text: t("story.afterLoca5.26") },
                ...tail,
              ],
            },
          ],
        },
      },
    ],
  };
}

export function nazliScene(name: string, flags: Flags = {}): SceneDef {
  return {
    id: "nazli",
    beats: [
      { place: t("story.nazliScene.1"), who: "anlati", text: t("story.nazliScene.2") },
      { who: "nazli", name: "{nazli}", text: t("story.nazliScene.3", { name }) },
      {
        who: "anlati",
        text: t("story.nazliScene.4"),
        choice: {
          id: "nazli_ilk",
          options: [
            {
              key: "yuru",
              label: t("story.nazliScene.5"),
              beats: [
                { who: "sen", text: t("story.nazliScene.6") },
                { who: "nazli", name: "{nazli}", text: t("story.nazliScene.7") },
                { who: "nazli", text: t("story.nazliScene.8") },
              ],
            },
            {
              key: "ret",
              label: t("story.nazliScene.9"),
              beats: [
                { who: "sen", text: t("story.nazliScene.10") },
                { who: "nazli", name: "{nazli}", text: t("story.nazliScene.11") },
                { who: "nazli", text: t("story.nazliScene.12") },
              ],
            },
          ],
        },
      },
      { who: "nazli", text: t("story.nazliScene.13") },
      { who: "nazli", text: t("story.nazliScene.14") },
      { who: "nazli", text: t("story.nazliScene.15") },
      ...(flags.kartvizit === "kimse"
        ? ([
            { who: "sen", text: t("story.nazliScene.16") },
            { who: "nazli", text: t("story.nazliScene.17") },
          ] as Beat[])
        : []),
      ...(flags.zarf === "soyle"
        ? ([
            { who: "nazli", text: t("story.nazliScene.18") },
            { who: "nazli", text: t("story.nazliScene.19") },
          ] as Beat[])
        : flags.zarf === "sus"
          ? ([{ who: "nazli", text: t("story.nazliScene.20") }] as Beat[])
          : []),
      { who: "sen", text: t("story.nazliScene.21") },
      { who: "nazli", text: t("story.nazliScene.22") },
      { who: "nazli", text: t("story.nazliScene.23") },
      { who: "sen", text: t("story.nazliScene.24") },
      { who: "nazli", text: t("story.nazliScene.25") },
    ],
  };
}

export function locaVerdict(pass: boolean, name: string, extra: number): SceneDef {
  const nights = extra ? t("story.locaVerdict.1", { extra }) : t("story.locaVerdict.2");
  return pass
    ? {
        id: "lkarar",
        beats: [
          { place: t("story.locaVerdict.3"), who: "selim", text: t("story.locaVerdict.4", { nights, name }) },
          { who: "selim", visual: "ladder2", text: t("story.locaVerdict.5") },
          { who: "suleyman", text: t("story.locaVerdict.6") },
        ],
      }
    : {
        id: "lkarar",
        beats: [
          { place: t("story.locaVerdict.3"), who: "selim", text: t("story.locaVerdict.7", { name }) },
          { who: "selim", visual: "ladder2", text: t("story.locaVerdict.8") },
        ],
      };
}

// ================= BORTIE =================
export function bortieIntro(name: string): SceneDef {
  return {
    id: "bortieintro",
    beats: [
      { place: t("story.bortieIntro.1"), who: "anlati", visual: "bortiedis", text: t("story.bortieIntro.2") },
      { who: "kerem", text: t("story.bortieIntro.3", { name }) },
      { who: "kerem", text: t("story.bortieIntro.4") },
      { who: "kerem", text: t("story.bortieIntro.5") },
      { who: "suleyman", text: t("story.bortieIntro.6") },
      { who: "sen", text: t("story.bortieIntro.7") },
      { who: "suleyman", text: t("story.bortieIntro.8") },
      { who: "anlati", visual: "ladder3", text: t("story.bortieIntro.9") },
    ],
  };
}

export function afterBortie1(flags: Flags = {}): SceneDef {
  return {
    id: "b1",
    beats: [
      { place: t("story.afterBortie1.1"), who: "anlati", text: t("story.afterBortie1.2") },
      { place: t("story.afterBortie1.3"), who: "nazli", text: t("story.afterBortie1.4") },
      { who: "sen", text: t("story.afterBortie1.5") },
      { who: "nazli", text: t("story.afterBortie1.6") },
      ...(flags.bayrak
        ? ([
            { who: "sen", text: t("story.clue.bayrak.1") },
            { who: "nazli", text: t("story.clue.bayrak.2") },
            { who: "sen", text: t("story.clue.bayrak.3") },
            { who: "nazli", text: t("story.clue.bayrak.4") },
          ] as Beat[])
        : []),
    ],
  };
}

export function afterBortie2(flags: Flags = {}): SceneDef {
  return {
    id: "b2",
    beats: [
      { place: t("story.afterBortie2.1"), who: "suleyman", text: flags.orhan_b2 === "ret" ? t("story.afterBortie2.2ret") : t("story.afterBortie2.2") },
      { who: "sen", text: t("story.afterBortie2.3") },
      { who: "suleyman", text: t("story.afterBortie2.4") },
      { who: "sen", text: t("story.afterBortie2.5") },
      { who: "suleyman", text: t("story.afterBortie2.6") },
      { place: t("story.afterBortie2.7"), who: "anlati", visual: "uyari", text: t("story.afterBortie2.8") },
      { who: "anlati", visual: "uyari", text: t("story.afterBortie2.9") },
    ],
  };
}

export function afterBortie3(flags: Flags = {}): SceneDef {
  const al = flags.canta === "al";
  return {
    id: "b3",
    beats: [
      ...(al
        ? ([
            { place: t("story.afterBortie2.1"), who: "suleyman", text: t("story.afterBortie3.1") },
            { who: "sen", text: t("story.afterBortie3.2") },
            { who: "suleyman", text: t("story.afterBortie3.3") },
          ] as Beat[])
        : ([
            { place: t("story.afterBortie2.1"), who: "suleyman", text: t("story.afterBortie3.4") },
            { who: "anlati", text: t("story.afterBortie3.5") },
          ] as Beat[])),
      { place: t("story.afterBortie1.3"), who: "nazli", text: t("story.afterBortie3.6") },
      {
        who: "anlati",
        text: t("story.afterBortie3.7"),
        choice: {
          id: "nazli",
          options: [
            {
              key: "anlat",
              label: t("story.afterBortie3.8"),
              beats: [
                { who: "sen", text: t("story.afterBortie3.9") },
                { who: "nazli", text: t("story.afterBortie3.10") },
                { who: "nazli", text: t("story.afterBortie3.11") },
                { who: "anlati", text: t("story.afterBortie3.12") },
              ],
            },
            {
              key: "sakla",
              label: t("story.afterBortie3.13"),
              beats: [
                { who: "sen", text: t("story.afterBortie3.14") },
                { who: "nazli", text: t("story.afterBortie3.15") },
                { who: "anlati", text: t("story.afterBortie3.16") },
              ],
            },
          ],
        },
      },
    ],
  };
}

// Süleyman'ın vedası borca göre değişir: hiç ödemediysen ağır gelir, ödediysen o daha mahcup olur
function suleymanDebtBeats(owed: number, repaid: number): Beat[] {
  if (repaid > 0 && owed === 0)
    return [
      { who: "suleyman", text: t("story.afterBortie4.paid.1") },
      { who: "suleyman", text: t("story.afterBortie4.paid.2") },
      { who: "anlati", text: t("story.afterBortie4.paid.3") },
    ];
  if (repaid > 0)
    return [
      { who: "suleyman", text: t("story.afterBortie4.part.1") },
      { who: "suleyman", text: t("story.afterBortie4.part.2") },
      { who: "anlati", text: t("story.afterBortie4.part.3") },
    ];
  if (owed > 0)
    return [
      { who: "suleyman", text: t("story.afterBortie4.owe.1") },
      { who: "suleyman", text: t("story.afterBortie4.owe.2") },
      { who: "anlati", text: t("story.afterBortie4.owe.3") },
    ];
  return [];
}

export function afterBortie4(name: string, flags: Flags = {}, money: { owed: number; repaid: number } = { owed: 0, repaid: 0 }): SceneDef {
  return {
    id: "b4",
    beats: [
      { place: t("story.afterBortie4.1"), who: "anlati", visual: "otopark", text: t("story.afterBortie4.2") },
      { who: "anlati", visual: "zarfk", text: t("story.afterBortie4.3") },
      { who: "anlati", visual: "kalem", text: t("story.afterBortie4.4") },
      ...(flags.nazli === "anlat" ? ([{ who: "anlati", text: t("story.afterBortie4.5") }] as Beat[]) : []),
      { who: "suleyman", text: t("story.afterBortie4.6", { name }) },
      { who: "suleyman", text: t("story.afterBortie4.7") },
      { who: "suleyman", text: t("story.afterBortie4.8") },
      { who: "suleyman", text: t("story.afterBortie4.9") },
      { who: "sen", text: t("story.afterBortie4.10") },
      { who: "suleyman", text: t("story.afterBortie4.11") },
      { who: "sen", text: t("story.afterBortie4.12") },
      { who: "suleyman", text: t("story.afterBortie4.13") },
      ...suleymanDebtBeats(money.owed, money.repaid),
      { who: "suleyman", text: t("story.afterBortie4.14") },
      { who: "anlati", text: t("story.afterBortie4.15") },
      { place: t("story.afterBortie4.16"), who: "anlati", text: t("story.afterBortie4.17") },
    ],
  };
}

export function afterBortie5(flags: Flags = {}): SceneDef {
  return {
    id: "b5",
    beats: [
      { place: t("story.afterBortie5.1"), who: "nazli", text: t("story.afterBortie5.2") },
      ...(flags.nazli === "anlat"
        ? ([{ who: "nazli", text: t("story.afterBortie5.3") }] as Beat[])
        : ([{ who: "nazli", text: t("story.afterBortie5.4") }] as Beat[])),
      { who: "nazli", text: t("story.afterBortie5.5") },
      { who: "nazli", text: t("story.afterBortie5.6") },
      { who: "sen", text: t("story.afterBortie5.7") },
      { who: "nazli", text: t("story.afterBortie5.8") },
      ...(flags.iyilik === "evet"
        ? ([{ who: "anlati", text: t("story.afterBortie5.9") }] as Beat[])
        : []),
    ],
  };
}

export function bortieVerdict(pass: boolean, name: string, extra: number, flags: Flags = {}): SceneDef {
  const nights = extra ? t("story.bortieVerdict.1", { extra }) : t("story.locaVerdict.2");
  if (!pass)
    return {
      id: "bkarar",
      beats: [
        { place: t("story.bortieVerdict.2"), who: "kerem", text: t("story.bortieVerdict.3", { name }) },
        { who: "kerem", text: t("story.bortieVerdict.4") },
      ],
    };
  return {
    id: "bkarar",
    beats: [
      { place: t("story.bortieVerdict.2"), who: "kerem", text: t("story.bortieVerdict.5", { nights, name }) },
      { who: "kerem", text: t("story.bortieVerdict.6") },
      { who: "sen", text: t("story.bortieVerdict.7") },
      { who: "kerem", text: t("story.bortieVerdict.8") },
      { place: t("story.bortieVerdict.9"), who: "nazli", text: t("story.bortieVerdict.10") },
      { who: "nazli", visual: "klinik", text: t("story.bortieVerdict.11") },
      ...(flags.kartvizit === "kimse"
        ? ([
            { who: "sen", text: t("story.bortieVerdict.12") },
            { who: "nazli", text: t("story.bortieVerdict.13") },
          ] as Beat[])
        : []),
      { who: "nazli", text: t("story.bortieVerdict.14") },
      { who: "anlati", visual: "klinik", text: t("story.bortieVerdict.15") },
    ],
  };
}

// ================= KLİNİK =================
export function klinikIntro(name: string, flags: Flags = {}): SceneDef {
  return {
    id: "klinikintro",
    beats: [
      { place: t("story.klinikIntro.1"), who: "anlati", visual: "klinikdis", text: t("story.klinikIntro.2") },
      { who: "nazli", text: t("story.klinikIntro.3", { name }) },
      { who: "nazli", text: t("story.klinikIntro.4") },
      { place: t("story.klinikIntro.5"), who: "leyla", text: t("story.klinikIntro.6") },
      ...(flags.onal ? ([{ who: "anlati", text: t("story.clue.onal.1") }] as Beat[]) : []),
      { who: "leyla", text: t("story.klinikIntro.7") },
      { who: "leyla", text: t("story.klinikIntro.8") },
      ...(flags.kerem_avans ? ([{ who: "leyla", text: t("story.klinikIntro.kerem") }] as Beat[]) : []),
    ],
  };
}

export function afterKlinik1(): SceneDef {
  return {
    id: "k1",
    beats: [
      { place: t("story.afterKlinik1.1"), who: "anlati", text: t("story.afterKlinik1.2") },
      { place: t("story.afterBortie1.3"), who: "suleyman", text: t("story.afterKlinik1.3") },
      { who: "sen", text: t("story.afterKlinik1.4") },
      { who: "suleyman", text: t("story.afterKlinik1.5") },
      { who: "suleyman", text: t("story.afterKlinik1.6") },
      { who: "sen", text: t("story.afterKlinik1.7") },
      { who: "suleyman", text: t("story.afterKlinik1.8") },
    ],
  };
}

export function afterKlinik2(repaid = 0): SceneDef {
  const due = senetDue(repaid);
  return {
    id: "k2",
    beats: [
      { place: t("story.afterKlinik2.1"), who: "leyla", visual: "senet", text: t("story.afterKlinik2.2") },
      { who: "leyla", text: t("story.afterKlinik2.3") },
      ...(repaid > 0
        ? ([
            { who: "leyla", text: t("story.afterKlinik2.4paid", { p0: due.toLocaleString("tr-TR") }) },
            { who: "anlati", text: t("story.afterKlinik2.4paid2") },
          ] as Beat[])
        : ([{ who: "leyla", text: t("story.afterKlinik2.4") }] as Beat[])),
      { who: "sen", text: t("story.afterKlinik2.5") },
      { who: "leyla", text: t("story.afterKlinik2.6") },
      {
        who: "anlati",
        text: t("story.afterKlinik2.7"),
        choice: {
          id: "senet_k2",
          options: [
            {
              key: "odedi",
              label: t("story.afterKlinik2.8"),
              needCep: due,
              cep: -due,
              gear: "senet",
              beats: [
                { who: "leyla", visual: "makbuz", text: t("story.afterKlinik2.9") },
                { who: "anlati", text: t("story.afterKlinik2.10") },
              ],
            },
            {
              key: "sonra",
              label: t("story.afterKlinik2.11"),
              beats: [
                { who: "leyla", text: t("story.afterKlinik2.12") },
                { who: "anlati", text: t("story.afterKlinik2.13") },
              ],
            },
          ],
        },
      },
    ],
  };
}

export function afterKlinik3(flags: Flags = {}): SceneDef {
  return {
    id: "k3",
    beats: [
      { place: t("story.afterKlinik3.1"), who: "anlati", text: flags.defne_kapi === "al" ? t("story.afterKlinik3.2") : t("story.afterKlinik3.3") },
      { who: "defne", text: t("story.afterKlinik3.4") },
      { who: "defne", text: t("story.afterKlinik3.5") },
      { who: "defne", text: t("story.afterKlinik3.6") },
      { who: "defne", text: t("story.afterKlinik3.7") },
      ...(flags.aksel
        ? ([
            { who: "sen", text: t("story.clue.aksel.1") },
            { who: "defne", text: t("story.clue.aksel.2") },
          ] as Beat[])
        : []),
      ...(flags.dogum
        ? ([
            { who: "sen", text: t("story.clue.dogum.1") },
            { who: "defne", text: t("story.clue.dogum.2") },
          ] as Beat[])
        : []),
      {
        who: "anlati",
        text: t("story.afterKlinik3.8"),
        choice: {
          id: "defne_plan",
          options: [
            {
              key: "nazli",
              label: t("story.afterKlinik3.9"),
              beats: [
                { who: "sen", text: t("story.afterKlinik3.10") },
                { who: "defne", text: t("story.afterKlinik3.11") },
              ],
            },
            {
              key: "sakla",
              label: t("story.afterKlinik3.12"),
              beats: [
                { who: "sen", text: t("story.afterKlinik3.13") },
                { who: "defne", text: t("story.afterKlinik3.14") },
              ],
            },
          ],
        },
      },
    ],
  };
}

export function afterKlinik4(flags: Flags = {}): SceneDef {
  return {
    id: "k4",
    beats: [
      ...(flags.k4 === "al"
        ? ([{ place: t("story.afterKlinik4.1"), who: "anlati", text: t("story.afterKlinik4.2") }] as Beat[])
        : ([{ place: t("story.afterKlinik4.1"), who: "anlati", text: t("story.afterKlinik4.3") }] as Beat[])),
      { place: t("story.afterKlinik4.4"), who: "anlati", text: t("story.afterKlinik4.5") },
      { place: t("story.afterBortie1.3"), who: "nazli", text: t("story.afterKlinik4.6") },
      ...(flags.selim
        ? ([
            { who: "sen", text: t("story.clue.selim.1") },
            { who: "nazli", text: t("story.clue.selim.2") },
          ] as Beat[])
        : []),
      { who: "nazli", visual: "kurucular", text: t("story.afterKlinik4.7") },
      { who: "nazli", visual: "kurucular", text: t("story.afterKlinik4.8") },
      { who: "anlati", visual: "oner", text: t("story.afterKlinik4.9") },
      { who: "anlati", visual: "oner", text: t("story.afterKlinik4.10") },
      {
        who: "anlati",
        visual: "oner",
        text: flags.hediye === "kabul" ? t("story.afterKlinik4.11") : t("story.afterKlinik4.12"),
      },
      // Bortie 5'te arkadaşını getirmediyse (hediye reddedildiyse) bu anı yok
      ...(flags.iyilik
        ? ([{ who: "anlati", visual: "oner", text: flags.iyilik === "evet" ? t("story.afterKlinik4.13") : t("story.afterKlinik4.14") }] as Beat[])
        : []),
      ...(flags.kalem ? ([{ who: "anlati", visual: "oner", text: t("story.clue.kalem.1") }] as Beat[]) : []),
      { who: "anlati", visual: "oner", text: t("story.afterKlinik4.15") },
      { who: "sen", text: t("story.afterKlinik4.16") },
      { who: "nazli", text: t("story.afterKlinik4.17") },
      { who: "sen", text: t("story.afterKlinik4.18") },
      { who: "nazli", text: t("story.afterKlinik4.19") },
      { who: "sen", text: t("story.afterKlinik4.20") },
      { who: "anlati", text: t("story.afterKlinik4.21") },
      ...(flags.erdogan
        ? ([
            { who: "sen", text: t("story.clue.erdogan.1") },
            { who: "nazli", text: t("story.clue.erdogan.2") },
          ] as Beat[])
        : []),
      { who: "nazli", text: t("story.afterKlinik4.22") },
      { who: "nazli", text: t("story.afterKlinik4.23") },
      { who: "nazli", text: t("story.afterKlinik4.24") },
      { who: "anlati", text: t("story.afterKlinik4.25") },
      ...(flags.defne_plan === "sakla"
        ? ([
            { place: t("story.afterKlinik4.26"), who: "anlati", text: t("story.afterKlinik4.27") },
            { who: "sen", text: t("story.afterKlinik4.28") },
            { who: "defne", text: t("story.afterKlinik4.29") },
            { who: "defne", text: t("story.afterKlinik4.30") },
            { who: "sen", text: t("story.afterKlinik4.31") },
          ] as Beat[])
        : ([
            { place: t("story.afterKlinik4.32"), who: "anlati", text: t("story.afterKlinik4.33") },
          ] as Beat[])),
    ],
  };
}

export function afterKlinik5(flags: Flags = {}, hasRecorder = false): SceneDef {
  return {
    id: "k5",
    beats: [
      { place: t("story.afterKlinik5.1"), who: "anlati", text: t("story.afterKlinik5.2") },
      ...(hasRecorder ? ([{ who: "anlati", visual: "kayit", text: t("story.afterKlinik5.3") }] as Beat[]) : []),
      { who: "profesor", text: t("story.afterKlinik5.4") },
      { who: "profesor", text: t("story.afterKlinik5.5") },
      { who: "profesor", text: t("story.afterKlinik5.6") },
      {
        who: "anlati",
        visual: "zarfk",
        text: t("story.afterKlinik5.7"),
        choice: {
          id: "teklif",
          options: [
            {
              key: "kabul",
              label: t("story.afterKlinik5.8"),
              cep: 60_000,
              beats: [
                { who: "sen", text: t("story.afterKlinik5.9") },
                { who: "profesor", text: t("story.afterKlinik5.10") },
              ],
            },
            {
              key: "ret",
              label: t("story.afterKlinik5.11"),
              beats: [
                { who: "sen", text: t("story.afterKlinik5.12") },
                { who: "profesor", text: t("story.afterKlinik5.13") },
              ],
            },
          ],
        },
      },
    ],
  };
}

// ---- final: seçimlerin ve paranın sona etkisi ----
export const ESCAPE_COST = 100_000;
export interface FinalCtx { cep: number; gear: string[]; bribeTotal: number; leylaDebt?: number }

// Nazlı'nın güveni: sadece onun gördüğü ya da öğrendiği kararlar sayılır, nedenleri finalde kendisi söyler
export function trustOf(f: Flags, c: FinalCtx) {
  const plus: string[] = [];
  const minus: string[] = [];
  if (f.kartvizit === "kimse") plus.push(t("story.trustOf.1"));
  if (f.zarf === "sus") plus.push(t("story.trustOf.2"));
  if (f.canta === "ret") plus.push(t("story.trustOf.3"));
  if (f.nazli === "anlat") plus.push(t("story.trustOf.4"));
  if (f.defne_plan === "nazli") plus.push(t("story.trustOf.5"));
  if (f.k4 === "ret") plus.push(t("story.trustOf.6"));
  if (f.selim) plus.push(t("story.clue.selim.trust"));
  if (f.erdogan) plus.push(t("story.clue.erdogan.trust"));
  if (f.zarf === "soyle") minus.push(t("story.trustOf.7"));
  if (f.canta === "al") minus.push(t("story.trustOf.8"));
  if (f.iyilik === "evet") minus.push(t("story.trustOf.9"));
  if (f.k4 === "al") minus.push(t("story.trustOf.10"));
  if (f.teklif === "kabul") minus.push(t("story.trustOf.11"));
  if (c.bribeTotal >= 32_000) minus.push(t("story.trustOf.12"));
  return { plus, minus, ok: plus.length >= minus.length };
}

export function finaleScene(name: string, f: Flags, c: FinalCtx): SceneDef {
  const trust = trustOf(f, c);
  const rec = c.gear.includes("kayit");
  const mic = trust.ok;
  const senet = c.gear.includes("senet");
  const hidden = f.defne_plan === "sakla";
  const goodLock = !mic && !rec ? t("story.finaleScene.1") : undefined;

  const trustBeats: Beat[] = mic
    ? [
        { who: "nazli", text: t("story.finaleScene.2", { name, p1: trust.plus.slice(0, 2).join(" ") || t("story.finaleScene.102") }) },
        ...(trust.minus.length ? ([{ who: "nazli", text: t("story.finaleScene.3", { p0: trust.minus[0] }) }] as Beat[]) : []),
        { who: "nazli", text: t("story.finaleScene.4") },
        { who: "anlati", text: t("story.finaleScene.5") },
      ]
    : [
        { who: "nazli", text: t("story.finaleScene.6") },
        ...trust.minus.slice(0, 3).map((x) => ({ who: "nazli", text: x }) as Beat),
        ...(trust.plus.length ? ([{ who: "nazli", text: t("story.finaleScene.7", { p0: trust.plus[0] }) }] as Beat[]) : []),
        { who: "nazli", text: t("story.finaleScene.8") },
        ...(rec ? ([{ who: "anlati", visual: "kayit", text: t("story.finaleScene.9") }] as Beat[]) : []),
      ];

  const tape = mic
    ? t("story.finaleScene.10")
    : rec
      ? t("story.finaleScene.11")
      : t("story.finaleScene.12");

  const goodBeats: Beat[] = [
    ...(mic
      ? ([
          { who: "sen", text: t("story.finaleScene.13") },
          { who: "anlati", text: t("story.finaleScene.14") },
          { who: "profesor", text: t("story.finaleScene.15") },
          { who: "anlati", text: t("story.finaleScene.16") },
        ] as Beat[])
      : ([
          { who: "sen", text: t("story.finaleScene.17") },
          { who: "profesor", text: t("story.finaleScene.18") },
          { place: t("story.finaleScene.19"), who: "anlati", visual: "kayit", text: t("story.finaleScene.20") },
          { who: "anlati", text: t("story.finaleScene.21") },
          { who: "nazli", text: t("story.finaleScene.22") },
          { place: t("story.finaleScene.23"), who: "anlati", text: t("story.finaleScene.24") },
        ] as Beat[])),
    { who: "nazli", text: t("story.finaleScene.25") },
    { who: "profesor", text: t("story.finaleScene.26") },
    { place: t("story.finaleScene.27"), who: "anlati", visual: "ev", text: t("story.finaleScene.28") },
    { who: "defne", text: t("story.finaleScene.29") },
    { who: "sen", text: t("story.finaleScene.30") },
    senet
      ? { who: "anne", text: t("story.finaleScene.31") }
      : { who: "anne", text: t("story.finaleScene.32") },
    { who: "anlati", text: t("story.finaleScene.33") },
    { who: "anlati", text: t("story.finaleScene.34") },
  ];

  return {
    id: "final",
    beats: [
      { place: t("story.finaleScene.35"), who: "anlati", visual: "klinikdis", text: t("story.finaleScene.36") },
      { who: "leyla", text: t("story.finaleScene.37") },
      { who: "leyla", text: t("story.finaleScene.38") },
      { place: t("story.finaleScene.39"), who: "anlati", text: t("story.finaleScene.40") },
      { who: "nazli", text: t("story.finaleScene.41") },
      { who: "nazli", text: t("story.finaleScene.42") },
      { who: "nazli", text: t("story.finaleScene.43") },
      { who: "nazli", text: t("story.finaleScene.44") },
      { who: "nazli", text: t("story.finaleScene.45") },
      ...trustBeats,
      hidden
        ? { who: "anlati", text: t("story.finaleScene.46") }
        : { who: "anlati", text: t("story.finaleScene.47") },
      { place: t("story.finaleScene.48"), who: "anlati", visual: "ofis", text: t("story.finaleScene.49") },
      { who: "profesor", text: t("story.finaleScene.50") },
      { who: "profesor", text: t("story.finaleScene.51") },
      { who: "anlati", visual: "kalem", text: t("story.finaleScene.52") },
      { who: "sen", text: t("story.finaleScene.53") },
      { who: "profesor", text: t("story.finaleScene.54") },
      { who: "anlati", ...(rec && !mic ? { visual: "kayit" as const } : {}), text: tape },
      { who: "profesor", text: t("story.finaleScene.55") },
      { who: "profesor", text: t("story.finaleScene.56") },
      { who: "profesor", text: t("story.finaleScene.57") },
      f.canta === "al"
        ? { who: "profesor", text: t("story.finaleScene.58") }
        : { who: "profesor", text: t("story.finaleScene.59") },
      { who: "profesor", text: t("story.finaleScene.60") },
      { who: "profesor", text: t("story.finaleScene.61") },
      ...((c.leylaDebt ?? 0) > 0 ? ([{ who: "profesor", text: t("story.finaleScene.leyla") }] as Beat[]) : []),
      ...(senet
        ? ([{ who: "profesor", text: t("story.finaleScene.62") }] as Beat[])
        : ([{ who: "profesor", text: t("story.finaleScene.63") }] as Beat[])),
      { who: "profesor", text: t("story.finaleScene.64") },
      { who: "profesor", text: t("story.finaleScene.65") },
      { who: "sen", text: t("story.finaleScene.66") },
      { who: "profesor", text: t("story.finaleScene.67") },
      { who: "profesor", text: t("story.finaleScene.68") },
      ...(f.teklif === "kabul" ? ([{ who: "profesor", text: t("story.finaleScene.69") }] as Beat[]) : []),
      {
        who: "anlati",
        text: t("story.nazliScene.4"),
        choice: {
          id: "son",
          options: [
            { key: "iyi", label: mic ? t("story.finaleScene.70") : t("story.finaleScene.71"), locked: goodLock, beats: goodBeats },
            {
              key: "notr",
              label: t("story.finaleScene.72"),
              needCep: ESCAPE_COST,
              cep: -ESCAPE_COST,
              beats: [
                { who: "sen", text: t("story.finaleScene.17") },
                { who: "profesor", text: t("story.finaleScene.18") },
                hidden
                  ? { place: t("story.finaleScene.73"), who: "anlati", text: t("story.finaleScene.74") }
                  : { place: t("story.finaleScene.75"), who: "anlati", text: t("story.finaleScene.76") },
                { who: "anlati", text: t("story.finaleScene.77", { p0: ESCAPE_COST.toLocaleString("tr-TR") }) },
                { place: t("story.finaleScene.78"), who: "defne", text: t("story.finaleScene.79") },
                { who: "defne", text: t("story.finaleScene.80") },
                { who: "anlati", text: t("story.finaleScene.81") },
                { who: "anlati", text: t("story.finaleScene.82") },
                senet
                  ? { who: "anlati", text: t("story.finaleScene.83") }
                  : { who: "anlati", text: t("story.finaleScene.84") },
              ],
            },
            {
              key: "kotu_ajan",
              label: t("story.finaleScene.85"),
              beats: [
                { who: "sen", text: t("story.finaleScene.86") },
                { who: "profesor", text: t("story.finaleScene.87") },
                ...(mic ? ([{ who: "anlati", text: t("story.finaleScene.88") }] as Beat[]) : []),
                { place: t("story.finaleScene.89"), who: "anlati", visual: "ev", text: t("story.finaleScene.90") },
                { place: t("story.finaleScene.91p"), who: "anlati", text: t("story.finaleScene.91") },
                { who: "anlati", visual: "ev", text: t("story.finaleScene.92") },
                { who: "anlati", visual: "klinikdis", text: t("story.finaleScene.93") },
              ],
            },
            {
              key: "kotu_kayip",
              label: t("story.finaleScene.94"),
              beats: [
                { who: "anlati", text: t("story.finaleScene.95") },
                ...(hidden
                  ? ([
                      { place: t("story.finaleScene.96"), who: "anlati", text: t("story.finaleScene.97") },
                    ] as Beat[])
                  : ([
                      { place: t("story.finaleScene.98"), who: "nazli", text: t("story.finaleScene.99") },
                      { who: "nazli", text: t("story.finaleScene.100") },
                    ] as Beat[])),
                { who: "anlati", visual: "klinikdis", text: t("story.finaleScene.101") },
              ],
            },
          ],
        },
      },
    ],
  };
}

export const ENDINGS: Record<string, { title: string; kind: "iyi" | "notr" | "kotu"; text: string }> = {
  iyi: { title: t("story.ENDINGS.1"), kind: "iyi", text: t("story.ENDINGS.2") },
  notr: { title: t("story.ENDINGS.3"), kind: "notr", text: t("story.ENDINGS.4") },
  kotu_ajan: { title: t("story.ENDINGS.5"), kind: "kotu", text: t("story.ENDINGS.6") },
  kotu_kayip: { title: t("story.ENDINGS.5"), kind: "kotu", text: t("story.ENDINGS.7") },
};

export const FINAL_MESSAGES = [t("story.FINAL_MESSAGES.1"), t("story.FINAL_MESSAGES.2"), t("story.FINAL_MESSAGES.3"), t("story.FINAL_MESSAGES.4")];

export const NAMES: Record<string, string> = {
  suleyman: t("story.NAMES.1"),
  profesor: t("story.NAMES.2"),
  tamer: t("story.NAMES.3"),
  kenan: t("story.NAMES.4"),
  sinan: t("story.NAMES.5"),
  ece: t("story.NAMES.6"),
  anne: t("story.NAMES.7"),
  defne: t("story.NAMES.8"),
  riza: t("story.NAMES.9"),
  polis: t("story.NAMES.10"),
  selim: t("story.NAMES.11"),
  haluk: t("story.NAMES.12"),
  orhan: t("story.NAMES.13"),
  melis: t("story.NAMES.14"),
  nazli: t("story.NAMES.15"),
  nur: t("story.NAMES.16"),
  duru: t("story.NAMES.17"),
  arda: t("story.NAMES.18"),
  ozan: t("story.NAMES.19"),
  bora: t("story.NAMES.20"),
  can: t("story.NAMES.21"),
  kerem: t("story.NAMES.22"),
  leyla: t("story.NAMES.23"),
};

// Adın yanında kim olduğu yazar, isimler akılda kalsın
export const ROLES: Partial<Record<string, string>> = {
  suleyman: t("story.ROLES.1"),
  profesor: t("story.ROLES.2"),
  riza: t("story.ROLES.3"),
  selim: t("story.ROLES.4"),
  haluk: t("story.ROLES.5"),
  orhan: t("story.ROLES.6"),
  melis: t("story.ROLES.7"),
  nazli: t("story.ROLES.8"),
  kerem: t("story.ROLES.9"),
  leyla: t("story.ROLES.10"),
  polis: t("story.ROLES.11"),
  defne: t("story.ROLES.12"),
  ece: t("story.ROLES.13"),
  tamer: t("story.ROLES.14"),
};

// Ağabey'in rolü hikayeyle değişir: Klinik 5'te kurucu üye, finalde "Bana Doktor derler" dedikten sonra Doktor
export function roleOf(who: Beat["who"], sceneId: string, beatsSoFar: Beat[]): string | undefined {
  if (who === "profesor") {
    if (sceneId === "final" && beatsSoFar.some((x) => x.text === t("story.finaleScene.55"))) return t("story.ROLES.doktor");
    if (sceneId === "k5" || sceneId === "final") return t("story.ROLES.kurucu");
  }
  return ROLES[who];
}

// Görseli olmayan anlatı ekranında üst kısım boş kalmasın: yere ve metne göre uygun görsel
// konuşanların arkasındaki yer: sahnenin geçtiği yer (Türkçe aslına bakılır). Yer belli değilse ya da telefonsa yok.
export type SceneBd =
  | "arkasoda" | "loca" | "bortie" | "klinik"
  | "annev" | "annevGun" | "evin" | "karakol"
  | "sokakBebek" | "sokakNis" | "arkakapi"
  | "bar" | "otopark" | "sahilSafak" | "taksi"
  | "ofis" | "ustkat" | "otel" | "yol";

export function backdropFor(place: string): SceneBd | null {
  const p = srcText(place).toLocaleLowerCase("tr-TR");
  if (!p || p.startsWith("telefon") || p.includes("gizli numara")) return null;
  if (p.includes("otopark")) return "otopark";
  if (p.includes("taksi")) return "taksi";
  if (p.includes("edirne")) return "yol";
  if (p.includes("sahil yolu")) return "sahilSafak";
  if (p.includes("sahil")) return "loca";
  if (p.includes("arka kapı")) return "arkakapi";
  if (p.includes("arka sokak")) return p.includes("nişantaşı") ? "sokakNis" : "sokakBebek";
  if (p.includes("otel")) return "otel";
  if (p.includes("üst kat")) return "ustkat";
  if (p.includes("ofis")) return "ofis";
  if (/(^|, )bar(,|$)/.test(p)) return "bar";
  if (p.includes("karakol")) return "karakol";
  if (p.includes("kadıköy") && p.includes("evin")) return "evin";
  if (p.includes("moda, ev")) return /öğle|pazar|ertesi gün/.test(p) ? "annevGun" : "annev";
  if (p.includes("arka soda") || p.includes("moda")) return "arkasoda";
  if (p.includes("loca") || p.includes("bebek")) return "loca";
  if (p.includes("bortie") || p.includes("maslak")) return "bortie";
  if (p.includes("klinik") || p.includes("nişantaşı")) return "klinik";
  return null;
}

export function sceneVisualFor(place: string, text: string): Visual {
  // dil ne olursa olsun Türkçe aslına bakılır
  const p = srcText(place).toLocaleLowerCase("tr-TR");
  const src = srcText(text);
  const lt = src.toLocaleLowerCase("tr-TR");
  if (p.includes("gizli numara")) return "gorusme";
  if (/mesaj/.test(lt) && /"/.test(src)) return "mesaj";
  if (p.startsWith("telefon") || /telefon(un|a)? (çaldı|titredi)|gizli numara|aradı/.test(lt)) return "arama";
  if (p.includes("otopark")) return "otopark";
  if (p.includes("taksi") || p.includes("yolu")) return p.includes("sahil") ? "sahil" : "taksi";
  if (p.includes("sahil")) return "sahil";
  if (p.includes("arka sokak") || p.includes("sokak")) return "sokak";
  if (p.includes("arka kapı")) return "arkakapi";
  if (p.includes("edirne")) return "taksi";
  if (p.includes("otel")) return "ev";
  if (p.includes("ofis") || p.includes("üst kat")) return "ofis";
  if (/(^|, )bar(,|$)/.test(p)) return "bar";
  if (p.includes("ev")) return "ev";
  if (p.includes("gün sonra")) return "takvim";
  if (p.includes("arka soda")) return "arkasoda";
  if (p.includes("loca") || p.includes("bebek")) return "locadis";
  if (p.includes("bortie") || p.includes("maslak")) return "bortiedis";
  if (p.includes("klinik") || p.includes("nişantaşı")) return "klinikdis";
  return "sokak";
}
