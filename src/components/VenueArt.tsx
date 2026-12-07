// Mekan tanıtım görselleri: her mekan için ayrıntılı, hafif hareketli sokak sahnesi
type V = "arkasoda" | "loca" | "bortie" | "klinik";

const W = 300;
const H = 240;

// deterministik sayı dizisi (her açılışta aynı sahne)
function seq(seed: number, n: number) {
  const out: number[] = [];
  let x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    out.push(x / 2147483648);
  }
  return out;
}

function Person({ x, y, s = 1, c = "#0b0910", head = 5.2 }: { x: number; y: number; s?: number; c?: string; head?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
      <circle cx="0" cy="-27" r={head} />
      <path d="M-8 0 L-8.5 -14 Q-8 -20 -3 -21 L3 -21 Q8 -20 8.5 -14 L8 0 Z" />
    </g>
  );
}

function Skyline({ seed, y, h, color, win, n = 14, x0 = 0, x1 = W }: { seed: number; y: number; h: number; color: string; win: string; n?: number; x0?: number; x1?: number }) {
  const r = seq(seed, n * 6);
  const w = (x1 - x0) / n;
  const blocks = [];
  for (let i = 0; i < n; i++) {
    const bh = h * (0.45 + r[i] * 0.55);
    const bx = x0 + i * w;
    blocks.push(<rect key={`b${i}`} x={bx} y={y - bh} width={w + 0.5} height={bh} fill={color} />);
    for (let k = 0; k < 4; k++) {
      const q = r[n + i * 4 + k];
      if (q > 0.55)
        blocks.push(<rect key={`w${i}-${k}`} className={q > 0.9 ? "va-twinkle" : undefined} style={{ animationDelay: `${q * 4}s` }} x={bx + 2 + (k % 2) * (w / 2)} y={y - bh + 4 + Math.floor(k / 2) * 7} width={2} height={2.6} fill={win} />);
    }
  }
  return <g>{blocks}</g>;
}

function Neon({ id, x, y, text, size, color, glow, spacing = 2 }: { id: string; x: number; y: number; text: string; size: number; color: string; glow: string; spacing?: number }) {
  return (
    <g className="va-flicker">
      <text x={x} y={y} textAnchor="middle" fontSize={size} letterSpacing={spacing} fill={glow} filter={`url(#${id}-glow)`} style={{ fontFamily: "var(--head)" }}>{text}</text>
      <text x={x} y={y} textAnchor="middle" fontSize={size} letterSpacing={spacing} fill={color} style={{ fontFamily: "var(--head)" }}>{text}</text>
    </g>
  );
}

function Glow({ id }: { id: string }) {
  return (
    <filter id={`${id}-glow`} x="-30%" y="-60%" width="160%" height="220%">
      <feGaussianBlur stdDeviation="3.2" />
    </filter>
  );
}

