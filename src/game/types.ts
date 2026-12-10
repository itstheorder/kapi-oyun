export type Gender = "k" | "e";

export type HairStyle =
  | "kisa" | "kazinmis" | "uzun" | "topuz" | "kivircik" | "dazlak"
  | "ibik" | "atkuyrugu" | "kesik" | "yanayatik" | "afro"
  // erkek: kabarık (yukarı taranmış), orta ayrık, açılmış (yanlar kalmış, yaşlı), erkek topuzu
  | "kabarik" | "ortaayrik" | "acilmis" | "erkektopuz"
  // erkek: geriye taranmış, kirpi, yandan ayrık
  | "geritarama" | "kirpi" | "yanayrik"
  // kadın: kâküllü uzun, dalgalı uzun, yandan örgü, kısa (pixie)
  | "kakul" | "dalgali" | "orgu" | "pixie"
  // kadın: uzun kıvırcık, yana taranmış uzun
  | "kivircikuzun" | "yantaraf";
export type Outfit = "tisort" | "gomlek" | "ceket" | "kapusonlu" | "elbise" | "deri" | "triko";
export type Eyes = "normal" | "uykulu" | "iri" | "kisik";
export type Mouth = "gulus" | "duz" | "sirit" | "acik" | "asik";
export type Facial = "yok" | "biyik" | "sakal" | "kirli" | "kecisakal" | "kisasakal" | "palabiyik" | "cenesakal" | "vandyke" | "favori" | "uzunsakal";

export interface Look {
  gender: Gender;
  skin: string;
  head: number; // 0-3 kafa biçimi
  hair: HairStyle;
  hairColor: string;
  eyes: Eyes;
  brows: number; // 0-3
  nose: number; // 0-4
  mouth: Mouth;
  facial: Facial;
  outfit: Outfit;
  outfitColor: string;
  glasses: boolean;
  cap: boolean;
  earrings: boolean;
  chain: boolean;
  makeup: boolean;
  lip: string;
  old: boolean;
  young: boolean; // sivilce, ufak yüz
  drunk: boolean;
  gray?: boolean; // sakalda hafif kırlar
  shades?: boolean; // güneş gözlüğü
  plain?: boolean; // desensiz, ciddi kıyafet (polis gibi)
  // kalabalık çeşitliliği (kayıtta yok, görünüşten türetilir): çil, ben (1-3 yer), piercing (1 burun taşı, 2 burun halkası, 3 kaş halkası), boyunda dövme (1-3)
  freckles?: boolean;
  mole?: number;
  piercing?: number;
  tattoo?: number;
}

// Klinik üye kartı: kartın sahibi, fotoğrafı ve geçerlilik tarihi
export interface MemberCard {
  name: string;
  photo: Look;
  no: string;
  untilM: number;
  untilY: number;
  founder?: boolean; // kurucu üye
}

export interface IdCard {
  name: string;
  birth: string; // GG.AA.YYYY
  birthYear: number;
  birthMonth: number;
  idNo: string;
  photo: Look;
}

export interface Person {
  key: string;
  name: string;
  age: number;
  look: Look;
  card: IdCard | null; // null = kimliksiz
  fakeId: boolean; // kart başkasına ait
  drunk: boolean;
  blacklisted: boolean;
  items: string[]; // üst aramada çıkanlar
  weapon: boolean;
  spend: number;
  vibe: number;
  regular?: string;
  tip?: number;
  forged?: boolean; // fotoğraf tutan ama doğum tarihi sahte kimlik (UV ile anlaşılır)
  ticket?: { name: string; no: string } | null; // bilet gecelerinde: null = bileti yok
  member?: MemberCard | null; // Klinik: üye kartı; null = kartı yok
  clueOn?: DocClue; // belgede fark edilirse deftere düşen ipucu
  leaves?: string; // içeri alınırken bu cümleyle vazgeçip gider (ret sayılmaz)
  title?: string; // balonda adın yanında görünen ünvan (ör. Futbolcu)
  mem?: string; // müdavim hafızası anahtarı (regular yoksa): kapıdaki karar kayda yazılır
}

// Karar sonrası tek satır: say ise o kişi söyler, değilse kapı notu; beat: deftere düşen an
export interface AfterLine { text: string; say?: boolean; beat?: [string, string] }

// Belgede basılı tutularak işaretlenen alan. Doğru alan işaretlenirse ipucu deftere yazılır.
export interface DocClue {
  field: "name" | "birth" | "ticket" | "member" | "item";
  clue: string;
  item?: string; // field "item" ise hangi eşya
}

