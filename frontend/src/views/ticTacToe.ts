import { find, html, show } from "../html.ts";
import { onLanguageChange, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { log } from "../layout/terminal.ts";
import { ROUTES } from "../pages.ts";
import { onLeave, redirect } from "../router.ts";
import { type Player, getRivals, getUser } from "../session.ts";

type Mark = "X" | "O";

const CELL_COUNT = 9;
const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** `cells` keeps the mark of each square, from left to right and from top to bottom. */
function findWinningLine(cells: (Mark | null)[]): number[] | null {
  return LINES.find(([a, b, c]) => cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) ?? null;
}

export function showTicTacToe(container: HTMLElement): void {
  const user = getUser()!;
  const [rival] = getRivals();
  if (!rival) return redirect(ROUTES.ticTacToe);
  const players: Record<Mark, Player> = { X: user, O: rival };
  let cells: (Mark | null)[];
  let turn: Mark;

  const describeGame = (line: number[] | null): string => {
    const { nickname } = players[turn];
    if (line) return translate(TEXTS.match.winner, { nickname });
    if (!cells.includes(null)) return translate(TEXTS.ticTacToe.draw);
    return translate(TEXTS.ticTacToe.turn, { nickname, mark: turn });
  };

  const draw = () => {
    const line = findWinningLine(cells);
    const isOver = line !== null || !cells.includes(null);
    show(
      container,
      html`
        <div class="page tic-tac-toe">
          <h1>${translate(TEXTS.games.ticTacToe.title)}</h1>
          <p role="status">${describeGame(line)}</p>
          <div class="board">
            ${cells.map(
              (mark, index) => html`
                <button
                  type="button"
                  data-cell="${index}"
                  class="${line?.includes(index) ? "winning" : ""}"
                  aria-label="${translate(TEXTS.ticTacToe.cell, { number: index + 1 })} ${mark}"
                  ${mark || isOver ? "disabled" : ""}
                >
                  ${mark}
                </button>
              `,
            )}
          </div>
          <p class="actions">
            <button type="button" class="primary-button" ${isOver ? "" : "hidden"}>
              ${translate(TEXTS.ticTacToe.again)}
            </button>
            <a class="secondary-button" href="${ROUTES.ticTacToe}">${translate(TEXTS.match.exit)}</a>
          </p>
        </div>
      `,
    );
    find(container, ".primary-button").onclick = startGame;
  };

  const play = (index: number) => {
    cells[index] = turn;
    if (findWinningLine(cells)) {
      log(TEXTS.log.matchEnds, { nickname: players[turn].nickname, score: turn });
    } else if (!cells.includes(null)) {
      log(TEXTS.log.draw);
    } else {
      turn = turn === "X" ? "O" : "X";
    }
    draw();
  };

  const startGame = () => {
    cells = Array(CELL_COUNT).fill(null);
    turn = "X";
    log(TEXTS.log.matchStarts, { players: `${user.nickname} (X), ${rival.nickname} (O)` });
    draw();
  };

  container.onclick = ({ target }) => {
    const cell = (target as Element).closest<HTMLElement>("[data-cell]");
    if (cell) play(Number(cell.dataset.cell));
  };
  const stopListening = onLanguageChange(draw);
  onLeave(() => {
    stopListening();
    container.onclick = null;
  });
  startGame();
}
