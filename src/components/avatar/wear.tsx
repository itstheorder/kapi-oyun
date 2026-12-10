import type { Look } from "../../game/types";
import { mix, lum, lighten } from "./color";

// Kıyafetler ("Desenli" tarz). Her tipin ayırt edici bir işareti var; kapı kuralları buna dayanıyor:
// tişört = kısa kol + çıplak kol, kapüşonlu = boyunda kapüşon + ipler + kanguru cep (rules.ts "kiyafet").
// Koordinatlar erkek gövdesine göre (yerel y 280'e kadar; kadraj ~264'te kesiliyor). Kadında yatayda 0.86 daralır.
// Yollar yalnız mutlak "x,y" çiftleri kullanır, böylece aynalama tek regex.
export type Box = { x0: number; x1: number; top: number; bot: number };
export type WearCtx = { o: Record<string, unknown>; ln: string; sk: string; id: string };

const mir = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${+(200 - +x).toFixed(1)},${y}`);
const both = (d: string) => `${d} ${mir(d)}`;
const pal = (l: Look) => {
  const oc = l.outfitColor, d = lum(oc) < 0.28;
  return {
    oc, d,
    osh: mix(oc, "#2a1430", d ? 0.25 : 0.3),
    ohl: lighten(oc, d ? 0.16 : 0.3),
    dl: d ? lighten(oc, 0.36) : mix(oc, "#3b2420", 0.55), // kumaş üstü detay çizgisi
    acc: d ? "#f2b134" : lum(oc) > 0.75 ? "#c23b2f" : "#fff4e0", // baskı/desen rengi
  };
};
export const lookHash = (l: Look, k = 0) => (l.nose * (3 + k) + l.brows * (5 + k) + l.head * (7 + k) + l.hair.length * (k + 1) + l.skin.charCodeAt(3) + l.outfitColor.charCodeAt(2) * (k + 1)) % 997;

// omuz: boyundan yatay çıkıp yuvarlak omuz başına iner (eski kubbe biçimi omuz okunmuyordu)
const BODY = "M20,280 C20,240 24,218 42,209 C56,202 72,197 86,194 Q100,191 114,194 C128,197 144,202 158,209 C176,218 180,240 180,280 Z";
const SEAM = "M52,205 C46,222 45,248 45,280";
const SILVER = "#c9ccd2";

const rib = (d: string, ln: string, fill: string, w: number) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={ln} strokeWidth={w + 2.6} />
    <path d={d} stroke={fill} strokeWidth={w} />
  </g>
);

export function wear(l: Look, c: WearCtx): { back: JSX.Element | null; under: JSX.Element; over: JSX.Element | null } {
  const p = pal(l);
  const { o, ln, sk, id } = c;
  const thin = { ...o, strokeWidth: 2 };
  // koyu kumaşta iç çizgiler açık renkli, yoksa kahverengi kontur kayboluyor
  const io = p.d ? { stroke: p.dl, strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const } : thin;
  const det = { stroke: p.dl, strokeWidth: 1.8, fill: "none", strokeLinecap: "round" as const };
  const h = lookHash(l, 11);
  const clip = `cl${id}`;
  const cp = (el: JSX.Element) => <g clipPath={`url(#${clip})`}>{el}</g>;
  const base = (fill: string, extra?: JSX.Element) => (
    <>
      <clipPath id={clip}><path d={BODY} /></clipPath>
      <path d={BODY} fill={fill} />
      {extra}
      <path d={BODY} fill="none" {...o} />
    </>
  );
  const seams = <path d={both(SEAM)} {...det} strokeWidth={2} />;
  let under: JSX.Element, over: JSX.Element | null = null, back: JSX.Element | null = null;

  switch (l.outfit) {
    case "tisort": {
      const hy = 234;
      const k = h % 4;
      let print: JSX.Element | null = null;
      if (k === 0) print = cp(<g fill={p.acc} opacity={0.9}>{[214, 228, 242, 256].map((y) => <rect key={y} x={0} y={y} width={200} height={6} />)}</g>);
      if (k === 1) print = <g><circle cx={100} cy={236} r={15} fill={p.acc} {...thin} /><path d="M103,223 L93,239 L101,239 L96,250 L109,233 L101,233 Z" fill={p.oc} /></g>;
      if (k === 2) print = <g {...thin} fill="none"><path d="M84,224 L116,224 L100,242 Z" fill={p.acc} /><path d="M100,242 L100,254 M91,255 L109,255" stroke={p.acc} strokeWidth={3} /><circle cx={111} cy={222} r={3.4} fill="#d9584a" stroke="none" /></g>;
      if (k === 3) print = <path d="M100,220 L104.6,230.6 L116,231.3 L107.4,238.6 L110.6,249.4 L100,243.4 L89.4,249.4 L92.6,238.6 L84,231.3 L95.4,230.6 Z" fill={p.acc} {...thin} />;
      under = base(p.oc, <>
        {print}
        {cp(<>
          <path d={both(`M0,${hy} L49,${hy + 4} L50,280 L0,280 Z`)} fill={sk} />
          <path d={both(`M0,${hy - 7} L49,${hy - 3} L49,${hy + 4} L0,${hy} Z`)} fill={p.osh} />
          <path d={both(`M0,${hy} L49,${hy + 4}`)} {...o} strokeWidth={2.2} fill="none" />
        </>)}
        <path d={both(`M52,205 C47,220 47,${hy - 8} 48,${hy + 4}`)} {...io} fill="none" />
        <path d={both(`M49,${hy + 4} L50,280`)} {...o} strokeWidth={2} fill="none" />
      </>);
      over = rib("M80,193 Q100,210 120,193", ln, p.osh, 5);
      break;
    }
    case "kapusonlu": {
      const string = p.d ? "#f4efe6" : lighten(p.oc, 0.6);
      // kapüşon boynun arkasında durur; iç gölgesi de boynun arkasında kalır (önde yarım daire gibi duruyordu)
      back = <g>
        <path d="M52,216 C44,182 66,160 100,160 C134,160 156,182 148,216 Z" fill={p.osh} {...o} />
        <path d="M72,204 C72,180 84,172 100,172 C116,172 128,180 128,204 Z" fill={mix(p.osh, "#120a14", 0.5)} />
      </g>;
      under = base(p.oc, <>
        <path d="M76,226 L124,226 L124,235 L76,235 Z" fill={p.acc} {...thin} />
        {cp(<path d={both("M0,244 L50,248 M0,252 L50,256")} stroke={p.acc} strokeWidth={4} fill="none" />)}
        <path d="M58,280 C60,254 66,248 74,248 L126,248 C134,248 140,254 142,280" {...io} fill={mix(p.oc, "#2a1430", 0.1)} />
        <path d="M66,254 Q70,266 68,280 M134,254 Q130,266 132,280" {...det} />
        {seams}
      </>);
      over = <g>
        {rib("M70,195 Q100,222 130,195", ln, p.acc, 8)}
        <path d="M91,208 L89,232 M109,208 L111,232" stroke={ln} strokeWidth={4.6} fill="none" strokeLinecap="round" />
        <path d="M91,208 L89,232 M109,208 L111,232" stroke={string} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </g>;
      break;
    }
    case "gomlek": {
      // ekose / düz (ince çizgili) / çiçekli; çiçekli yalnız gençlere ve rahat tiplere (yaşlı ya da resmi biri giymez)
      const k = l.plain ? 1 : h % 3 === 2 && l.old ? 0 : h % 3;
      let pat: JSX.Element;
      if (k === 1) {
        pat = cp(<g stroke={p.d ? "#ffffff" : p.dl} strokeOpacity={p.d ? 0.14 : 0.25} strokeWidth={1}>{Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${i * 6},180 L${i * 6},280`} />)}</g>);
      } else if (k === 0) {
        const xs = Array.from({ length: 12 }, (_, i) => 6 + i * 16), ys = [200, 216, 232, 248, 264];
        pat = cp(<g>
          {xs.map((x) => <rect key={x} x={x} y={180} width={6} height={100} fill={p.osh} opacity={0.5} />)}
          {ys.map((y) => <rect key={y} x={0} y={y} width={200} height={6} fill={p.osh} opacity={0.5} />)}
          {xs.map((x) => <path key={"t" + x} d={`M${x + 11},180 L${x + 11},280`} stroke={p.acc} strokeWidth={1} opacity={0.55} />)}
        </g>);
      } else {
        const fl = [[40, 222], [74, 210], [66, 244], [128, 214], [146, 246], [162, 220], [116, 258], [34, 256], [88, 262]];
        pat = cp(<g>{fl.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
          <path d="M0,0 C6,-10 14,-6 10,0 C14,6 6,10 0,0 C-6,10 -14,6 -10,0 C-14,-6 -6,-10 0,0 Z" fill={i % 2 ? "#4b9a5a" : p.acc} opacity={0.9} />
          <circle r={2.4} fill="#f2b134" />
        </g>)}</g>);
      }
      under = base(p.oc, <>
        {pat}
        <path d="M96,206 L96,280 M104,206 L104,280" {...det} strokeWidth={1.6} />
        {[218, 234, 250].map((y) => <circle key={y} cx={100} cy={y} r={2.2} fill={p.d ? "#f4efe6" : lighten(p.oc, 0.6)} stroke={ln} strokeWidth={1} />)}
        <path d="M58,216 L80,216 L80,236 Q69,240 58,236 Z" {...det} />
        <path d="M58,222 L80,222" {...det} />
        {seams}
      </>);
      over = <path d={both("M84,192 L99,208 L86,218 L76,199 Z")} fill={p.ohl} {...o} strokeWidth={2.2} />;
      break;
    }
    case "ceket": {
      const shirt = "#f6efe2";
      const lapFill = mix(p.oc, "#120a14", 0.45);
      // kravat yalnız yetişkin erkekte
      const tie = h % 3 === 0 && l.gender === "e" && !l.young;
      under = base(p.oc, <>
        {cp(<g stroke={p.d ? "#ffffff" : p.dl} strokeOpacity={p.d ? 0.16 : 0.35} strokeWidth={1}>{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${i * 7},180 L${i * 7},280`} />)}</g>)}
        <path d="M84,194 L100,252 L116,194 Z" fill={tie ? shirt : "#2a2a33"} {...thin} />
        {tie && <path d={both("M86,195 L97,208 L90,213 Z")} fill={shirt} {...thin} />}
        {tie && <path d="M97,207 L103,207 L107,242 L100,250 L93,242 Z" fill={l.outfitColor === "#c23b2f" ? "#2f8f83" : "#c23b2f"} {...thin} />}
        <path d={both("M84,194 L100,250 L70,222 L71,211 L62,206 L76,195 Z")} fill={lapFill} {...(p.d ? { ...io, fill: lapFill } : { ...o, strokeWidth: 2.2 })} />
        <path d={both("M78,204 L96,238")} stroke="#fff" strokeOpacity={0.3} strokeWidth={2} />
        <path d="M100,250 Q99,264 92,280 M100,250 Q101,264 108,280" {...io} fill="none" />
        <circle cx={104} cy={256} r={2.6} fill={p.dl} stroke={ln} strokeWidth={1} />
        <path d={both("M54,254 L80,252 L80,259 L54,261 Z")} {...io} fill={p.osh} />
        <path d="M122,232 L144,228" {...io} />
        <path d="M124,231.6 L128,220 L133,230 L138,221 L142,228.6 Z" fill={p.acc} {...thin} strokeWidth={1.6} />
        {seams}
      </>);
      break;
    }
    case "deri": {
      // altında kapüşonlu varsa: kapüşon boynun arkasında, yakada ip, göğüste baskı
      const HOOD = "#1f1e24";
      const tee = l.hood ? HOOD : p.d ? "#ece4d6" : "#2a2a33";
      if (l.hood) {
        back = <g>
          <path d="M54,214 C46,182 68,162 100,162 C132,162 154,182 146,214 Z" fill={HOOD} {...o} />
          <path d="M72,204 C72,182 84,174 100,174 C116,174 128,182 128,204 Z" fill="#0e0d12" />
        </g>;
        over = <g>
          {rib("M74,196 Q100,216 126,196", ln, "#2c2b33", 6)}
          <path d="M93,206 L92,222 M107,206 L108,222" stroke={ln} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M93,206 L92,222 M107,206 L108,222" stroke="#e9e4da" strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>;
      }
      const lapL = "M86,194 L100,218 L82,240 L56,212 L68,199 Z";
      const lapR = "M114,194 L100,218 L122,234 L144,208 L132,198 Z";
      const lapFill = p.d ? lighten(p.oc, 0.1) : p.osh;
      const lo = p.d ? io : { ...o, strokeWidth: 2.2 };
      const stitch = { stroke: p.d ? "#d8c8b0" : "#f4efe6", strokeWidth: 1.2, strokeDasharray: "2.5 2.5", fill: "none", opacity: 0.8 };
      const snap = (x: number, y: number) => <circle key={x} cx={x} cy={y} r={2.4} fill={SILVER} stroke={ln} strokeWidth={1} />;
      under = base(p.oc, <>
        <path d="M86,194 L100,218 L114,194 Z" fill={tee} {...thin} />
        {l.hood && <path d="M84,240 L90,236 L92,246 M95,236 L100,248 L104,236" stroke="#e9e4da" strokeWidth={3} fill="none" strokeLinecap="round" />}
        <path d={lapL} fill={lapFill} {...lo} />
        <path d={lapR} fill={lapFill} {...lo} />
        <path d={lapL} {...stitch} transform="translate(100 218) scale(0.84) translate(-100 -218)" />
        <path d={lapR} {...stitch} transform="translate(100 218) scale(0.84) translate(-100 -218)" />
        <path d="M100,218 L91,280" stroke={ln} strokeWidth={4.6} />
        <path d="M100,218 L91,280" stroke={SILVER} strokeWidth={2.8} strokeDasharray="1.6 1.4" />
        <rect x={95} y={222} width={7} height={5} rx={1.2} fill={SILVER} stroke={ln} strokeWidth={1} transform="rotate(10 98 224)" />
        {snap(59, 212)}{snap(141, 208)}
        <path d="M122,250 L146,242" stroke={ln} strokeWidth={3.8} /><path d="M122,250 L146,242" stroke={SILVER} strokeWidth={2.2} />
        <g fill={SILVER} stroke={ln} strokeWidth={0.8}>{[[34, 224], [42, 214], [53, 207], [166, 224], [158, 214], [147, 207]].map(([x, y]) => <path key={x} d={`M${x},${y - 3} L${x + 3},${y} L${x},${y + 3} L${x - 3},${y} Z`} />)}</g>
        <path d={both(SEAM)} {...stitch} transform="translate(3 0)" />
        <g stroke="#fff" strokeOpacity={0.42} strokeWidth={3.4} fill="none" strokeLinecap="round">
          <path d="M30,228 Q36,208 54,200" />
          <path d="M152,206 Q164,214 168,232" strokeOpacity={0.25} />
        </g>
        {seams}
      </>);
      break;
    }
    case "triko": {
      const zz = Array.from({ length: 26 }, (_, i) => `${i * 8},${i % 2 ? 220 : 230}`).join(" L");
      under = base(p.oc, <>
        {cp(<g>{Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${4 + i * 8},246 L${4 + i * 8},280`} stroke={p.dl} strokeWidth={1.3} opacity={0.4} />)}</g>)}
        {cp(<g>
          <rect x={0} y={212} width={200} height={26} fill={p.acc} />
          <path d={`M${zz}`} stroke={p.oc} strokeWidth={3.4} fill="none" />
          {Array.from({ length: 25 }, (_, i) => <circle key={i} cx={4 + i * 8} cy={216} r={1.4} fill={p.oc} />)}
          {Array.from({ length: 25 }, (_, i) => <circle key={"b" + i} cx={4 + i * 8} cy={234} r={1.4} fill={p.oc} />)}
          <path d="M0,212 L200,212 M0,238 L200,238" stroke={ln} strokeWidth={1.2} opacity={0.5} />
        </g>)}
        {seams}
      </>);
      over = <g>{rib("M78,193 Q100,214 122,193", ln, p.osh, 9)}<path d="M78,193 Q100,214 122,193" stroke={p.dl} strokeWidth={9} strokeDasharray="1.4 2.6" fill="none" opacity={0.7} /></g>;
      break;
    }
    default: {
      // elbise
      const dress = "M48,280 C48,246 56,226 76,218 Q88,216 100,228 Q112,216 124,218 C144,226 152,246 152,280 Z";
      under = base(sk, <>
        <path d={both("M72,206 Q86,210 96,208")} stroke={mix(sk, ln, 0.4)} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        <path d={both(SEAM)} stroke={mix(sk, ln, 0.45)} strokeWidth={1.8} fill="none" />
        {rib(both("M78,218 L80,197"), ln, p.oc, 3.2)}
        <clipPath id={`dr${id}`}><path d={dress} /></clipPath>
        <path d={dress} fill={p.oc} {...o} />
        <g fill={p.acc} opacity={0.85} clipPath={`url(#dr${id})`}>{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={56 + ((i * 37) % 88)} cy={232 + ((i * 13) % 32)} r={i % 3 ? 1.6 : 2.4} />)}</g>
        <path d="M60,246 Q66,232 78,228" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d="M50,256 Q100,262 150,256" {...det} strokeWidth={2.4} />
      </>);
    }
  }
  const fitG = (el: JSX.Element) => (l.gender === "k" ? <g transform="translate(100 0) scale(0.86 1) translate(-100 0)">{el}</g> : el);
  return { back: back && fitG(back), under: fitG(under), over: over && fitG(over) };
}
