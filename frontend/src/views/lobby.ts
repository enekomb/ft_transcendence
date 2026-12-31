// Page before a match: every player signs up on the same device.
import { type Markup, find, html, show } from "../html.ts";
import { type Message, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { ROUTES } from "../pages.ts";
import { type View, navigate } from "../router.ts";
import { type Player, getRivals, getUser, setRival } from "../session.ts";
import { drawAvatar } from "./avatar.ts";
import { drawPlayerForm, listenToPlayerForms } from "./playerForm.ts";

type Lobby = { title: Message; rivalCount: number; matchRoute: string; note?: Message };

function drawPlayer(player: Player, seat?: number): Markup {
  return html`
    <li class="card player">
      ${drawAvatar(player)}
      <strong>${player.nickname}</strong>
      ${seat !== undefined &&
      html`
        <button type="button" class="secondary-button" data-free-seat="${seat}">
          ${translate(TEXTS.players.change)}
        </button>
      `}
    </li>
  `;
}

function drawFreeSeat(seat: number): Markup {
  const label = translate(TEXTS.players.player, { number: seat + 2 }); // The user is player 1.
  return html`<li class="card">${drawPlayerForm(String(seat), label, TEXTS.players.add)}</li>`;
}

function showLobby(container: HTMLElement, lobby: Lobby): void {
  const rivals = getRivals().slice(0, lobby.rivalCount);
  const isReady = rivals.every((rival) => rival !== null);
  show(
    container,
    html`
      <div class="page">
        <h1>${translate(lobby.title)}</h1>
        ${lobby.note && html`<p>${translate(lobby.note)}</p>`}
        <ul class="card-grid">
          ${drawPlayer(getUser()!)}
          ${rivals.map((rival, seat) => (rival ? drawPlayer(rival, seat) : drawFreeSeat(seat)))}
        </ul>
        <div class="card start-bar">
          <p>${translate(isReady ? TEXTS.players.ready : TEXTS.players.waiting)}</p>
          <button type="button" class="primary-button" ${isReady ? "" : "disabled"}>
            ${translate(TEXTS.players.startMatch)}
          </button>
        </div>
      </div>
    `,
  );

  const changeSeat = (seat: number, rival: Player | null) => {
    setRival(seat, rival);
    showLobby(container, lobby);
  };
  listenToPlayerForms(container, (player, seat) => changeSeat(Number(seat), player));
  container.querySelectorAll<HTMLElement>("[data-free-seat]").forEach((button) => {
    button.onclick = () => changeSeat(Number(button.dataset.freeSeat), null);
  });
  find(container, ".start-bar button").onclick = () => navigate(lobby.matchRoute);
}

function createLobbyView(lobby: Lobby): View {
  return (container) => showLobby(container, lobby);
}

export const showDuelLobby = createLobbyView({
  title: TEXTS.games.duel.title,
  rivalCount: 1,
  matchRoute: ROUTES.duelMatch,
});

export const showFourPlayersLobby = createLobbyView({
  title: TEXTS.games.fourPlayers.title,
  rivalCount: 3,
  matchRoute: ROUTES.fourPlayersMatch,
  note: TEXTS.match.keyboardOnly,
});

export const showTicTacToeLobby = createLobbyView({
  title: TEXTS.games.ticTacToe.title,
  rivalCount: 1,
  matchRoute: ROUTES.ticTacToeMatch,
});
