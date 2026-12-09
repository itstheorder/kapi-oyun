import { describe, test, expect } from "vitest";
import { buildNight, DOC_CLUES } from "../nights";
import { issuesOf } from "../rules";
import { ENTRIES } from "../notebook";
import { trustOf, afterBortie1, afterKlinik3, afterKlinik4, afterLoca2, klinikIntro } from "../story";

const people = (c: ReturnType<typeof buildNight>) => c.parties.flatMap((p) => p.members);

describe("belge ipuçları", () => {
  test("her ipucu doğru gecede bir kez yer alır", () => {
    const a5 = buildNight("arkasoda", 5, "Emir");
    const tel = people(a5).filter((m) => m.clueOn?.clue === "ip_telefon");
    expect(tel).toHaveLength(1);
    expect(tel[0].items).toContain(tel[0].clueOn!.item);

    const l4 = buildNight("loca", 4, "Emir");
    expect(l4.guestList.filter((g) => g.clue === "ip_bayrak")).toHaveLength(1);

    const b2 = buildNight("bortie", 2, "Emir");
    const girl = people(b2).filter((m) => m.clueOn?.clue === "ip_aksel");
    expect(girl).toHaveLength(1);
    expect(girl[0].ticket?.name).toBe("Deniz Aksel");
    // bileti başkasının: kurala göre reddedilir
    expect(issuesOf(girl[0], b2).length).toBeGreaterThan(0);

    const k2 = buildNight("klinik", 2, "Emir");
    const selim = people(k2).filter((m) => m.clueOn?.clue === "ip_selim");
    expect(selim).toHaveLength(1);
    expect(selim[0].member?.founder).toBe(true);
    // geçerli kurucu kartı: içeri alınabilir
    expect(issuesOf(selim[0], k2).filter((x) => x === "uye")).toHaveLength(0);
  });

  test("yeni ipuçları: kalem, Leyla Önal, doğum günü, Can Erdoğan", () => {
    const b1 = buildNight("bortie", 1, "Emir");
    const ag = people(b1).filter((m) => m.clueOn?.clue === "ip_dolma");
    expect(ag).toHaveLength(1);
    expect(ag[0].name).toBe("Öner Tüter");
    expect(ag[0].items).toContain(ag[0].clueOn!.item);

    const b4 = buildNight("bortie", 4, "Emir");
    const ley = people(b4).filter((m) => m.clueOn?.clue === "ip_onal");
    expect(ley).toHaveLength(1);
    // temiz misafir: kurala göre alınır
    const lp = b4.parties.find((p) => p.members.includes(ley[0]))!;
    for (const m of lp.members) expect(issuesOf(m, b4)).toHaveLength(0);

    const k3 = buildNight("klinik", 3, "Emir");
    const d = people(k3).filter((m) => m.clueOn?.clue === "ip_dogum");
    expect(d).toHaveLength(1);
    expect(d[0].card?.birth.startsWith("29.10.")).toBe(true);

    const k4 = buildNight("klinik", 4, "Emir");
    const can = people(k4).filter((m) => m.clueOn?.clue === "ip_erdogan");
    expect(can).toHaveLength(1);
    expect(can[0].card?.name).toBe("Can Erdoğan");
    // kimliği var ama üye kartı yok: kurala göre girmez
    expect(issuesOf(can[0], k4)).toEqual(["uye"]);
    // Ağabey'in kurucu kartı rastgele kartla ezilmez
    expect(people(k4).find((m) => m.name === "Öner Tüter")?.member?.no).toBe("K-0001");
  });

  test("yeni ipuçlarının sahne karşılıkları", () => {
    expect(klinikIntro("Emir", { onal: "gordu" }).beats.length).toBe(klinikIntro("Emir").beats.length + 1);
    expect(afterKlinik3({ dogum: "gordu" }).beats.length).toBe(afterKlinik3({}).beats.length + 2);
    expect(afterKlinik4({ iyilik: "evet", kalem: "gordu" }).beats.length).toBe(afterKlinik4({ iyilik: "evet" }).beats.length + 1);
    expect(afterKlinik4({ erdogan: "gordu" }).beats.length).toBe(afterKlinik4({}).beats.length + 2);
    const ctx = { bribeTotal: 0 } as Parameters<typeof trustOf>[1];
    expect(trustOf({ erdogan: "gordu" }, ctx).plus.length).toBe(trustOf({}, ctx).plus.length + 1);
  });

  test("ekstra vardiyada ipucu yok", () => {
    const x = buildNight("loca", 4, "Emir", 1);
    expect(x.guestList.some((g) => g.clue)).toBe(false);
    expect(people(x).some((m) => m.clueOn)).toBe(false);
  });

  test("her ipucunun defter girdisi var", () => {
    for (const id of Object.keys(DOC_CLUES)) expect(ENTRIES.some((e) => e.id === id)).toBe(true);
  });

  test("bayraklar sahnelere ve güvene yansır", () => {
    expect(afterBortie1({ bayrak: "gordu" }).beats.length).toBeGreaterThan(afterBortie1({}).beats.length);
    expect(afterKlinik3({ aksel: "gordu" }).beats.length).toBeGreaterThan(afterKlinik3({}).beats.length);
    expect(afterKlinik4({ selim: "gordu" }).beats.length).toBeGreaterThan(afterKlinik4({}).beats.length);
    expect(afterLoca2("Emir", { telefon: "gordu" }).beats.length).toBeGreaterThan(afterLoca2("Emir", {}).beats.length);
    const ctx = { bribeTotal: 0 } as Parameters<typeof trustOf>[1];
    expect(trustOf({ selim: "gordu" }, ctx).plus.length).toBe(trustOf({}, ctx).plus.length + 1);
  });

  test("Klinik'in ünlü misafirleri kurallara uyar, kalabalık sayısı aynı kalır", () => {
    const names = ["Hakan Ünal", "Ajda ", "Ali "];
    for (let n = 1; n <= 6; n++) {
      const c = buildNight("klinik", n, "Emir");
      const vip = c.parties.find((p) => names.some((x) => p.members[0]?.name.startsWith(x)));
      expect(vip).toBeTruthy();
      for (const m of vip!.members) expect(issuesOf(m, c)).toHaveLength(0);
      expect(c.parties).toHaveLength(buildNight("klinik", n, "Emir", 0).parties.length);
    }
  });

  test("sohbetçi misafirler: Murat Kaya (Klinik 2) ve Ayhan Vural (Bortie 2) kurallara uyar, kalabalık sayısı aynı kalır", () => {
    for (const [v, n, who, len] of [["klinik", 2, "Murat Kaya", 6], ["bortie", 2, "Ayhan Vural", 14]] as const) {
      const c = buildNight(v, n, "Emir");
      const p = c.parties.find((x) => x.members[0]?.name === who);
      expect(p).toBeTruthy();
      expect(p!.lines).toHaveLength(len);
      expect(p!.mustRead).toBe(true);
      for (const m of p!.members) expect(issuesOf(m, c)).toHaveLength(0);
    }
    expect(buildNight("bortie", 2, "Emir").parties.find((x) => x.members[0]?.name === "Ayhan Vural")!.coach).toContain("Ayhan");
  });
});
