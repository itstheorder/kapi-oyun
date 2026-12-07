// Kalabalık uğultusu: çok sayıda uzaktan konuşan insan sesi.
// Her konuşan, cümle boyunca kesintisiz titreşen bir ses teli (testere dalga) ve
// ünlüden ünlüye kayan formant süzgeçleriyle üretilir; hepsi oda yankısında birbirine karışır.

const VOWELS: [number, number, number][] = [
  [750, 1250, 2600], // a
  [500, 1800, 2500], // e
  [300, 2200, 2900], // i
  [500, 900, 2500], // o
  [320, 800, 2400], // u
  [360, 1500, 2500], // ı
];

interface Talker {
  f0: number;
  gain: number; // uzaklık
  pan: number;
  next: number;
}

export interface Crowd {
  schedule: (from: number, to: number) => void;
  stop: () => void;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export function makeCrowd(c: BaseAudioContext, dest: AudioNode, noise: AudioBuffer): Crowd {
  const nodes: AudioScheduledSourceNode[] = [];

  // odanın kendi tonu: çok hafif, boğuk
  const bed = c.createBufferSource();
  bed.buffer = noise;
  bed.loop = true;
  const bedLp = c.createBiquadFilter();
  bedLp.type = "lowpass";
  bedLp.frequency.value = 280;
  const bedG = c.createGain();
  bedG.gain.value = 0.03;
  bed.connect(bedLp).connect(bedG).connect(dest);
  bed.start();
  nodes.push(bed);

  // sesler: tizleri alınmış, yankılı bir salon
  const bus = c.createBiquadFilter();
  bus.type = "lowpass";
  bus.frequency.value = 1900;
  const dry = c.createGain();
  dry.gain.value = 0.55;
  const verb = c.createConvolver();
  const ir = c.createBuffer(2, Math.floor(c.sampleRate * 1.8), c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  }
  verb.buffer = ir;
  const wet = c.createGain();
  wet.gain.value = 0.7;
  bus.connect(dry).connect(dest);
  bus.connect(verb).connect(wet).connect(dest);

  // 18 konuşan: erkek ve kadın sesleri, yakın ve uzak
  const talkers: Talker[] = [];
  for (let i = 0; i < 18; i++) {
    const woman = i % 2 === 1;
    talkers.push({
      f0: woman ? rnd(175, 245) : rnd(92, 140),
      gain: i < 4 ? rnd(0.5, 0.7) : rnd(0.2, 0.42),
      pan: rnd(-0.8, 0.8),
      next: c.currentTime + rnd(0, 3),
    });
  }

  function phrase(t: Talker, start: number, laugh: boolean) {
    const n = laugh ? 4 + Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 8);
    const sylDur = () => (laugh ? rnd(0.13, 0.17) : rnd(0.12, 0.22));
    const durs = Array.from({ length: n }, sylDur);
    const total = durs.reduce((a, b) => a + b, 0);
    const end = start + total;

    const src = c.createOscillator();
    src.type = "sawtooth";
    const f0 = laugh ? t.f0 * 1.35 : t.f0;
    src.frequency.setValueAtTime(f0 * rnd(1.02, 1.1), start);
    // konuşma ezgisi: cümle boyunca hafifçe düşer
    src.frequency.linearRampToValueAtTime(f0 * rnd(0.85, 0.95), end);
    // hafif titreme
    const vib = c.createOscillator();
    vib.frequency.value = rnd(4.5, 6.5);
    const vibG = c.createGain();
    vibG.gain.value = f0 * 0.015;
    vib.connect(vibG).connect(src.frequency);

    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, start);
    const f1 = c.createBiquadFilter();
    const f2 = c.createBiquadFilter();
    const f3 = c.createBiquadFilter();
    [f1, f2, f3].forEach((f, k) => {
      f.type = "bandpass";
      f.Q.value = [6, 9, 11][k];
    });
    const g2 = c.createGain();
    g2.gain.value = 0.55;
    const g3 = c.createGain();
    g3.gain.value = 0.25;

    let tt = start;
    const peak = 0.9 * t.gain; // dar formant süzgeçleri sesi çok kısar, bu yüzden yüksek
    durs.forEach((d) => {
      const [a, b, cc] = laugh ? VOWELS[0] : VOWELS[Math.floor(Math.random() * VOWELS.length)];
      const j = rnd(0.9, 1.1);
      f1.frequency.setTargetAtTime(a * j, tt, 0.025);
      f2.frequency.setTargetAtTime(b * j, tt, 0.025);
      f3.frequency.setTargetAtTime(cc, tt, 0.03);
      // hece: yükselir, ünsüzde biraz kısılır ama ses kesilmez
      env.gain.linearRampToValueAtTime(peak * rnd(0.7, 1), tt + d * 0.35);
      env.gain.linearRampToValueAtTime(peak * (laugh ? 0.05 : rnd(0.15, 0.35)), tt + d);
      tt += d;
    });
    env.gain.linearRampToValueAtTime(0.0001, end + 0.06);

    const pan = c.createStereoPanner();
    pan.pan.value = t.pan;
    src.connect(f1).connect(env);
    src.connect(f2).connect(g2).connect(env);
    src.connect(f3).connect(g3).connect(env);
    env.connect(pan).connect(bus);
    src.start(start);
    vib.start(start);
    src.stop(end + 0.1);
    vib.stop(end + 0.1);
    return end;
  }

  function schedule(from: number, to: number) {
    talkers.forEach((t) => {
      if (t.next < from) t.next = from + rnd(0, 0.5);
      while (t.next < to) {
        const laugh = Math.random() < 0.04;
        const end = phrase(t, t.next, laugh);
        // cümleler arası kısa susma; bazen karşısındakini dinler
        t.next = end + (Math.random() < 0.3 ? rnd(1.2, 3.5) : rnd(0.25, 0.9));
      }
    });
  }

  return {
    schedule,
    stop: () => nodes.forEach((x) => x.stop()),
  };
}

// Test için: kalabalığı çevrimdışı işleyip WAV olarak döndürür (oyunda kullanılmaz)
export async function renderCrowdWav(sec: number): Promise<string> {
  const sr = 44100;
  const c = new OfflineAudioContext(2, sr * sec, sr);
  const len = sr * 2;
  const noise = c.createBuffer(1, len, sr);
  const d = noise.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    last = (last + 0.04 * w) / 1.04;
    d[i] = last * 3.2 * 0.6 + w * 0.4 * 0.25;
  }
  const g = c.createGain();
  g.gain.value = 0.55;
  g.connect(c.destination);
  makeCrowd(c, g, noise).schedule(0, sec);
  const buf = await c.startRendering();
  const n = buf.length;
  const out = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o: number, t: string) => [...t].forEach((ch, k) => out.setUint8(o + k, ch.charCodeAt(0)));
  w(0, "RIFF"); out.setUint32(4, 36 + n * 4, true); w(8, "WAVE"); w(12, "fmt ");
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
  out.setUint32(24, sr, true); out.setUint32(28, sr * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true);
  w(36, "data"); out.setUint32(40, n * 4, true);
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  for (let i = 0; i < n; i++) {
    out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i] * 2)) * 32767, true);
    out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i] * 2)) * 32767, true);
  }
  const bytes = new Uint8Array(out.buffer);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
