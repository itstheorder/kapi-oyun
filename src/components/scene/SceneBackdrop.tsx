import { memo } from "react";
import { t } from "../../i18n";
import type { SceneBd } from "../../game/story";
import { ArkaSoda, Loca, Bortie, Klinik, Glow, Shade, Windows } from "../night/Backdrop";

// Hikaye sahnelerinde konuşanların arkasındaki yer. Gece arka planlarıyla aynı dil:
// viewBox 400x440, alttan hizalı, sade, hafif bulanık. Ortadaki kişiler göğüs hizasından
// yukarısını kapatır; ayrıntılar kenarlarda ve üstte durur. Her yer hikayede geçen bir yerdir.

export type { SceneBd };

const SVG = ({ children }: { children: React.ReactNode }) => (
  <svg className="bd" viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" aria-hidden>
    {children}
  </svg>
);

// Moda, annenin evi: duvar kağıdı, tül perde, petek, vitrinli büfe, babanın çerçeveli fotoğrafı, ayaklı lamba, duvar saati, halı
function AnneEvi({ day }: { day: boolean }) {
  const stripe = Array.from({ length: 21 }, (_, i) => i * 20);
  return (
    <SVG>
      <defs>
        <linearGradient id="sbAnWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? "#6b5a48" : "#3a2c26"} />
          <stop offset="1" stopColor={day ? "#594a3c" : "#2a201c"} />
        </linearGradient>
        <linearGradient id="sbAnOut" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? "#b9c7cf" : "#0f1220"} />
          <stop offset="1" stopColor={day ? "#d9d2c0" : "#1e1b2a"} />
        </linearGradient>
        <Glow id="sbAnLamp" color="#ffc77a" o={day ? 0.18 : 0.6} />
        <Glow id="sbAnWin" color="#f4efe2" o={day ? 0.4 : 0} />
      </defs>
      <rect width="400" height="440" fill="url(#sbAnWall)" />
      {/* duvar kağıdı: ince dikey desen */}
      {stripe.map((x) => <path key={x} d={`M${x} 0V340`} stroke="#000" strokeOpacity=".07" strokeWidth="6" />)}
      {stripe.map((x) => <circle key={`d${x}`} cx={x + 10} cy={60 + ((x / 20) % 4) * 70} r="2" fill="#e8d2a8" opacity=".08" />)}
      {/* tavan pervazı */}
      <rect width="400" height="14" fill="#000" opacity=".25" />
      <rect y="14" width="400" height="4" fill="#e8d2a8" opacity=".08" />
      {/* pencere: karşı apartman, tül, yan perdeler */}
      <rect x="42" y="64" width="128" height="176" fill="#1b1512" />
      <rect x="48" y="70" width="116" height="164" fill="url(#sbAnOut)" />
      {day ? (
        <g opacity=".55">
          <path d="M48 140h60v94H48z" fill="#a99f92" />
          <path d="M112 118h52v116h-52z" fill="#bdb4a6" />
          <Windows x={56} y={150} cols={3} rows={2} w={10} h={14} gx={17} gy={34} lit={[]} on="#fff" off="#8a8276" />
          <Windows x={120} y={128} cols={2} rows={3} w={12} h={16} gx={20} gy={34} lit={[]} on="#fff" off="#9a9184" />
        </g>
      ) : (
        <g>
          <path d="M48 140h60v94H48z" fill="#191626" />
          <path d="M112 118h52v116h-52z" fill="#1d1a2a" />
          <Windows x={56} y={150} cols={3} rows={2} w={10} h={14} gx={17} gy={34} lit={[1, 5]} on="#e9a64a" off="#141220" />
          <Windows x={120} y={128} cols={2} rows={3} w={12} h={16} gx={20} gy={34} lit={[2]} on="#f0c070" off="#16131f" />
        </g>
      )}
      <path d="M106 70v164M48 150h116" stroke="#1b1512" strokeWidth="4" />
      {/* tül perde: dikey kıvrımlar */}
      <rect x="48" y="70" width="116" height="164" fill="#f4efe2" opacity={day ? 0.32 : 0.12} />
      {[54, 66, 78, 90, 102, 114, 126, 138, 150].map((x) => <path key={x} d={`M${x} 70q4 80 0 164`} stroke="#f4efe2" strokeOpacity={day ? 0.35 : 0.14} strokeWidth="2" fill="none" />)}
      <path d="M30 54h168" stroke="#140f0c" strokeWidth="4" />
      <path d="M30 56h26c-4 70 6 140-4 200H30z" fill="#5a2a22" />
      <path d="M198 56h-26c4 70-6 140 4 200h22z" fill="#5a2a22" />
      <path d="M38 56c2 60-2 130 4 200M190 56c-2 60 2 130-4 200" stroke="#3a1712" strokeWidth="3" fill="none" />
      <ellipse cx="106" cy="160" rx="90" ry="110" fill="url(#sbAnWin)" />
      {/* petek */}
      <g fill="#cfc6b6" opacity={day ? 0.55 : 0.32}>
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={56 + i * 12} y="262" width="9" height="58" rx="3" />)}
      </g>
      {/* duvar saati */}
      <circle cx="232" cy="58" r="17" fill="#e7dcc4" opacity={day ? 0.75 : 0.45} />
      <circle cx="232" cy="58" r="17" fill="none" stroke="#3b2a1a" strokeWidth="3" />
      <path d="M232 58v-10M232 58l7 4" stroke="#2a1d12" strokeWidth="2" strokeLinecap="round" />
      {/* büfe: vitrin, tabaklar, üstünde dantel ve babanın fotoğrafı */}
      <rect x="262" y="150" width="112" height="190" fill="#3a2418" />
      <rect x="262" y="150" width="112" height="190" fill="#000" opacity={day ? 0 : 0.2} />
      <rect x="258" y="144" width="120" height="8" fill="#4a2e1e" />
      <rect x="270" y="160" width="46" height="96" fill="#1a110c" />
      <rect x="320" y="160" width="46" height="96" fill="#1a110c" />
      <rect x="270" y="160" width="46" height="96" fill="#c9d8e0" opacity=".08" />
      <rect x="320" y="160" width="46" height="96" fill="#c9d8e0" opacity=".08" />
      {[192, 236].map((y) => <path key={y} d={`M270 ${y}h96`} stroke="#4a2e1e" strokeWidth="2" />)}
      {[280, 296, 330, 346].map((x) => <ellipse key={x} cx={x} cy="182" rx="7" ry="10" fill="#e9e2d4" opacity=".55" />)}
      {[284, 302, 336, 354].map((x, i) => <rect key={x} x={x - 4} y={i % 2 ? 216 : 220} width="8" height={i % 2 ? 18 : 14} rx="2" fill={i % 2 ? "#b08a4a" : "#d9d2c4"} opacity=".6" />)}
      <rect x="270" y="264" width="96" height="66" fill="#2e1d13" />
      <path d="M318 264v66" stroke="#1d120c" strokeWidth="2" />
      <circle cx="312" cy="296" r="2" fill="#c9a46a" />
      <circle cx="324" cy="296" r="2" fill="#c9a46a" />
      <path d="M268 144q8 8 16 0t16 0 16 0 16 0 16 0 16 0 16 0" stroke="#efe6d4" strokeOpacity=".55" strokeWidth="2.4" fill="none" />
      <rect x="300" y="112" width="30" height="34" fill="#b08a4a" />
      <rect x="304" y="116" width="22" height="26" fill="#4a4038" />
      <circle cx="315" cy="125" r="5" fill="#2a221c" />
      <path d="M307 142c1-8 15-8 16 0z" fill="#2a221c" />
      <path d="M318 112l4-5" stroke="#1a110c" strokeWidth="1.5" />
      {/* ayaklı lamba */}
      <ellipse cx="226" cy="168" rx="90" ry="90" fill="url(#sbAnLamp)" />
      <path d="M210 150h32l8 30h-48z" fill={day ? "#c9a77a" : "#f2c27a"} />
      <path d="M210 150h32l8 30h-48z" fill="#000" opacity={day ? 0.15 : 0} />
      <rect x="224" y="180" width="4" height="152" fill="#1a120c" />
      <ellipse cx="226" cy="334" rx="16" ry="4" fill="#1a120c" />
      {/* zemin: parke ve halı kenarı */}
      <rect y="336" width="400" height="104" fill={day ? "#4a3626" : "#2a1d14"} />
      <rect y="334" width="400" height="4" fill="#1a120c" />
      <path d="M-10 380h420" stroke="#7a2a24" strokeWidth="26" opacity=".75" />
      <path d="M-10 370h420M-10 390h420" stroke="#c9a46a" strokeOpacity=".35" strokeWidth="2" strokeDasharray="6 6" />
      <Shade />
    </SVG>
  );
}

