// Açılış ekranı arka planı: gece, kulübün arka sokağı.
// Islak asfalt, arka kapının üstünde titreyen lamba, kırmızı neon ve yansıması,
// farları kapalı siyah araba (içinde yanan sigara), süzülen duman, ara sıra geçen far ışığı.
// Sabit sahne tek seferde bulanıklaştırılır (.tb-static); hareket eden katmanlar ayrı ve filtresizdir.

export default function TitleBG() {
  return (
    <div className="tbg" aria-hidden>
      <div className="tb-stage">
      <svg className="tb-static" viewBox="0 0 400 860" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tbWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#120d17" />
            <stop offset=".55" stopColor="#2c1b27" />
            <stop offset="1" stopColor="#1c121a" />
          </linearGradient>
          <linearGradient id="tbGround" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#21171f" />
            <stop offset="1" stopColor="#060508" />
          </linearGradient>
          <pattern id="tbBrick" width="44" height="22" patternUnits="userSpaceOnUse">
            <path d="M0 21.5H44M22 0V11M0 11H44M44 11V22M0 11V22" stroke="#000" strokeOpacity=".45" strokeWidth="1.4" fill="none" />
          </pattern>
          <radialGradient id="tbAmberPool" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#f2a23a" stopOpacity=".5" />
            <stop offset=".35" stopColor="#f2a23a" stopOpacity=".3" />
            <stop offset=".6" stopColor="#f2a23a" stopOpacity=".12" />
            <stop offset=".82" stopColor="#f2a23a" stopOpacity=".03" />
            <stop offset="1" stopColor="#f2a23a" stopOpacity="0" />
          </radialGradient>
          <filter id="tbSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
          {/* kapının altından yere vuran ışık: kapıdan uzaklaştıkça açılır ve söner */}
          <linearGradient id="tbSpill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb54a" stopOpacity=".45" />
            <stop offset=".3" stopColor="#f2a23a" stopOpacity=".18" />
            <stop offset=".7" stopColor="#f2a23a" stopOpacity=".05" />
            <stop offset="1" stopColor="#f2a23a" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="tbRedPool" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#ff2a4d" stopOpacity=".6" />
            <stop offset="1" stopColor="#ff2a4d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="tbCar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d1a22" />
            <stop offset="1" stopColor="#050407" />
          </linearGradient>
        </defs>

        {/* duvar */}
        <rect width="400" height="620" fill="url(#tbWall)" />
        <rect width="400" height="620" fill="url(#tbBrick)" />

        {/* sağda yangın merdiveni ve borular */}
        <g stroke="#07060a" strokeWidth="5" fill="none">
          <path d="M372 0V560M392 0V560" />
          <path d="M366 120H400M366 250H400M366 380H400" strokeWidth="7" />
          <path d="M18 0V600" strokeWidth="9" />
          <path d="M18 200H48" strokeWidth="7" />
        </g>

        {/* arka kapı */}
        <rect x="22" y="372" width="96" height="236" rx="3" fill="#0b0a0e" stroke="#4a3a40" strokeWidth="4" />
        <rect x="33" y="386" width="74" height="94" fill="#17131b" />
        <rect x="33" y="492" width="74" height="104" fill="#17131b" />
        <rect x="98" y="486" width="9" height="20" rx="3" fill="#6a5a60" />
        {/* kapının altından sızan ışık */}
        <rect x="26" y="602" width="88" height="5" fill="#ffb54a" />
        {/* lamba kafesi */}
        <path d="M60 332h20l-3 16h-14z" fill="#2a2228" />
        <circle cx="70" cy="350" r="6" fill="#ffd08a" />

        {/* kırmızı neon kadeh ayrı katmanda (.tb-glass): arada söner */}

        {/* çöp konteyneri */}
        <path d="M188 520h74l-4 92h-66z" fill="#0d0c11" />
        <rect x="182" y="510" width="86" height="12" rx="2" fill="#16141b" />

        {/* zemin */}
        <rect y="608" width="400" height="252" fill="url(#tbGround)" />
        {/* ıslak zemin yansımaları */}
        <path d="M26 606h88l46 120H-20z" fill="url(#tbSpill)" filter="url(#tbSoft)" />
        <ellipse cx="70" cy="630" rx="80" ry="26" fill="url(#tbAmberPool)" />
        <ellipse cx="70" cy="700" rx="30" ry="80" fill="url(#tbAmberPool)" opacity=".55" />

      </svg>

      {/* hareketli katmanlar */}
      <div className="tb-lamp" />
      <div className="tb-neon" />
      {/* neon kadeh: sahnenin 250-350 x 200-330 bölgesi */}
      <svg className="tb-glass" viewBox="250 200 100 130">
        <g fill="none" stroke="#ff2a4d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M268 230h66l-33 40z" />
          <path d="M301 270v40M284 312h34" />
          <path d="M320 238l10-22" />
        </g>
        <g fill="none" stroke="#ff8aa0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M268 230h66l-33 40z" />
          <path d="M301 270v40M284 312h34" />
        </g>
      </svg>
      <div className="tb-neon-pool" />
      <div className="tb-sweep" />
      {/* derinlik sırası: uzak yağmur ve zemindeki halkalar arabanın arkasında kalır */}
      <div className="tb-rain far" />
      <div className="tb-drops">
        <i /><i /><i /><i /><i /><i /><i /><i />
      </div>
      <svg className="tb-static tb-front" viewBox="0 0 400 860" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tbCar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24202a" />
            <stop offset=".35" stopColor="#141118" />
            <stop offset="1" stopColor="#040306" />
          </linearGradient>
          <linearGradient id="tbGlassRef" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".45" stopColor="#ffd9e2" stopOpacity=".16" />
            <stop offset=".6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="tbShadow" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#000" stopOpacity=".85" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="tbTailRef" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff2a4d" stopOpacity=".55" />
            <stop offset="1" stopColor="#ff2a4d" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="tbRedPool2" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#ff2a4d" stopOpacity=".6" />
            <stop offset="1" stopColor="#ff2a4d" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* yere düşen gölgeler: araba ve adam zemine basıyor */}
        <ellipse cx="290" cy="834" rx="150" ry="16" fill="url(#tbShadow)" />
        <ellipse cx="130" cy="802" rx="34" ry="7" fill="url(#tbShadow)" />
        {/* ıslak asfaltta stop lambası ve adamın yansıması */}
        <rect x="150" y="764" width="24" height="96" fill="url(#tbTailRef)" />
        <g fill="#050407" opacity=".35">
          <path d="M112 804h14v24h-14zM130 804h14v24h-14z" />
          <path d="M106 828h48l-4 32h-40z" />
        </g>

        {/* siyah araba, farlar kapalı */}
        <g>
          <path d="M150 790c0-30 14-48 40-54l40-44c10-10 22-14 38-14h86c16 0 26 4 36 14l20 22v120H150z" fill="url(#tbCar)" />
          {/* omuz çizgisi: gövdenin hacmi */}
          <path d="M158 752c20-8 60-12 100-12h150" stroke="#3a3342" strokeWidth="2" fill="none" />
          <path d="M162 772h246" stroke="#000" strokeOpacity=".6" strokeWidth="6" />
          {/* camlar ve yansıma */}
          <path d="M238 700c8-8 16-10 28-10h40v46h-104z" fill="#020203" />
          <path d="M314 690h44c10 0 16 3 22 10l14 16v20h-80z" fill="#020203" />
          <path d="M240 704l26-14h18l-44 46h-24z" fill="url(#tbGlassRef)" />
          <path d="M330 690h18l-30 46h-14z" fill="url(#tbGlassRef)" />
          {/* tavan ve bagajda kırmızı neon parlaması */}
          <path d="M236 696c10-8 18-10 30-10h94c14 0 22 6 30 16" stroke="#ff4f6a" strokeOpacity=".85" strokeWidth="3" fill="none" />
          <path d="M152 744c4-6 14-10 30-12" stroke="#ff4f6a" strokeOpacity=".6" strokeWidth="2.5" fill="none" />
          {/* kapı aralığı ve kolu */}
          <path d="M308 742v62" stroke="#000" strokeOpacity=".7" strokeWidth="1.6" />
          <rect x="316" y="754" width="16" height="4" rx="2" fill="#4a4250" />
          {/* tampon */}
          <path d="M150 790h26" stroke="#5a5260" strokeWidth="3" strokeLinecap="round" />
          {/* teker yuvası ve teker */}
          <path d="M170 800a44 44 0 0 1 88 0" fill="#020203" />
          <circle cx="214" cy="804" r="34" fill="#030304" />
          <circle cx="214" cy="804" r="17" fill="#1f1d24" />
          <circle cx="214" cy="804" r="6" fill="#3a3640" />
          <path d="M198 790a22 22 0 0 1 20-6" stroke="#ff4f6a" strokeOpacity=".4" strokeWidth="2" fill="none" />
          {/* stop lambası */}
          <rect x="150" y="750" width="24" height="10" rx="3" fill="#ff2a4d" />
          <ellipse cx="160" cy="756" rx="26" ry="14" fill="url(#tbRedPool2)" />
        </g>
        {/* arabaya yaslanmış adam: fötr şapka, uzun palto */}
        <g fill="#050407">
          <ellipse cx="128" cy="606" rx="20" ry="4.5" />
          <path d="M117 606v-15c0-4 4-6 11-6s11 2 11 6v15z" />
          <circle cx="128" cy="616" r="10" />
          <path d="M110 632c4-6 30-6 36 0l6 140h-48z" />
          <path d="M112 772h14v28h-14zM130 772h14v28h-14z" />
          <path d="M146 640l10 26-6 4-10-18z" />
        </g>
        <path d="M146 632l6 140" stroke="#ff4f6a" strokeOpacity=".7" strokeWidth="2.5" fill="none" />
        <path d="M137 594v12" stroke="#ff4f6a" strokeOpacity=".6" strokeWidth="2" fill="none" />
      </svg>
      {/* araba tavanına ve bagajına çarpan damlalar */}
      <div className="tb-splash">
        <i /><i /><i /><i /><i />
      </div>
      <div className="tb-ember" />
      <div className="tb-smoke">
        <i /><i /><i />
      </div>
      {/* yakın yağmur kameraya yakın: her şeyin önünde, seyrek */}
      <div className="tb-rain near" />
      </div>
      <div className="tb-shade" />
    </div>
  );
}
