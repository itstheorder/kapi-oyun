import { useId } from "react";
import type { Look } from "../game/types";

const INK = "#17131d";
const SW = 4;

function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

const HEADS = [
  { rx: 54, ry: 62 },
  { rx: 60, ry: 58 },
  { rx: 49, ry: 67 },
  { rx: 56, ry: 62 },
];

const ink = { stroke: INK, strokeWidth: SW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function fit(rx: number, ry: number) {
  return `translate(100 100) scale(${rx / 54} ${ry / 62}) translate(-100 -100)`;
}

// kare kafada bukleler de kafanın köşeli hattını izler (süperelips)
function curls(rx: number, ry: number, from: number, to: number, count: number, r: number, sq = false) {
  const out: { x: number; y: number }[] = [];
  const e = sq ? 2 / 5 : 1;
  const pw = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < count; i++) {
    const a = ((from + ((to - from) * i) / (count - 1)) * Math.PI) / 180;
    out.push({ x: 100 + pw(Math.cos(a)) * (rx + 2), y: 100 + pw(Math.sin(a)) * (ry + 2) });
  }
  return out.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={r} />);
}

function BackHair(props: { l: Look; rx: number; ry: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { l } = props;
  if (!l.cap) return <BackHairShape {...props} />;
  // şapkalıda saçın tepesi şapkanın altında kalır: sadece şapka kenarının altı görünür
  if (l.hair === "topuz") return null;
  return (
    <g>
      <defs>
        <clipPath id={`c${id}`}><rect x={-40} y={80} width={280} height={200} /></clipPath>
      </defs>
      <g clipPath={`url(#c${id})`}><BackHairShape {...props} /></g>
    </g>
  );
}

function BackHairShape({ l, rx: hrx, ry: hry }: { l: Look; rx: number; ry: number }) {
  const hc = l.hairColor;
  const p = { fill: hc, ...ink };
  const sq = l.head === 3;
  // kare kafada arka saç köşeleri de örtsün
  const rx = sq ? hrx + 9 : hrx;
  const ry = sq ? hry + 5 : hry;
  switch (l.hair) {
    case "uzun":
      return <path {...p} transform={fit(rx, ry)} d="M42,92 Q36,200 52,214 L148,214 Q164,200 158,92 Q150,40 100,36 Q50,40 42,92 Z" />;
    case "kesik":
      return <path {...p} transform={fit(rx, ry)} d="M40,96 Q38,160 52,168 L148,168 Q162,160 160,96 Q150,40 100,36 Q50,40 40,96 Z" />;
    case "topuz":
      return <circle {...p} cx={100} cy={100 - ry - 10} r={22} />;
    case "atkuyrugu":
      return <path {...p} d={`M${100 + rx * 0.7},${100 - ry * 0.6} Q${100 + rx + 34},${110} ${100 + rx + 10},${196} Q${100 + rx - 6},${150} ${100 + rx - 10},${100 - ry * 0.2} Z`} />;
    case "afro":
      return l.cap ? <ellipse {...p} cx={100} cy={100} rx={rx + 10} ry={ry + 6} /> : <ellipse {...p} cx={100} cy={86} rx={rx + 26} ry={ry + 14} />;
    case "kivircik":
      return <g {...p}>{curls(hrx, hry, 160, 380, 13, 16, sq)}</g>;
    default:
      return null;
  }
}

const FRONT_D: Record<string, string> = {
  kisa: "M46,98 Q42,38 100,34 Q158,38 154,98 Q148,68 128,62 Q100,72 72,60 Q52,68 46,98 Z",
  kazinmis: "M48,86 Q50,42 100,38 Q150,42 152,86 Q140,60 100,57 Q60,60 48,86 Z",
  uzun: "M46,110 Q40,34 100,32 Q160,34 156,110 Q150,64 112,58 Q86,72 62,66 Q50,82 46,110 Z",
  topuz: "M48,96 Q46,40 100,37 Q154,40 152,96 Q146,60 100,57 Q54,60 48,96 Z",
  kesik: "M44,118 Q40,34 100,32 Q160,34 156,118 L150,118 Q150,86 142,76 L58,76 Q50,86 50,118 Z",
  yanayatik: "M46,98 Q44,34 106,33 Q158,40 154,92 Q150,58 116,56 Q92,58 70,50 Q50,66 46,98 Z",
  afro: "M48,92 Q50,50 100,48 Q150,50 152,92 Q140,66 100,64 Q60,66 48,92 Z",
  ibik: "M50,84 Q52,44 100,40 Q148,44 150,84 Q140,60 100,58 Q60,60 50,84 Z",
};
FRONT_D.atkuyrugu = FRONT_D.topuz;

// Kare kafada ön saç: saç şekli dışa doğru büyütülür, dış hattı kafanın köşeli çizgisiyle kesilir,
// sonra o köşeli hat saçın üstüne yeniden çizilir. Böylece saç da kafa gibi köşeli görünür.
function SquareHair({ d, rx, ry, fill, opacity, stroke = true }: { d: string; rx: number; ry: number; fill: string; opacity?: number; stroke?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = `${fit(rx, ry)} translate(100 66) scale(1.24 1.18) translate(-100 -66)`;
  const box = { x: 100 - rx - 1, y: 100 - ry - 1, width: rx * 2 + 2, height: ry * 2 + 2, rx: 31 };
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={`h${id}a`}><rect {...box} /></clipPath>
        <clipPath id={`h${id}b`}><path d={d} transform={t} /></clipPath>
      </defs>
      <g clipPath={`url(#h${id}a)`}>
        <path d={d} transform={t} fill={fill} {...(stroke ? ink : {})} />
      </g>
      {stroke && (
        <g clipPath={`url(#h${id}b)`}>
          <rect {...box} fill="none" {...ink} />
        </g>
      )}
    </g>
  );
}

function FrontHair({ l, rx, ry }: { l: Look; rx: number; ry: number }) {
  const hc = l.hairColor;
  const p = { fill: hc, ...ink };
  const t = fit(rx, ry);
  if (l.cap && (l.hair === "ibik" || l.hair === "kivircik")) return null; // tepe saçı şapkanın altında kalır
  if (l.head === 3 && l.hair !== "kivircik" && l.hair !== "dazlak" && FRONT_D[l.hair]) {
    if (l.hair === "ibik")
      return (
        <g>
          <SquareHair d={FRONT_D.ibik} rx={rx} ry={ry} fill={hc} opacity={0.35} stroke={false} />
          <path {...p} transform={t} d="M88,64 Q82,22 100,8 Q118,22 112,64 Z" />
        </g>
      );
    return (
      <g>
        <SquareHair d={FRONT_D[l.hair]} rx={rx} ry={ry} fill={hc} opacity={l.hair === "kazinmis" ? 0.75 : undefined} />
        {l.hair === "yanayatik" && <path transform={t} d="M70,50 Q84,44 96,40" stroke={shade(hc, 1.6)} strokeWidth={3} fill="none" strokeLinecap="round" />}
      </g>
    );
  }
  switch (l.hair) {
    case "kisa":
      return <path {...p} transform={t} d="M46,98 Q42,38 100,34 Q158,38 154,98 Q148,68 128,62 Q100,72 72,60 Q52,68 46,98 Z" />;
    case "kazinmis":
      return <path {...p} transform={t} opacity={0.75} d="M48,86 Q50,42 100,38 Q150,42 152,86 Q140,60 100,57 Q60,60 48,86 Z" />;
    case "uzun":
      return <path {...p} transform={t} d="M46,110 Q40,34 100,32 Q160,34 156,110 Q150,64 112,58 Q86,72 62,66 Q50,82 46,110 Z" />;
    case "topuz":
    case "atkuyrugu":
      return <path {...p} transform={t} d="M48,96 Q46,40 100,37 Q154,40 152,96 Q146,60 100,57 Q54,60 48,96 Z" />;
    case "kesik":
      return <path {...p} transform={t} d="M44,118 Q40,34 100,32 Q160,34 156,118 L150,118 Q150,86 142,76 L58,76 Q50,86 50,118 Z" />;
    case "yanayatik":
      return (
        <g transform={t}>
          <path {...p} d="M46,98 Q44,34 106,33 Q158,40 154,92 Q150,58 116,56 Q92,58 70,50 Q50,66 46,98 Z" />
          <path d="M70,50 Q84,44 96,40" stroke={shade(hc, 1.6)} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
    case "ibik":
      return (
        <g transform={t}>
          <path fill={hc} opacity={0.35} d="M50,84 Q52,44 100,40 Q148,44 150,84 Q140,60 100,58 Q60,60 50,84 Z" />
          <path {...p} d="M88,64 Q82,22 100,8 Q118,22 112,64 Z" />
        </g>
      );
    case "afro":
      return <path {...p} transform={t} d="M48,92 Q50,50 100,48 Q150,50 152,92 Q140,66 100,64 Q60,66 48,92 Z" />;
    case "kivircik":
      return <g {...p}>{curls(rx - 4, ry - 6, 200, 340, 8, 13, l.head === 3)}</g>;
    case "dazlak":
      return (
        <g>
          <ellipse cx={100 - rx * 0.35} cy={100 - ry * 0.7} rx={12} ry={6} fill="#fff" opacity={0.35} transform={`rotate(-20 ${100 - rx * 0.35} ${100 - ry * 0.7})`} />
          {l.old && (
            <>
              <path {...p} d={`M${100 - rx + 2},${92} Q${100 - rx - 4},${108} ${100 - rx + 6},${118} Q${100 - rx + 10},${104} ${100 - rx + 2},${92}Z`} />
              <path {...p} d={`M${100 + rx - 2},${92} Q${100 + rx + 4},${108} ${100 + rx - 6},${118} Q${100 + rx - 10},${104} ${100 + rx - 2},${92}Z`} />
            </>
          )}
        </g>
      );
    default:
      return null;
  }
}

function Torso({ l }: { l: Look }) {
  const c = l.outfitColor;
  const dark = shade(c, 0.75);
  const body = "M14,240 C18,204 46,188 100,188 C154,188 182,204 186,240 Z";
  switch (l.outfit) {
    case "kapusonlu":
      return (
        <g>
          <path fill={c} {...ink} d="M50,200 Q52,176 100,174 Q148,176 150,200 Z" />
          <path fill={c} {...ink} d={body} />
          <path d="M88,192 L86,226 M112,192 L114,226" stroke={INK} strokeWidth={3} />
          <circle cx={86} cy={228} r={3} fill={INK} />
          <circle cx={114} cy={228} r={3} fill={INK} />
        </g>
      );
    case "gomlek":
      return (
        <g>
          <path fill={c} {...ink} d={body} />
          <path fill={shade(c, 1.12)} {...ink} d="M80,186 L100,210 L92,214 Z M120,186 L100,210 L108,214 Z" />
          <path d="M100,210 L100,240" stroke={INK} strokeWidth={3} />
          <circle cx={100} cy={222} r={2.5} fill={INK} />
          <circle cx={100} cy={234} r={2.5} fill={INK} />
        </g>
      );
    case "ceket":
    case "deri":
      return (
        <g>
          <path fill={c} {...ink} d={body} />
          <path fill="#f4efe6" {...ink} d="M84,188 L100,226 L116,188 Z" />
          <path fill={dark} {...ink} d="M78,188 L100,232 L84,240 L64,200 Z M122,188 L100,232 L116,240 L136,200 Z" />
          {l.outfit === "deri" && <path d="M40,214 Q52,206 62,212" stroke="#fff" strokeOpacity={0.4} strokeWidth={4} fill="none" strokeLinecap="round" />}
        </g>
      );
    case "elbise":
      return (
        <g>
          <path fill={l.skin} {...ink} d={body} />
          <path fill={c} {...ink} d="M30,240 C34,222 52,214 70,212 Q100,232 130,212 C148,214 166,222 170,240 Z" />
          <path d="M70,212 L74,190 M130,212 L126,190" stroke={c} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "triko":
      return (
        <g>
          <path fill={c} {...ink} d={body} />
          <path d="M80,190 Q100,206 120,190" stroke={dark} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M80,190 Q100,206 120,190" stroke={INK} strokeWidth={2} fill="none" />
          {[52, 70, 130, 148].map((x) => (
            <path key={x} d={`M${x},${208} L${x},${240}`} stroke={dark} strokeWidth={2.5} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          <path fill={c} {...ink} d={body} />
          <path d="M82,189 Q100,206 118,189" stroke={INK} strokeWidth={3} fill="none" />
        </g>
      );
  }
}

function Eyes({ l }: { l: Look }) {
  const ys = 100;
  const xs = [80, 120];
  const white = l.drunk ? "#ffd9d4" : "#fffdf7";
  const lid = l.skin;
  return (
    <g>
      {xs.map((x, i) => {
        const dx = l.drunk ? (i === 0 ? 2 : -3) : 1;
        const dy = l.drunk ? 2 : 1;
        if (l.eyes === "kisik")
          return <path key={x} d={`M${x - 9},${ys} Q${x},${ys - 6} ${x + 9},${ys}`} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />;
        const rx = l.eyes === "iri" ? 11 : 9;
        const ry = l.eyes === "iri" ? 12 : 10;
        const pr = l.eyes === "iri" ? 5 : 4;
        const sleepy = l.eyes === "uykulu" || l.drunk;
        return (
          <g key={x}>
            <ellipse cx={x} cy={ys} rx={rx} ry={ry} fill={white} stroke={INK} strokeWidth={3} />
            <circle cx={x + dx} cy={ys + dy} r={pr} fill={INK} />
            <circle cx={x + dx + 1.5} cy={ys + dy - 1.5} r={1.3} fill="#fff" />
            {sleepy && (
              <path d={`M${x - rx - 1},${ys} Q${x},${ys - ry - 4} ${x + rx + 1},${ys} Z`} fill={lid} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            )}
            {l.makeup && !sleepy && <path d={`M${x - rx - 1},${ys - 2} Q${x},${ys - ry - 3} ${x + rx + 3},${ys - 5}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
}

function Brows({ l }: { l: Look }) {
  const c = l.old ? "#9a958e" : shade(l.hairColor, 0.8);
  const y = 82;
  const sets = [
    ["M68,82 L90,80", "M110,80 L132,82"],
    ["M68,84 Q79,74 91,80", "M109,80 Q121,74 132,84"],
    ["M68,76 L91,84", "M109,84 L132,76"],
    ["M68,82 L91,76", "M109,76 L132,82"],
  ];
  const s = sets[l.brows % 4];
  const thick = l.gender === "e" ? 7 : 5;
  return (
    <g stroke={c} strokeWidth={thick} strokeLinecap="round" fill="none" transform={`translate(0 ${y - 82})`}>
      <path d={s[0]} />
      <path d={s[1]} />
    </g>
  );
}

function Nose({ l }: { l: Look }) {
  const f = l.drunk ? "#e9806f" : shade(l.skin, 0.88);
  const p = { fill: f, stroke: INK, strokeWidth: 3.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (l.nose % 5) {
    case 0:
      return <ellipse {...p} cx={100} cy={124} rx={13} ry={11} />;
    case 1:
      return <path {...p} d="M100,98 L92,128 Q100,135 110,128 Z" />;
    case 2:
      return <path {...p} d="M98,96 Q120,116 112,130 Q102,134 94,126 Q100,112 98,96 Z" />;
    case 3:
      return <ellipse {...p} cx={100} cy={121} rx={8} ry={6.5} />;
    default:
      return (
        <g>
          <path {...p} d="M88,126 Q100,104 112,126 Q114,134 100,134 Q86,134 88,126 Z" />
          <circle cx={94} cy={129} r={2} fill={INK} />
          <circle cx={106} cy={129} r={2} fill={INK} />
        </g>
      );
  }
}

function Mouth({ l }: { l: Look }) {
  const lip = l.makeup ? l.lip : INK;
  const w = l.makeup ? 5 : SW;
  const base = { stroke: lip, strokeWidth: w, fill: "none", strokeLinecap: "round" as const };
  const y = 146;
  switch (l.mouth) {
    case "gulus":
      return <path d={`M86,${y - 4} Q100,${y + 12} 114,${y - 4} Z`} fill="#6b1f2a" stroke={lip} strokeWidth={w} strokeLinejoin="round" />;
    case "duz":
      return <path {...base} d={`M89,${y} L111,${y}`} />;
    case "sirit":
      return <path {...base} d={`M88,${y + 1} Q104,${y + 4} 114,${y - 6}`} />;
    case "acik":
      return <ellipse cx={100} cy={y + 1} rx={8} ry={7} fill="#6b1f2a" stroke={lip} strokeWidth={w} />;
    default:
      return <path {...base} d={`M88,${y + 4} Q100,${y - 6} 112,${y + 4}`} />;
  }
}

// sakalda birkaç kır tel
function GrayHairs({ rx }: { rx: number }) {
  const k = rx / 54;
  const pts: [number, number, number][] = [
    [100 - 30 * k, 150, -30], [100 + 30 * k, 152, 30], [94, 166, -10], [106, 167, 12], [100 - 42 * k, 132, -50], [100 + 43 * k, 134, 48], [100, 170, 0],
  ];
  return (
    <g stroke="#e6e1d8" strokeWidth={2.2} strokeLinecap="round" opacity={0.75}>
      {pts.map(([x, y, a], i) => (
        <path key={i} d={`M${x},${y} l0,6`} transform={`rotate(${a} ${x} ${y})`} />
      ))}
    </g>
  );
}

// kare kafada sakal da kare çeneyi takip etsin
function squareBeard(rx: number, ry: number) {
  const L = 100 - rx, R = 100 + rx, B = 100 + ry + 2, c = 30;
  return `M${L},104 L${L},${B - c} Q${L},${B} ${L + c},${B} L${R - c},${B} Q${R},${B} ${R},${B - c} L${R},104 Q${R - 4},150 126,152 Q100,168 74,152 Q${L + 4},150 ${L},104 Z`;
}

function Facial({ l, rx, ry }: { l: Look; rx: number; ry: number }) {
  const c = l.old ? "#cfcac2" : l.hairColor;
  const t = fit(rx, ry);
  const sq = l.head === 3;
  const cid = useId().replace(/[^a-zA-Z0-9]/g, "");
  switch (l.facial) {
    case "biyik":
      return <path fill={c} {...ink} strokeWidth={3} d="M82,139 Q91,129 100,135 Q109,129 118,139 Q109,143 100,139 Q91,143 82,139 Z" />;
    case "sakal":
      return (
        <g>

          {sq ? (
            <path fill={c} {...ink} strokeWidth={3} d={squareBeard(rx, ry)} />
          ) : (
            <path fill={c} {...ink} strokeWidth={3} transform={t} d="M47,104 Q48,170 100,176 Q152,170 153,104 Q150,148 126,152 Q100,168 74,152 Q50,148 47,104 Z" />
          )}
          <path fill={c} {...ink} strokeWidth={3} d="M84,139 Q92,131 100,136 Q108,131 116,139 Q108,142 100,140 Q92,142 84,139 Z" />
          {l.gray && <GrayHairs rx={rx} />}
        </g>
      );
    case "kirli":
      // kirli sakal yüzün dışına taşmasın: kafa biçimiyle kırpılır
      return (
        <g>
          <defs>
            <clipPath id={`k${cid}`}>
              {sq ? <rect x={100 - rx} y={100 - ry} width={rx * 2} height={ry * 2} rx={30} /> : <ellipse cx={100} cy={100} rx={rx} ry={ry} />}
            </clipPath>
          </defs>
          <g clipPath={`url(#k${cid})`}>
            {sq ? (
              <path fill={c} opacity={0.28} d={squareBeard(rx, ry)} />
            ) : (
              <path fill={c} opacity={0.28} transform={t} d="M48,108 Q50,170 100,176 Q150,170 152,108 Q146,150 124,154 Q100,168 76,154 Q54,150 48,108 Z" />
            )}
          </g>
        </g>
      );
    case "kecisakal":
      // keçi sakal çenenin ucuna oturur (kafa boyuna göre)
      return <path fill={c} {...ink} strokeWidth={3} transform={`translate(0 ${ry - 62})`} d="M92,156 Q100,176 108,156 Q100,161 92,156 Z" />;
    default:
      return null;
  }
}

function HeadShape({ l, rx, ry }: { l: Look; rx: number; ry: number }) {
  if (l.head === 3) return <rect x={100 - rx} y={100 - ry} width={rx * 2} height={ry * 2} rx={30} fill={l.skin} {...ink} />;
  return <ellipse cx={100} cy={100} rx={rx} ry={ry} fill={l.skin} {...ink} />;
}

export default function Avatar({ look, className, style, face }: { look: Look; className?: string; style?: React.CSSProperties; face?: boolean }) {
  const l = look;
  const { rx, ry } = HEADS[l.head % 4];
  const tilt = l.drunk ? -7 : 0;
  return (
    <svg viewBox={face ? "24 14 152 152" : "0 0 200 240"} preserveAspectRatio="xMidYMid slice" className={className} style={style} aria-hidden>
      <g transform={`rotate(${tilt} 100 200)`}>
        <BackHair l={l} rx={rx} ry={ry} />
        <Torso l={l} />
        <rect x={84} y={150} width={32} height={44} fill={l.skin} {...ink} />
        <path d="M84,178 Q100,190 116,178" stroke={shade(l.skin, 0.8)} strokeWidth={3} fill="none" />
        {l.chain && <path d="M76,194 Q100,222 124,194" stroke="#e2b23c" strokeWidth={3.5} fill="none" strokeDasharray="5 3" />}
        <ellipse cx={100 - rx} cy={106} rx={9} ry={13} fill={l.skin} {...ink} strokeWidth={3} />
        <ellipse cx={100 + rx} cy={106} rx={9} ry={13} fill={l.skin} {...ink} strokeWidth={3} />
        <HeadShape l={l} rx={rx} ry={ry} />
        {(l.makeup || l.drunk) && (
          <g opacity={l.drunk ? 0.55 : 0.3} fill={l.drunk ? "#e2473b" : "#e8708a"}>
            <ellipse cx={72} cy={124} rx={10} ry={6} />
            <ellipse cx={128} cy={124} rx={10} ry={6} />
          </g>
        )}
        {l.old && (
          <g stroke={shade(l.skin, 0.7)} strokeWidth={2.5} fill="none" strokeLinecap="round">
            <path d="M78,66 Q100,60 122,66" />
            <path d="M82,72 Q100,67 118,72" />
            <path d="M62,98 L56,96 M62,104 L56,106 M138,98 L144,96 M138,104 L144,106" />
            <path d="M84,134 Q80,142 82,150 M116,134 Q120,142 118,150" />
          </g>
        )}
        {l.young && (
          <g fill="#d9584a" opacity={0.75}>
            <circle cx={70} cy={132} r={2.6} />
            <circle cx={76} cy={138} r={2} />
            <circle cx={128} cy={74} r={2.3} />
          </g>
        )}
        <Facial l={l} rx={rx} ry={ry} />
        <Eyes l={l} />
        <Brows l={l} />
        <Nose l={l} />
        <Mouth l={l} />
        <FrontHair l={l} rx={rx} ry={ry} />
        {l.earrings && (
          <g fill="#e2b23c" stroke={INK} strokeWidth={2}>
            <circle cx={100 - rx} cy={124} r={5} />
            <circle cx={100 + rx} cy={124} r={5} />
          </g>
        )}
        {l.glasses && (
          <g fill={l.shades ? "#15131a" : "#bfe3ff"} fillOpacity={l.shades ? 0.92 : 0.25} stroke={INK} strokeWidth={3.5}>
            <rect x={66} y={89} width={28} height={22} rx={7} />
            <rect x={106} y={89} width={28} height={22} rx={7} />
            <path d="M94,98 Q100,94 106,98" fill="none" />
          </g>
        )}
        {l.cap && (
          <g>
            <path fill={l.outfitColor === "#2a2a33" ? "#c23b2f" : "#2a2a33"} {...ink} d={`M${100 - rx - 4},${78} Q${100 - rx},${100 - ry - 8} 100,${100 - ry - 10} Q${100 + rx},${100 - ry - 8} ${100 + rx + 4},${78} Z`} />
            <path fill={shade(l.outfitColor === "#2a2a33" ? "#c23b2f" : "#2a2a33", 0.7)} {...ink} d={`M${100 - rx - 8},${78} Q100,${68} ${100 + rx + 30},${84} Q${100 + rx + 22},${92} 100,${86} Q${100 - rx + 10},${86} ${100 - rx - 8},${84} Z`} />
          </g>
        )}
      </g>
    </svg>
  );
}
