/** HTML that is already safe to show. Only `html` creates it. */
export class Markup {
  readonly text: string;

  constructor(text: string) {
    this.text = text;
  }
}

const ESCAPED_CHARACTERS: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function toText(value: unknown): string {
  if (value instanceof Markup) return value.text;
  if (Array.isArray(value)) return value.map(toText).join("");
  if (value === null || value === undefined || value === false) return "";
  return String(value).replace(/[&<>"']/g, (character) => ESCAPED_CHARACTERS[character]);
}

/** Template of HTML. Escapes every value, because players write their own nicknames. */
export function html(parts: TemplateStringsArray, ...values: unknown[]): Markup {
  return new Markup(String.raw({ raw: parts }, ...values.map(toText)));
}

export function show(container: Element, markup: Markup): void {
  container.innerHTML = markup.text;
}

/** Finds an element that must exist. */
export function find<Found extends HTMLElement>(container: ParentNode, selector: string): Found {
  const element = container.querySelector<Found>(selector);
  if (!element) throw new Error(`There is no ${selector}`);
  return element;
}
