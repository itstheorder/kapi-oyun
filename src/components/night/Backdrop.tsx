import type { VenueKey } from "../../game/types";

// Kapıdan caddeye bakış: sıra kapıya (bize) dönük, arkalarında mekanın sokağı.
// Sade, hafif bulanık, misafirlerin arkasında kalır. viewBox 400x440, alttan hizalı:
// sıranın durduğu kaldırım hep görünür, kısa ekranda gökyüzü kırpılır.

function Glow({ id, color, o = 0.5 }: { id: string; color: string; o?: number }) {
  return (
    <radialGradient id={id} cx=".5" cy=".5" r=".5">
      <stop offset="0" stopColor={color} stopOpacity={o} />
      <stop offset=".4" stopColor={color} stopOpacity={o * 0.4} />
      <stop offset=".75" stopColor={color} stopOpacity={o * 0.1} />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );
}

const Shade = () => (
  <>
    <defs>
      <linearGradient id="bdShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity=".3" />
        <stop offset=".3" stopColor="#000" stopOpacity="0" />
        <stop offset=".8" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".5" />
      </linearGradient>
      <radialGradient id="bdVig" cx=".5" cy=".45" r=".75">
        <stop offset=".55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".55" />
      </radialGradient>
    </defs>
    <rect width="400" height="440" fill="url(#bdShade)" />
    <rect width="400" height="440" fill="url(#bdVig)" />
  </>
);

// pencereler: sabit düzen, bazıları yanık
function Windows({ x, y, cols, rows, w, h, gx, gy, lit, on, off }: { x: number; y: number; cols: number; rows: number; w: number; h: number; gx: number; gy: number; lit: number[]; on: string; off: string }) {
  const out: JSX.Element[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      out.push(<rect key={k} x={x + c * gx} y={y + r * gy} width={w} height={h} fill={lit.includes(k) ? on : off} />);
    }
  return <>{out}</>;
}

// sokak lambası
const Lamp = ({ x, top, color, id }: { x: number; top: number; color: string; id: string }) => (
  <g>
    <ellipse cx={x} cy={top + 8} rx="60" ry="60" fill={`url(#${id})`} />
    <rect x={x - 2.5} y={top} width="5" height={372 - top} fill="#0c0a10" />
    <path d={`M${x} ${top}h14`} stroke="#0c0a10" strokeWidth="4" />
    <rect x={x + 8} y={top} width="14" height="6" rx="2" fill="#0c0a10" />
    <ellipse cx={x + 15} cy={top + 7} rx="6" ry="2.5" fill={color} />
  </g>
);

