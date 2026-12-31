import { type Markup, find, html, show } from "../html.ts";
import { type Message, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { playNextTrack, toggleMusic } from "../music.ts";
import {
  THEMES,
  type Theme,
  getTextScale,
  getTheme,
  hasHighContrast,
  isMusicOn,
  setHighContrast,
  setTextScale,
  setTheme,
} from "../preferences.ts";
import { ICONS } from "./icons.ts";

const TEXT_SCALE_STEP = 0.0625;

type Action = { shortcut: string; run: () => void };
/** What each button does. The shortcuts are pressed with Alt and Shift. */
const ACTIONS: Record<string, Action> = {
  smallerText: { shortcut: "Minus", run: () => setTextScale(getTextScale() - TEXT_SCALE_STEP) },
  defaultText: { shortcut: "Digit0", run: () => setTextScale(1) },
  largerText: { shortcut: "Equal", run: () => setTextScale(getTextScale() + TEXT_SCALE_STEP) },
  contrast: { shortcut: "KeyH", run: () => setHighContrast(!hasHighContrast()) },
  music: { shortcut: "KeyK", run: toggleMusic },
  nextTrack: { shortcut: "KeyM", run: playNextTrack },
};
/** Keys that write + and - on a Spanish keyboard. */
const SPANISH_CODES: Record<string, string> = { Slash: "Minus", BracketRight: "Equal" };

function drawButton(action: string, label: Message, content: Markup, isPressed?: boolean): Markup {
  const name = translate(label);
  return html`
    <button
      type="button"
      class="icon-button"
      data-action="${action}"
      aria-label="${name}"
      title="${name}"
      ${isPressed === undefined ? "" : html`aria-pressed="${isPressed}"`}
    >
      ${content}
    </button>
  `;
}

function drawRow(label: Message, content: Markup): Markup {
  return html`
    <div class="settings-row" role="group" aria-label="${translate(label)}">
      <span aria-hidden="true">${translate(label)}</span>
      <span>${content}</span>
    </div>
  `;
}

function drawPanel(): Markup {
  const { settings, themes } = TEXTS;
  return html`
    ${drawRow(
      settings.textSize,
      html`
        ${drawButton("smallerText", settings.smallerText, html`<small>A</small>`)}
        ${drawButton("defaultText", settings.defaultText, html`A`)}
        ${drawButton("largerText", settings.largerText, html`<big>A</big>`)}
      `,
    )}
    ${drawRow(
      settings.contrastLabel,
      drawButton("contrast", settings.contrast, ICONS.contrast, hasHighContrast()),
    )}
    ${drawRow(
      settings.theme,
      html`
        <select aria-label="${translate(settings.theme)}">
          ${THEMES.map(
            (theme) => html`
              <option value="${theme}" ${theme === getTheme() ? "selected" : ""}>
                ${translate(themes[theme])}
              </option>
            `,
          )}
        </select>
      `,
    )}
    ${drawRow(
      settings.music,
      html`
        ${drawButton(
          "music",
          isMusicOn() ? settings.pauseMusic : settings.playMusic,
          isMusicOn() ? ICONS.pause : ICONS.play,
        )}
        ${drawButton("nextTrack", settings.nextTrack, ICONS.nextTrack)}
      `,
    )}
  `;
}

let redraw = () => {};

function runAction(name: string): void {
  ACTIONS[name].run();
  redraw();
}

/** Fills `panel` with the settings. Returns a function that draws them again. */
export function startSettingsPanel(panel: HTMLElement): () => void {
  redraw = () => {
    show(panel, drawPanel());
    find<HTMLSelectElement>(panel, "select").onchange = ({ target }) =>
      setTheme((target as HTMLSelectElement).value as Theme);
  };
  panel.addEventListener("click", ({ target }) => {
    const button = (target as Element).closest<HTMLElement>("[data-action]");
    if (!button) return;
    const { action = "" } = button.dataset;
    runAction(action);
    find(panel, `[data-action="${action}"]`).focus(); // The button has been drawn again.
  });
  redraw();
  return redraw;
}

export function listenToSettingsShortcuts(): void {
  window.addEventListener("keydown", (event) => {
    if (!event.altKey || !event.shiftKey) return;
    const code = SPANISH_CODES[event.code] ?? event.code;
    const name = Object.keys(ACTIONS).find((action) => ACTIONS[action].shortcut === code);
    if (!name) return;
    event.preventDefault();
    runAction(name);
  });
}
