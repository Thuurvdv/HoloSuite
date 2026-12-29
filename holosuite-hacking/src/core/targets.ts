declare const game: any;

const MODULE_ID = "holosuite-hacking";
export const DEFAULT_TARGET = "holosuite";

export interface HackTarget {
  label: string;
  /** Shown when the GM leaves the target name empty. */
  name: string;
  /** Inner markup of a 48 × 48 SVG, drawn in the target's own colors. */
  logo: string;
  connecting: string;
  greeting: string;
  /** Empty titles keep the minigame's own wording. */
  winTitle: string;
  winText: string;
  loseTitle: string;
  loseText: string;
  sound: { wave: OscillatorType; pitch: number };
}

export const TARGETS: Record<string, HackTarget> = {
  holosuite: {
    label: "HoloSuite (standard)",
    name: "",
    logo: '<path d="M24 4L42 14V34L24 44L6 34V14Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15 17V31M33 17V31M15 24H33" fill="none" stroke="currentColor" stroke-width="4"/>',
    connecting: "Opening a hidden connection",
    greeting: "Stay quiet and work fast.",
    winTitle: "", winText: "", loseTitle: "", loseText: "",
    sound: { wave: "sine", pitch: 1 }
  },
  street: {
    label: "Street door",
    name: "Street lock",
    logo: '<path d="M6 41V15L24 5L42 15V41Z" fill="currentColor"/><path d="M16 41V22H32V41Z" fill="var(--hh-bg)"/><circle cx="28" cy="32" r="2.5" fill="currentColor"/>',
    connecting: "Clipping onto the wires",
    greeting: "Dodgy wiring. This should be easy.",
    winTitle: "You're in", winText: "It's open. Quick, inside.",
    loseTitle: "Someone heard that", loseText: "Upstairs light just came on.",
    sound: { wave: "square", pitch: 1 }
  },
  corporation: {
    label: "Corporation",
    name: "Corporate network",
    logo: '<circle cx="24" cy="24" r="20" fill="currentColor"/><path d="M24 8L29 24L24 40L19 24Z" fill="var(--hh-bg)"/><path d="M8 24L24 20L40 24L24 28Z" fill="var(--hh-bg)" opacity=".7"/>',
    connecting: "Verifying your visit",
    greeting: "Welcome. Your visit may be recorded.",
    winTitle: "Access approved", winText: "Thank you. Have a productive day.",
    loseTitle: "Security is on its way", loseText: "We noticed something unusual.",
    sound: { wave: "sine", pitch: 1.6 }
  },
  cassette: {
    label: "Cassette Futurism",
    name: "Mainframe",
    logo: '<path d="M7 9H41L45 13V37L41 40H7L3 37V13Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M11 40L14 33H34L37 40" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14 16H34" stroke="currentColor" stroke-width="2.5"/><g class="hh-reel"><circle cx="16" cy="25" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M16 20V25L20 28M16 25L12 28" stroke="currentColor" stroke-width="1.6"/></g><g class="hh-reel"><circle cx="32" cy="25" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M32 20V25L36 28M32 25L28 28" stroke="currentColor" stroke-width="1.6"/></g>',
    connecting: "Loading tape, side A",
    greeting: "Please stand by, operator.",
    winTitle: "System unlocked", winText: "Good evening, operator.",
    loseTitle: "Tape rejected", loseText: "Your supervisor has been notified.",
    sound: { wave: "square", pitch: 1.35 }
  },
  ship: {
    label: "Old ship",
    name: "Ship computer",
    logo: '<path d="M4 25L16 17H34L45 25L34 33H16Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 17L10 7M16 33L10 43M27 17V33" fill="none" stroke="currentColor" stroke-width="3"/>',
    connecting: "Waking the computer",
    greeting: "Hello? Is someone there?",
    winTitle: "Welcome aboard", winText: "It is nice to have a crew again.",
    loseTitle: "Sealing the doors", loseText: "You are not my crew.",
    sound: { wave: "triangle", pitch: 1.3 }
  }
};

export function normalizeTarget(value: unknown): string {
  return typeof value === "string" && Object.hasOwn(TARGETS, value) ? value : DEFAULT_TARGET;
}

export function normalizeTargetName(value: unknown): string {
  return String(value ?? "").trim().slice(0, 48);
}

export function getDefaultTarget(): string {
  return normalizeTarget(game.settings.get(MODULE_ID, "defaultTarget"));
}

export function getTargetOptions(selected: string) {
  return Object.entries(TARGETS).map(([id, { label }]) => ({ id, label, selected: id === selected }));
}