// Kadıköy, senin evin: kira bir artı bir. Çıplak ampul, kurutmalık, koli, petek, şafak öncesi mavi pencere
function Evin() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbEvWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c3230" />
          <stop offset="1" stopColor="#202523" />
        </linearGradient>
        <linearGradient id="sbEvOut" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14203a" />
          <stop offset="1" stopColor="#3a4a6a" />
        </linearGradient>
        <Glow id="sbEvBulb" color="#ffd8a0" o={0.55} />
      </defs>
      <rect width="400" height="440" fill="url(#sbEvWall)" />
      {/* nem lekesi ve kabaran boya */}
      <path d="M0 0h70c-6 22-24 30-40 26S6 40 0 52z" fill="#000" opacity=".18" />
      <path d="M360 300c10-8 30-6 40 4v36h-44c-6-14-4-30 4-40z" fill="#000" opacity=".15" />
      {/* pencere: karşı bina, şafak öncesi */}
      <rect x="236" y="60" width="132" height="170" fill="#151a18" />
      <rect x="242" y="66" width="120" height="158" fill="url(#sbEvOut)" />
      <path d="M242 110h46v114h-46z" fill="#121626" />
      <path d="M300 90h62v134h-62z" fill="#151a2c" />
      <Windows x={250} y={122} cols={2} rows={3} w={12} h={16} gx={20} gy={32} lit={[3]} on="#e9b06a" off="#0e1220" />
      <Windows x={308} y={102} cols={3} rows={4} w={10} h={14} gx={18} gy={30} lit={[4]} on="#d9a86a" off="#10142a" />
      <path d="M302 66v158M242 150h120" stroke="#151a18" strokeWidth="4" />
      {/* perde yok, yarım kalmış korniş */}
      <path d="M228 52h80" stroke="#0c0e0d" strokeWidth="3" />
      {/* petek ve üstünde kuruyan havlu */}
      <g fill="#b9b4a8" opacity=".3">
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={250 + i * 12} y="252" width="9" height="56" rx="3" />)}
      </g>
      <path d="M262 248h50v34c-8 4-16-2-24 2s-18 0-26-4z" fill="#7a5a5a" opacity=".7" />
      {/* çıplak ampul */}
      <path d="M140 0v96" stroke="#0c0e0d" strokeWidth="2" />
      <ellipse cx="140" cy="106" rx="110" ry="110" fill="url(#sbEvBulb)" />
      <rect x="136" y="92" width="8" height="8" fill="#1a1a1a" />
      <ellipse cx="140" cy="106" rx="8" ry="10" fill="#fff4dc" />
      {/* kurutmalık ve üstündeki çamaşırlar */}
      <g stroke="#9aa09a" strokeOpacity=".5" strokeWidth="2.5" fill="none">
        <path d="M22 210l40 120M118 210l-40 120M14 216h112" />
        {[24, 40, 56, 72, 88, 104, 120].map((x) => <path key={x} d={`M${x} 216v1`} />)}
      </g>
      <path d="M30 216h22v40l-11 6-11-6z" fill="#3a4a6a" opacity=".85" />
      <path d="M60 216h30v28H60z" fill="#8a3a3a" opacity=".75" />
      <path d="M96 216h18v54h-18z" fill="#c9c2b0" opacity=".55" />
      {/* koliler */}
      <g>
        <rect x="18" y="292" width="70" height="46" fill="#7a5a36" />
        <rect x="28" y="256" width="54" height="38" fill="#8a6840" />
        <path d="M18 306h70M28 268h54" stroke="#5a4024" strokeWidth="3" />
        <path d="M44 256v38" stroke="#c9b48a" strokeOpacity=".5" strokeWidth="5" />
      </g>
      {/* yerde yatak kenarı ve battaniye */}
      <rect x="250" y="316" width="160" height="30" rx="4" fill="#3a3e48" />
      <path d="M260 314c30-10 60 6 90-4s40 4 60 0v20H260z" fill="#5a4a6a" opacity=".8" />
      {/* zemin */}
      <rect y="338" width="400" height="102" fill="#1a1c1b" />
      <rect y="336" width="400" height="3" fill="#0c0e0d" />
      <Shade />
    </SVG>
  );
}

