import { ApiError, type RecentMatch, type Statistics, fetchStatistics } from "../api.ts";
import { type Markup, html, show } from "../html.ts";
import { type Message, getLocale, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { FOUR_PLAYERS_RIVAL_ID, MACHINE_ID } from "../pong/setups.ts";
import { getUser } from "../session.ts";
import { drawAvatar } from "./avatar.ts";

function drawFigures(figures: [Message, number][]): Markup {
  return html`
    <dl class="figures">
      ${figures.map(
        ([label, value]) => html`
          <div>
            <dt>${translate(label)}</dt>
            <dd>${value}</dd>
          </div>
        `,
      )}
    </dl>
  `;
}

function drawResults({ wins, losses }: Statistics): Markup {
  const played = wins + losses;
  const percentage = played ? Math.round((wins / played) * 100) : 0;
  const { results, winRate, played: playedLabel, won, lost } = TEXTS.statistics;
  return html`
    <section class="card">
      <h2>${translate(results)}</h2>
      <p>${translate(winRate, { percentage })}</p>
      <meter max="100" value="${percentage}" aria-label="${translate(results)}"></meter>
      ${drawFigures([
        [playedLabel, played],
        [won, wins],
        [lost, losses],
      ])}
    </section>
  `;
}

function getRivalName({ rivalId, rivalNickname }: RecentMatch): string {
  if (rivalId === MACHINE_ID) return translate(TEXTS.players.machine);
  if (rivalId === FOUR_PLAYERS_RIVAL_ID) return translate(TEXTS.players.threeRivals);
  return rivalNickname;
}

function drawMatch(match: RecentMatch): Markup {
  const nickname = getRivalName(match);
  const hasWon = match.ownScore > match.rivalScore;
  const playedAt = new Date(`${match.playedAt.replace(" ", "T")}Z`); // The database keeps UTC time.
  const date = playedAt.toLocaleString(getLocale(), { dateStyle: "short", timeStyle: "short" });
  return html`
    <li class="${hasWon ? "won" : "lost"}">
      ${drawAvatar({ id: match.rivalId, nickname })}
      <span>${nickname}<time datetime="${playedAt.toISOString()}">${date}</time></span>
      <strong>
        ${translate(hasWon ? TEXTS.statistics.victory : TEXTS.statistics.defeat)}
        ${match.ownScore}–${match.rivalScore}
      </strong>
    </li>
  `;
}

function drawStatistics(statistics: Statistics): Markup {
  const { points, scored, received, streaks, current, best, recent, noMatches } = TEXTS.statistics;
  return html`
    <div class="card-grid">
      ${drawResults(statistics)}
      <section class="card">
        <h2>${translate(points)}</h2>
        ${drawFigures([
          [scored, statistics.pointsScored],
          [received, statistics.pointsReceived],
        ])}
      </section>
      <section class="card">
        <h2>${translate(streaks)}</h2>
        ${drawFigures([
          [current, statistics.currentStreak],
          [best, statistics.bestStreak],
        ])}
      </section>
    </div>
    <section class="card">
      <h2>${translate(recent)}</h2>
      ${statistics.recentMatches.length === 0 && html`<p>${translate(noMatches)}</p>`}
      <ul class="recent-matches">
        ${statistics.recentMatches.map(drawMatch)}
      </ul>
    </section>
  `;
}

export async function showStatistics(container: HTMLElement): Promise<void> {
  const showContent = (content: Markup) =>
    show(
      container,
      html`
        <div class="page">
          <h1>${translate(TEXTS.games.statistics.title)}</h1>
          ${content}
        </div>
      `,
    );
  showContent(html`<p role="status">${translate(TEXTS.statistics.loading)}</p>`);
  const content = await fetchStatistics(getUser()!.token).then(drawStatistics, (error) => {
    if (!(error instanceof ApiError)) throw error;
    return html`<p class="error" role="alert">${error.description}</p>`;
  });
  if (container.querySelector("[role=status]")) showContent(content); // The page has not changed meanwhile.
}
