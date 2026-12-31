import type { Direction } from "./rally.ts";
import type { Side } from "./rules.ts";

/** By position on the keyboard: "Semicolon" is the key Ñ on a Spanish one. */
const KEYS: Record<string, { side: Side; direction: Direction }> = {
  KeyW: { side: "left", direction: 1 },
  KeyS: { side: "left", direction: -1 },
  KeyI: { side: "right", direction: 1 },
  KeyK: { side: "right", direction: -1 },
  KeyC: { side: "top", direction: -1 },
  KeyV: { side: "top", direction: 1 },
  KeyL: { side: "bottom", direction: -1 },
  Semicolon: { side: "bottom", direction: 1 },
};
const TOUCH_EVENTS = ["touchstart", "touchmove", "touchend", "touchcancel"] as const;

/** Tells where each person wants to move their paddle, with the keyboard or with their fingers. */
export class Controls {
  private readonly sides: Side[];
  private readonly pressedKeys = new Set<string>();
  private touchDirections: Partial<Record<Side, Direction>> = {};

  /** Stops listening when `signal` is aborted. */
  constructor(surface: HTMLElement, sides: Side[], signal: AbortSignal) {
    this.sides = sides;
    window.addEventListener("keydown", (event) => this.pressKey(event), { signal });
    window.addEventListener("keyup", ({ code }) => this.pressedKeys.delete(code), { signal });
    // A key released in another window is never notified.
    window.addEventListener("blur", () => this.pressedKeys.clear(), { signal });
    TOUCH_EVENTS.forEach((type) =>
      surface.addEventListener(type, (event) => this.readTouches(event, surface), { signal, passive: true }),
    );
  }

  getDirection(side: Side): Direction {
    const directions = Object.entries(KEYS)
      .filter(([code, key]) => key.side === side && this.pressedKeys.has(code))
      .map(([, key]) => key.direction);
    if (directions.length === 1) return directions[0];
    return this.touchDirections[side] ?? 0;
  }

  private pressKey(event: KeyboardEvent): void {
    const key = KEYS[event.code];
    if (!key || !this.sides.includes(key.side) || isTyping(event)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    this.pressedKeys.add(event.code);
    event.preventDefault();
  }

  /** Each player touches the top or the bottom of their half. Alone, the whole court is theirs. */
  private readTouches({ touches }: TouchEvent, surface: HTMLElement): void {
    const box = surface.getBoundingClientRect();
    this.touchDirections = {};
    for (const { clientX, clientY } of touches) {
      const isLeftHalf = clientX < box.left + box.width / 2;
      const side = this.sides.length === 1 || isLeftHalf ? "left" : "right";
      this.touchDirections[side] = clientY < box.top + box.height / 2 ? 1 : -1;
    }
  }
}

/** Whether a key belongs to a form or a button of the page, and not to the match. */
export function isTyping({ target }: KeyboardEvent): boolean {
  return (target as Element).closest?.("input, select, button, summary, a") != null;
}
