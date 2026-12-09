import type { Look } from "../../game/types";
import { mix, shade } from "./color";
import { lookHash, type Box } from "./wear";

// Aksesuarlar ("Çeşitli" tarz): her aksesuarın 3-4 türü var, kişinin görünüşünden (lookHash) seçilir,
// kayda hiçbir şey eklenmez. Şapkanın her türü (kasket, bere, fötr, balıkçı) kapıdaki şapka kuralında şapka sayılır.
export type AccCtx = { o: Record<string, unknown>; ln: string; b: Box; cy: number; ex: number[]; ey: number; sleepy: boolean; kisik: boolean; big: number };
type El = JSX.Element | null;

const GOLD = "#e8b93c", GOLD_D = "#a87a1c", SILVER = "#c9ccd2", LENS = "#2a1a24";
const HAT_COLS = ["#2a2a33", "#c23b2f", "#2f6f8f", "#d9a53a", "#4b7d3a", "#6b4428"];
const FRAME_COLS = ["#3b2420", "#1d1a1f", "#8a4a22", "#c23b2f", "#2f6f8f"];
const SHADOW_COLS = ["#8e4fa0", "#2f8f83", "#d9a53a", "#d96a9a"];
const qpt = (t: number, a: number[], c: number[], e: number[]) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * e[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * e[1]];

