import { type Markup, html } from "../html.ts";
import { LANGUAGES, type Language, getLanguage, setLanguage, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";

export function drawLanguageSwitch(): Markup {
  return html`
    <div class="language-switch" role="group" aria-label="${translate(TEXTS.app.language)}">
      ${LANGUAGES.map(
        ({ code, name }) => html`
          <button
            type="button"
            lang="${code}"
            data-language="${code}"
            aria-label="${name}"
            aria-pressed="${code === getLanguage()}"
          >
            ${code.toUpperCase()}
          </button>
        `,
      )}
    </div>
  `;
}

/** One listener serves every language switch of the page, even those drawn later. */
export function listenToLanguageSwitches(): void {
  document.addEventListener("click", ({ target }) => {
    const button = (target as Element).closest<HTMLElement>("[data-language]");
    if (button) setLanguage(button.dataset.language as Language);
  });
}
