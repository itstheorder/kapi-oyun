// Ses motoru: bütün sesler kodla üretilir, dosya yok.
// Müzik: kulübün içinden, duvar arkasından gelir gibi boğuk. Ambiyans: kapıdaki kalabalık uğultusu.
import { useEffect, useState } from "react";

export type SoundVenue = "arkasoda" | "loca" | "title" | null;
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

const STYLE = {
  arkasoda: { bpm: 108, wall: 360, roots: [110, 87.31, 130.81, 98], chords: [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 261.63, 329.63], [196, 246.94, 293.66]], house: false },
  loca: { bpm: 122, wall: 520, roots: [87.31, 69.3, 103.83, 77.78], chords: [[174.61, 207.65, 261.63], [138.59, 174.61, 207.65], [207.65, 261.63, 311.13], [155.56, 196, 233.08]], house: true },
};

class Engine {
  ctx: AudioContext | null = null;
  settings: Settings = loadSettings();
  venue: SoundVenue = null;
  private master!: GainNode;
  private music!: GainNode;
  private wall!: BiquadFilterNode;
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
        this.wall.frequency.value = 400;
        this.wall.Q.value = 0.7;
        this.wall.connect(this.music);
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
    const venue = this.venue === "title" ? "arkasoda" : this.venue;
    const musicOn = this.settings.music && !!venue;
    const ambOn = this.settings.sfx && !!this.venue && this.venue !== "title";
    if (venue) this.wall.frequency.setTargetAtTime(STYLE[venue].wall, t, 0.3);
    this.music.gain.cancelScheduledValues(t);
    this.music.gain.setTargetAtTime(musicOn ? (this.venue === "title" ? 0.32 : 0.55) : 0, t, 0.4);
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

  private schedule() {
    const c = this.ctx;
    if (!c || !this.venue) return;
    const st = STYLE[this.venue === "title" ? "arkasoda" : this.venue];
    const dur = 60 / st.bpm / 4;
    while (this.next < c.currentTime + 0.12) {
      this.playStep(this.step, this.next, st, dur);
      this.next += dur;
      this.step++;
    }
  }

  private playStep(step: number, t: number, st: (typeof STYLE)["loca"], dur: number) {
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    if (st.house) {
      if (s % 4 === 0) this.kick(t, 1);
      if (s === 4 || s === 12) this.clap(t);
      if (s % 4 === 2) this.bass(t, st.roots[bar], dur * 1.6);
    } else {
      if (s === 0 || s === 6 || s === 8) this.kick(t, s === 6 ? 0.7 : 1);
      if (s === 4 || s === 12) this.clap(t);
      if (s % 2 === 0) this.bass(t, st.roots[bar] * (s === 10 ? 1.5 : 1), dur * 1.4);
    }
    if (s === 0) this.pad(t, st.chords[bar], dur * 16);
  }

  private kick(t: number, v: number) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g).connect(this.wall);
    o.start(t);
    o.stop(t + 0.3);
  }

  private clap(t: number) {
    const c = this.ctx!;
    const n = c.createBufferSource();
    n.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 900;
    const g = c.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    n.connect(f).connect(g).connect(this.wall);
    n.start(t, Math.random());
    n.stop(t + 0.16);
  }

  private bass(t: number, f0: number, d: number) {
    const c = this.ctx!;
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f0;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 280;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(f).connect(g).connect(this.wall);
    o.start(t);
    o.stop(t + d + 0.02);
  }

  private pad(t: number, notes: number[], d: number) {
    const c = this.ctx!;
    notes.forEach((fr) => {
      const o = c.createOscillator();
      o.type = "triangle";
      o.frequency.value = fr;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.15);
      g.gain.linearRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(this.wall);
      o.start(t);
      o.stop(t + d + 0.05);
    });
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
