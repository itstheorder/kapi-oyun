import { memo, useId } from "react";
import type { Look } from "../game/types";
import { shade, mix, lighten } from "./avatar/color";
import { wear, lookHash, type Box } from "./avatar/wear";
import { accessories } from "./avatar/acc";

// Karakter çizimi: "Sıcak ve tuhaf" (ince sıcak kahverengi kontur, her kafa ayrı biçim, beyaz yuvarlak gözler,
// yumuşak burun), "Desenli" kıyafet, "Çeşitli" aksesuar. Aynı Look her yerde (sahne, kimlik fotoğrafı, defter) aynı çizilir.
// Figür 0.9 küçültülüp göğüs kadraja alınıyor ki kıyafet tipi (kapı kuralları) okunsun.

const LN = "#3b2420";
const FIG = "translate(100 2) scale(0.9) translate(-100 0)";
const hairC = (l: Look) => (l.old ? "#cfcac2" : l.hairColor);
const browC = (l: Look) => (l.old ? "#9a958e" : shade(l.hairColor, 0.8));

// Kafa tipleri ve sınır kutuları; saçlar 50..150 / üst 34 kutusuna çizilip her kafaya oturtuluyor.
const HEADS: { d: string; b: Box }[] = [
  { d: "M100,34 C140,34 150,70 150,104 C150,140 128,162 100,162 C72,162 50,140 50,104 C50,70 60,34 100,34 Z", b: { x0: 50, x1: 150, top: 34, bot: 162 } },
  { d: "M100,44 C146,44 160,74 158,108 C156,144 132,158 100,158 C68,158 44,144 42,108 C40,74 54,44 100,44 Z", b: { x0: 42, x1: 158, top: 44, bot: 158 } },
  { d: "M100,30 C134,30 144,62 142,100 C140,138 120,170 100,172 C80,170 60,138 58,100 C56,62 66,30 100,30 Z", b: { x0: 58, x1: 142, top: 30, bot: 172 } },
  { d: "M100,38 C136,38 152,56 152,92 L150,132 C148,152 130,162 100,162 C70,162 52,152 50,132 L48,92 C48,56 64,38 100,38 Z", b: { x0: 48, x1: 152, top: 38, bot: 162 } },
];
const fitT = (b: Box) => `translate(100 ${b.top - 34}) scale(${(b.x1 - b.x0) / 100} 1) translate(-100 0)`;
const FRONT: Record<string, string> = {
  kisa: "M47,94 C42,58 58,28 100,26 C146,26 158,58 153,94 C148,72 140,62 128,58 C120,68 100,66 92,56 C82,64 66,62 58,72 C52,78 49,86 47,94 Z",
  kazinmis: "M52,80 C54,48 72,34 100,32 C132,32 148,48 150,80 C138,58 120,52 100,52 C80,52 62,58 52,80 Z",
  uzun: "M45,108 C40,52 64,24 100,24 C140,24 162,52 155,108 C152,76 134,54 106,50 C96,64 72,70 58,78 C52,86 48,96 45,108 Z",
  topuz: "M49,88 C47,50 66,30 100,30 C134,30 153,50 151,88 C142,62 122,50 100,52 C78,50 58,62 49,88 Z",
  kesik: "M44,116 C40,50 64,26 100,26 C136,26 160,50 156,116 L148,116 C148,94 146,84 140,78 C128,74 120,80 110,76 C100,80 88,74 78,78 C66,74 56,80 52,90 L52,116 Z",
  yanayatik: "M47,92 C43,48 70,24 110,26 C148,30 160,62 153,92 C148,68 136,54 116,52 C94,50 74,58 62,66 C54,72 50,82 47,92 Z",
  afro: "M50,82 C50,42 72,28 100,28 C128,28 150,42 150,82 C136,66 118,62 100,62 C82,62 64,66 50,82 Z",
  kivircik: "M48,88 C40,74 46,58 56,54 C52,40 66,30 78,34 C82,22 98,20 106,28 C116,18 134,24 134,36 C148,36 156,50 150,62 C158,70 156,82 152,88 C146,74 136,66 124,66 C116,74 102,72 96,64 C86,72 72,70 64,64 C56,70 52,78 48,88 Z",
  ibik: "M86,48 C82,26 88,6 104,-6 C100,10 110,18 118,22 C122,32 118,42 114,50 C104,46 94,46 86,48 Z",
  kabarik: "M48,92 C44,64 50,42 66,32 C78,16 104,8 128,16 C144,22 154,40 154,64 C154,74 153,84 152,92 C146,72 136,62 124,58 C110,54 86,54 72,58 C60,64 52,76 48,92 Z",
  ortaayrik: "M46,104 C40,56 64,26 100,26 C136,26 160,56 154,104 C150,80 140,66 124,60 C114,58 106,62 100,72 C94,62 86,58 76,60 C60,66 50,80 46,104 Z",
  acilmis: "M47,104 C44,84 46,68 52,58 C55,56 58,58 59,62 C55,72 55,88 57,104 Z M153,104 C156,84 154,68 148,58 C145,56 142,58 141,62 C145,72 145,88 143,104 Z",
  kakul: "M44,108 C40,50 64,24 100,24 C136,24 160,50 156,108 L148,108 C148,90 147,80 143,72 C128,76 72,76 57,72 C53,80 52,90 52,108 Z",
  pixie: "M46,96 C40,54 64,28 100,28 C138,28 158,52 154,92 C148,70 136,58 118,56 C102,64 82,70 62,72 C55,78 50,86 46,96 Z",
  geritarama: "M47,94 C43,52 64,24 100,24 C136,24 157,52 153,94 C151,78 149,64 142,52 C134,46 118,46 100,52 C82,46 66,46 58,52 C51,64 49,78 47,94 Z",
  kirpi: "M48,90 C46,72 50,60 56,52 Q52,44 54,36 Q60,42 66,42 Q64,32 70,26 Q74,34 80,36 Q80,26 88,20 Q90,30 95,32 Q98,22 106,18 Q106,28 110,32 Q116,24 124,24 Q120,32 122,38 Q130,34 138,36 Q134,42 136,48 Q144,48 148,52 Q146,56 146,60 C152,68 154,78 152,90 C146,72 136,62 124,60 C108,58 92,58 76,60 C64,62 54,72 48,90 Z",
  yanayrik: "M47,96 C42,56 62,28 100,28 C140,28 158,56 153,96 C150,74 142,62 130,58 C112,54 94,58 80,54 C76,62 66,66 58,70 C52,78 49,86 47,96 Z",
  kivircikuzun: "M44,110 C36,96 42,84 46,78 C38,64 46,48 58,46 C58,32 72,24 84,28 C90,18 108,18 114,26 C126,20 142,28 142,40 C156,44 160,60 154,72 C162,82 160,98 156,110 L148,110 C150,96 146,84 140,76 C132,80 124,76 120,70 C110,78 98,76 92,70 C84,78 72,78 66,72 C58,78 54,88 52,110 Z",
  yantaraf: "M44,108 C40,50 64,24 100,24 C136,24 160,50 156,108 L148,108 C148,88 146,76 140,68 C124,62 100,62 80,72 C68,78 58,88 52,108 Z",
};
FRONT.atkuyrugu = FRONT.topuz;
FRONT.erkektopuz = FRONT.topuz;
FRONT.orgu = FRONT.topuz;
FRONT.dalgali = FRONT.uzun;
const BACK: Record<string, string> = {
  uzun: "M40,100 C34,48 62,22 100,22 C140,22 166,48 160,100 L166,204 C150,212 122,206 100,210 C78,206 50,212 34,204 Z",
  kesik: "M42,96 C38,46 64,24 100,24 C136,24 162,46 158,96 L160,146 C146,154 124,148 100,152 C76,148 54,154 40,146 Z",
  afro: "M100,6 C150,4 176,34 176,74 C178,112 150,130 100,130 C50,130 22,112 24,74 C24,34 50,4 100,6 Z",
  atkuyrugu: "M140,52 C176,62 186,112 170,156 C164,170 150,178 146,172 C160,140 158,98 132,72 Z",
  dalgali: "M40,100 C34,48 62,22 100,22 C140,22 166,48 160,100 C170,120 154,136 166,156 C176,176 158,192 166,210 C150,216 122,210 100,214 C78,210 50,216 34,210 C42,192 24,176 34,156 C46,136 30,120 40,100 Z",
  orgu: "M134,92 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 M138,108 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 M134,124 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 M138,140 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 M134,156 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 M138,172 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0",
};
BACK.kakul = BACK.uzun;
BACK.yantaraf = BACK.uzun;
BACK.kivircikuzun = "M38,100 C28,84 34,62 46,52 C44,30 70,14 100,16 C130,14 156,30 154,52 C166,62 172,84 162,100 C172,114 164,128 170,142 C178,158 166,172 172,186 C176,200 160,212 148,208 C134,216 118,210 100,214 C82,210 66,216 52,208 C40,212 24,200 28,186 C34,172 22,158 30,142 C36,128 28,114 38,100 Z";
// ön saçın kaşların üstünde (sol kaş x 80-98, sağ kaş 102-120) indiği en alt nokta, kafa türüne göre (FRONT yollarından hesaplandı).
// Kaş saçın altına yarım girip karışmasın: kaş ya saçın altında açıkta kalır ya da tümüyle saçın altında gizlenir.
const BANG: Record<string, number[][]> = { kisa: [[61,65],[71,75],[58,61],[65,69]], kazinmis: [[54,54],[64,64],[52,52],[58,58]], uzun: [[68,54],[76,64],[65,51],[72,58]], topuz: [[54,54],[63,63],[52,52],[58,58]], kesik: [[77,77],[87,87],[74,73],[81,81]], yanayatik: [[57,52],[66,62],[54,49],[61,56]], afro: [[64,64],[73,73],[61,61],[68,68]], kivircik: [[69,71],[79,81],[65,67],[73,75]], ibik: [[48,50],[58,60],[44,46],[52,54]], kabarik: [[56,57],[66,66],[53,54],[60,61]], ortaayrik: [[69,69],[79,79],[64,64],[73,73]], kakul: [[75,75],[85,85],[71,71],[79,79]], pixie: [[69,63],[79,73],[66,59],[73,67]], geritarama: [[51,51],[61,61],[47,47],[55,55]], kirpi: [[59,59],[69,69],[56,56],[63,63]], yanayrik: [[56,56],[66,66],[55,53],[60,60]], kivircikuzun: [[76,75],[85,85],[72,71],[80,79]], yantaraf: [[72,65],[81,75],[70,61],[75,69]] };
// gözlük camlarının üstünde (x 76-124) ön saçın en alt noktası; gözlüklüde saç çerçeveye binmesin diye ön saç bu kadar kaldırılır
const LBANG: Record<string, number[]> = { kisa: [65,75,61,69], kazinmis: [56,65,54,60], uzun: [69,78,67,73], topuz: [56,64,54,59], kesik: [78,87,74,82], yanayatik: [59,67,56,62], afro: [65,74,62,69], kivircik: [71,81,67,75], ibik: [50,60,46,54], kabarik: [58,67,56,62], ortaayrik: [72,82,68,76], kakul: [75,85,71,79], pixie: [70,79,67,74], geritarama: [52,62,48,56], kirpi: [60,70,57,64], yanayrik: [59,67,59,62], kivircikuzun: [76,86,73,80], yantaraf: [74,82,73,77] };
// ön saçın yanda bittiği yükseklik (saç kutusunda): favori buradan kulağın ortasına iner
const SIDE: Record<string, number> = { geritarama: 94, kirpi: 90, yanayrik: 96, kisa: 94, kazinmis: 80, ibik: 80, yanayatik: 92, kivircik: 88, afro: 82, kabarik: 92, ortaayrik: 104, acilmis: 104, erkektopuz: 88 };