export interface Party {
  id: string;
  members: Person[];
  lines: string[];
  story?: string; // hikaye olayı anahtarı
  coach?: string; // Süleyman'ın ipucu
  coachElse?: { who: string; text: string }; // Süleyman kapıda değilse aynı sözü başkası söyler (CAST anahtarı)
  mustRead?: boolean; // kritik karakter: diyalog bitmeden karar verilemez
  bond?: { key: string; line: string }; // bu kişi, gruptan biri alınmazsa o da girmez
  vip?: boolean; // kurallar işlemez, bekletmenin bedeli ağır
  listed?: boolean; // rezervasyon listesinde
  claim?: boolean; // listede olduğunu iddia ediyor
  bribe?: { key: string; amount: number; late?: string }; // rüşvet teklif eden kişi ve miktar; late: parayı ancak geri çevrilince bu cümleyle uzatır
  comeback?: Party; // geri çevrilirse birkaç misafir sonra bu haliyle tekrar gelir
  speaker?: string; // konuşan kişi; kalabalık grupta ortada durur, balon onun üstünde
  lineBy?: (string | undefined)[]; // satır satır konuşan kişi (yoksa speaker)
  visit?: string; // sadece uğrayan: hangi karar verilirse verilsin girmez, sayılmaz; giderken bu cümleyi söyler
  after?: { key: string; in?: AfterLine; out?: AfterLine }; // key'deki kişi alınınca in, alınmayınca out
  beats?: [string, string][]; // NPC yolunda bu anlar görüldü: [kişi, an] deftere düşer
}

export interface BlackEntry {
  name: string;
  reason: string;
  look: Look;
}

export type VenueKey = "arkasoda" | "loca" | "bortie" | "klinik";

export interface Features {
  group: boolean;
  search: boolean;
  blacklist: boolean;
  maleRule: boolean;
  dress?: boolean; // kapüşonlu ve tişört yok
  list?: boolean; // 01:00 sonrası sadece rezervasyon listesi
  ticket?: boolean; // konser gecesi: biletteki isim kimlikle aynı olmalı
  member?: boolean; // Klinik: herkesin kendi, süresi geçmemiş üye kartı olmalı
  minAge?: number; // varsayılan 18
  noCap?: boolean; // tek gecelik kural: şapkayla girilmez
}

export interface NightConfig {
  n: number;
  venue: VenueKey;
  title: string;
  dateLabel: string;
  stamp: string;
  extra?: boolean;
  capacity: number;
  rules: string[];
  features: Features;
  blacklist: BlackEntry[];
  guestList: { name: string; count: number; clue?: string }[];
  parties: Party[];
  wage: number;
  noMentor?: boolean; // Süleyman kapıda yok
  bribeCatch?: number; // rüşvette görülme ihtimali (varsayılanı mekan belirler)
  mentor?: "suleyman" | "leyla"; // kapıda ipucu veren kişi
  listFrom?: number; // rezervasyon listesinin başladığı an, 23:00'ten sonra dakika (varsayılan 120: 01:00)
  patience?: boolean; // sıra sabrı: misafir uzun bekletilirse itibar düşer
  special?: string; // bu geceye özel kural (kurallarda en üstte, Süleyman gece başında söyler)
  mood?: string; // gecenin havası: gece kartında tek satır, kural değişmez
  moment?: { at: number; text: string; beat?: [string, string] }; // kapı önü anı: bu sıradaki misafirden sonra kısa not
}

export interface Violation {
  code: string;
  text: string;
  money: number; // kasadan düşen
  rep: number;
  risk: number;
  who?: string;
}

export interface Reward {
  code: string;
  text: string;
  money: number; // ciroya eklenen
  tip: number; // cebe giren
}

export interface Decision {
  party: Party;
  admitted: Person[];
  rejected: Person[];
  searched: boolean;
}

export interface NightResult {
  n: number;
  revenue: number;
  tips: number;
  wage: number;
  violations: Violation[];
  repDelta: number;
  risk: number;
  admittedCount: number;
  women: number;
  men: number;
  rejectedProfesor: boolean;
  balanceBonus: number;
  wrong: number;
  missed: number;
  rewards: Reward[];
  risky: number;
  incidents: number;
  bribes: number;
  bribesCaught: number;
  advanceCut?: number; // Kerem'in avansından bu gece yevmiyeden kesilen
}