// Kadıköy karakolu, sabah: yarıya kadar yağlı boya yeşil duvar, floresan, mantar pano, demir parmaklıklı pencere, bank, bayrak, masa
function Karakol() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbKrTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f8f84" />
          <stop offset="1" stopColor="#a3a294" />
        </linearGradient>
        <linearGradient id="sbKrLow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5e7a68" />
          <stop offset="1" stopColor="#4a6253" />
        </linearGradient>
        <linearGradient id="sbKrTube" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f4ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#e9f4ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sbKrSun" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3d0" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff3d0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="440" fill="url(#sbKrTop)" />
      <rect y="210" width="400" height="130" fill="url(#sbKrLow)" />
      <rect y="206" width="400" height="5" fill="#3f5446" />
      {/* floresan ve soğuk ışık */}
      <path d="M90 0h220l60 220H30z" fill="url(#sbKrTube)" />
      <rect x="140" y="16" width="120" height="8" rx="3" fill="#f4fbff" />
      <rect x="136" y="12" width="128" height="4" fill="#5a5a52" />
      {/* parmaklıklı pencere, sabah güneşi */}
      <rect x="30" y="58" width="100" height="120" fill="#5a5a52" />
      <rect x="36" y="64" width="88" height="108" fill="#d9e2df" />
      <path d="M36 120h88" stroke="#b9c2bf" strokeWidth="3" />
      {[48, 62, 76, 90, 104, 118].map((x) => <path key={x} d={`M${x} 64v108`} stroke="#2a2a26" strokeWidth="3" />)}
      <path d="M36 92h88M36 146h88" stroke="#2a2a26" strokeWidth="3" />
      <path d="M36 172l-40 168h150l-22-168z" fill="url(#sbKrSun)" />
      {/* mantar pano, iğneli kağıtlar */}
      <rect x="154" y="70" width="92" height="66" fill="#7a5a3a" />
      <rect x="154" y="70" width="92" height="66" fill="none" stroke="#4a3624" strokeWidth="4" />
      <rect x="162" y="78" width="26" height="34" fill="#efece2" transform="rotate(-4 175 95)" />
      <rect x="194" y="76" width="22" height="28" fill="#f4e7a8" />
      <rect x="220" y="82" width="20" height="44" fill="#efece2" transform="rotate(3 230 104)" />
      <rect x="170" y="114" width="40" height="16" fill="#dfe6ee" />
      {[175, 205, 230, 190].map((x, i) => <circle key={x} cx={x} cy={i === 3 ? 116 : 80} r="2" fill="#b3261e" />)}
      {/* bayrak */}
      <rect x="286" y="40" width="3" height="150" fill="#3a3a34" />
      <path d="M289 44h76c-4 18 4 36 0 54h-76z" fill="#c8102e" />
      <circle cx="317" cy="71" r="13" fill="#fff" />
      <circle cx="321" cy="71" r="10.4" fill="#c8102e" />
      <path d="M333 71l-8.6 2.8 5.3-7.3v9l-5.3-7.3z" fill="#fff" />
      {/* tahta bank, duvar boyunca */}
      <rect x="20" y="276" width="160" height="10" fill="#6a4a2e" />
      <rect x="20" y="248" width="160" height="8" fill="#6a4a2e" />
      <path d="M30 286v46M170 286v46" stroke="#2a2a26" strokeWidth="5" />
      {/* masa: eski monitör, dosya yığını, kalemlik */}
      <rect x="270" y="270" width="140" height="12" fill="#4a3a2a" />
      <rect x="276" y="282" width="128" height="56" fill="#3a2e22" />
      <path d="M300 214h56v46h-56z" fill="#cfccbf" />
      <rect x="306" y="220" width="44" height="32" fill="#1e2a26" />
      <path d="M320 260h16l4 10h-24z" fill="#a9a698" />
      <g>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={362 - i * 2} y={262 - i * 7} width="40" height="7" fill={i % 2 ? "#d9c990" : "#c9b56a"} stroke="#8a7a40" strokeWidth=".8" />)}
      </g>
      {/* zemin: mozaik karo */}
      <rect y="338" width="400" height="102" fill="#6e6a60" />
      <rect y="336" width="400" height="3" fill="#2f3a33" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 40} 338v102`} stroke="#5a564c" strokeWidth="1.5" />)}
      <path d="M0 376h400M0 412h400" stroke="#5a564c" strokeWidth="1.5" />
      <rect width="400" height="440" fill="#10141a" opacity=".22" />
      <Shade />
    </SVG>
  );
}

// arka sokak: iki duvar arasında dar geçit, uzakta caddenin ışığı, arka kapı ve kafesli lamba, klima, konteyner, kablolar, ıslak zemin
function Sokak({ tone, door }: { tone: "bebek" | "nis" | "loca"; door?: boolean }) {
  const c =
    tone === "nis"
      ? { sky: "#0a0908", wallL: "#1f1b17", wallR: "#24201b", far: "#e3b874", lamp: "#ffd690", ground: "#0e0d0c" }
      : { sky: "#0a1020", wallL: "#161c28", wallR: "#1b2230", far: "#f6d77a", lamp: "#ffe7a8", ground: "#0b0f17" };
  const id = `sbSk${tone}`;
  return (
    <SVG>
      <defs>
        <Glow id={`${id}Far`} color={c.far} o={0.45} />
        <Glow id={`${id}Lamp`} color={c.lamp} o={0.55} />
        <Glow id={`${id}Exit`} color="#3ad17a" o={0.35} />
        <linearGradient id={`${id}Wet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.lamp} stopOpacity=".22" />
          <stop offset="1" stopColor={c.lamp} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="440" fill={c.sky} />
      {/* uzakta cadde: sıcak ışık */}
      <ellipse cx="200" cy="250" rx="90" ry="90" fill={`url(#${id}Far)`} />
      <rect x="182" y="196" width="36" height="96" fill={c.far} opacity=".22" />
      {/* sol duvar (perspektif) */}
      <path d="M-10 0H182V292L-10 440z" fill={c.wallL} />
      {/* sağ duvar */}
      <path d="M410 0H218V292L410 440z" fill={c.wallR} />
      {/* tuğla dokusu, perspektife uyan çizgiler */}
      {[40, 90, 140, 190, 240].map((y) => (
        <g key={y} stroke="#000" strokeOpacity=".22" strokeWidth="2">
          <path d={`M-10 ${y + (y - 260) * 0.05}L182 ${y * 0.4 + 160}`} />
          <path d={`M410 ${y + (y - 260) * 0.05}L218 ${y * 0.4 + 160}`} />
        </g>
      ))}
      {/* kablolar */}
      <path d="M-10 40q110 40 220 4t200 10" stroke="#05070b" strokeWidth="2" fill="none" />
      <path d="M-10 70q120 30 210 16" stroke="#05070b" strokeWidth="1.5" fill="none" />
      {/* sol: arka kapı, üstünde kafesli lamba (ve acil çıkış ışığı) */}
      <path d="M40 190l70 14v166l-70 22z" fill="#0b0e14" />
      <path d="M46 198l58 12v154l-58 18z" fill={tone === "nis" ? "#2a2219" : "#1e2636"} />
      <circle cx="96" cy="292" r="3" fill="#8a8a8a" />
      <ellipse cx="74" cy="176" rx="64" ry="64" fill={`url(#${id}Lamp)`} />
      <rect x="66" y="166" width="16" height="12" rx="3" fill={c.lamp} />
      <path d="M66 172h16M74 166v12" stroke="#0b0e14" strokeWidth="1.5" />
      {door && (
        <g>
          <ellipse cx="124" cy="160" rx="34" ry="24" fill={`url(#${id}Exit)`} />
          <rect x="112" y="154" width="26" height="12" rx="2" fill="#1e8a4a" />
          <path d="M118 160h10l-3-3M128 160l-3 3" stroke="#d9ffe6" strokeWidth="1.4" fill="none" />
        </g>
      )}
      {/* sağ: klima dış üniteleri, boru */}
      <path d="M300 120l60-12v46l-60 10z" fill="#3a404a" />
      <circle cx="326" cy="136" r="13" fill="#262a32" />
      <path d="M318 136h16M326 128v16" stroke="#3a404a" strokeWidth="2" />
      <path d="M262 186l40-8v34l-40 7z" fill="#343a44" />
      <circle cx="280" cy="198" r="9" fill="#22262e" />
      <path d="M244 0v300" stroke="#0a0c10" strokeWidth="5" />
      <path d="M300 160c-10 10-12 40-30 44" stroke="#0a0c10" strokeWidth="2" fill="none" />
      {/* sağ: çöp konteyneri, üstünde kedi */}
      <path d="M266 300l96-12v70l-96 8z" fill="#2a3a30" />
      <path d="M262 296l104-13 6 10-104 14z" fill="#1f2c24" />
      <circle cx="282" cy="372" r="5" fill="#0a0c0a" />
      <circle cx="350" cy="364" r="5" fill="#0a0c0a" />
      <g fill="#07080a">
        <ellipse cx="320" cy="283" rx="12" ry="7" />
        <circle cx="332" cy="274" r="6" />
        <path d="M328 270l1-6 3 4zM334 269l3-5 1 6z" />
        <path d="M308 284c-8 0-10-8-6-12" stroke="#07080a" strokeWidth="2.5" fill="none" />
      </g>
      <circle cx="334" cy="273" r="1.1" fill="#d9e86a" />
      {/* ıslak zemin, ışık yansıması */}
      <path d="M-10 440L182 292h36L410 440z" fill={c.ground} />
      <path d="M182 292h36l40 148H140z" fill={`url(#${id}Wet)`} />
      <ellipse cx="96" cy="410" rx="40" ry="8" fill={c.lamp} opacity=".1" />
      <Shade />
    </SVG>
  );
}