// Arka Soda, Moda: dar ara sokak, karşıda eski apartmanlar, kepenkli bakkal, sodyum lamba, motosiklet
function ArkaSoda() {
  return (
    <svg className="bd" viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <Glow id="bdSod" color="#ffb54a" o={0.55} />
        <Glow id="bdSodPool" color="#f2a23a" o={0.3} />
        <linearGradient id="bdSky1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120d18" />
          <stop offset="1" stopColor="#2a1c26" />
        </linearGradient>
      </defs>
      <rect width="400" height="440" fill="url(#bdSky1)" />
      {/* karşı apartmanlar */}
      <path d="M-10 60h130v276H-10z" fill="#251c24" />
      <path d="M120 96h150v240H120z" fill="#2b2029" />
      <path d="M270 40h140v296H270z" fill="#221a22" />
      <rect x="-10" y="56" width="130" height="6" fill="#1a1319" />
      <rect x="118" y="92" width="154" height="6" fill="#1e161d" />
      {/* balkon demirleri */}
      <path d="M128 176h134M128 246h134" stroke="#140f15" strokeWidth="3" />
      <Windows x={8} y={80} cols={3} rows={4} w={22} h={30} gx={38} gy={60} lit={[1, 6, 10]} on="#e9a64a" off="#171218" />
      <Windows x={138} y={120} cols={4} rows={3} w={20} h={34} gx={34} gy={70} lit={[2, 5]} on="#f0c070" off="#1a141a" />
      <Windows x={286} y={66} cols={3} rows={4} w={24} h={32} gx={40} gy={62} lit={[0, 7]} on="#d99a52" off="#161117" />
      {/* bakkal kepengi */}
      <rect x="140" y="276" width="110" height="60" fill="#3a333b" />
      <path d="M140 284h110M140 292h110M140 300h110M140 308h110M140 316h110M140 324h110" stroke="#2a242c" strokeWidth="2" />
      <rect x="136" y="268" width="118" height="10" fill="#7a2f2f" opacity=".8" />
      {/* lamba */}
      <Lamp x={60} top={178} color="#ffd690" id="bdSod" />
      {/* yol ve ıslak yansıma */}
      <rect y="336" width="400" height="36" fill="#141016" />
      <ellipse cx="76" cy="356" rx="60" ry="14" fill="url(#bdSodPool)" />
      {/* motosiklet */}
      <g fill="#0b090d">
        <circle cx="318" cy="356" r="12" />
        <circle cx="366" cy="356" r="12" />
        <path d="M318 350l14-18h22l12 18z" />
        <path d="M338 330l-6-10h10" stroke="#0b090d" strokeWidth="3" fill="none" />
      </g>
      {/* sıranın durduğu kaldırım */}
      <rect y="372" width="400" height="68" fill="#1d171e" />
      <rect y="370" width="400" height="4" fill="#3a3139" />
      <Shade />
    </svg>
  );
}

// Loca, Bebek: sahil yolu, demir korkuluk, karşıda Boğaz, karşı kıyının ışıkları, lamba direkleri, vale arabası
function Loca() {
  const shore = [18, 40, 62, 90, 104, 130, 152, 180, 196, 220, 246, 262, 290, 318, 336, 360, 384];
  return (
    <svg className="bd" viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="bdSky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1020" />
          <stop offset="1" stopColor="#1c2a44" />
        </linearGradient>
        <linearGradient id="bdSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13203a" />
          <stop offset="1" stopColor="#0a101c" />
        </linearGradient>
        <Glow id="bdGold" color="#f6d77a" o={0.5} />
      </defs>
      <rect width="400" height="440" fill="url(#bdSky2)" />
      {/* karşı kıyı tepeleri ve ışıkları */}
      <path d="M-10 214c40-18 80-22 120-12s90-26 140-20 90 10 160 2v40H-10z" fill="#0d1526" />
      {shore.map((x, i) => <circle key={x} cx={x} cy={216 + (i % 3) * 4} r={i % 4 ? 1.6 : 2.2} fill={i % 3 ? "#ffd98a" : "#f6f0e0"} opacity=".85" />)}
      {/* köprü ışıkları */}
      <path d="M250 182q60-20 150-14" stroke="#9fb6ff" strokeOpacity=".35" strokeWidth="2" fill="none" />
      {/* deniz ve ışık yansımaları */}
      <rect y="226" width="400" height="84" fill="url(#bdSea)" />
      {shore.filter((_, i) => i % 2 === 0).map((x) => <rect key={x} x={x - 1.5} y="232" width="3" height="40" fill="#ffd98a" opacity=".18" />)}
      {/* korkuluk */}
      <rect y="300" width="400" height="5" fill="#0a0e16" />
      {Array.from({ length: 21 }, (_, i) => <rect key={i} x={i * 20} y="300" width="3" height="30" fill="#0a0e16" />)}
      <rect y="326" width="400" height="10" fill="#0d121b" />
      {/* lamba direkleri */}
      {[70, 330].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="168" rx="50" ry="50" fill="url(#bdGold)" />
          <rect x={x - 2.5} y="166" width="5" height="206" fill="#0a0e16" />
          <circle cx={x} cy="164" r="8" fill="#ffe7a8" />
        </g>
      ))}
      {/* yol ve vale arabası */}
      <rect y="336" width="400" height="36" fill="#0e131c" />
      <path d="M170 360c0-10 6-16 18-18l18-12h64l20 12c10 2 16 8 16 18z" fill="#05070b" />
      <rect x="178" y="352" width="8" height="4" rx="1" fill="#ff3a4a" opacity=".8" />
      {/* kaldırım */}
      <rect y="372" width="400" height="68" fill="#141a24" />
      <rect y="370" width="400" height="3" fill="#2a3242" />
      <Shade />
    </svg>
  );
}

