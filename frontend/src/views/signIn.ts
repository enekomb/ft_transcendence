import { find, html, show } from "../html.ts";
import { onLanguageChange, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { drawLanguageSwitch } from "../layout/languageSwitch.ts";
import { startSettingsPanel } from "../layout/settingsPanel.ts";
import type { Player } from "../session.ts";
import { drawPlayerForm, listenToPlayerForms } from "./playerForm.ts";

export function showSignIn(container: HTMLElement, onSignIn: (player: Player) => void): void {
  const draw = () => {
    show(
      container,
      html`
        <main class="sign-in">
          <header>
            <p>🏓 ft_transcendence</p>
            ${drawLanguageSwitch()}
          </header>
          <section class="card" aria-labelledby="sign-in-title">
            <h1 id="sign-in-title">${translate(TEXTS.signIn.title)}</h1>
            <p>${translate(TEXTS.signIn.introduction)}</p>
            ${drawPlayerForm("sign-in", translate(TEXTS.players.nickname), TEXTS.signIn.submit)}
          </section>
          <section class="card" aria-label="${translate(TEXTS.workbench.settings)}"></section>
        </main>
      `,
    );
    startSettingsPanel(find(container, "section:last-of-type"));
    listenToPlayerForms(container, (player) => {
      stopListening();
      onSignIn(player);
    });
    find(container, "input").focus();
  };
  const stopListening = onLanguageChange(draw);
  draw();
}