// Loca'nın barı, kapanıştan sonra: arkadan aydınlanan raflar, şişeler, ayna, sarkıt lambalar, tezgah ve pirinç bar demiri
function Bar() {
  const colors = ["#3f7d5a", "#a8742f", "#6b2a3c", "#c9c2b0", "#2f5f8f", "#d9a24a"];
  const bottles = (y: number, n: number, seed: number) =>
    Array.from({ length: n }, (_, k) => {
      const h = 22 + ((k * 7 + seed) % 14);
      const x = 30 + k * (340 / n);
      return (
        <g key={k}>
          <rect x={x} y={y - h} width="11" height={h} rx="2" fill={colors[(k + seed) % colors.length]} opacity=".85" />
          <rect x={x + 3.5} y={y - h - 8} width="4" height="9" fill={colors[(k + seed) % colors.length]} opacity=".85" />
          <rect x={x + 2} y={y - h + 6} width="2" height={h - 10} fill="#fff" opacity=".18" />
        </g>
      );
    });
  return (
    <SVG>
      <defs>
        <linearGradient id="sbBrBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1424" />
          <stop offset="1" stopColor="#141c2e" />
        </linearGradient>
        <linearGradient id="sbBrShelf" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f6d77a" stopOpacity=".28" />
          <stop offset="1" stopColor="#f6d77a" stopOpacity="0" />
        </linearGradient>
        <Glow id="sbBrPend" color="#f6d77a" o={0.5} />
      </defs>
      <rect width="400" height="440" fill="url(#sbBrBack)" />
      {/* ayna */}
      <rect x="20" y="70" width="360" height="200" fill="#1c2638" opacity=".6" />
      <path d="M60 70l40 200M250 70l30 200" stroke="#fff" strokeOpacity=".04" strokeWidth="18" />
      {/* raflar: alttan ışıklı */}
      {[150, 214, 270].map((y) => (
        <g key={y}>
          <rect x="20" y={y - 46} width="360" height="46" fill="url(#sbBrShelf)" />
          <rect x="20" y={y} width="360" height="5" fill="#c9a46a" opacity=".75" />
        </g>
      ))}
      {bottles(150, 14, 1)}
      {bottles(214, 12, 4)}
      {bottles(270, 13, 2)}
      {/* sarkıt lambalar */}
      {[80, 200, 320].map((x) => (
        <g key={x}>
          <path d={`M${x} 0v44`} stroke="#05070b" strokeWidth="1.5" />
          <ellipse cx={x} cy="58" rx="56" ry="56" fill="url(#sbBrPend)" />
          <path d={`M${x - 14} 58c0-14 28-14 28 0z`} fill="#c9a46a" />
          <ellipse cx={x} cy="58" rx="10" ry="3" fill="#fff0c0" />
        </g>
      ))}
      {/* tezgah */}
      <rect y="300" width="400" height="14" fill="#2a1a12" />
      <rect y="296" width="400" height="6" fill="#6a4a2a" />
      <rect y="314" width="400" height="126" fill="#1a110c" />
      <path d="M-10 330h420" stroke="#c9a46a" strokeWidth="4" opacity=".8" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 50 + 12} y="314" width="3" height="18" fill="#c9a46a" opacity=".6" />)}
      {/* kapanış: ters çevrilmiş bardaklar, bez */}
      {[300, 316, 332].map((x) => <path key={x} d={`M${x} 296l2-14h10l2 14z`} fill="#c9d8e0" opacity=".35" />)}
      <path d="M40 296c6-6 20-6 30-2l-2 4H40z" fill="#d9d2c4" opacity=".6" />
      <rect width="400" height="440" fill="#05070d" opacity=".3" />
      <Shade />
    </SVG>
  );
}

