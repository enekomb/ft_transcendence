import { type Message, getLocale, translate } from "../i18n/language.ts";

const MAX_LINES = 200;
let output: HTMLElement | null = null;

export function startTerminal(container: HTMLElement): void {
  output = container;
}

/** Adds a line to the terminal of the page. Before signing in there is none, and nothing happens. */
export function log(message: Message, variables: Record<string, string | number> = {}): void {
  if (!output) return;
  const line = document.createElement("p");
  line.textContent = `[${new Date().toLocaleTimeString(getLocale())}] ${translate(message, variables)}`;
  output.append(line);
  if (output.childElementCount > MAX_LINES) output.firstElementChild?.remove();
  output.scrollTop = output.scrollHeight;
}