function Avatar({ look, className, style, face }: { look: Look; className?: string; style?: React.CSSProperties; face?: boolean }) {
  const l = look;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const H = HEADS[l.head % 4];
  const b = H.b;
  const fit = fitT(b);
  // şapkanın altından çıkan arka saçın üst kenarı (yanlarda omza doğru iner), konturu da bu çizgiden geçer
  const capEdge = `C${b.x0 - 30},${b.top + 52} ${b.x0 - 16},${b.top + 35} ${b.x0 - 2},${b.top + 32} L${b.x1 + 2},${b.top + 32} C${b.x1 + 16},${b.top + 35} ${b.x1 + 30},${b.top + 52} ${b.x1 + 40},${b.top + 84}`;
  const sx = (b.x1 - b.x0) / 100;
  const capLine = (d: string, k: string) => (
    <g transform={fitT(b)}><clipPath id={`ce${id}${k}`}><path d={d} /></clipPath><g clipPath={`url(#ce${id}${k})`}><g transform={`translate(100 0) scale(${1 / sx} 1) translate(-100 ${34 - b.top})`}>
      <path d={`M${b.x0 - 40},${b.top + 84} ${capEdge}`} fill="none" stroke={ln} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
    </g></g></g>
  );
  const ln = LN;
  const o = { stroke: ln, strokeWidth: 2.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const sk = l.skin, sh = mix(sk, "#7a3a5a", 0.22), hc = hairC(l), hsh = mix(hc, "#2a1430", 0.3), hhl = lighten(hc, 0.3);
  const capOver = l.cap && (l.hair === "ibik" || l.hair === "kivircik" || l.hair === "afro");
  const fd = l.hair !== "dazlak" && !capOver ? FRONT[l.hair] : null;
  const bd = BACK[l.hair] && !(l.cap && l.hair === "afro") ? BACK[l.hair] : null;
  const cy = (b.top + b.bot) / 2;
  const ey = cy - 2;
  const ex = [89, 111];
  const big = l.eyes === "iri" ? 1.18 : 1;
  const sleepy = l.eyes === "uykulu" || l.drunk;
  const hidden = l.glasses && l.shades;
  // uzun ve küt saç kulağı örter: küpe saç tutamının alt ucuna kadar saçın altında kalır, yalnız altta kalan kısmı görünür
  const earHid = !!fd && (l.hair === "uzun" || l.hair === "kesik" || l.hair === "kakul" || l.hair === "dalgali" || l.hair === "kivircikuzun" || l.hair === "yantaraf");
  // kulak: kaş hizasının biraz altından burun ucuna. Kulağı örtmeyen saçta ön saç kafa hattının dışında kulağın
  // üstünde kesilir (saç kulağın üstüne oturmasın); erkekte kulağın önünden favori iner.
  const earTop = cy - 12;
  const earClip = !!fd && !earHid;
  // küpeli kişide uzun saç kulağın arkasına alınmış sayılır: kulak saçın önünde çizilir, küpe kulaktan sarkar
  const tucked = earHid && l.earrings;
  const ears = (
    <>
      <g fill={sk} {...o}>
        <path d={`M${b.x0 + 3},${cy - 8} C${b.x0 - 11},${cy - 13} ${b.x0 - 13},${cy + 15} ${b.x0 + 4},${cy + 15}`} />
        <path d={`M${b.x1 - 3},${cy - 8} C${b.x1 + 11},${cy - 13} ${b.x1 + 13},${cy + 15} ${b.x1 - 4},${cy + 15}`} />
      </g>
      <path d={`M${b.x0 - 2},${cy - 3} q-4,6 1,11 M${b.x1 + 2},${cy - 3} q4,6 -1,11`} stroke={ln} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </>
  );
  const side = l.gender === "e" && l.hair !== "dazlak" && SIDE[l.hair] !== undefined ? SIDE[l.hair] + b.top - 34 : null;
  const sbTop = side === null ? 0 : Math.min(cy - 16, side - 3);
  const sbc = hc;

  // ifade çeşitliliği: aynı Look'tan türetilen karakter tikleri (bakış yönü, göz kapağı, kaş biçimi, ağız türü).
  // Kayıtta yok; kimlik fotoğrafında da aynı kişi aynı görünür.
  const eh = lookHash(l, 5);
  const gaze = l.drunk ? [0, 0] : [[0, 0], [-2.2, 0], [2.2, 0], [0, -2], [1.6, 1.4], [0, 0]][eh % 6];
  const pr = (eh >> 3) % 2 ? 3.3 : 2.7;
  const lid = !sleepy && l.eyes !== "kisik" ? (eh >> 4) % 4 : 0; // 1 ağır kapak, 2 gülen alt kapak
  const happy = l.mouth === "gulus" || l.mouth === "sirit";
  const bs = (eh >> 2) % 4; // 0 yay, 1 kalın düz, 2 yüksek kemer, 3 tek kaş kalkık
  const ms = (eh >> 5) % 3;

  const A = accessories(l, { o, ln, b, cy, ex, ey, sleepy: !!sleepy, kisik: l.eyes === "kisik", big, id });
  // gözlükte göz camı doldurur: camın içi gözün beyazı, çerçeve gözün kenarı (ayrı göz konturu yok)
  const gl = l.glasses && !l.shades;
  // gözlüklüde kahkül çerçevenin üst çubuğuna değmesin: ön saç birkaç birim yukarı alınır
  const lift = fd && l.glasses ? Math.max(0, (LBANG[l.hair]?.[l.head % 4] ?? 0) - (ey - 18)) : 0;
  const eyes = ex.map((x, i) => {
    const s = i ? 1 : -1;
    if (l.eyes === "kisik") return <path key={x} d={`M${x - 8},${ey + 1} Q${x},${ey - 5} ${x + 8},${ey + 1}`} {...o} strokeWidth={3} fill="none" />;
    const rx = 8.5 * big, ry = 10 * big;
    const px = x + (l.drunk ? -s * 2 : s * 0.5) + gaze[0];
    return (
      <g key={x}>
        {!gl && <ellipse cx={x} cy={ey} rx={rx} ry={ry} fill="#fffaf0" {...o} strokeWidth={2.2} />}
        <circle cx={px} cy={ey + 1.5 + gaze[1]} r={pr} fill={ln} />
        {lid === 1 && !gl && <path d={`M${x - rx},${ey - ry * 0.25} A${rx},${ry} 0 0,1 ${x + rx},${ey - ry * 0.25} Z`} fill={sk} {...o} strokeWidth={2.2} />}
        {lid === 2 && happy && <path d={`M${x + s * 2 - rx * 0.6},${ey + ry + 5 + (gl ? 4 : 0)} Q${x + s * 2},${ey + ry + 1.5 + (gl ? 4 : 0)} ${x + s * 2 + rx * 0.6},${ey + ry + 5 + (gl ? 4 : 0)}`} stroke={mix(sk, ln, 0.5)} strokeWidth={1.8} fill="none" strokeLinecap="round" />}
        {sleepy && !gl && <path d={`M${x - rx},${ey} A${rx},${ry} 0 0,1 ${x + rx},${ey} Z`} fill={sk} {...o} strokeWidth={2.2} />}
        {/* gözlükte uykulu kapak camın üst yarısını örter */}
        {sleepy && gl && A.lens && <g clipPath={`url(#lz${id})`}><rect x={x - 20} y={ey - 24} width={40} height={24} fill={sk} /><path d={`M${x - 20},${ey} L${x + 20},${ey}`} stroke={ln} strokeWidth={2.2} /></g>}
        {l.makeup && !sleepy && !l.glasses && <path d={`M${x + s * rx * 0.7},${ey - ry * 0.7} l${s * 5},-4 M${x + s * rx},${ey - ry * 0.2} l${s * 6},-2`} {...o} strokeWidth={2.2} fill="none" />}
      </g>
    );
  });
  const bt = [0, -10, 14, -16][l.brows % 4];
  const brows = ex.map((x, i) => {
    // gözlükte kaş çerçevenin üstünde kalsın, çerçeve kaşı kesmesin
    const up = (bs === 2 ? 3 : bs === 3 && i === 1 ? 5 : 0) + (l.glasses ? 4 : 0);
    const arc = bs === 1 ? 1.5 : bs === 2 ? 7 : 4;
    const w = (l.gender === "e" ? 4.4 : 3) + (bs === 1 ? 1.4 : 0);
    const yd = ey - 16 - up;
    const bang = fd ? (BANG[l.hair]?.[l.head % 4]?.[i] ?? 0) - lift : 0;
    const lo = bang + 5.5 + arc / 2 + w / 2;
    const hi = gl ? ey - 16 - w / 2 : ey - (l.eyes === "kisik" ? 6 : 10 * big) - 3 - w / 2;
    if (yd < lo && lo > hi) return null;
    const y0 = Math.max(yd, lo);
    return <path key={x} d={`M${x - 8},${y0} Q${x},${y0 - arc} ${x + 8},${y0}`} stroke={browC(l)} strokeWidth={w} strokeLinecap="round" fill="none" transform={`rotate(${i ? -bt : bt} ${x} ${y0 - 1})`} />;
  });

  // yumuşak burun: yan gölge + ince kanat çizgisi, üst kontur yok
  const v = l.nose % 5;
  const nw = [7, 5, 6, 4.5, 9][v], nt = [ey + 6, ey + 2, ey + 1, ey + 10, ey + 6][v], nb = ey + 24;
  const nose = (
    <g>
      <path d={`M101,${nt} Q${108 + nw * 0.4 + (v === 2 ? 4 : 0)},${nb - 8} ${101 + nw},${nb} L102,${nb} Q103,${nb - 10} 101,${nt} Z`} fill={l.drunk ? "#e2806f" : sh} />
      <path d={`M${100 - nw},${nb - 2} Q${100 - nw - 2},${nb + 3} ${100 - nw * 0.4},${nb + 3} Q100,${nb + 5} ${100 + nw * 0.4},${nb + 3} Q${100 + nw + 2},${nb + 3} ${100 + nw},${nb - 2}`} {...o} strokeWidth={2.2} fill="none" />
    </g>
  );
  const my = nb + 16;
  const lip = l.makeup ? l.lip : ln;
  let mouth: JSX.Element;
  const ml = { stroke: lip, strokeWidth: 2.8, fill: "none", strokeLinecap: "round" as const };
  const cheekBeard = l.facial === "sakal" || l.facial === "uzunsakal" || l.facial === "favori" || l.facial === "kisasakal" || l.facial === "palabiyik";
  const dimple = (x: number, y: number) => cheekBeard ? null : <path d={`M${x},${y - 3} q${x < 100 ? -2 : 2},3 0,6`} stroke={mix(sk, ln, 0.55)} strokeWidth={1.6} fill="none" strokeLinecap="round" />;
  // pala bıyıklı adam ağzı açık durmaz: açık ağız düz, dişli gülüş kapalı gülümseme olur
  const pala = l.facial === "palabiyik";
  const mo = pala && l.mouth === "acik" ? "duz" : l.mouth;
  const mv = pala && l.mouth === "gulus" ? 1 : ms;
  switch (mo) {
    case "gulus":
      if (mv === 1) mouth = <g><path d={`M87,${my - 2} Q100,${my + 10} 113,${my - 2}`} {...ml} />{dimple(85, my - 2)}{dimple(115, my - 2)}</g>;
      else if (mv === 2) mouth = <g><path d={`M86,${my - 4} Q100,${my + 18} 114,${my - 4} Z`} fill="#6a2232" {...o} strokeWidth={2.2} /><path d={`M89,${my - 3} L111,${my - 3} L109,${my + 1} L91,${my + 1} Z`} fill="#fff" /><path d={`M93,${my + 8} Q100,${my + 3} 107,${my + 8} Q100,${my + 12} 93,${my + 8} Z`} fill="#d9606a" /></g>;
      else mouth = <g><path d={`M88,${my - 3} Q100,${my + 13} 112,${my - 3} Z`} fill="#6a2232" {...o} strokeWidth={2.2} /><path d={`M90,${my - 2} L110,${my - 2} L108,${my + 1.5} L92,${my + 1.5} Z`} fill="#fff" /></g>;
      break;
    case "acik":
      if (mv === 1) mouth = <path d={`M90,${my - 2} L110,${my - 2} Q110,${my + 10} 100,${my + 10} Q90,${my + 10} 90,${my - 2} Z`} fill="#6a2232" {...o} strokeWidth={2.2} />;
      else if (mv === 2) mouth = <ellipse cx={101} cy={my + 1} rx={3.6} ry={4} fill="#6a2232" {...o} strokeWidth={2.2} />;
      else mouth = <ellipse cx={100} cy={my + 1} rx={5.5} ry={6} fill="#6a2232" {...o} strokeWidth={2.2} />;
      break;
    case "sirit":
      if (mv === 1) mouth = <path d={`M111,${my} Q99,${my + 5} 88,${my - 5}`} {...ml} />;
      else if (mv === 2) mouth = <g><path d={`M92,${my + 1} Q103,${my + 4} 110,${my - 4}`} {...ml} />{dimple(113, my - 4)}</g>;
      else mouth = <path d={`M89,${my} Q101,${my + 5} 112,${my - 5}`} {...ml} />;
      break;
    case "asik":
      if (mv === 1) mouth = <path d={`M89,${my + 2} Q94,${my - 2} 100,${my + 1} Q106,${my + 4} 111,${my}`} {...ml} />;
      else if (mv === 2) mouth = <g><path d={`M90,${my + 4} Q100,${my - 4} 110,${my + 4}`} {...ml} /><path d={`M95,${my + 7} Q100,${my + 5} 105,${my + 7}`} stroke={mix(sk, ln, 0.5)} strokeWidth={1.6} fill="none" strokeLinecap="round" /></g>;
      else mouth = <path d={`M90,${my + 3} Q100,${my - 3} 110,${my + 3}`} {...ml} />;
      break;
    default:
      if (l.makeup) mouth = <path d={`M90,${my} Q95,${my - 4} 100,${my - 1.5} Q105,${my - 4} 110,${my} Q100,${my + 7} 90,${my} Z`} fill={l.lip} {...o} strokeWidth={1.8} />;
      else if (mv === 1) mouth = <path d={`M90,${my + 2} Q100,${my - 1} 110,${my + 2}`} {...ml} />;
      else if (mv === 2) mouth = <path d={`M94,${my} L107,${my - 1}`} {...ml} />;
      else mouth = <path d={`M91,${my} Q100,${my + 2} 109,${my}`} {...ml} />;
  }

  // bıyık varsa ağız bıyığın altına oturur: biraz aşağı iner ve bıyığın (pala bıyıkta iki ucun arası) genişliğine daralır,
  // bıyık üst dudağın üstüne düşer (ağızdan sonra çizilir)
  const stK = l.facial === "biyik" || l.facial === "sakal" || l.facial === "uzunsakal" || l.facial === "favori" ? "kalin" : l.facial === "kisasakal" || l.facial === "vandyke" ? "ince" : l.facial === "palabiyik" ? "pala" : null;
  const mdy = stK === "kalin" || stK === "pala" ? 2 : stK === "ince" ? 1.5 : 0;
  const msx = stK === "kalin" ? 0.9 : stK === "ince" ? 0.94 : stK === "pala" ? 0.68 : 1;
  if (stK) mouth = <g transform={`translate(100 ${my + mdy}) scale(${msx} 1) translate(-100 ${-my})`}>{mouth}</g>;
  const fhc = l.old ? "#cfcac2" : hc;
  const stache = <path d={`M86,${my - 5} C90,${my - 12} 97,${my - 10} 100,${my - 7} C103,${my - 10} 110,${my - 12} 114,${my - 5} C108,${my - 3} 104,${my - 4} 100,${my - 5} C96,${my - 4} 92,${my - 3} 86,${my - 5} Z`} fill={fhc} {...o} strokeWidth={2} />;
  // sakal sınırı: favoriden (kulak hizası) yanağa yumuşak bir eğriyle iner, bıyığın uçlarından ağzın altını dolanır.
  // Yanakta yatay keskin bir başlangıç çizgisi yok.
  const mU = `C84,${my + 8} 92,${my + 12} 100,${my + 12} C108,${my + 12} 116,${my + 8} 114,${my - 3}`;
  const beardTop = `M-10,${cy - 14} L${b.x0 + 2},${cy - 12} Q${b.x0 + 8},${cy - 6} ${b.x0 + 8},${cy + 4} C${b.x0 + 9},${my - 6} 76,${my - 7} 86,${my - 3} ${mU} C124,${my - 7} ${b.x1 - 9},${my - 6} ${b.x1 - 8},${cy + 4} Q${b.x1 - 8},${cy - 6} ${b.x1 - 2},${cy - 12} L210,${cy - 14}`;
  const beardFill = `${beardTop} L210,260 L-10,260 Z`;
  // yanak sınırı boyunca kıl uçları: eğriden örnek noktalar, her noktada yüze doğru küçük sivri tutam
  const tufts = !(l.facial === "sakal" || l.facial === "kirli" || l.facial === "kisasakal" || l.facial === "favori" || l.facial === "uzunsakal") ? "" : (() => {
    const q = (t: number, a: number[], c: number[], e: number[]) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * e[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * e[1]];
    const cu = (t: number, a: number[], c1: number[], c2: number[], e: number[]) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * e[k]); };
    const p0 = [b.x0 + 2, cy - 12], c0 = [b.x0 + 8, cy - 6], p1 = [b.x0 + 8, cy + 4], c1 = [b.x0 + 9, my - 6], c2 = [76, my - 7], p2 = [86, my - 3];
    const pts: number[][] = [];
    for (let i = 1; i <= 3; i++) pts.push(q(i / 4, p0, c0, p1));
    for (let i = 0; i <= 6; i++) pts.push(cu(i / 7.5, p1, c1, c2, p2));
    let d = "";
    pts.forEach((p, i) => {
      const nx = pts[Math.min(i + 1, pts.length - 1)], pv = pts[Math.max(i - 1, 0)];
      let tx = nx[0] - pv[0], ty = nx[1] - pv[1];
      const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
      const nX = ty, nY = -tx; // yüze doğru
      const h = 1.8 + ((i * 7) % 3) * 0.6;
      for (const s of [1, -1]) {
        const X = (x: number) => (s > 0 ? x : 200 - x);
        const bx = p[0] - nX * 1.5, by = p[1] - nY * 1.5;
        d += `M${X(bx - tx * 2.6)},${by - ty * 2.6} Q${X(p[0] + nX * h * 1.3)},${p[1] + nY * h * 1.3} ${X(bx + tx * 2.6)},${by + ty * 2.6} Z`;
      }
    });
    return d;
  })();
  let facial: JSX.Element | null = null;
  // bıyık ayrı katman: ağızdan sonra çizilir
  let top: JSX.Element | null = null;
  // ince bıyık (kısa sakal ve vandyke için)
  const thin = <path d={`M88,${my - 5} C92,${my - 9} 97,${my - 8} 100,${my - 6} C103,${my - 8} 108,${my - 9} 112,${my - 5} C107,${my - 4} 104,${my - 4.5} 100,${my - 5} C96,${my - 4.5} 93,${my - 4} 88,${my - 5} Z`} fill={fhc} {...o} strokeWidth={1.6} />;
  const chinTuft = (w: number) => <path d={`M${100 - w},${gt0} Q${100 - w - 2},${gt0 + gtH * 0.86} 100,${gt0 + gtH} Q${100 + w + 2},${gt0 + gtH * 0.86} ${100 + w},${gt0} Q100,${gt0 + 3} ${100 - w},${gt0} Z`} fill={fhc} {...o} strokeWidth={1.6} />;
  // sakal: yanaklar + çene; ağız çevresi (U) açık kalır. Kafa hattından taşmaz, yalnız çenenin altında hafif sarkar.
  const chinRx = (b.x1 - b.x0) * (l.head % 4 === 2 ? 0.21 : 0.3);
  const chin = `M${100 - chinRx},${b.bot - 6} A${chinRx},14 0 0,0 ${100 + chinRx},${b.bot - 6}`;
  const full = l.facial === "sakal" || l.facial === "uzunsakal";
  if (full) facial = <g>
    {/* uzun sakal çenenin altına sarkar, boynun önünü örter */}
    {l.facial === "uzunsakal" && <g>
      <path d={`M${100 - chinRx - 8},${b.bot - 18} Q${100 - chinRx - 4},${b.bot + 20} 100,${b.bot + 32} Q${100 + chinRx + 4},${b.bot + 20} ${100 + chinRx + 8},${b.bot - 18} Z`} fill={fhc} {...o} />
    </g>}
    <g clipPath={`url(#bd${id})`}>
      <path d={beardFill} fill={fhc} />
      {/* sakal yanakta düz bir çizgiyle başlamasın: üst kenarda yüze doğru kısa kıl uçları */}
      <path d={tufts} fill={fhc} />
    </g>
    <g clipPath={`url(#bl${id})`}><path d={H.d} fill="none" {...o} /></g>
    {l.facial === "sakal" && <path d={chin} fill="none" {...o} />}
    <path d={`M86,${my - 3} ${mU}`} fill="none" stroke={mix(fhc, ln, 0.55)} strokeWidth={1.6} strokeLinecap="round" />
    {l.gray && <path d={`M80,${my + 16} l2,5 M118,${my + 14} l-2,5 M100,${my + 20} l0,5`} stroke="#f4f1ea" strokeWidth={1.8} strokeLinecap="round" />}
  </g>;
  // favori: yanaklarda sakal, çene ve bıyık açık
  // favori: favoriden yanaklara inip bıyığa bağlanır; çene ve ağız altı tıraşlı
  if (l.facial === "favori") facial = <g><g clipPath={`url(#hd${id})`}><g clipPath={`url(#fv${id})`} fill={fhc}><path d={beardFill} /><path d={tufts} /></g></g></g>;
  if (l.facial === "kirli") facial = <g clipPath={`url(#hd${id})`}><g opacity={0.22} fill={fhc}><path d={beardFill} /><path d={tufts} /></g></g>;
  // keçi sakal ağzın altından başlar (geniş gülüşte dişlere değmesin)
  const gt = my + mdy + (l.mouth === "gulus" ? (ms === 2 ? 16 : ms === 1 ? 9 : 11) : l.mouth === "acik" ? (ms === 1 ? 13 : 10) : l.mouth === "asik" ? (ms === 2 ? 12 : 9) : 8.5);
  // kısa yüzde tutam yukarı kaymaz (ağza değerdi), kısalır
  const gt0 = Math.min(gt, b.bot - 8);
  const gtH = Math.max(7, Math.min(14, b.bot + 4 - gt0));
  // kısa sakal: yanak ve çene hattında sık kirli sakal, ince bıyık, çenede kısa tutam (fotoğraftaki Süleyman)
  if (l.facial === "kisasakal") facial = <g>
    <g clipPath={`url(#hd${id})`}><g opacity={0.42} fill={fhc}><path d={beardFill} /><path d={tufts} /></g></g>
    {chinTuft(9)}
  </g>;
  // pala bıyık: uçları ağzın iki yanından çeneye doğru iner
  if (l.facial === "palabiyik") top = <path d={`M84,${my - 4} C88,${my - 12} 97,${my - 11} 100,${my - 8} C103,${my - 11} 112,${my - 12} 116,${my - 4} C118,${my + 4} 118,${my + 12} 116,${my + 18} C113,${my + 14} 112,${my + 4} 110,${my - 2} C106,${my - 3} 103,${my - 4} 100,${my - 4} C97,${my - 4} 94,${my - 3} 90,${my - 2} C88,${my + 4} 87,${my + 14} 84,${my + 18} C82,${my + 12} 82,${my + 4} 84,${my - 4} Z`} fill={fhc} {...o} strokeWidth={2} />;
  // çene sakalı: yalnız çene hattında ince bant, bıyık yok
  if (l.facial === "cenesakal") facial = <g clipPath={`url(#hd${id})`}><g clipPath={`url(#lo${id})`}><path d={H.d} fill="none" stroke={fhc} strokeWidth={13} /></g></g>;
  if (l.facial === "vandyke") facial = chinTuft(7);
  if (stK === "kalin") top = stache;
  if (stK === "ince") top = thin;
  if (l.facial === "kecisakal") facial = <path d={`M94,${gt} Q100,${gt + Math.min(18, b.bot - gt + 4)} 106,${gt} Q100,${gt + 3} 94,${gt} Z`} fill={fhc} {...o} strokeWidth={2} />;

  const W = wear(l, { o, ln, sk, id });
  // arkası olan saçta (uzun, kesik, afro) ön parçanın dış konturu arka saçın içinde ikinci bir kafa hattı gibi
  // görünüyordu: ön parçanın konturu yalnız kafanın üstünde (alın/perçem çizgisi) çizilir.
  const hairPiece = (d: string, key: string, inner = false) => {
    const stroke = <path d={d} fill="none" {...o} strokeWidth={2.6 / ((b.x1 - b.x0) / 100)} />;
    return (
      <g key={key}>
        <g transform={fit}>
          <path d={d} fill={hc} />
          <clipPath id={`hp${id}${key}`}><path d={d} /></clipPath>
          <clipPath id={`hr${id}${key}`}><path d="M-60,-100 L124,-100 L124,30 Q96,40 70,66 L40,130 L-60,130 Z" /></clipPath>
          <g clipPath={`url(#hp${id}${key})`}>
            <path d="M118,-20 C150,10 170,60 170,240 L240,240 L240,-20 Z" fill={hsh} />
            {/* parlaklık: sabit bir çizgi değil, saçın kendi dış hattını içeriden izleyen ince ışık (her saç biçimine oturur) */}
            {l.hair !== "acilmis" && <g clipPath={`url(#hr${id}${key})`}><path d={d} fill="none" stroke={hhl} strokeWidth={4} strokeLinejoin="round" opacity={0.42} transform="translate(2.5 4)" /></g>}
            {/* taranmış saçta tarak izleri, yandan ayrıkta ayrım çizgisi */}
            {key === "f" && l.hair === "geritarama" && <path d="M64,50 C70,40 82,32 96,30 M82,48 C86,38 96,32 108,32 M102,50 C106,40 116,34 128,36 M120,48 C126,42 134,42 142,48" stroke={hhl} strokeOpacity={0.45} strokeWidth={2} fill="none" strokeLinecap="round" />}
            {key === "f" && l.hair === "yanayrik" && <path d="M80,54 C78,44 76,36 78,28" stroke={hsh} strokeWidth={2.4} fill="none" strokeLinecap="round" />}
            {/* kır şakaklar (yaş) */}
            {key === "f" && l.gray && !l.old && <path d="M50,64 Q49,76 48.5,90 M54,56 Q51,64 51,74 M150,64 Q151,76 151.5,90 M146,56 Q149,64 149,74" stroke="#ddd8cf" strokeOpacity={0.75} strokeWidth={1.6} fill="none" strokeLinecap="round" />}
          </g>
          {!inner && stroke}
        </g>
        {inner && <g clipPath={`url(#hi${id})`}><g transform={fit}>{stroke}</g></g>}
      </g>
    );
  };
  // ibik: yanlar kazınmış, kel kafa gibi durmasın
  const stubble = l.hair === "ibik" && !l.cap ? <path d={FRONT.kazinmis} transform={fit} fill={hc} opacity={0.38} /> : null;

  return (
    <svg viewBox={face ? "38 26 124 124" : "0 0 200 240"} preserveAspectRatio="xMidYMid slice" className={className} style={style} aria-hidden>
      <defs>
        <clipPath id={`hd${id}`}><path d={H.d} /></clipPath>
        {bd && <clipPath id={`hi${id}`}><path d={H.d} transform="translate(100 100) scale(0.97) translate(-100 -100)" /></clipPath>}
        {full && <clipPath id={`bd${id}`}><path d={H.d} /><path d={`${chin} Z`} /></clipPath>}
        {full && <clipPath id={`bl${id}`}><rect x={-50} y={cy - 4} width={300} height={b.bot - 6 - cy + 4} /></clipPath>}
        {/* şapka varken saç şapkanın üstünden taşmasın: yalnız şapka kenarının altında kalan kısmı çizilir */}
        {l.facial === "favori" && <clipPath id={`fv${id}`}><path d={`M-50,-50 L86,-50 L86,${my} C80,${my + 6} 72,${my + 12} ${b.x0 + 4},${my + 16} L-50,${my + 16} Z M250,-50 L114,-50 L114,${my} C120,${my + 6} 128,${my + 12} ${b.x1 - 4},${my + 16} L250,${my + 16} Z`} /></clipPath>}
        {l.facial === "cenesakal" && <clipPath id={`lo${id}`}><rect x={-50} y={cy + 2} width={300} height={300} /></clipPath>}
        {gl && A.lens && <clipPath id={`lz${id}`}>{ex.map((x, i) => <path key={x} d={A.lens!(x, i)} />)}</clipPath>}
        {tucked && <mask id={`xm${id}`}><rect x={-50} y={-50} width={300} height={400} fill="#fff" /><path d={H.d} fill="#000" /></mask>}
        {earClip && <clipPath id={`ec${id}`}><path d={`M-50,-100 L250,-100 L250,${earTop - 10} L${b.x1 + 8},${earTop - 8} Q${b.x1 + 2},${earTop - 4} ${b.x1 - 1.5},${earTop + 4} L${b.x1 - 1.5},400 L${b.x0 + 1.5},400 L${b.x0 + 1.5},${earTop + 4} Q${b.x0 - 2},${earTop - 4} ${b.x0 - 8},${earTop - 8} L-50,${earTop - 10} Z`} /></clipPath>}
        {l.cap && <clipPath id={`cf${id}`}><path d={`M-60,420 L-60,${b.top + 84} L${b.x0 - 40},${b.top + 84} ${capEdge} L260,${b.top + 84} L260,420 Z`} /></clipPath>}
        {/* arka saç şapkanın kenarından aşağıda başlar ve dışa doğru yumuşakça açılır: kubbenin yanından yukarı taşmaz */}
        {l.cap && <clipPath id={`cb${id}`}><path d={`M-60,420 L-60,${b.top + 84} L${b.x0 - 40},${b.top + 84} ${capEdge} L260,${b.top + 84} L260,420 Z`} /></clipPath>}
      </defs>
      <g transform={FIG}><g transform={l.drunk ? "rotate(-6 100 200)" : undefined}>
        {W.back}
        {bd && (l.cap ? <g clipPath={`url(#cb${id})`}>{hairPiece(bd, "b")}
          {/* kesik kenar çıplak kalmasın: kenar çizgisi yalnız saçın üstünde görünür */}
          {capLine(bd, "b")}
        </g> : hairPiece(bd, "b"))}
        {l.hair === "erkektopuz" && !l.cap && <g transform={fit}><circle cx={100} cy={22} r={11} fill={hc} {...o} /></g>}
        {l.hair === "topuz" && !l.cap && <g transform={fit}><circle cx={100} cy={18} r={18} fill={hc} {...o} /><path d="M88,12 Q96,4 106,6" stroke={hhl} strokeWidth={3} fill="none" strokeLinecap="round" /></g>}
        {W.under}
        <path d={`M86,${b.bot - 14} L84,196 Q100,204 116,196 L114,${b.bot - 14} Z`} fill={sk} {...o} />
        <path d={`M86,${b.bot - 6} Q100,${b.bot + 12} 114,${b.bot - 6} L114,${b.bot + 6} Q100,${b.bot + 16} 86,${b.bot + 6} Z`} fill={sh} />
        {/* boyunda küçük dövme (yakanın üstünde kalır) */}
        {l.tattoo && <g transform={`translate(108 ${b.bot + 13})`} stroke="#34505e" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.8}>
          {l.tattoo === 1 && <path d="M0,-4 L1.2,-1.2 L4,-1 L1.8,1 L2.5,4 L0,2.4 L-2.5,4 L-1.8,1 L-4,-1 L-1.2,-1.2 Z" fill="#34505e" fillOpacity={0.35} />}
          {l.tattoo === 2 && <path d="M0,4.5 C-6,0 -4.5,-5 0,-1.8 C4.5,-5 6,0 0,4.5 Z" fill="#34505e" fillOpacity={0.35} />}
          {l.tattoo === 3 && <path d="M-3,-5 Q3,-4 1,0 Q-2,3 3,6" strokeWidth={1.6} />}
        </g>}
        {W.over}
        {A.chain}
        {ears}
        {!earHid && A.earBack}
        <path d={H.d} fill={sk} />
        <g clipPath={`url(#hd${id})`}>
          <path d={`M${b.x1 - 10},${b.top} C${b.x1 + 6},${cy} ${b.x1 - 6},${b.bot - 10} 100,${b.bot + 4} L240,240 L240,0 Z`} fill={sh} opacity={0.55} />
          {fd && <path d={fd} transform={`translate(0 ${-lift}) ${fit} translate(0 6)`} fill={sh} />}
          {/* gözlük sapları: favorinin ve ön saçın altından kulağa gider */}
          {A.temples}
          {/* favori: kulağın önünde, kulak ortasına kadar */}
          {side !== null && <g fill={sbc} opacity={l.hair === "ibik" && !l.cap ? 0.4 : 1}>
            {[-1, 1].map((s) => { const x = s < 0 ? b.x0 : b.x1; return <path key={s} d={`M${x + s * 4},${sbTop - 40} L${x - s * 9},${sbTop - 40} C${x - s * 8},${sbTop - 6} ${x - s * 8},${cy - 4} ${x - s * 7},${cy} C${x - s * 6},${cy + 4} ${x - s * 5},${cy + 6} ${x - s * 4},${cy + 8} L${x + s * 4},${cy + 9} Z`} />; })}
          </g>}
        </g>
        <path d={H.d} fill="none" {...o} />
        <g fill={l.drunk ? "#e2473b" : "#ff8a7a"} opacity={l.drunk ? 0.5 : l.makeup ? 0.32 : 0.16}>
          <ellipse cx={ex[0] - 8} cy={ey + 17} rx={8} ry={5} />
          <ellipse cx={ex[1] + 8} cy={ey + 17} rx={8} ry={5} />
        </g>
        {/* çil: elmacık ve burun üstünde açık kahve noktalar */}
        {l.freckles && <g fill={mix(sk, "#8a4a2a", 0.42)}>
          {[[-16, 13], [-11, 16], [-19, 18], [-13, 21], [-7, 12], [16, 13], [11, 16], [19, 18], [13, 21], [7, 12]].map(([dx, dy], i) => <circle key={i} cx={100 + dx} cy={ey + dy} r={i % 3 ? 1.1 : 1.4} />)}
        </g>}
        {/* ben: sakal varsa sakalın altında kalır */}
        {l.mole && <circle cx={l.mole === 1 ? 86 : l.mole === 2 ? ex[1] + 13 : 109} cy={l.mole === 1 ? my - 5 : l.mole === 2 ? ey + 21 : my - 7} r={1.5} fill={mix(sk, "#3a2018", 0.7)} />}
        {l.old && <path d={`M88,${b.top + 18} Q100,${b.top + 14} 112,${b.top + 18} M${ex[0] - 13},${ey + 2} l-5,-2 M${ex[0] - 13},${ey + 6} l-5,2 M${ex[1] + 13},${ey + 2} l5,-2 M${ex[1] + 13},${ey + 6} l5,2 M86,${my - 8} Q83,${my} 86,${my + 6} M114,${my - 8} Q117,${my} 114,${my + 6}`} stroke={mix(sk, ln, 0.45)} strokeWidth={1.8} fill="none" strokeLinecap="round" />}
        {l.young && <g fill="#d9584a"><circle cx={ex[0] - 10} cy={ey + 22} r={2.2} /><circle cx={ex[0] - 4} cy={ey + 26} r={1.6} /><circle cx={ex[1] + 6} cy={b.top + 22} r={1.8} /></g>}
        {facial}
        {/* güneş gözlüğünün arkasındaki göz/kirpik/makyaj camdan taşmasın diye hiç çizilmez */}
        {!hidden && !gl && A.shadow}
        {gl && A.lensFill}
        {!hidden && eyes}
        {/* gözlükte kirpik/eyeliner kanadı çerçeveden taşmasın */}
        {!l.glasses && A.liner}
        {brows}
        {mouth}
        {top}
        {nose}
        {/* piercing: burun taşı, burun halkası ya da kaş halkası (gözlükte ya da kaşı örten kahküllerde kaş halkası yerine burun taşı) */}
        {l.piercing && (() => {
          const pk = l.piercing === 3 && (l.glasses || l.hair === "kakul" || l.hair === "kesik") ? 1 : l.piercing;
          if (pk === 1) return <circle cx={100 - nw * 0.75} cy={nb - 0.5} r={1.6} fill="#e9edf1" stroke={ln} strokeWidth={0.8} />;
          if (pk === 2) return <path d={`M${100 - nw * 0.55},${nb + 2.5} a2.6,2.6 0 1 0 3.2,0.6`} stroke="#d6dbe0" strokeWidth={1.6} fill="none" strokeLinecap="round" />;
          return <g stroke="#d6dbe0" strokeWidth={1.6} fill="none"><circle cx={ex[1] + 7} cy={ey - 14} r={2.6} /></g>;
        })()}
        {/* küpe kulağa takılı: önde saç varsa küpenin üstünü saç örter, yalnız sarkan kısmı görünür */}
        {!earHid && A.earrings}
        {stubble}
        {fd && (() => {
          const hp = lift ? <g transform={`translate(0 ${-lift})`}>{hairPiece(fd, "f", !!bd)}</g> : hairPiece(fd, "f", !!bd);
          const f = l.cap ? <g clipPath={`url(#cf${id})`}>{hp}{!lift && capLine(fd, "f")}</g> : hp;
          return earClip ? <g clipPath={`url(#ec${id})`}>{f}</g> : f;
        })()}
        {tucked && <>{ears}{A.earBack && <g mask={`url(#xm${id})`}>{A.earBack}</g>}{A.earrings}</>}
        {l.hair === "dazlak" && <path d={`M${b.x0 + 22},${b.top + 18} Q${b.x0 + 30},${b.top + 8} ${b.x0 + 44},${b.top + 6}`} stroke="#fff" strokeOpacity={0.55} strokeWidth={4} fill="none" strokeLinecap="round" />}
        {A.glasses}
        {A.cap}
      </g></g>
    </svg>
  );
}

// Çizim yüzlerce SVG öğesi; kapıda sürükleme her harekette yeniden çiziyor. Aynı Look için tekrar hesaplanmasın.
export default memo(Avatar);