// Bortie'nin otoparkı: yüksek sodyum direği, park çizgileri, beton duvar ve P levhası, camı yarım inik siyah araba, arkada Maslak kuleleri
function Otopark() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbOpSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0818" />
          <stop offset="1" stopColor="#2a1a40" />
        </linearGradient>
        <Glow id="sbOpMast" color="#ffb54a" o={0.55} />
        <linearGradient id="sbOpCone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb54a" stopOpacity=".28" />
          <stop offset="1" stopColor="#ffb54a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="440" fill="url(#sbOpSky)" />
      {/* uzakta Maslak kuleleri */}
      <path d="M30 70h50v200H30z" fill="#140f22" />
      <path d="M96 30h44l8 14v226H96z" fill="#181228" />
      <path d="M260 90h60v180h-60z" fill="#130e20" />
      <path d="M332 50h50v220h-50z" fill="#17112a" />
      <rect x="120" y="34" width="2" height="10" fill="#ff3a5a" />
      <Windows x={36} y={84} cols={3} rows={10} w={8} h={5} gx={14} gy={16} lit={[2, 7, 13, 19, 25]} on="#cfc4ff" off="#1d1630" />
      <Windows x={102} y={52} cols={3} rows={12} w={8} h={5} gx={13} gy={16} lit={[1, 5, 12, 20, 27, 33]} on="#ffd3ec" off="#211a35" />
      <Windows x={266} y={104} cols={4} rows={9} w={8} h={5} gx={13} gy={16} lit={[3, 9, 17, 22, 30]} on="#cfc4ff" off="#1b1530" />
      <Windows x={338} y={64} cols={3} rows={11} w={8} h={5} gx={14} gy={16} lit={[0, 8, 14, 26]} on="#ffd3ec" off="#1e1733" />
      {/* beton duvar ve P levhası */}
      <rect y="230" width="400" height="60" fill="#2a2630" />
      <rect y="228" width="400" height="4" fill="#3a3542" />
      {[0, 80, 160, 240, 320].map((x) => <rect key={x} x={x} y="232" width="2" height="58" fill="#1e1b24" />)}
      <rect x="176" y="244" width="22" height="22" rx="3" fill="#2a5fb3" />
      <path d="M183 261v-12h5c4 0 4 7 0 7h-5" stroke="#fff" strokeWidth="2" fill="none" />
      <path d="M210 256h50" stroke="#e2b23c" strokeOpacity=".5" strokeWidth="3" strokeDasharray="8 6" />
      {/* yüksek direk ve ışık konisi */}
      <path d="M44 60h40l90 290H-46z" fill="url(#sbOpCone)" />
      <ellipse cx="64" cy="60" rx="70" ry="70" fill="url(#sbOpMast)" />
      <rect x="61" y="60" width="6" height="262" fill="#0b0912" />
      <rect x="48" y="54" width="32" height="8" rx="2" fill="#0b0912" />
      <ellipse cx="64" cy="63" rx="13" ry="3" fill="#ffe2a8" />
      {/* zemin, park çizgileri (perspektif) */}
      <rect y="290" width="400" height="150" fill="#16131c" />
      {[-140, -60, 20, 100, 180, 260, 340, 420, 500].map((x) => <path key={x} d={`M${x * 0.5 + 100} 300L${x} 440`} stroke="#d9d2c4" strokeOpacity=".25" strokeWidth="3" />)}
      <ellipse cx="64" cy="340" rx="110" ry="22" fill="#ffb54a" opacity=".1" />
      {/* camı yarıya inik siyah araba (sağda, yan görünüş) */}
      <g>
        <path d="M244 344c0-14 8-22 22-24l26-22h66l30 22c12 2 20 10 20 24v10H244z" fill="#07060a" />
        <path d="M298 302h26v20h-44z" fill="#1a1626" />
        <path d="M330 302h24l20 20h-44z" fill="#100e18" />
        <path d="M298 313h26v9h-44z" fill="#000" />
        <path d="M300 303l20 0" stroke="#cfc4ff" strokeOpacity=".25" strokeWidth="1.5" />
        <circle cx="276" cy="354" r="12" fill="#030304" />
        <circle cx="364" cy="354" r="12" fill="#030304" />
        <circle cx="276" cy="354" r="5" fill="#2a2630" />
        <circle cx="364" cy="354" r="5" fill="#2a2630" />
        <rect x="246" y="332" width="10" height="5" rx="1" fill="#ff3a4a" opacity=".8" />
        <path d="M250 324h150" stroke="#ffb54a" strokeOpacity=".2" strokeWidth="1.5" />
      </g>
      <Shade />
    </SVG>
  );
}

// Maslak'tan inen sahil yolu, şafak: Boğaz, köprünün kuleleri ve halatları, karşı kıyı, sönmeye yüz tutmuş ışıklar, korkuluk, martılar
function SahilSafak() {
  const shore = [12, 36, 58, 84, 110, 138, 160, 188, 214, 240, 268, 296, 322, 350, 376];
  return (
    <SVG>
      <defs>
        <linearGradient id="sbSfSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a3a" />
          <stop offset=".45" stopColor="#4a3a6a" />
          <stop offset=".75" stopColor="#c9787a" />
          <stop offset="1" stopColor="#f2b98a" />
        </linearGradient>
        <linearGradient id="sbSfSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a5a7a" />
          <stop offset="1" stopColor="#1e2240" />
        </linearGradient>
        <Glow id="sbSfSun" color="#ffd9a8" o={0.6} />
      </defs>
      <rect width="400" height="440" fill="url(#sbSfSky)" />
      <ellipse cx="300" cy="222" rx="110" ry="60" fill="url(#sbSfSun)" />
      {/* karşı kıyı tepeleri */}
      <path d="M-10 214c40-16 70-20 110-12s80-22 130-18 90 16 180 6v34H-10z" fill="#3a2a48" />
      {shore.map((x, i) => <circle key={x} cx={x} cy={214 + (i % 3) * 4} r="1.5" fill="#ffe2b0" opacity=".55" />)}
      {/* köprü: iki kule, halat, tabliye */}
      <g fill="#2a2038">
        <rect x="70" y="96" width="7" height="128" />
        <rect x="84" y="96" width="7" height="128" />
        <rect x="68" y="120" width="25" height="4" />
        <rect x="300" y="110" width="6" height="114" />
        <rect x="312" y="110" width="6" height="114" />
        <rect x="298" y="132" width="22" height="4" />
      </g>
      <path d="M-10 150Q80 96 80 98Q190 190 309 112Q360 160 410 168" stroke="#2a2038" strokeWidth="2.2" fill="none" />
      <path d="M-10 186H410" stroke="#2a2038" strokeWidth="5" />
      {Array.from({ length: 22 }, (_, i) => {
        const x = 90 + i * 10;
        const tt = (x - 80) / 229;
        const y = (1 - tt) * (1 - tt) * 98 + 2 * (1 - tt) * tt * 190 + tt * tt * 112;
        return <path key={i} d={`M${x} ${y}V186`} stroke="#2a2038" strokeOpacity=".7" strokeWidth=".8" />;
      })}
      {/* deniz, güneş yansıması */}
      <rect y="226" width="400" height="84" fill="url(#sbSfSea)" />
      {[234, 246, 258, 272, 288].map((y, i) => <rect key={y} x={300 - 50 + i * 8} y={y} width={100 - i * 16} height="2" fill="#ffd9a8" opacity={0.5 - i * 0.08} />)}
      {/* martılar */}
      <path d="M150 80q6-6 12 0q6-6 12 0M200 60q4-4 8 0q4-4 8 0M240 92q5-5 10 0q5-5 10 0" stroke="#1e1830" strokeWidth="2" fill="none" />
      {/* korkuluk */}
      <rect y="300" width="400" height="5" fill="#141020" />
      {Array.from({ length: 21 }, (_, i) => <rect key={i} x={i * 20} y="300" width="3" height="30" fill="#141020" />)}
      <rect y="326" width="400" height="10" fill="#1a1428" />
      {/* sönmüş sokak lambası */}
      <rect x="352" y="170" width="5" height="202" fill="#141020" />
      <path d="M354 170h-16" stroke="#141020" strokeWidth="4" />
      <ellipse cx="336" cy="176" rx="6" ry="2.5" fill="#8a7a6a" />
      {/* yol ve kaldırım */}
      <rect y="336" width="400" height="36" fill="#221c30" />
      <path d="M-10 354H410" stroke="#d9d2c4" strokeOpacity=".25" strokeWidth="2" strokeDasharray="20 16" />
      <rect y="372" width="400" height="68" fill="#2a2236" />
      <rect y="370" width="400" height="3" fill="#4a3a5a" />
      <Shade />
    </SVG>
  );
}

