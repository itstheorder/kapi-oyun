import { memo, useId } from "react";
import type { VenueKey } from "../../game/types";

// Kapının önündeki ip ve direkler: her mekanın kendi ipi (Emir'in seçimi, 2026-12-10).
// Piksel ölçülerinde çizilir (genişlik sahneden gelir), böylece direkler ve bağlantılar esnemez.
// Bağlantı gerçek direklerdeki gibi: direğin yanında halka, ipin ucunda metal başlık ve kanca.
type Metal = "chrome" | "gold" | "black";
type Line = "velvet" | "twist" | "silk";
type RopeStyle = { post: Metal; fit: Metal; top: "ball" | "flat" | "crown"; line: Line; color: string; color2: string; tassel?: boolean; sag: number };

const ROPES: Record<VenueKey, RopeStyle> = {
  // sokak: siyah direkte halat
  arkasoda: { post: "black", fit: "chrome", top: "flat", line: "twist", color: "#c9ad7c", color2: "#86693f", sag: 28 },
  // orta: krom direkte lacivert kadife
  loca: { post: "chrome", fit: "chrome", top: "ball", line: "velvet", color: "#22386e", color2: "#14224a", sag: 30 },
  // züppe: altın direkte beyaz kadife
  bortie: { post: "gold", fit: "gold", top: "ball", line: "velvet", color: "#f1ecf3", color2: "#b9adc2", sag: 30 },
  // çok zengin: taçlı altın direkte püsküllü şampanya ipek
  klinik: { post: "gold", fit: "gold", top: "crown", line: "silk", color: "#efdcae", color2: "#c9a861", tassel: true, sag: 34 },
};