// Bortie, Maslak: gökdelenler, geniş yol, geçen arabaların far izleri, otopark bariyeri
function Bortie() {
  return (
    <svg className="bd" viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="bdSky3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0818" />
          <stop offset="1" stopColor="#2a1a40" />
        </linearGradient>
        <Glow id="bdHi" color="#e9e0ff" o={0.4} />
      </defs>
      <rect width="400" height="440" fill="url(#bdSky3)" />
      {/* gökdelenler */}
      <path d="M20 40h70v296H20z" fill="#140f22" />
      <path d="M110 0h60l10 20v316h-70z" fill="#181228" />
      <path d="M230 70h80v266h-80z" fill="#130e20" />
      <path d="M325 20h60v316h-60z" fill="#17112a" />
      <rect x="140" y="6" width="3" height="16" fill="#ff3a5a" />
      <Windows x={28} y={56} cols={4} rows={14} w={10} h={6} gx={16} gy={18} lit={[3, 9, 14, 22, 27, 33, 41, 46, 50]} on="#cfc4ff" off="#1d1630" />
      <Windows x={118} y={30} cols={4} rows={16} w={10} h={6} gx={16} gy={18} lit={[1, 6, 12, 19, 24, 31, 37, 44, 52, 58]} on="#ffd3ec" off="#211a35" />
      <Windows x={238} y={86} cols={5} rows={13} w={10} h={6} gx={15} gy={18} lit={[2, 8, 13, 21, 29, 34, 40, 52, 61]} on="#cfc4ff" off="#1b1530" />
      <Windows x={332} y={36} cols={3} rows={16} w={12} h={6} gx={18} gy={18} lit={[4, 10, 17, 25, 33, 40]} on="#ffd3ec" off="#1e1733" />
      {/* yol: far ve stop izleri */}
      <rect y="300" width="400" height="72" fill="#0b0912" />
      <rect y="300" width="400" height="3" fill="#2c2540" />
      <path d="M-10 322H410" stroke="#fff1cc" strokeOpacity=".35" strokeWidth="3" />
      <path d="M-10 330H410" stroke="#fff1cc" strokeOpacity=".15" strokeWidth="5" />
      <path d="M-10 350H410" stroke="#ff2a4d" strokeOpacity=".35" strokeWidth="3" />
      <path d="M-10 357H410" stroke="#ff2a4d" strokeOpacity=".15" strokeWidth="5" />
      {/* otopark bariyeri ve yüksek ışık */}
      <ellipse cx="350" cy="250" rx="60" ry="60" fill="url(#bdHi)" />
      <rect x="347" y="250" width="6" height="122" fill="#0b0912" />
      <circle cx="350" cy="250" r="7" fill="#f3eeff" />
      <rect x="40" y="356" width="12" height="16" fill="#1a1626" />
      <g opacity=".7">{Array.from({ length: 6 }, (_, i) => <rect key={i} x={52 + i * 14} y="358" width="14" height="5" fill={i % 2 ? "#e2b23c" : "#15111d"} />)}</g>
      {/* kaldırım */}
      <rect y="372" width="400" height="68" fill="#120e1a" />
      <rect y="370" width="400" height="3" fill="#2c2540" />
      <Shade />
    </svg>
  );
}

