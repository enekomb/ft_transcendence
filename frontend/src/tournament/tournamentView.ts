import { type Markup, find, html, show } from "../html.ts";
import { translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { ROUTES } from "../pages.ts";
import { navigate } from "../router.ts";
import {
  type Player,
  getCompetitors,
  getTournament,
  getUser,
  setCompetitors,
  setTournament,
} from "../session.ts";
import { drawPlayerForm, listenToPlayerForms } from "../views/playerForm.ts";
import {
  MAX_COMPETITORS,
  MIN_COMPETITORS,
  type Pairing,
  type Tournament,
  getCurrentPairing,
  recordWinner,
  startTournament,
} from "./tournament.ts";

export function describeRound({ round, winners, pairings }: Tournament): string {
  return translate(TEXTS.tournament.match, { round, match: winners.length + 1, total: pairings.length });
}

function describePairing({ first, second }: Pairing): string {
  if (!second) return translate(TEXTS.tournament.noRival, { nickname: first.nickname });
  return translate(TEXTS.tournament.pairing, { first: first.nickname, second: second.nickname });
}

function drawPage(content: Markup): Markup {
  return html`
    <div class="page">
      <div class="page-title">
        <h1>${translate(TEXTS.games.tournament.title)}</h1>
        <button type="button" class="secondary-button" data-restart>
          ${translate(TEXTS.tournament.restart)}
        </button>
      </div>
      ${content}
    </div>
  `;
}

function drawRegistration(players: Player[]): Markup {
  const { count, start } = TEXTS.tournament;
  const numbers = { count: players.length, max: MAX_COMPETITORS, min: MIN_COMPETITORS };
  const isFull = players.length >= MAX_COMPETITORS;
  return html`
    <p>${translate(TEXTS.games.tournament.description)}</p>
    ${!isFull &&
    html`
      <div class="card">
        ${drawPlayerForm("competitor", translate(TEXTS.players.nickname), TEXTS.players.add)}
      </div>
    `}
    <section class="card">
      <h2>${translate(count, numbers)}</h2>
      <ol class="competitors">
        ${players.map(
          ({ id, nickname }, position) => html`
            <li>
              ${nickname}
              ${position > 0 &&
              html`
                <button
                  type="button"
                  class="icon-button"
                  data-remove="${id}"
                  aria-label="${translate(TEXTS.players.remove, { nickname })}"
                >
                  ✕
                </button>
              `}
            </li>
          `,
        )}
      </ol>
      <button
        type="button"
        class="primary-button"
        data-start
        ${players.length < MIN_COMPETITORS ? "disabled" : ""}
      >
        ${translate(start)}
      </button>
    </section>
  `;
}

function drawCurrentRound({ round, pairings, winners }: Tournament): Markup {
  return html`
    <li>
      <h2>${translate(TEXTS.tournament.round, { number: round })}</h2>
      <ol>
        ${pairings.map((pairing, index) => {
          const winner = winners[index];
          return html`
            <li ${index === winners.length ? html`aria-current="step"` : ""}>
              ${describePairing(pairing)}
              ${winner &&
              html`<strong>${translate(TEXTS.tournament.winner, { nickname: winner.nickname })}</strong>`}
            </li>
          `;
        })}
      </ol>
    </li>
  `;
}

/** Rounds after the current one: each has half the matches of the one before. */
function drawFutureRounds({ round, pairings }: Tournament): Markup[] {
  const rounds: Markup[] = [];
  let matches = pairings.length;
  for (let number = round + 1; matches > 1; number++) {
    matches = Math.ceil(matches / 2);
    const pending = Array.from({ length: matches }, () => translate(TEXTS.tournament.toBeDecided));
    rounds.push(html`
      <li>
        <h2>${translate(TEXTS.tournament.round, { number })}</h2>
        <ol>
          ${pending.map((text) => html`<li>${text}</li>`)}
        </ol>
      </li>
    `);
  }
  return rounds;
}

function drawBracket(tournament: Tournament, pairing: Pairing): Markup {
  return html`
    <div class="card start-bar">
      <p>
        ${describeRound(tournament)}<br />
        <strong>${describePairing(pairing)}</strong>
      </p>
      <button type="button" class="primary-button" data-next>
        ${translate(pairing.second ? TEXTS.tournament.playMatch : TEXTS.tournament.goOn)}
      </button>
    </div>
    <ol class="bracket">
      ${drawCurrentRound(tournament)} ${drawFutureRounds(tournament)}
    </ol>
  `;
}

function drawChampion({ nickname }: Player): Markup {
  return html`
    <div class="card champion">
      <span aria-hidden="true">🏆</span>
      <p>${translate(TEXTS.tournament.champion)}</p>
      <strong>${nickname}</strong>
    </div>
  `;
}

export function showTournament(container: HTMLElement): void {
  const tournament = getTournament();
  const pairing = tournament && getCurrentPairing(tournament);
  const redraw = () => showTournament(container);

  if (tournament?.champion) show(container, drawPage(drawChampion(tournament.champion)));
  else if (tournament && pairing) showBracket(container, tournament, pairing, redraw);
  else showRegistration(container, redraw);

  find(container, "[data-restart]").onclick = () => {
    setCompetitors([]);
    setTournament(null);
    redraw();
  };
}

function showBracket(
  container: HTMLElement,
  tournament: Tournament,
  pairing: Pairing,
  redraw: () => void,
): void {
  show(container, drawPage(drawBracket(tournament, pairing)));
  find(container, "[data-next]").onclick = () => {
    if (pairing.second) return navigate(ROUTES.tournamentMatch);
    setTournament(recordWinner(tournament, pairing.first));
    redraw();
  };
}

function showRegistration(container: HTMLElement, redraw: () => void): void {
  const competitors = getCompetitors();
  const players = [getUser()!, ...competitors];
  show(container, drawPage(drawRegistration(players)));

  listenToPlayerForms(container, (player) => {
    setCompetitors([...competitors, player]);
    redraw();
    container.querySelector("input")?.focus(); // Several players in a row are usual.
  });
  container.querySelectorAll<HTMLElement>("[data-remove]").forEach((button) => {
    button.onclick = () => {
      setCompetitors(competitors.filter(({ id }) => id !== Number(button.dataset.remove)));
      redraw();
    };
  });
  find(container, "[data-start]").onclick = () => {
    setTournament(startTournament(players));
    redraw();
  };
}