// taksi, arka koltuktan: ön cam, uzayan yol ve sokak lambaları, dikiz aynasında nazar boncuğu, taksimetre, koltuk başlıkları
function Taksi() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbTxRoad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1a2a" />
          <stop offset="1" stopColor="#0a0a12" />
        </linearGradient>
        <Glow id="sbTxBokeh" color="#ffc27a" o={0.6} />
        <Glow id="sbTxRed" color="#ff3a3a" o={0.5} />
      </defs>
      <rect width="400" height="440" fill="#07070a" />
      {/* ön cam: gece yolu */}
      <path d="M20 40h360l-20 190H40z" fill="url(#sbTxRoad)" />
      <path d="M150 230l46-110h8l46 110z" fill="#15151f" />
      <path d="M200 124v100" stroke="#e2d6a8" strokeOpacity=".35" strokeWidth="2" strokeDasharray="10 10" />
      {/* sokak lambaları: uzaklaştıkça küçülen ışıklar */}
      {[[60, 70, 26], [110, 96, 18], [146, 110, 12], [170, 118, 8], [340, 70, 26], [290, 96, 18], [254, 110, 12], [230, 118, 8]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r} fill="url(#sbTxBokeh)" />
      ))}
      {/* önde giden aracın stop lambaları */}
      <ellipse cx="186" cy="150" rx="14" ry="10" fill="url(#sbTxRed)" />
      <ellipse cx="214" cy="150" rx="14" ry="10" fill="url(#sbTxRed)" />
      <rect x="184" y="148" width="5" height="3" fill="#ff5a5a" />
      <rect x="211" y="148" width="5" height="3" fill="#ff5a5a" />
      {/* cam çerçevesi ve tavan */}
      <path d="M0 0h400v44H0z" fill="#0c0c10" />
      <path d="M0 40l40 190H0zM400 40l-40 190h40z" fill="#0c0c10" />
      {/* dikiz aynası ve nazar boncuğu */}
      <path d="M200 44v14" stroke="#1a1a1e" strokeWidth="4" />
      <rect x="164" y="56" width="72" height="18" rx="6" fill="#16161c" />
      <rect x="168" y="59" width="64" height="12" rx="4" fill="#2a2a38" />
      <path d="M206 74v24" stroke="#c9a46a" strokeWidth="1" />
      <circle cx="206" cy="104" r="7" fill="#1f5fd0" />
      <circle cx="206" cy="104" r="4.5" fill="#fff" />
      <circle cx="206" cy="104" r="2.6" fill="#7ab8ff" />
      <circle cx="206" cy="104" r="1.3" fill="#0a0a1a" />
      {/* torpido ve taksimetre */}
      <path d="M0 226h400v40H0z" fill="#121216" />
      <rect x="262" y="234" width="64" height="20" rx="3" fill="#0a0a0c" />
      <text x="294" y="249" textAnchor="middle" fill="#ff4a3a" fontFamily="monospace" fontSize="13" fontWeight="700">{t("ui.Visuals.bd.meter")}</text>
      <rect x="60" y="236" width="40" height="12" rx="2" fill="#1e3a2a" opacity=".8" />
      {/* koltuk başlıkları: iki yanda */}
      <path d="M10 250c0-30 20-44 46-44s46 14 46 44v40H10z" fill="#18181e" />
      <path d="M298 250c0-30 20-44 46-44s46 14 46 44v40h-92z" fill="#18181e" />
      <rect x="0" y="286" width="400" height="154" fill="#0e0e12" />
      {/* sarı taksi iç süsü: tavan şeridi */}
      <path d="M0 8h400" stroke="#e2b23c" strokeOpacity=".35" strokeWidth="3" />
      <Shade />
    </SVG>
  );
}

