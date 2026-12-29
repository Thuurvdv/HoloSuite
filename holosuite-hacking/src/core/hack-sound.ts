declare const game: any;

const MODULE_ID = "holosuite-hacking";
const CUSTOM_SOUNDS = {
  connect: { key: "soundConnect", label: "Connection" },
  tap: { key: "soundTap", label: "Button Press" },
  good: { key: "soundGood", label: "Correct Action" },
  bad: { key: "soundBad", label: "Mistake or Warning" },
  win: { key: "soundWin", label: "Access Granted" },
  lose: { key: "soundLose", label: "Access Denied" },
  trace: { key: "soundTrace", label: "Trace Loop" }
};
type SoundCue = keyof typeof CUSTOM_SOUNDS;

let context: AudioContext | null = null;

export function registerCustomHackSounds() {
  for (const [cue, { key, label }] of Object.entries(CUSTOM_SOUNDS)) {
    game.settings.register(MODULE_ID, key, {
      name: `Hacking Sound (${label})`,
      hint: cue === "trace"
        ? "Loops during the active trace. Clear the path to use the built-in hum."
        : "Upload or choose an audio file. Clear the path to use the built-in effect.",
      scope: "world",
      config: true,
      type: String,
      filePicker: "audio",
      default: ""
    });
  }
}

function setting(namespace: string, key: string, fallback: number) {
  try {
    const value = Number(game.settings.get(namespace, key));
    return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
  } catch {
    return fallback;
  }
}

/** The player's own volume, on top of Foundry's interface volume. */
function masterVolume() {
  return setting(MODULE_ID, "soundVolume", 0) * setting("core", "globalInterfaceVolume", 1);
}

function openContext(): AudioContext | null {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
    return context;
  } catch {
    return null;
  }
}

/** World-selected clips with synthesized effects as the default. */
export class HackSound {
  private hum: { oscillator: OscillatorNode; gain: GainNode } | null = null;
  private clips = new Map<SoundCue, HTMLAudioElement | null>();
  private traceClip: HTMLAudioElement | null = null;
  private disposed = false;

  constructor(private readonly voice: { wave: OscillatorType; pitch: number }) {}

  private clip(cue: SoundCue) {
    if (!this.clips.has(cue)) {
      const path = game.settings.get(MODULE_ID, CUSTOM_SOUNDS[cue].key);
      this.clips.set(cue, typeof path === "string" && path.trim() ? new Audio(path.trim()) : null);
    }
    const clip = this.clips.get(cue);
    return clip?.error ? null : clip;
  }

  private playCue(cue: SoundCue, fallback: () => void) {
    const volume = masterVolume();
    if (this.disposed || !volume) return;
    const clip = this.clip(cue);
    if (!clip) {
      fallback();
      return;
    }
    clip.volume = volume;
    clip.currentTime = 0;
    void clip.play().catch((error) => {
      if (!this.disposed && error.name !== "AbortError") fallback();
    });
  }

  private tone(frequency: number, seconds: number, level: number, delay = 0, slideTo = frequency) {
    const volume = masterVolume();
    const audio = volume > 0 ? openContext() : null;
    if (!audio) return;
    const { wave, pitch } = this.voice;
    const peak = level * volume * (wave === "square" || wave === "sawtooth" ? 0.45 : 1);
    const start = audio.currentTime + delay;
    const end = start + seconds;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency * pitch, start);
    oscillator.frequency.exponentialRampToValueAtTime(slideTo * pitch, end);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0005, end);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.onended = () => gain.disconnect();
    oscillator.start(start);
    oscillator.stop(end + 0.02);
  }

  connect() {
    this.playCue("connect", () => {
      this.tone(90, 1.5, 0.2, 0, 420);
      for (let step = 0; step < 5; step += 1) this.tone(400 + step * 70, 0.05, 0.1, 0.25 + step * 0.25);
    });
  }
  tap() { this.playCue("tap", () => this.tone(520, 0.05, 0.1)); }
  good() {
    this.playCue("good", () => {
      this.tone(560, 0.09, 0.15);
      this.tone(840, 0.12, 0.15, 0.08);
    });
  }
  bad() { this.playCue("bad", () => this.tone(210, 0.22, 0.24, 0, 120)); }
  win() {
    this.playCue("win", () => {
      [392, 523, 659, 784].forEach((note, index) => this.tone(note, 0.4, 0.22, index * 0.12));
    });
  }
  lose() {
    this.playCue("lose", () => {
      for (let round = 0; round < 3; round += 1) {
        this.tone(640, 0.34, 0.22, round * 0.72, 430);
        this.tone(430, 0.34, 0.22, 0.36 + round * 0.72, 640);
      }
    });
  }

  setTrace(progress: number) {
    const volume = masterVolume();
    if (this.disposed || !volume) { this.stopTrace(); return; }
    const level = Math.max(0, Math.min(1, progress / 100));
    const clip = this.clip("trace");
    if (clip) {
      clip.volume = (0.3 + level * 0.7) * volume;
      if (this.traceClip === clip) return;
      this.traceClip = clip;
      clip.loop = true;
      void clip.play().catch((error) => {
        if (this.traceClip !== clip || error.name === "AbortError") return;
        this.clips.set("trace", null);
        this.stopTrace();
        this.setTrace(progress);
      });
      return;
    }
    if (this.traceClip) this.stopTrace();

    const audio = openContext();
    if (!audio) return;
    if (!this.hum) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = 70;
      gain.gain.value = 0;
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start();
      this.hum = { oscillator, gain };
    }
    this.hum.oscillator.frequency.setTargetAtTime(70 + level * 85, audio.currentTime, 0.3);
    this.hum.gain.gain.setTargetAtTime((0.03 + level * 0.07) * volume, audio.currentTime, 0.3);
  }

  stopTrace() {
    if (this.traceClip) {
      this.traceClip.pause();
      this.traceClip.currentTime = 0;
      this.traceClip = null;
    }
    if (!this.hum) return;
    const { oscillator, gain } = this.hum;
    this.hum = null;
    oscillator.stop();
    gain.disconnect();
  }

  dispose() {
    this.disposed = true;
    this.stopTrace();
    for (const clip of this.clips.values()) clip?.pause();
    this.clips.clear();
  }
}
