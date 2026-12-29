import { HackSound } from "../core/hack-sound";
import { DEFAULT_TARGET, normalizeTarget, normalizeTargetName, TARGETS, type HackTarget } from "../core/targets";

const INTRO_MS = 1900;

type Tone = "neutral" | "success" | "warning" | "threat";

export function targetLogo(target: HackTarget): SVGElement {
  const template = document.createElement("template");
  template.innerHTML = `<svg class="hh-target-logo" viewBox="0 0 48 48" aria-hidden="true">${target.logo}</svg>`;
  return template.content.firstElementChild as SVGElement;
}

/** Marks a window with the target's look. The standard look has no mark and keeps the module's own styling. */
export function applyTargetLook(root: HTMLElement, id: string) {
  const chrome = root.closest<HTMLElement>(":is(.window-app, .application, .app).holosuite-hacking-window");
  const content = root.closest<HTMLElement>(".window-content");
  for (const element of [chrome, content, root]) {
    if (!element) continue;
    if (id === DEFAULT_TARGET) delete element.dataset.hackTarget;
    else element.dataset.hackTarget = id;
  }
}

function element(tag: string, className: string, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

/** The opening, ending, target look and sound shared by every minigame. */
export class HackPresentation {
  readonly targetId: string;
  readonly targetName: string;
  private readonly target: HackTarget;
  private readonly sound: HackSound;
  private introStartedAt: number | null = null;
  private introDone = false;
  private endingShown = false;
  private boundRoot: HTMLElement | null = null;

  constructor(private readonly app: any, options: any = {}) {
    this.targetId = normalizeTarget(options.target);
    this.target = TARGETS[this.targetId];
    this.targetName = normalizeTargetName(options.targetName) || this.target.name;
    this.sound = new HackSound(this.target.sound);
  }

  /** Runs after every render, because Foundry replaces the window's content each time. */
  attach(root: HTMLElement) {
    applyTargetLook(root, this.targetId);
    if (this.targetName) this.showTargetName(root);
    if (root !== this.boundRoot) {
      this.boundRoot = root;
      root.addEventListener("click", (event) => {
        const button = (event.target as Element).closest("button");
        if (button && !button.matches("[data-action=close], [data-action=abort]")) this.sound.tap();
      }, { capture: true });
    }
    const { hasStarted, result } = this.app.state ?? {};
    const ending = root.querySelector<HTMLElement>(".hh-result");
    if (ending) this.showEnding(ending, result === "success");
    else if (!hasStarted && !result) this.showIntro(root);
    else this.introDone = true;
  }

  report(tone: Tone) {
    if (this.app.state?.result) return;
    if (tone === "success") this.sound.good();
    else if (tone !== "neutral") this.sound.bad();
  }

  sync({ hasStarted, result, traceProgress }: { hasStarted: boolean; result: string | null; traceProgress: number }) {
    if (hasStarted && !result && !this.app.readOnly && !this.app.liveEnded) this.sound.setTrace(traceProgress);
    else this.sound.stopTrace();
  }

  dispose() {
    this.introDone = true;
    this.sound.dispose();
  }

  private showTargetName(root: HTMLElement) {
    const protocol = root.querySelector(".hh-brand .hh-protocol");
    if (!protocol) return;
    const label = element("span", "hh-target-name", this.targetName);
    label.prepend(targetLogo(this.target));
    protocol.replaceWith(label);
  }

  private showIntro(root: HTMLElement) {
    if (this.introDone) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || root.classList.contains("has-reduced-effects")) { this.introDone = true; return; }
    if (this.introStartedAt === null) {
      this.introStartedAt = performance.now();
      this.sound.connect();
    }
    const elapsed = performance.now() - this.introStartedAt;
    if (elapsed >= INTRO_MS) { this.introDone = true; return; }

    const intro = element("div", "hh-intro");
    intro.title = "Click to skip";
    intro.style.setProperty("--intro-elapsed", `${-Math.round(elapsed)}ms`);
    const bar = element("div", "hh-intro-bar");
    bar.append(document.createElement("span"));
    intro.append(
      targetLogo(this.target),
      element("strong", "hh-intro-title", this.targetName || String(this.app.title ?? "Connecting")),
      element("p", "hh-intro-status", `${this.target.connecting}…`),
      bar,
      element("p", "hh-intro-greeting", this.target.greeting)
    );
    const finish = () => { this.introDone = true; intro.remove(); };
    intro.addEventListener("click", finish);
    window.setTimeout(finish, INTRO_MS - elapsed);
    root.append(intro);
  }

  private showEnding(ending: HTMLElement, success: boolean) {
    const title = success ? this.target.winTitle : this.target.loseTitle;
    const text = success ? this.target.winText : this.target.loseText;
    const heading = ending.querySelector("h3");
    if (title && heading) heading.textContent = title;
    if (text && heading) heading.after(element("p", "hh-result-quote", text));
    if (this.endingShown) return;
    this.endingShown = true;
    this.introDone = true;
    ending.classList.add("is-fresh");
    this.sound.stopTrace();
    if (success) this.sound.win();
    else this.sound.lose();
  }
}
