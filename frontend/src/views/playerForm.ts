import { ApiError, createPlayer } from "../api.ts";
import { type Markup, html } from "../html.ts";
import { type Message, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { log } from "../layout/terminal.ts";
import type { Player } from "../session.ts";

const MIN_NICKNAME_LENGTH = 2;
const MAX_NICKNAME_LENGTH = 20;

/** Form that asks for a nickname. `name` makes its label unique in the page. */
export function drawPlayerForm(name: string, label: string, buttonText: Message): Markup {
  return html`
    <form class="player-form" data-form="${name}">
      <label for="${name}-nickname">${label}</label>
      <input
        id="${name}-nickname"
        name="nickname"
        class="text-input"
        autocomplete="off"
        placeholder="${translate(TEXTS.players.nickname)}"
        minlength="${MIN_NICKNAME_LENGTH}"
        maxlength="${MAX_NICKNAME_LENGTH}"
        required
      />
      <button class="primary-button">${translate(buttonText)}</button>
      <p class="error" role="alert"></p>
    </form>
  `;
}

/** Creates a player with each form of the page and gives it to `onCreate` with the name of the form. */
export function listenToPlayerForms(
  container: HTMLElement,
  onCreate: (player: Player, formName: string) => void,
): void {
  container.querySelectorAll<HTMLFormElement>("[data-form]").forEach((form) => {
    const button = form.querySelector("button")!;
    const error = form.querySelector(".error")!;
    form.onsubmit = async (event) => {
      event.preventDefault();
      button.disabled = true;
      error.textContent = "";
      try {
        const player = await createPlayer(String(new FormData(form).get("nickname")));
        log(TEXTS.log.playerJoined, { nickname: player.nickname });
        if (form.isConnected) onCreate(player, form.dataset.form!);
      } catch (failure) {
        if (!(failure instanceof ApiError)) throw failure;
        error.textContent = failure.description;
      } finally {
        button.disabled = false;
      }
    };
  });
}
