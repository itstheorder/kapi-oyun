// Ses motoru: bütün sesler kodla üretilir, dosya yok.
// Müzik: kulübün içinden, duvar arkasından gelir gibi boğuk. Ambiyans: kapıdaki kalabalık uğultusu.
import { useEffect, useState } from "react";

export type SoundVenue = "arkasoda" | "loca" | "bortie" | "klinik" | "title" | null;
export type Sfx = "stamp" | "reject" | "tap" | "msg" | "cash" | "bad" | "page";
interface Settings { music: boolean; sfx: boolean }

const KEY = "kapi-settings";

function loadSettings(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { music: s.music !== false, sfx: s.sfx !== false };
  } catch {
    return { music: true, sfx: true };
  }
}

// Kulüp içinden, duvarın arkasından duyulan müzik: kick ve bas baskın, tizler yok
const STYLE = {
  arkasoda: { bpm: 116, wall: 210, roots: [55, 43.65, 49, 41.2], four: false },
  loca: { bpm: 124, wall: 190, roots: [43.65, 51.91, 46.25, 38.89], four: true },
  bortie: { bpm: 128, wall: 170, roots: [49, 41.2, 46.25, 36.71], four: true },
  klinik: { bpm: 120, wall: 150, roots: [41.2, 38.89, 36.71, 43.65], four: true },
};
type Style = (typeof STYLE)["loca"];