export function accessories(l: Look, c: AccCtx): { glasses: El; temples: El; cap: El; earrings: El; chain: El; shadow: El; liner: El } {
  const { o, ln, b, cy, ex, ey } = c;
  const pk = (k: number, n: number) => lookHash(l, k) % n;
  const thin = { ...o, strokeWidth: 2 };
  const fem = l.gender === "k";

  // ---------------- gözlük / güneş gözlüğü
  let glasses: El = null, temples: El = null;
  if (l.glasses) {
    const fc = FRAME_COLS[pk(1, 5)];
    // saplar saçın altından geçsin diye ayrı katmanda (Avatar ön saçtan önce çizer)
    temples = <path d={`M${ex[0] - 12},${ey - 4} L${b.x0 + 2},${ey - 7} M${ex[1] + 12},${ey - 4} L${b.x1 - 2},${ey - 7}`} stroke={l.shades ? ln : fc} strokeWidth={2.4} strokeLinecap="round" />;
    if (l.shades) {
      const kind = pk(2, 4); // pilot, yuvarlak, wayfarer, tek parça
      const glint = (x: number) => <path key={x} d={`M${x - 6},${ey - 4} l5,-3 M${x - 4},${ey + 1} l3,-2`} stroke="#fff" strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round" />;
      let lens: JSX.Element;
      if (kind === 0) lens = <g>{ex.map((x) => <path key={x} d={`M${x - 11},${ey - 8} L${x + 11},${ey - 8} C${x + 13},${ey + 4} ${x + 6},${ey + 12} ${x},${ey + 12} C${x - 7},${ey + 12} ${x - 13},${ey + 4} ${x - 11},${ey - 8} Z`} fill={LENS} stroke={GOLD_D} strokeWidth={2} />)}<path d={`M${ex[0] + 11},${ey - 8} Q100,${ey - 11} ${ex[1] - 11},${ey - 8} M${ex[0] + 9},${ey - 4} L${ex[1] - 9},${ey - 4}`} stroke={GOLD_D} strokeWidth={1.8} fill="none" /></g>;
      else if (kind === 1) lens = <g>{ex.map((x) => <circle key={x} cx={x} cy={ey} r={9.5} fill={LENS} {...thin} />)}<path d={`M${ex[0] + 9},${ey - 2} Q100,${ey - 7} ${ex[1] - 9},${ey - 2}`} {...thin} fill="none" /></g>;
      else if (kind === 2) lens = <g>{ex.map((x) => <path key={x} d={`M${x - 13},${ey - 9} L${x + 12},${ey - 9} L${x + 10},${ey + 7} Q${x},${ey + 11} ${x - 10},${ey + 7} Z`} fill={LENS} {...o} strokeWidth={2.4} />)}<path d={`M${ex[0] - 13},${ey - 9} L${ex[1] + 12},${ey - 9}`} stroke={ln} strokeWidth={5} strokeLinecap="round" /></g>;
      else lens = <path d={`M${ex[0] - 18},${ey - 11} Q100,${ey - 15} ${ex[1] + 18},${ey - 11} L${ex[1] + 15},${ey + 6} Q${ex[1]},${ey + 14} 104,${ey + 6} Q100,${ey + 2} 96,${ey + 6} Q${ex[0]},${ey + 14} ${ex[0] - 15},${ey + 6} Z`} fill={LENS} {...o} strokeWidth={2.6} />;
      glasses = <g>{lens}{ex.map(glint)}</g>;
    } else {
      const kind = pk(3, fem ? 4 : 3); // yuvarlak, yumuşak köşeli, kalın çerçeve, kedi göz (kadın)
      const sw = kind === 2 ? 4.4 : 2.6;
      const fo = { stroke: fc, strokeWidth: sw, fill: "#d8efff", fillOpacity: 0.22, strokeLinejoin: "round" as const };
      const shape = (x: number, i: number) => {
        const s = i ? 1 : -1;
        if (kind === 0) return <circle key={x} cx={x} cy={ey} r={11} {...fo} />;
        if (kind === 1) return <rect key={x} x={x - 12} y={ey - 10} width={24} height={19} rx={7} {...fo} />;
        if (kind === 2) return <rect key={x} x={x - 12.5} y={ey - 10} width={25} height={18} rx={3} {...fo} />;
        return <path key={x} d={`M${x - 11 * s},${ey - 7} Q${x},${ey - 10} ${x + 14 * s},${ey - 12} Q${x + 12 * s},${ey + 8} ${x},${ey + 9} Q${x - 11 * s},${ey + 8} ${x - 11 * s},${ey - 7} Z`} {...fo} />;
      };
      const bx = kind === 0 ? 11 : 12;
      glasses = <g>
        {ex.map(shape)}
        <path d={`M${ex[0] + bx},${ey - 2} Q100,${ey - 7} ${ex[1] - bx},${ey - 2}`} stroke={fc} strokeWidth={2.4} fill="none" />
        {ex.map((x) => <path key={x} d={`M${x - 7},${ey - 3} l4,-4`} stroke="#fff" strokeOpacity={0.7} strokeWidth={2} strokeLinecap="round" />)}
      </g>;
    }
  }

  // ---------------- şapka
  let cap: El = null;
  if (l.cap) {
    // kasket, bere, fötr, balıkçı. Fötr yalnız şık giyimle; yaşlı biri bere/balıkçı yerine kasket ya da fötr takar.
    const raw = pk(4, 4);
    const casual = l.outfit === "tisort" || l.outfit === "kapusonlu" || l.outfit === "deri";
    const kind = l.old ? (raw % 2 ? 0 : 2) : raw === 2 && casual ? (l.outfit === "kapusonlu" ? 1 : 0) : raw;
    let hc = HAT_COLS[pk(5, 6)];
    if (hc === l.outfitColor) hc = HAT_COLS[(pk(5, 6) + 1) % 6];
    const hd = shade(hc, 0.72), hl = mix(hc, "#ffffff", 0.3);
    const { x0, x1, top } = b;
    if (kind === 0) {
      cap = <g>
        <path d={`M${x0 - 3},${top + 34} C${x0 - 2},${top - 8} ${x1 + 2},${top - 8} ${x1 + 3},${top + 34} Z`} fill={hc} {...o} />
        <path d={`M100,${top - 1} L100,${top + 34} M${x0 + 24},${top + 4} Q${x0 + 18},${top + 20} ${x0 + 18},${top + 34} M${x1 - 24},${top + 4} Q${x1 - 18},${top + 20} ${x1 - 18},${top + 34}`} stroke={hd} strokeWidth={1.8} fill="none" />
        <path d={`M${x0 + 10},${top + 18} Q${x0 + 16},${top + 8} ${x0 + 30},${top + 4}`} stroke={hl} strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d={`M${x0 + 4},${top + 34} Q100,${top + 24} ${x1 + 32},${top + 36} Q${x1 + 24},${top + 46} 100,${top + 40} Z`} fill={hd} {...o} />
        <circle cx={100} cy={top + 18} r={6} fill="#f2b134" {...thin} />
        <circle cx={100} cy={top - 1} r={3.4} fill={hd} />
      </g>;
    } else if (kind === 1) {
      cap = <g>
        <circle cx={100} cy={top - 12} r={11} fill={hl} {...o} />
        <path d={`M${x0 - 4},${top + 30} C${x0 - 6},${top - 14} ${x1 + 6},${top - 14} ${x1 + 4},${top + 30} Z`} fill={hc} {...o} />
        {[0.25, 0.4, 0.6, 0.75].map((t) => <path key={t} d={`M${x0 + (x1 - x0) * t},${top + 2} L${x0 + (x1 - x0) * t},${top + 18}`} stroke={hd} strokeWidth={1.6} />)}
        <path d={`M${x0 - 6},${top + 22} Q100,${top + 12} ${x1 + 6},${top + 22} L${x1 + 5},${top + 38} Q100,${top + 28} ${x0 - 5},${top + 38} Z`} fill={hd} {...o} />
        {Array.from({ length: 11 }, (_, i) => { const x = x0 + 2 + i * ((x1 - x0 - 4) / 10); return <path key={i} d={`M${x},${top + 22} L${x},${top + 33}`} stroke={hc} strokeWidth={1.6} />; })}
      </g>;
    } else if (kind === 2) {
      cap = <g>
        <path d={`M${x0 + 8},${top + 26} C${x0 + 6},${top - 4} ${x0 + 18},${top - 18} 100,${top - 12} C${x1 - 18},${top - 18} ${x1 - 6},${top - 4} ${x1 - 8},${top + 26} Z`} fill={hc} {...o} />
        <path d={`M88,${top - 12} Q100,${top - 2} 112,${top - 12}`} stroke={hd} strokeWidth={2.4} fill="none" />
        <path d={`M${x0 + 7},${top + 14} Q100,${top + 8} ${x1 - 7},${top + 14} L${x1 - 8},${top + 24} Q100,${top + 18} ${x0 + 8},${top + 24} Z`} fill={shade(hc, 0.45)} {...thin} />
        <path d={`M${x0 - 22},${top + 30} Q100,${top + 14} ${x1 + 22},${top + 30} Q${x1 + 10},${top + 40} 100,${top + 36} Q${x0 - 10},${top + 40} ${x0 - 22},${top + 30} Z`} fill={hd} {...o} />
      </g>;
    } else {
      cap = <g>
        <path d={`M${x0 + 6},${top + 18} L${x1 - 6},${top + 18} L${x1 + 16},${top + 40} Q100,${top + 50} ${x0 - 16},${top + 40} Z`} fill={hd} {...o} />
        <path d={`M${x0 + 4},${top + 26} C${x0 + 2},${top - 12} ${x1 - 2},${top - 12} ${x1 - 4},${top + 26} Q100,${top + 32} ${x0 + 4},${top + 26} Z`} fill={hc} {...o} />
        <path d={`M${x0 + 2},${top + 36} Q100,${top + 44} ${x1 - 2},${top + 36}`} stroke={hc} strokeWidth={1.6} strokeDasharray="3 3" fill="none" />
        <path d={`M${x0 + 16},${top + 14} Q${x0 + 22},${top + 4} ${x0 + 36},${top + 1}`} stroke={hl} strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>;
    }
  }

  // ---------------- küpe
  let earrings: El = null;
  if (l.earrings) {
    const kind = pk(6, 4); // top, halka, damla taş, büyük halka
    const gem = ["#c23b2f", "#2f8f83", "#8e4fa0", "#3c5fa8"][pk(7, 4)];
    // kulak memesine asılı: kulak yolu Avatar'da b.x0-12..b.x0+4, cy-6..cy+14
    const one = (x: number) => {
      const y = cy + 12;
      if (kind === 0) return <circle key={x} cx={x} cy={y + 1} r={3.4} fill={GOLD} {...thin} strokeWidth={1.6} />;
      if (kind === 1) return <g key={x}><circle cx={x} cy={y + 7} r={6} fill="none" stroke={ln} strokeWidth={4.4} /><circle cx={x} cy={y + 7} r={6} fill="none" stroke={GOLD} strokeWidth={2.4} /></g>;
      if (kind === 2) return <g key={x}><circle cx={x} cy={y + 1} r={2.2} fill={GOLD} stroke={ln} strokeWidth={1.2} /><path d={`M${x},${y + 2} L${x},${y + 8}`} stroke={GOLD_D} strokeWidth={1.8} /><path d={`M${x},${y + 7} Q${x + 5},${y + 13} ${x},${y + 18} Q${x - 5},${y + 13} ${x},${y + 7} Z`} fill={gem} {...thin} strokeWidth={1.6} /><circle cx={x - 1} cy={y + 12} r={1.2} fill="#fff" opacity={0.7} /></g>;
      return <g key={x}><circle cx={x} cy={y + 12} r={11} fill="none" stroke={ln} strokeWidth={5} /><circle cx={x} cy={y + 12} r={11} fill="none" stroke={GOLD} strokeWidth={3} /></g>;
    };
    earrings = <g>{one(b.x0 - 3)}{one(b.x1 + 3)}</g>;
  }

  // ---------------- kolye
  let chain: El = null;
  if (l.chain) {
    const kind = pk(8, fem ? 4 : 2); // ince zincir + madalyon, kalın zincir, inci (kadın), gerdanlık (kadın)
    const A = [78, 194], C = [100, 218], E = [122, 194];
    const pts = (n: number) => Array.from({ length: n }, (_, i) => qpt((i + 0.5) / n, A, C, E));
    const curve = `M${A[0]},${A[1]} Q${C[0]},${C[1]} ${E[0]},${E[1]}`;
    if (kind === 0) chain = <g>
      <path d={curve} stroke={ln} strokeWidth={3.6} fill="none" /><path d={curve} stroke={GOLD} strokeWidth={2} fill="none" />
      <circle cx={100} cy={209} r={4.4} fill={GOLD} {...thin} strokeWidth={1.6} /><circle cx={99} cy={208} r={1.4} fill="#fff" opacity={0.7} />
    </g>;
    else if (kind === 1) chain = <g>{pts(9).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={4} ry={3} fill={GOLD} stroke={GOLD_D} strokeWidth={1.4} transform={`rotate(${(i - 4) * 9} ${x} ${y})`} />)}</g>;
    else if (kind === 2) chain = <g>{pts(11).map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={3.2} fill="#f6efe6" stroke={mix("#f6efe6", ln, 0.45)} strokeWidth={1.2} /><circle cx={x - 1} cy={y - 1} r={0.9} fill="#fff" /></g>)}</g>;
    else chain = <g><path d="M84,186 Q100,194 116,186" stroke={ln} strokeWidth={7} fill="none" /><path d="M84,186 Q100,194 116,186" stroke="#1d1a1f" strokeWidth={5} fill="none" /><circle cx={100} cy={192} r={3} fill={SILVER} stroke={ln} strokeWidth={1} /></g>;
  }

  // ---------------- makyaj: göz farı + eyeliner (ruj ve kirpik yüzde çiziliyor)
  let shadow: El = null, liner: El = null;
  if (l.makeup && !c.kisik) {
    const kind = pk(9, 3); // eyeliner, far + simli, far + eyeliner
    const col = SHADOW_COLS[pk(10, 4)];
    const rx = 8.5 * c.big, ry = 10 * c.big;
    if (kind >= 1) shadow = <g fill={col} opacity={0.6}>{ex.map((x) => <path key={x} d={`M${x - rx - 2},${ey + 1} Q${x},${ey - 2 * ry - 8} ${x + rx + 2},${ey + 1} Z`} />)}</g>;
    if (!c.sleepy && kind !== 1) liner = <g>{ex.map((x, i) => { const s = i ? 1 : -1; return <g key={x}>
      <path d={`M${x - rx + 1},${ey - 2} A${rx},${ry} 0 0,1 ${x + rx - 1},${ey - 2}`} stroke={ln} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M${x + s * (rx - 1)},${ey - 1} L${x + s * (rx + 8)},${ey - 10} L${x + s * (rx - 4)},${ey - 6} Z`} fill={ln} stroke={ln} strokeWidth={1.6} strokeLinejoin="round" />
    </g>; })}</g>;
    if (kind === 1) liner = <g fill="#fff" opacity={0.85}>{ex.map((x) => <g key={x}><circle cx={x - 6} cy={ey - ry - 3} r={1} /><circle cx={x + 1} cy={ey - ry - 6} r={0.9} /><circle cx={x + 7} cy={ey - ry - 2} r={1} /></g>)}</g>;
  }
  return { glasses, temples, cap, earrings, chain, shadow, liner };
}