// Klinik, Nişantaşı: karşıda zarif apartman, ışıklı butik vitrini, ağaçlar, caddenin üstünde yılbaşı ışıkları, siyah araba
function Klinik() {
  const bulbs = Array.from({ length: 26 }, (_, i) => i * 16 + 4);
  return (
    <svg className="bd" viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="bdSky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#09090c" />
          <stop offset="1" stopColor="#1a1712" />
        </linearGradient>
        <linearGradient id="bdShop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dcae" stopOpacity=".34" />
          <stop offset="1" stopColor="#c9a46a" stopOpacity=".16" />
        </linearGradient>
        <Glow id="bdWarm" color="#e8c48a" o={0.35} />
      </defs>
      <rect width="400" height="440" fill="url(#bdSky4)" />
      {/* karşı apartman: taş cephe, kornişler */}
      <rect x="-10" y="40" width="420" height="296" fill="#17151a" />
      <path d="M-10 104h420M-10 178h420M-10 252h420" stroke="#211e25" strokeWidth="5" />
      <Windows x={14} y={58} cols={6} rows={3} w={28} h={36} gx={66} gy={74} lit={[1, 4, 8, 15]} on="#b89a6a" off="#0f0e12" />
      {/* butik vitrinleri */}
      <rect x="20" y="270" width="150" height="66" fill="url(#bdShop)" />
      <rect x="230" y="270" width="150" height="66" fill="url(#bdShop)" />
      <rect x="20" y="262" width="150" height="8" fill="#0b0a0d" />
      <rect x="230" y="262" width="150" height="8" fill="#0b0a0d" />
      {/* vitrindeki mankenler ve çanta rafı */}
      <path d="M60 336v-34l10-8h10l10 8v34M116 336v-30l8-6h12l8 6v30M290 336v-40l8-6h14l8 6v40" fill="#0d0c10" opacity=".55" />
      <circle cx="75" cy="286" r="5" fill="#0d0c10" opacity=".55" />
      <circle cx="130" cy="294" r="5" fill="#0d0c10" opacity=".55" />
      <circle cx="305" cy="282" r="5" fill="#0d0c10" opacity=".55" />
      <path d="M338 306h34M338 322h34" stroke="#0d0c10" strokeOpacity=".5" strokeWidth="2" />
      <rect x="342" y="296" width="10" height="10" rx="2" fill="#0d0c10" opacity=".5" />
      <rect x="356" y="312" width="12" height="10" rx="2" fill="#0d0c10" opacity=".5" />
      <ellipse cx="95" cy="300" rx="110" ry="60" fill="url(#bdWarm)" />
      <ellipse cx="305" cy="300" rx="110" ry="60" fill="url(#bdWarm)" />
      {/* ağaçlar */}
      {[200].map((x) => (
        <g key={x} fill="#0b0b0d">
          <rect x={x - 3} y="230" width="6" height="106" />
          <circle cx={x} cy="220" r="34" />
          <circle cx={x - 24} cy="238" r="22" />
          <circle cx={x + 24} cy="236" r="22" />
        </g>
      ))}
      {/* yılbaşı ışıkları */}
      <path d="M-10 26Q200 70 410 26" stroke="#2a2620" strokeWidth="1.5" fill="none" />
      {bulbs.map((x) => {
        const t = (x + 10) / 420;
        const y = 26 + 4 * t * (1 - t) * 44;
        return <circle key={x} cx={x} cy={y + 3} r="2.2" fill="#ffe2a0" opacity=".9" />;
      })}
      {/* yol ve siyah araba */}
      <rect y="336" width="400" height="36" fill="#0b0b0d" />
      <path d="M40 364c0-10 6-16 18-18l20-12h72l22 12c10 2 16 8 16 18z" fill="#030304" />
      <path d="M86 336h60" stroke="#c9a46a" strokeOpacity=".35" strokeWidth="2" />
      {/* kaldırım */}
      <rect y="372" width="400" height="68" fill="#101013" />
      <rect y="370" width="400" height="3" fill="#24242a" />
      <Shade />
    </svg>
  );
}

export default function Backdrop({ venue }: { venue: VenueKey }) {
  if (venue === "loca") return <Loca />;
  if (venue === "bortie") return <Bortie />;
  if (venue === "klinik") return <Klinik />;
  return <ArkaSoda />;
}