function ArkaSoda() {
  const id = "va1";
  const bricks = [];
  for (let row = 0; row < 18; row++) {
    const yy = 70 + row * 8;
    bricks.push(<line key={`r${row}`} x1="40" x2="260" y1={yy} y2={yy} stroke="#4a2c26" strokeWidth="1" />);
    for (let c = 0; c < 12; c++) {
      const xx = 40 + c * 19 + (row % 2 ? 9 : 0);
      if (xx < 258) bricks.push(<line key={`c${row}-${c}`} x1={xx} x2={xx} y1={yy} y2={yy + 8} stroke="#4a2c26" strokeWidth="1" />);
    }
  }
  const bulbs = seq(7, 12);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="va">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14102a" />
          <stop offset="1" stopColor="#3a1f3d" />
        </linearGradient>
        <radialGradient id={`${id}-win`} cx=".5" cy=".6" r=".7">
          <stop offset="0" stopColor="#ffcf7a" />
          <stop offset="1" stopColor="#c46a2c" />
        </radialGradient>
        <radialGradient id={`${id}-spill`} cx=".5" cy="0" r="1">
          <stop offset="0" stopColor="rgba(255,190,110,.45)" />
          <stop offset="1" stopColor="rgba(255,190,110,0)" />
        </radialGradient>
        <linearGradient id={`${id}-wet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1d24" />
          <stop offset="1" stopColor="#140f16" />
        </linearGradient>
        <Glow id={id} />
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      <path d="M248 30 a12 12 0 1 0 8 20 a10 10 0 1 1 -8 -20z" fill="#f3e6c8" opacity=".9" />
      <Skyline seed={3} y={120} h={60} color="#1c1426" win="#ffcf7a" n={12} />
      {/* bina */}
      <rect x="36" y="62" width="228" height="148" fill="#6b3a30" />
      {bricks}
      <rect x="32" y="56" width="236" height="8" fill="#3b221e" />
      {/* bar penceresi */}
      <rect x="54" y="132" width="70" height="52" rx="3" fill={`url(#${id}-win)`} />
      <g fill="#5a2c1c" opacity=".85">
        <circle cx="74" cy="160" r="6" />
        <rect x="67" y="166" width="14" height="18" rx="5" />
        <circle cx="101" cy="157" r="6.5" />
        <rect x="93" y="164" width="16" height="20" rx="5" />
      </g>
      <rect x="54" y="132" width="70" height="52" rx="3" fill="none" stroke="#2b1814" strokeWidth="4" />
      <line x1="89" x2="89" y1="132" y2="184" stroke="#2b1814" strokeWidth="3" />
      {/* üst pencereler */}
      {[60, 112, 188, 226].map((x, i) => (
        <g key={x}>
          <rect x={x} y="82" width="24" height="30" fill={i === 2 ? "#ffcf7a" : "#21161c"} opacity={i === 2 ? 0.85 : 1} className={i === 2 ? "va-twinkle slow" : undefined} />
          <rect x={x - 2} y="112" width="28" height="3" fill="#3b221e" />
        </g>
      ))}
      {/* kapı */}
      <rect x="150" y="124" width="46" height="86" rx="3" fill="#1a1013" />
      <rect x="154" y="128" width="38" height="18" fill="#ffcf7a" opacity=".55" />
      <circle cx="187" cy="172" r="2" fill="#d9a54a" />
      <rect x="146" y="120" width="54" height="6" fill="#2b1814" />
      {/* neon tabela */}
      <rect x="122" y="88" width="100" height="26" rx="6" fill="rgba(20,8,16,.5)" />
      <Neon id={id} x={172} y={108} text="ARKA SODA" size={17} color="#ffe3ee" glow="#ff4f8b" spacing={1.5} />
      {/* ip ampuller */}
      <path d="M0 22 Q75 52 150 30 T300 26" fill="none" stroke="#2a2030" strokeWidth="1.2" />
      {bulbs.map((q, i) => {
        const t = (i + 0.5) / bulbs.length;
        const x = t * W;
        const y = t < 0.5 ? 22 + Math.sin(t * Math.PI * 2) * 18 + 8 : 30 + Math.sin((t - 0.5) * Math.PI * 2) * -6;
        return <circle key={i} className="va-twinkle" style={{ animationDelay: `${q * 3}s` }} cx={x} cy={y + 3} r="2.6" fill={i % 3 === 0 ? "#ff9fbf" : "#ffd98a"} />;
      })}
      {/* kaldırım */}
      <rect x="0" y="210" width={W} height="30" fill={`url(#${id}-wet)`} />
      <ellipse cx="173" cy="214" rx="46" ry="8" fill={`url(#${id}-spill)`} />
      <rect x="132" y="216" width="80" height="3" fill="#ff4f8b" opacity=".25" className="va-flicker" />
      {/* bisiklet ve saksılar */}
      <g stroke="#0e0a10" strokeWidth="2.2" fill="none">
        <circle cx="226" cy="204" r="8" />
        <circle cx="252" cy="204" r="8" />
        <path d="M226 204 L236 190 L252 204 M236 190 L246 190 L252 204 M234 186 L240 186" />
      </g>
      <path d="M38 210 l4 -14 h14 l4 14z" fill="#2b1814" />
      <path d="M40 197 q9 -16 18 0" fill="#2f5a34" />
      {/* kapıdaki adam ve kedi */}
      <Person x={132} y={210} s={1.05} c="#0d0a10" />
      <g fill="#0d0a10">
        <ellipse cx="208" cy="207" rx="7" ry="4" />
        <circle cx="203" cy="202" r="3.2" />
        <path d="M201 200 l1 -3 l1.6 2.4z M204 199.6 l1.6 -2.8 l0.8 2.8z" />
        <path d="M214 206 q6 -2 5 -8" stroke="#0d0a10" strokeWidth="1.6" fill="none" />
      </g>
    </svg>
  );
}

function Loca() {
  const id = "va2";
  const lights = seq(11, 30);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="va">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1222" />
          <stop offset="1" stopColor="#1c2b45" />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13213a" />
          <stop offset="1" stopColor="#0a1222" />
        </linearGradient>
        <linearGradient id={`${id}-stone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9d0bf" />
          <stop offset="1" stopColor="#a79c88" />
        </linearGradient>
        <radialGradient id={`${id}-canopy`} cx=".5" cy="0" r="1">
          <stop offset="0" stopColor="rgba(255,214,140,.55)" />
          <stop offset="1" stopColor="rgba(255,214,140,0)" />
        </radialGradient>
        <Glow id={id} />
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {/* karşı kıyı ve köprü */}
      <path d="M0 92 Q60 78 120 86 T240 80 T300 84 V104 H0z" fill="#0e1729" />
      {lights.slice(0, 16).map((q, i) => (
        <circle key={i} cx={i * 19 + q * 8} cy={92 + q * 8} r=".9" fill="#ffd98a" className="va-twinkle" style={{ animationDelay: `${q * 5}s` }} />
      ))}
      <g stroke="#3d4f73" strokeWidth="1.2" fill="none">
        <line x1="62" x2="62" y1="44" y2="98" />
        <line x1="238" x2="238" y1="44" y2="98" />
        <path d="M0 80 Q62 42 62 44 Q150 96 238 44 Q238 42 300 80" />
        <line x1="0" x2="300" y1="84" y2="84" strokeWidth="2" />
      </g>
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} cx={i * 14 + 4} cy="84" r="1.1" fill={i % 2 ? "#7fb2ff" : "#c49bff"} className="va-twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }} />
      ))}
      <rect x="0" y="100" width={W} height="34" fill={`url(#${id}-sea)`} />
      {lights.slice(16).map((q, i) => (
        <rect key={i} className="va-shimmer" style={{ animationDelay: `${q * 3}s` }} x={10 + i * 21 + q * 10} y={106 + (i % 3) * 8} width={8 + q * 10} height="1.2" fill="#ffd98a" opacity=".5" />
      ))}
      {/* bina */}
      <rect x="20" y="96" width="260" height="114" fill={`url(#${id}-stone)`} />
      <rect x="20" y="96" width="260" height="5" fill="#c9952c" />
      {[34, 82, 196, 244].map((x) => (
        <g key={x}>
          <rect x={x} y="112" width="24" height="40" fill="#1b2638" />
          <rect x={x + 2} y="114" width="20" height="36" fill="#ffd98a" opacity=".35" />
          <rect x={x - 2} y="152" width="28" height="3" fill="#8f826d" />
        </g>
      ))}
      {/* kanopi ve kapı */}
      <rect x="112" y="128" width="76" height="82" fill="#0b0f16" />
      <rect x="118" y="134" width="30" height="76" fill="#121a26" stroke="#c9952c" strokeWidth="1.5" />
      <rect x="152" y="134" width="30" height="76" fill="#121a26" stroke="#c9952c" strokeWidth="1.5" />
      <rect x="146" y="166" width="2" height="12" fill="#f2c14e" />
      <rect x="152" y="166" width="2" height="12" fill="#f2c14e" />
      <path d="M98 118 H202 L196 130 H104z" fill="#111" />
      <rect x="98" y="116" width="104" height="3" fill="#f2c14e" />
      <ellipse cx="150" cy="212" rx="70" ry="14" fill={`url(#${id}-canopy)`} />
      <Neon id={id} x={150} y={110} text="L O C A" size={18} color="#fff4d6" glow="#f2c14e" spacing={2} />
      {/* kırmızı halı ve kadife ip */}
      <path d="M126 210 L174 210 L190 240 L110 240z" fill="#7a1424" />
      <g fill="#d9b25a">
        <rect x="100" y="196" width="3" height="18" />
        <rect x="197" y="196" width="3" height="18" />
        <circle cx="101.5" cy="195" r="3" />
        <circle cx="198.5" cy="195" r="3" />
      </g>
      <path d="M102 200 Q112 210 122 200" stroke="#8b1a2e" strokeWidth="3" fill="none" />
      <path d="M178 200 Q188 210 198 200" stroke="#8b1a2e" strokeWidth="3" fill="none" />
      {/* zemin ve arabalar */}
      <rect x="0" y="210" width={W} height="30" fill="#0f141d" />
      <g>
        <path d="M2 226 q4 -14 22 -16 l12 -8 h30 l14 9 q14 1 16 14 v6 H2z" fill="#0b0b0e" />
        <path d="M38 204 h26 l9 7 H32z" fill="#24324a" />
        <circle cx="22" cy="232" r="6" fill="#050507" />
        <circle cx="78" cy="232" r="6" fill="#050507" />
        <rect x="92" y="218" width="6" height="3" fill="#ff3b3b" />
      </g>
      <g>
        <path d="M206 228 q2 -12 18 -15 l14 -9 h32 l14 9 q12 1 14 13 v6 H206z" fill="#e8e2d6" />
        <path d="M242 206 h26 l9 7 H236z" fill="#24324a" />
        <circle cx="226" cy="233" r="6" fill="#050507" />
        <circle cx="282" cy="233" r="6" fill="#050507" />
        <path className="va-beam" d="M208 222 L150 214 L150 236z" fill="rgba(255,240,200,.18)" />
        <rect x="206" y="220" width="5" height="3" fill="#fff3c4" />
      </g>
      <Person x={208} y={212} s={0.95} c="#0b0d12" />
      <Person x={92} y={212} s={1.05} c="#0b0d12" />
    </svg>
  );
}

function Bortie() {
  const id = "va3";
  const q = seq(21, 40);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="va">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0818" />
          <stop offset="1" stopColor="#2a1240" />
        </linearGradient>
        <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff3fa4" />
          <stop offset="1" stopColor="#6b3cff" />
        </linearGradient>
        <linearGradient id={`${id}-laser`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="rgba(120,255,240,.7)" />
          <stop offset="1" stopColor="rgba(120,255,240,0)" />
        </linearGradient>
        <linearGradient id={`${id}-laser2`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="rgba(255,80,200,.7)" />
          <stop offset="1" stopColor="rgba(255,80,200,0)" />
        </linearGradient>
        <Glow id={id} />
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {/* lazerler */}
      <g style={{ mixBlendMode: "screen" }}>
        <rect className="va-laser a" x="148" y="-60" width="3" height="150" fill={`url(#${id}-laser)`} />
        <rect className="va-laser b" x="148" y="-60" width="3" height="150" fill={`url(#${id}-laser2)`} />
        <rect className="va-laser c" x="148" y="-60" width="2.4" height="150" fill={`url(#${id}-laser)`} />
      </g>
      {/* Maslak kuleleri */}
      {[{ x: 8, w: 22, h: 96 }, { x: 34, w: 16, h: 70 }, { x: 236, w: 24, h: 110 }, { x: 264, w: 18, h: 80 }, { x: 284, w: 16, h: 60 }].map((t, i) => (
        <g key={i}>
          <rect x={t.x} y={118 - t.h} width={t.w} height={t.h} fill="#161028" />
          {Array.from({ length: Math.floor(t.h / 8) }, (_, k) => (
            <rect key={k} x={t.x + 3} y={118 - t.h + 4 + k * 8} width={t.w - 6} height="1.6" fill="#7fb2ff" opacity={q[(i * 7 + k) % 40] > 0.5 ? 0.55 : 0.12} />
          ))}
          {i === 2 && <circle cx={t.x + t.w / 2} cy={118 - t.h - 3} r="1.8" fill="#ff3b3b" className="va-blink" />}
        </g>
      ))}
      {/* baca ve duman */}
      <rect x="222" y="40" width="12" height="80" fill="#3a1f1c" />
      <rect x="220" y="38" width="16" height="5" fill="#2a1513" />
      {[0, 1, 2].map((k) => (
        <circle key={k} className="va-smoke" style={{ animationDelay: `${k * 1.6}s` }} cx="228" cy="34" r="7" fill="#6e6080" opacity="0" />
      ))}
      {/* fabrika */}
      <path d="M30 120 L30 84 L60 64 L60 84 L90 64 L90 84 L120 64 L120 84 L150 64 L150 84 L180 64 L180 84 L210 64 L210 84 L240 64 L240 120z" fill="#4a2622" />
      {[60, 90, 120, 150, 180, 210, 240].map((x) => (
        <path key={x} d={`M${x - 30} 84 L${x} 64 L${x} 84z`} fill="#7b6cff" opacity=".18" className="va-pulse" style={{ animationDelay: `${(x % 90) / 60}s` }} />
      ))}
      <rect x="20" y="118" width="260" height="92" fill="#5a2e28" />
      {Array.from({ length: 11 }, (_, r) => (
        <line key={r} x1="20" x2="280" y1={124 + r * 8} y2={124 + r * 8} stroke="#46231f" strokeWidth="1" />
      ))}
      {[34, 82, 178, 226].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 176 V140 a20 20 0 0 1 40 0 V176z`} fill="#1a0f22" />
          <path d={`M${x + 3} 176 V141 a17 17 0 0 1 34 0 V176z`} fill={`url(#${id}-win)`} className="va-pulse" style={{ animationDelay: `${i * 0.35}s` }} />
          <g stroke="#1a0f22" strokeWidth="2">
            <line x1={x + 20} x2={x + 20} y1="124" y2="176" />
            <line x1={x} x2={x + 40} y1="152" y2="152" />
            <line x1={x} x2={x + 40} y1="164" y2="164" />
          </g>
        </g>
      ))}
      {/* kapı */}
      <rect x="128" y="146" width="44" height="64" fill="#07050c" stroke="#8f6bff" strokeWidth="2" />
      <Neon id={id} x={150} y={140} text="BORTIE" size={19} color="#f3ecff" glow="#8f6bff" spacing={2} />
      {/* kuyruk */}
      <rect x="0" y="210" width={W} height="30" fill="#0e0a14" />
      <line x1="178" x2="300" y1="200" y2="200" stroke="#9a9aa8" strokeWidth="2" />
      {Array.from({ length: 7 }, (_, k) => (
        <rect key={k} x={180 + k * 18} y="200" width="2" height="14" fill="#9a9aa8" />
      ))}
      {Array.from({ length: 7 }, (_, k) => (
        <Person key={k} x={188 + k * 17 + q[k] * 4} y={214} s={0.78 + q[k + 8] * 0.18} c={k % 2 ? "#120d1a" : "#0a0710"} head={4.8 + q[k + 16]} />
      ))}
      <Person x={118} y={214} s={1.1} c="#06040a" />
      <rect x="112" y="191" width="12" height="2" fill="#8f6bff" opacity=".6" />
      <rect x="0" y="212" width={W} height="2" fill="#ff3fa4" opacity=".18" />
    </svg>
  );
}

function Klinik() {
  const id = "va4";
  const s = seq(41, 60);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="va">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#08090d" />
          <stop offset="1" stopColor="#1b1d24" />
        </linearGradient>
        <linearGradient id={`${id}-stone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3833" />
          <stop offset="1" stopColor="#24231f" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`} cx=".5" cy="0" r="1">
          <stop offset="0" stopColor="rgba(255,220,160,.5)" />
          <stop offset="1" stopColor="rgba(255,220,160,0)" />
        </radialGradient>
        <Glow id={id} />
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {/* apartman cephesi */}
      <rect x="40" y="18" width="220" height="192" fill={`url(#${id}-stone)`} />
      <rect x="36" y="14" width="228" height="8" fill="#2a2925" />
      <path d="M40 22 Q150 6 260 22" fill="none" stroke="#4a4740" strokeWidth="2" />
      {[0, 1, 2].map((row) =>
        [62, 112, 162, 212].map((x, c) => {
          const y = 34 + row * 46;
          const lit = row === 0 && c === 2;
          return (
            <g key={`${row}-${c}`}>
              <rect x={x} y={y} width="26" height="34" fill={lit ? "#e8b86a" : "#121318"} className={lit ? "va-twinkle slow" : undefined} />
              {lit && <Person x={x + 13} y={y + 34} s={0.7} c="#3a2a18" />}
              <rect x={x} y={y} width="26" height="34" fill="none" stroke="#4a4740" strokeWidth="2" />
              <line x1={x + 13} x2={x + 13} y1={y} y2={y + 34} stroke="#4a4740" strokeWidth="1.4" />
              <path d={`M${x - 3} ${y + 30} h32 v6 h-32z`} fill="none" stroke="#151515" strokeWidth="1.4" />
              {Array.from({ length: 6 }, (_, k) => <line key={k} x1={x - 1 + k * 5.5} x2={x - 1 + k * 5.5} y1={y + 30} y2={y + 36} stroke="#151515" strokeWidth="1" />)}
            </g>
          );
        }),
      )}
      {/* kapı */}
      <path d="M124 210 V164 a26 26 0 0 1 52 0 V210z" fill="#0c0c0e" stroke="#c9a46a" strokeWidth="1.6" />
      <line x1="150" x2="150" y1="140" y2="210" stroke="#1d1d22" strokeWidth="2" />
      <rect x="144" y="176" width="2" height="14" fill="#c9a46a" />
      <rect x="154" y="176" width="2" height="14" fill="#c9a46a" />
      <rect x="184" y="170" width="14" height="18" rx="1.5" fill="#b8925a" />
      <text x="191" y="183" textAnchor="middle" fontSize="11" fill="#2a2116" style={{ fontFamily: "var(--head)" }}>K</text>
      <rect x="104" y="172" width="8" height="12" rx="1.5" fill="#1d1d22" />
      <circle cx="108" cy="176" r="1.6" fill="#ff3b3b" className="va-blink" />
      {/* lamba */}
      <rect x="272" y="96" width="3" height="114" fill="#141417" />
      <path d="M266 96 h15 l-3 -8 h-9z" fill="#141417" />
      <circle cx="273.5" cy="98" r="3" fill="#ffe0a0" />
      <path d="M273 99 L240 210 L300 210 L300 160z" fill={`url(#${id}-lamp)`} />
      {/* çıplak ağaç */}
      <g stroke="#0c0c0f" strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M22 210 V140 M22 168 L8 148 M22 156 L34 132 M22 146 L14 124 M34 132 L40 120 M8 148 L4 138" />
      </g>
      {/* siyah araba */}
      <rect x="0" y="210" width={W} height="30" fill="#101014" />
      <g>
        <path d="M168 230 q2 -12 18 -15 l16 -10 h40 l16 10 q16 1 18 14 v6 H168z" fill="#050507" />
        <path d="M206 207 h34 l12 8 H198z" fill="#1b2230" />
        <circle cx="190" cy="235" r="6.5" fill="#000" />
        <circle cx="258" cy="235" r="6.5" fill="#000" />
        <rect x="168" y="222" width="5" height="3" fill="#ffefc4" />
        <Person x={226} y={216} s={0.55} c="#0e1118" />
      </g>
      <Person x={114} y={212} s={1.08} c="#050507" />
      {/* kar */}
      {s.map((v, i) => (
        <circle key={i} className="va-snow" style={{ animationDelay: `${-v * 8}s`, animationDuration: `${6 + (i % 5)}s` }} cx={(i * 37 + v * 30) % W} cy="-4" r={0.8 + (i % 3) * 0.5} fill="#eef2ff" opacity=".8" />
      ))}
    </svg>
  );
}

export default function VenueArt({ v }: { v: V }) {
  return (
    <div className={`va-frame ${v}`}>
      {v === "arkasoda" ? <ArkaSoda /> : v === "loca" ? <Loca /> : v === "bortie" ? <Bortie /> : <Klinik />}
    </div>
  );
}