class Engine {
  ctx: AudioContext | null = null;
  settings: Settings = loadSettings();
  venue: SoundVenue = null;
  private master!: GainNode;
  private music!: GainNode;
  private wall!: BiquadFilterNode;
  private room!: ConvolverNode;
  private amb!: GainNode;
  private fx!: GainNode;
  private noise!: AudioBuffer;
  private crowd: AudioNode[] = [];
  private timer: number | null = null;
  private next = 0;
  private step = 0;
  private subs = new Set<() => void>();

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const c = new AC();
        this.ctx = c;
        this.master = c.createGain();
        this.master.gain.value = 0.85;
        this.master.connect(c.destination);
        this.music = c.createGain();
        this.music.gain.value = 0;
        this.wall = c.createBiquadFilter();
        this.wall.type = "lowpass";
        this.wall.frequency.value = 200;
        this.wall.Q.value = 1.1;
        this.wall.connect(this.music);
        // duvarın arkasındaki salonun yankısı
        this.room = c.createConvolver();
        const ir = c.createBuffer(2, c.sampleRate * 1.4, c.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const dd = ir.getChannelData(ch);
          for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dd.length, 2.5);
        }
        this.room.buffer = ir;
        const wet = c.createGain();
        wet.gain.value = 0.35;
        this.wall.connect(this.room).connect(wet).connect(this.music);
        this.music.connect(this.master);
        this.amb = c.createGain();
        this.amb.gain.value = 0;
        this.amb.connect(this.master);
        this.fx = c.createGain();
        this.fx.gain.value = 0.55;
        this.fx.connect(this.master);
        const len = c.sampleRate * 2;
        this.noise = c.createBuffer(1, len, c.sampleRate);
        const d = this.noise.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.04 * w) / 1.04;
          d[i] = last * 3.2 * 0.6 + w * 0.4 * 0.25;
        }
        document.addEventListener("visibilitychange", () => {
          if (!this.ctx) return;
          if (document.hidden) this.ctx.suspend();
          else this.ctx.resume();
        });
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.apply();
    } catch {
      /* ses desteklenmiyorsa oyun sessiz devam eder */
    }
  }

  setVenue(v: SoundVenue) {
    if (v === this.venue) return;
    this.venue = v;
    this.apply();
  }

  toggle(k: keyof Settings) {
    this.settings = { ...this.settings, [k]: !this.settings[k] };
    try {
      localStorage.setItem(KEY, JSON.stringify(this.settings));
    } catch {
      /* yok say */
    }
    this.apply();
    this.subs.forEach((f) => f());
  }

  subscribe(f: () => void) {
    this.subs.add(f);
    return () => this.subs.delete(f);
  }

  private apply() {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime;
    const venue = this.venue === "title" ? "loca" : this.venue;
    const musicOn = this.settings.music && !!venue;
    const ambOn = this.settings.sfx && !!this.venue && this.venue !== "title";
    if (venue) this.wall.frequency.setTargetAtTime(STYLE[venue].wall, t, 0.3);
    this.music.gain.cancelScheduledValues(t);
    this.music.gain.setTargetAtTime(musicOn ? (this.venue === "title" ? 0.5 : 0.9) : 0, t, 0.4);
    this.amb.gain.cancelScheduledValues(t);
    this.amb.gain.setTargetAtTime(ambOn ? 0.2 : 0, t, 0.5);
    if (musicOn && this.timer === null) {
      this.next = t + 0.05;
      this.step = 0;
      this.timer = window.setInterval(() => this.schedule(), 25);
    } else if (!musicOn && this.timer !== null) {
      const id = this.timer;
      this.timer = null;
      window.setTimeout(() => window.clearInterval(id), 10);
    }
    if (ambOn && !this.crowd.length) this.startCrowd();
  }

  // kalabalığın içindeki insan sesleri: anlaşılmayan konuşma heceleri ve ara sıra kahkaha
  private voiceBus: GainNode | null = null;
  private talkers: { f0: number; next: number }[] = [];
  private startVoices() {
    const c = this.ctx!;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2200;
    const g = c.createGain();
    g.gain.value = 0.55;
    lp.connect(g).connect(this.amb);
    this.voiceBus = lp;
    // farklı ses tonlarında 7 konuşan: erkek ve kadın
    this.talkers = [100, 115, 130, 145, 195, 215, 240].map((f0) => ({ f0, next: c.currentTime + Math.random() * 2 }));
    window.setInterval(() => this.talk(), 60);
  }

  private talk() {
    const c = this.ctx;
    if (!c || !this.voiceBus || this.amb.gain.value < 0.01) return;
    const now = c.currentTime;
    this.talkers.forEach((tk) => {
      if (tk.next > now + 0.1) return;
      if (Math.random() < 0.035) {
        this.laugh(tk.next, tk.f0 * 1.3);
        tk.next += 1.2 + Math.random() * 2;
        return;
      }
      // bir cümle: 3-8 hece, sonra kısa bir sus
      const n = 3 + Math.floor(Math.random() * 6);
      let t = tk.next;
      for (let i = 0; i < n; i++) {
        const d = 0.07 + Math.random() * 0.13;
        this.syllable(t, tk.f0 * (0.9 + Math.random() * 0.3), d, 0.05 + Math.random() * 0.05);
        t += d + Math.random() * 0.05;
      }
      tk.next = t + 0.4 + Math.random() * 1.8;
    });
  }

  private syllable(t: number, f0: number, d: number, v: number) {
    const c = this.ctx!;
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f0 * (0.85 + Math.random() * 0.3), t + d);
    // iki formant: ünlü sesi gibi
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + d * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    const f1 = c.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = 300 + Math.random() * 500;
    f1.Q.value = 5;
    const f2 = c.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.value = 900 + Math.random() * 1300;
    f2.Q.value = 7;
    const m2 = c.createGain();
    m2.gain.value = 0.6;
    o.connect(f1).connect(g);
    o.connect(f2).connect(m2).connect(g);
    g.connect(this.voiceBus!);
    o.start(t);
    o.stop(t + d + 0.02);
  }

  private laugh(t: number, f0: number) {
    const n = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const p = f0 * (1.15 - i * 0.05);
      this.syllable(t + i * 0.17, p, 0.11, 0.08);
    }
  }

  private schedule() {
    const c = this.ctx;
    if (!c || !this.venue) return;
    const st = STYLE[this.venue === "title" ? "loca" : this.venue];
    const dur = 60 / st.bpm / 4;
    while (this.next < c.currentTime + 0.12) {
      this.playStep(this.step, this.next, st, dur);
      this.next += dur;
      this.step++;
    }
  }

  private playStep(step: number, t: number, st: Style, dur: number) {
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const root = st.roots[bar];
    if (st.four) {
      if (s % 4 === 0) this.kick(t, 1);
      if (s % 4 === 2) this.bass(t, root, dur * 1.7, 0.55);
      if (s === 4 || s === 12) this.thud(t, 0.35);
      if (s === 14 && bar === 3) this.bass(t, root * 1.5, dur * 1.2, 0.4);
    } else {
      if (s === 0 || s === 8 || s === 10) this.kick(t, s === 10 ? 0.7 : 1);
      if (s === 4 || s === 12) this.thud(t, 0.45);
      if (s % 4 === 2 || s === 7) this.bass(t, root * (s === 7 ? 1.5 : 1), dur * 1.4, 0.5);
    }
  }

  // duvardan geçen kick: uzun, derin gövde
  private kick(t: number, v: number) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.09);
    g.gain.setValueAtTime(1.3 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g).connect(this.wall);
    o.start(t);
    o.stop(t + 0.45);
  }

  // snare/clap'ın duvardan geriye kalan boğuk vuruşu
  private thud(t: number, v: number) {
    const c = this.ctx!;
    const n = c.createBufferSource();
    n.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 400;
    const g = c.createGain();
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    n.connect(f).connect(g).connect(this.wall);
    n.start(t, Math.random());
    n.stop(t + 0.2);
  }

  // sub bas: sinüs + biraz testere, duvar zaten tizleri yutuyor
  private bass(t: number, f0: number, d: number, v: number) {
    const c = this.ctx!;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    g.connect(this.wall);
    const o = c.createOscillator();
    o.frequency.value = f0;
    o.connect(g);
    const o2 = c.createOscillator();
    o2.type = "sawtooth";
    o2.frequency.value = f0 * 2;
    const g2 = c.createGain();
    g2.gain.value = 0.25;
    o2.connect(g2).connect(g);
    o.start(t);
    o2.start(t);
    o.stop(t + d + 0.02);
    o2.stop(t + d + 0.02);
  }

  private startCrowd() {
    const c = this.ctx!;
    [320, 640, 1150].forEach((fr, i) => {
      const n = c.createBufferSource();
      n.buffer = this.noise;
      n.loop = true;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = fr;
      f.Q.value = 1.4;
      const g = c.createGain();
      g.gain.value = 0.5 - i * 0.12;
      // konuşma ritmi gibi dalgalanma
      const lfo = c.createOscillator();
      lfo.frequency.value = 3.5 + i * 1.3;
      const depth = c.createGain();
      depth.gain.value = 0.18;
      lfo.connect(depth).connect(g.gain);
      const slow = c.createOscillator();
      slow.frequency.value = 0.13 + i * 0.07;
      const sd = c.createGain();
      sd.gain.value = 0.15;
      slow.connect(sd).connect(g.gain);
      n.connect(f).connect(g).connect(this.amb);
      n.start(0, i * 0.6);
      lfo.start();
      slow.start();
      this.crowd.push(n, lfo, slow);
    });
    this.startVoices();
  }

  sfx(name: Sfx) {
    if (!this.settings.sfx) return;
    if (navigator.vibrate) {
      if (name === "stamp" || name === "reject") navigator.vibrate(12);
      else if (name === "bad") navigator.vibrate([15, 50, 15]);
    }
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + 0.01;
    const tone = (type: OscillatorType, f1: number, f2: number, d: number, v: number, at = t) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f1, at);
      o.frequency.exponentialRampToValueAtTime(f2, at + d);
      const g = c.createGain();
      g.gain.setValueAtTime(v, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + d);
      o.connect(g).connect(this.fx);
      o.start(at);
      o.stop(at + d + 0.02);
    };
    const burst = (type: BiquadFilterType, f1: number, f2: number, d: number, v: number) => {
      const n = c.createBufferSource();
      n.buffer = this.noise;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(f1, t);
      f.frequency.exponentialRampToValueAtTime(f2, t + d);
      const g = c.createGain();
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      n.connect(f).connect(g).connect(this.fx);
      n.start(t, Math.random());
      n.stop(t + d + 0.02);
    };
    switch (name) {
      case "stamp":
        tone("sine", 150, 50, 0.18, 0.9);
        burst("bandpass", 2200, 1800, 0.04, 0.5);
        break;
      case "reject":
        burst("bandpass", 1400, 300, 0.28, 0.6);
        break;
      case "tap":
        tone("sine", 900, 700, 0.04, 0.12);
        break;
      case "page":
        burst("highpass", 3000, 2500, 0.06, 0.18);
        break;
      case "msg":
        tone("sine", 660, 990, 0.09, 0.2);
        break;
      case "cash":
        tone("triangle", 1318, 1318, 0.07, 0.25);
        tone("triangle", 1760, 1760, 0.18, 0.25, t + 0.07);
        break;
      case "bad":
        tone("square", 116, 96, 0.32, 0.12);
        tone("square", 110, 92, 0.32, 0.12);
        break;
    }
  }
}

export const sound = new Engine();

export function useSoundSettings() {
  const [, setN] = useState(0);
  useEffect(() => {
    const off = sound.subscribe(() => setN((x) => x + 1));
    return () => {
      off();
    };
  }, []);
  return sound.settings;
}