// Klinik'in ofisi, kapanış: ahşap lambri, büyük pencere ve Nişantaşı çatıları, yeşil bankacı lambası, çelik kasa, raflar
function Ofis() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbOfWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1d1c" />
          <stop offset="1" stopColor="#141615" />
        </linearGradient>
        <linearGradient id="sbOfOut" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07070a" />
          <stop offset="1" stopColor="#1a1612" />
        </linearGradient>
        <Glow id="sbOfLamp" color="#e9f0c0" o={0.45} />
      </defs>
      <rect width="400" height="440" fill="url(#sbOfWall)" />
      {/* pencere: Nişantaşı çatıları, uzak ışıklar, yarım jaluzi */}
      <rect x="40" y="46" width="200" height="190" fill="#0b0a0a" />
      <rect x="48" y="54" width="184" height="174" fill="url(#sbOfOut)" />
      <path d="M48 180l20-14 18 10 24-20 30 16 24-12 30 16 38-10v62H48z" fill="#0e0c0b" />
      <path d="M70 168v-10h6v6M150 162v-14h5v10" stroke="#0e0c0b" strokeWidth="3" />
      {[[60, 196], [92, 186], [120, 200], [150, 190], [176, 204], [210, 194], [70, 214], [134, 216], [196, 218]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="5" height="6" fill="#e3b874" opacity={0.4 + (i % 3) * 0.2} />
      ))}
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x="48" y={54 + i * 9} width="184" height="5" fill="#2a2622" />)}
      <path d="M140 54v174M48 140h184" stroke="#0b0a0a" strokeWidth="5" />
      {/* raf, ciltli dosyalar */}
      <rect x="266" y="60" width="116" height="6" fill="#3a2a1c" />
      <rect x="266" y="120" width="116" height="6" fill="#3a2a1c" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={270 + i * 12} y={i % 3 ? 74 : 80} width="10" height={i % 3 ? 46 : 40} fill={["#2a3a4a", "#4a2a2a", "#3a3a2a"][i % 3]} />)}
      <rect x="274" y="96" width="30" height="24" fill="#c9a46a" opacity=".5" transform="rotate(-8 289 108)" />
      {/* çelik kasa: kadranlı, ağır */}
      <rect x="286" y="190" width="88" height="110" rx="4" fill="#2e3234" />
      <rect x="292" y="196" width="76" height="98" rx="3" fill="#3a3f42" />
      <circle cx="330" cy="236" r="16" fill="#25282a" />
      <circle cx="330" cy="236" r="11" fill="#4a5054" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <path key={i} d={`M${330 + Math.cos(a) * 12} ${236 + Math.sin(a) * 12}L${330 + Math.cos(a) * 15} ${236 + Math.sin(a) * 15}`} stroke="#c9c9c9" strokeOpacity=".5" />;
      })}
      <path d="M350 262h12v20h-12" stroke="#7a8084" strokeWidth="3" fill="none" />
      <rect x="282" y="300" width="96" height="8" fill="#1e2122" />
      {/* masa ve yeşil bankacı lambası (sol önde) */}
      <ellipse cx="70" cy="250" rx="80" ry="60" fill="url(#sbOfLamp)" />
      <rect y="290" width="170" height="10" fill="#3a2a1c" />
      <rect y="300" width="170" height="40" fill="#2a1e14" />
      <path d="M46 248h50c4 0 6 10 0 12H46c-6-2-4-12 0-12z" fill="#1f6a46" />
      <ellipse cx="71" cy="260" rx="24" ry="3" fill="#f2f4d0" opacity=".8" />
      <rect x="69" y="262" width="4" height="22" fill="#c9a46a" />
      <rect x="56" y="284" width="30" height="6" rx="2" fill="#c9a46a" />
      <rect x="110" y="278" width="44" height="12" fill="#e9e4d8" opacity=".7" transform="rotate(-5 132 284)" />
      {/* lambri */}
      <rect x="170" y="268" width="230" height="72" fill="#2a1e14" />
      {[180, 240, 300, 360].map((x) => <rect key={x} x={x} y="280" width="48" height="50" fill="none" stroke="#3a2a1c" strokeWidth="3" />)}
      <rect y="338" width="400" height="102" fill="#120e0b" />
      <rect y="336" width="400" height="3" fill="#3a2a1c" />
      <Shade />
    </SVG>
  );
}