const METAL: Record<Metal, { a: string; hi: string; lo: string; edge: string }> = {
  chrome: { a: "#9a9ea6", hi: "#f7f9fb", lo: "#5a5e66", edge: "#3a3d44" },
  gold: { a: "#c9962e", hi: "#fff0b8", lo: "#8a5f14", edge: "#5e3f0b" },
  black: { a: "#2a2830", hi: "#6b6774", lo: "#121116", edge: "#050507" },
};

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))));
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, "0")).join("")}`;
}

function Rope({ venue, w, h }: { venue: VenueKey; w: number; h: number }) {
  const uid = useId().replace(/:/g, "");
  const s = ROPES[venue];
  const P = METAL[s.post], F = METAL[s.fit];
  const pw = 14; // direk gövdesi
  const px = [Math.round(w * 0.045) + pw / 2, w - Math.round(w * 0.045) - pw / 2];
  const top = Math.max(10, h * 0.16); // gövdenin tepesi
  const ry = top + 9; // halkanın yüksekliği
  const thick = s.line === "twist" ? 8 : s.line === "silk" ? 8 : 9;
  // ipin ucu: halkadan kancayla iner, metal başlık ipe doğru eğik durur
  const ringOff = pw / 2 + 4.5;
  const capLen = 13;
  const sag = Math.max(10, Math.min(s.sag, h - ry - thick - 10));
  const end = (side: 1 | -1) => {
    const x = (side === 1 ? px[0] : px[1]) + side * ringOff;
    const hook = { x: x + side * 4.5, y: ry + 5 }; // kancanın bittiği, başlığın başladığı yer
    const ctrl = { x: w / 2, y: ry + 6 + sag * 2 };
    const dx = ctrl.x - hook.x, dy = ctrl.y - hook.y, L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    return { ring: { x, y: ry }, hook, cap: { x: hook.x + ux * capLen, y: hook.y + uy * capLen }, ang: (Math.atan2(uy, ux) * 180) / Math.PI };
  };
  const L = end(1), R = end(-1);
  const d = `M${L.cap.x.toFixed(1)},${L.cap.y.toFixed(1)} Q${w / 2},${(L.cap.y + sag * 2).toFixed(1)} ${R.cap.x.toFixed(1)},${R.cap.y.toFixed(1)}`;
  const g = (k: string) => `url(#${k}${uid})`;

  const post = (x: number, side: 1 | -1) => {
    const e = side === 1 ? L : R;
    return (
      <g key={side}>
        {/* taban */}
        <ellipse cx={x} cy={h - 3} rx={pw * 1.55} ry={5.5} fill={P.lo} stroke={P.edge} strokeWidth={1} />
        <path d={`M${x - pw * 1.3},${h - 4} Q${x},${h - 16} ${x + pw * 1.3},${h - 4} Z`} fill={g("pm")} stroke={P.edge} strokeWidth={1} />
        {/* gövde */}
        <rect x={x - pw / 2} y={top} width={pw} height={h - top - 8} fill={g("pm")} stroke={P.edge} strokeWidth={1} />
        <rect x={x - pw / 2 + 3} y={top + 2} width={2.2} height={h - top - 14} fill={P.hi} opacity={0.55} rx={1} />
        {/* üst bilezik */}
        <rect x={x - pw / 2 - 2} y={top - 1} width={pw + 4} height={5} rx={1.5} fill={g("pm")} stroke={P.edge} strokeWidth={1} />
        {/* tepe */}
        {s.top === "ball" && <circle cx={x} cy={top - 6} r={pw * 0.6} fill={g("pb")} stroke={P.edge} strokeWidth={1} />}
        {s.top === "flat" && <rect x={x - pw / 2 - 1} y={top - 6} width={pw + 2} height={6} rx={1.5} fill={g("pm")} stroke={P.edge} strokeWidth={1} />}
        {s.top === "crown" && (
          <g>
            <circle cx={x} cy={top - 6} r={pw * 0.55} fill={g("pb")} stroke={P.edge} strokeWidth={1} />
            <path d={`M${x - 6.5},${top - 11} L${x - 7},${top - 20} L${x - 3.2},${top - 15} L${x},${top - 22} L${x + 3.2},${top - 15} L${x + 7},${top - 20} L${x + 6.5},${top - 11} Z`} fill={g("pb")} stroke={P.edge} strokeWidth={1} strokeLinejoin="round" />
            <circle cx={x} cy={top - 22} r={1.6} fill={F.hi} />
          </g>
        )}
        {/* halka yuvası: direğin yanında küçük blok, içinden halka */}
        <rect x={side === 1 ? x + pw / 2 - 1 : x - pw / 2 - 3} y={ry - 3.5} width={4} height={7} rx={1} fill={g("fm")} stroke={F.edge} strokeWidth={0.8} />
        <circle cx={e.ring.x} cy={e.ring.y} r={3.6} fill="none" stroke={F.edge} strokeWidth={3.2} />
        <circle cx={e.ring.x} cy={e.ring.y} r={3.6} fill="none" stroke={F.a} strokeWidth={2} />
        <path d={`M${e.ring.x - side * 1.5},${e.ring.y - 2.6} a3.6,3.6 0 0 ${side === 1 ? 1 : 0} ${side * 3},0.8`} fill="none" stroke={F.hi} strokeWidth={1} />
        {/* kanca: halkadan geçip başlığa iner */}
        <path d={`M${e.ring.x},${e.ring.y + 3.6} C${e.ring.x},${e.ring.y + 7} ${e.hook.x - side * 2},${e.hook.y + 1} ${e.hook.x},${e.hook.y}`} fill="none" stroke={F.edge} strokeWidth={3.4} strokeLinecap="round" />
        <path d={`M${e.ring.x},${e.ring.y + 3.6} C${e.ring.x},${e.ring.y + 7} ${e.hook.x - side * 2},${e.hook.y + 1} ${e.hook.x},${e.hook.y}`} fill="none" stroke={F.a} strokeWidth={2} strokeLinecap="round" />
        {/* ipin metal başlığı */}
        <g transform={`translate(${e.hook.x},${e.hook.y}) rotate(${e.ang})`}>
          <rect x={-1} y={-(thick + 3) / 2} width={capLen + 2} height={thick + 3} rx={2.5} fill={g("fc")} stroke={F.edge} strokeWidth={1} />
          <rect x={capLen - 3} y={-(thick + 4) / 2} width={3} height={thick + 4} rx={1} fill={g("fc")} stroke={F.edge} strokeWidth={0.8} />
          <rect x={1.5} y={-(thick + 3) / 2 + 1.3} width={capLen - 5} height={1.6} rx={0.8} fill={F.hi} opacity={0.8} />
        </g>
        {s.tassel && (
          <g transform={`translate(${e.cap.x},${e.cap.y + thick / 2})`}>
            <path d="M0,0 L0,5" stroke={s.color2} strokeWidth={1.4} />
            <circle cy={6.5} r={3} fill={g("pb")} stroke={F.edge} strokeWidth={0.7} />
            <path d="M-3,9 Q-5,17 -5.5,22 L5.5,22 Q5,17 3,9 Z" fill={s.color} stroke={s.color2} strokeWidth={0.9} />
            <path d="M-2.5,11 L-3.5,21.5 M0,11 L0,21.5 M2.5,11 L3.5,21.5" stroke={s.color2} strokeWidth={0.8} />
          </g>
        )}
      </g>
    );
  };

  const line = () => {
    const c = s.color, c2 = s.color2;
    const shadow = <path d={d} fill="none" stroke="rgba(0,0,0,.42)" strokeWidth={thick + 2} transform="translate(0,3.5)" />;
    if (s.line === "velvet")
      return (
        <>
          {shadow}
          <path d={d} fill="none" stroke={c2} strokeWidth={thick} />
          <path d={d} fill="none" stroke={c} strokeWidth={thick - 3} transform="translate(0,-0.6)" />
          <path d={d} fill="none" stroke={shade(c, 0.45)} strokeWidth={1.8} transform="translate(0,-2.4)" opacity={0.85} />
        </>
      );
    if (s.line === "silk")
      return (
        <>
          {shadow}
          <path d={d} fill="none" stroke={c2} strokeWidth={thick} />
          <path d={d} fill="none" stroke={c} strokeWidth={thick - 2.5} />
          <path d={d} fill="none" stroke={c2} strokeWidth={thick - 2.5} strokeDasharray="1.3 4.2" opacity={0.7} />
          <path d={d} fill="none" stroke="#fffaf0" strokeWidth={1.5} transform="translate(0,-1.8)" opacity={0.9} />
        </>
      );
    // halat: iki ton burgu
    return (
      <>
        {shadow}
        <path d={d} fill="none" stroke={shade(c2, -0.35)} strokeWidth={thick} />
        <path d={d} fill="none" stroke={c} strokeWidth={thick - 1.6} />
        <path d={d} fill="none" stroke={c2} strokeWidth={thick - 1.6} strokeDasharray="2.4 3.4" />
        <path d={d} fill="none" stroke={shade(c, 0.45)} strokeWidth={1.3} strokeDasharray="2.2 3.6" strokeDashoffset={2.8} transform="translate(0,-1.9)" />
      </>
    );
  };

  return (
    <svg className="rope-svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <defs>
        <linearGradient id={`pm${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor={P.lo} />
          <stop offset=".38" stopColor={P.hi} />
          <stop offset=".6" stopColor={P.a} />
          <stop offset="1" stopColor={P.lo} />
        </linearGradient>
        <radialGradient id={`pb${uid}`} cx=".35" cy=".32" r=".8">
          <stop offset="0" stopColor={s.post === "black" ? "#8a8692" : "#ffffff"} />
          <stop offset=".3" stopColor={P.hi} />
          <stop offset=".7" stopColor={P.a} />
          <stop offset="1" stopColor={P.lo} />
        </radialGradient>
        <linearGradient id={`fm${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor={F.lo} />
          <stop offset=".45" stopColor={F.hi} />
          <stop offset="1" stopColor={F.lo} />
        </linearGradient>
        <linearGradient id={`fc${uid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={F.hi} />
          <stop offset=".45" stopColor={F.a} />
          <stop offset="1" stopColor={F.lo} />
        </linearGradient>
      </defs>
      {line()}
      {post(px[0], 1)}
      {post(px[1], -1)}
    </svg>
  );
}

export default memo(Rope);