// Klinik'in üst katı: koyu kadife duvar, ağır perdeli uzun pencere, tek ayaklı lamba, kalın halı,
// yan masada iki kadeh, sürahi ve bir dolma kalem
function UstKat() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbUkWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e0f14" />
          <stop offset="1" stopColor="#170b10" />
        </linearGradient>
        <linearGradient id="sbUkOut" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05050a" />
          <stop offset="1" stopColor="#14101a" />
        </linearGradient>
        <Glow id="sbUkLamp" color="#ffc77a" o={0.55} />
      </defs>
      <rect width="400" height="440" fill="url(#sbUkWall)" />
      {/* duvar paneli: ince altın çıta */}
      {[20, 300].map((x) => <rect key={x} x={x} y="40" width="80" height="210" fill="none" stroke="#c9a46a" strokeOpacity=".18" strokeWidth="2" />)}
      {/* uzun pencere ve şehir */}
      <rect x="130" y="20" width="140" height="250" fill="url(#sbUkOut)" />
      <path d="M130 200l18-8 14 6 20-16 24 10 20-8 22 12 22-6v80H130z" fill="#0c0a10" />
      {[[146, 214], [170, 206], [196, 222], [222, 210], [248, 220], [160, 238], [212, 240], [238, 250]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="4" height="5" fill="#e3b874" opacity={0.35 + (i % 3) * 0.2} />
      ))}
      <path d="M200 20v250M130 110h140" stroke="#0a0508" strokeWidth="4" />
      {/* ağır perdeler */}
      <path d="M100 8h200" stroke="#c9a46a" strokeOpacity=".6" strokeWidth="4" />
      <path d="M104 10h40c-6 90 4 180-2 330h-44c8-120-2-240 6-330z" fill="#4a1420" />
      <path d="M296 10h-40c6 90-4 180 2 330h44c-8-120 2-240-6-330z" fill="#4a1420" />
      {[116, 130, 270, 284].map((x) => <path key={x} d={`M${x} 10c-4 100 4 200 0 330`} stroke="#2a0a12" strokeWidth="3" fill="none" />)}
      {/* tek ayaklı lamba (sağda) */}
      <ellipse cx="352" cy="150" rx="90" ry="100" fill="url(#sbUkLamp)" />
      <path d="M334 128h36l10 34h-56z" fill="#e9b87a" />
      <rect x="350" y="162" width="4" height="170" fill="#140a0c" />
      <ellipse cx="352" cy="334" rx="16" ry="4" fill="#140a0c" />
      {/* yan masa: iki kadeh, sürahi, dolma kalem (solda) */}
      <ellipse cx="54" cy="276" rx="46" ry="8" fill="#2a1410" />
      <rect x="50" y="280" width="8" height="54" fill="#1a0c0a" />
      <path d="M22 274l3-22c0-8 14-8 14 0l3 22z" fill="#c9d8e0" opacity=".35" />
      <rect x="28" y="254" width="8" height="8" fill="#c9d8e0" opacity=".3" />
      {[62, 80].map((x) => (
        <g key={x}>
          <path d={`M${x - 6} 252h12c0 10-4 12-6 12s-6-2-6-12z`} fill="#c9d8e0" opacity=".45" />
          <path d={`M${x - 5} 256h10c-1 6-3 7-5 7s-4-1-5-7z`} fill="#8a2a2a" opacity=".8" />
          <path d={`M${x} 264v8M${x - 4} 273h8`} stroke="#c9d8e0" strokeOpacity=".5" strokeWidth="1.5" />
        </g>
      ))}
      <path d="M40 270l22 4" stroke="#0a0a0a" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 273.4l5 .9" stroke="#c9a46a" strokeWidth="3" strokeLinecap="round" />
      {/* kalın halı */}
      <rect y="336" width="400" height="104" fill="#2a1016" />
      <rect y="334" width="400" height="3" fill="#0a0406" />
      <rect x="-10" y="350" width="420" height="90" fill="#4a1a22" />
      <path d="M-10 360h420M-10 372h420" stroke="#c9a46a" strokeOpacity=".3" strokeWidth="2" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 30} 390l15-10 15 10-15 10z`} fill="none" stroke="#c9a46a" strokeOpacity=".22" strokeWidth="1.5" />)}
      <Shade />
    </SVG>
  );
}

// otel odası, 05:00: dolgulu yatak başlığı, iki komodin lambası, sıradan tablo, aralık perdeden sokak ışığı
function Otel() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbOtWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3228" />
          <stop offset="1" stopColor="#2e271f" />
        </linearGradient>
        <Glow id="sbOtLamp" color="#ffd08a" o={0.5} />
        <linearGradient id="sbOtSlit" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9fb6e0" stopOpacity="0" />
          <stop offset=".5" stopColor="#9fb6e0" stopOpacity=".35" />
          <stop offset="1" stopColor="#9fb6e0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="440" fill="url(#sbOtWall)" />
      {/* aralık perde, sokak ışığı şeridi */}
      <rect x="300" y="20" width="100" height="320" fill="#4a3a52" />
      <path d="M330 20v320" stroke="#000" strokeOpacity=".3" strokeWidth="6" />
      <path d="M364 20v320" stroke="#000" strokeOpacity=".3" strokeWidth="6" />
      <rect x="342" y="20" width="12" height="320" fill="#9fb6e0" opacity=".45" />
      <path d="M342 340l-90 100h60l42-100z" fill="url(#sbOtSlit)" />
      {/* sıradan tablo */}
      <rect x="110" y="56" width="120" height="76" fill="#c9b48a" />
      <rect x="116" y="62" width="108" height="64" fill="#7a8a9a" />
      <path d="M116 110l26-18 22 12 30-22 30 20v24H116z" fill="#4a5a4a" />
      <circle cx="198" cy="80" r="7" fill="#e9d2a0" opacity=".8" />
      {/* yatak başlığı (dolgulu) */}
      <rect x="60" y="170" width="220" height="110" rx="10" fill="#5a4636" />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 7 }, (_, c) => <circle key={`${r}${c}`} cx={82 + c * 30} cy={190 + r * 24} r="2" fill="#3a2c20" />))}
      {/* komodin lambaları */}
      {[34, 306].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="214" rx="60" ry="60" fill="url(#sbOtLamp)" />
          <path d={`M${x - 16} 200h32l6 26h-44z`} fill="#f0d4a0" />
          <rect x={x - 2} y="226" width="4" height="30" fill="#2a1e14" />
          <rect x={x - 26} y="256" width="52" height="84" fill="#3a2a1e" />
          <path d={`M${x - 26} 290h52`} stroke="#2a1e14" strokeWidth="2" />
          <circle cx={x} cy="304" r="2" fill="#c9a46a" />
        </g>
      ))}
      {/* yatak: yastıklar, örtü */}
      <rect x="60" y="270" width="220" height="70" fill="#e9e2d4" opacity=".55" />
      <rect x="76" y="258" width="80" height="26" rx="10" fill="#f2ede2" opacity=".7" />
      <rect x="184" y="258" width="80" height="26" rx="10" fill="#f2ede2" opacity=".7" />
      <rect x="60" y="300" width="220" height="40" fill="#7a5a4a" opacity=".8" />
      <rect y="338" width="400" height="102" fill="#2a2420" />
      <rect y="336" width="400" height="3" fill="#1a1410" />
      <Shade />
    </SVG>
  );
}

// Edirne yolu, şafak: düz Trakya tarlaları, kavak sırası, otoyol, bariyer, yeşil yön levhası
function Yol() {
  return (
    <SVG>
      <defs>
        <linearGradient id="sbYlSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3a5a" />
          <stop offset=".55" stopColor="#8a8aa0" />
          <stop offset=".85" stopColor="#e9b88a" />
          <stop offset="1" stopColor="#f6d6a8" />
        </linearGradient>
        <Glow id="sbYlSun" color="#fff0c8" o={0.75} />
      </defs>
      <rect width="400" height="440" fill="url(#sbYlSky)" />
      <ellipse cx="96" cy="232" rx="120" ry="70" fill="url(#sbYlSun)" />
      <circle cx="96" cy="236" r="14" fill="#fff4dc" />
      {/* tarlalar */}
      <rect y="236" width="400" height="204" fill="#4a4a3a" />
      <path d="M-10 236h420v8H-10z" fill="#3a3a30" />
      <path d="M-10 252L200 240 410 256M-10 276L200 244 410 290" stroke="#5a5a44" strokeWidth="2" fill="none" />
      {/* kavak sırası */}
      {[250, 266, 282, 298, 314, 330, 346].map((x, i) => (
        <ellipse key={x} cx={x} cy={222 - (i % 2) * 3} rx="5" ry={18 + (i % 3) * 3} fill="#2a2e2a" />
      ))}
      {/* otoyol */}
      <path d="M150 440L196 240h8l46 200z" fill="#2a2a2e" />
      <path d="M200 244V440" stroke="#f2f0e6" strokeOpacity=".5" strokeWidth="2" strokeDasharray="12 14" />
      <path d="M156 440L197 240M244 440L203 240" stroke="#f2f0e6" strokeOpacity=".35" strokeWidth="1.5" />
      {/* bariyer */}
      <path d="M248 440L206 242" stroke="#a9aab0" strokeWidth="3" />
      {/* yeşil yön levhası */}
      <rect x="262" y="122" width="4" height="118" fill="#3a3a3a" />
      <rect x="326" y="122" width="4" height="118" fill="#3a3a3a" />
      <rect x="246" y="104" width="100" height="50" rx="3" fill="#1e6a3e" />
      <rect x="249" y="107" width="94" height="44" rx="2" fill="none" stroke="#f2f0e6" strokeWidth="1.5" />
      <text x="296" y="125" textAnchor="middle" fill="#f2f0e6" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="700">{t("ui.Visuals.bd.sign1")}</text>
      <text x="296" y="143" textAnchor="middle" fill="#f2f0e6" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="700">{t("ui.Visuals.bd.sign2")}</text>
      <Shade />
    </SVG>
  );
}

function Pick({ k }: { k: SceneBd }) {
  switch (k) {
    case "arkasoda": return <ArkaSoda />;
    case "loca": return <Loca />;
    case "bortie": return <Bortie />;
    case "klinik": return <Klinik />;
    case "annev": return <AnneEvi day={false} />;
    case "annevGun": return <AnneEvi day />;
    case "evin": return <Evin />;
    case "karakol": return <Karakol />;
    case "sokakBebek": return <Sokak tone="bebek" />;
    case "sokakNis": return <Sokak tone="nis" />;
    case "arkakapi": return <Sokak tone="loca" door />;
    case "bar": return <Bar />;
    case "otopark": return <Otopark />;
    case "sahilSafak": return <SahilSafak />;
    case "taksi": return <Taksi />;
    case "ofis": return <Ofis />;
    case "ustkat": return <UstKat />;
    case "otel": return <Otel />;
    case "yol": return <Yol />;
  }
}

export default memo(function SceneBackdrop({ k }: { k: SceneBd }) {
  return (
    <div className="scene-bd" aria-hidden>
      <Pick k={k} />
    </div>
  );
});
