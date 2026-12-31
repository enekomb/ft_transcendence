import type { Message } from "./i18n/language.ts";
import { TEXTS } from "./i18n/texts.ts";

export type Page = { route: string; file: Message; title: Message; description?: Message };

export const ROUTES = {
  home: "#/",
  instructions: "#/instructions",
  statistics: "#/statistics",
  machine: "#/play/machine",
  duel: "#/play/duel",
  fourPlayers: "#/play/four-players",
  ticTacToe: "#/play/tic-tac-toe",
  tournament: "#/tournament",
  machineMatch: "#/match/machine",
  duelMatch: "#/match/duel",
  fourPlayersMatch: "#/match/four-players",
  ticTacToeMatch: "#/match/tic-tac-toe",
  tournamentMatch: "#/match/tournament",
} as const;

export const GAME_PAGES: Page[] = [
  { route: ROUTES.machine, file: TEXTS.files.machine, ...TEXTS.games.machine },
  { route: ROUTES.duel, file: TEXTS.files.duel, ...TEXTS.games.duel },
  { route: ROUTES.fourPlayers, file: TEXTS.files.fourPlayers, ...TEXTS.games.fourPlayers },
  { route: ROUTES.ticTacToe, file: TEXTS.files.ticTacToe, ...TEXTS.games.ticTacToe },
];
export const TOURNAMENT_PAGE: Page = {
  route: ROUTES.tournament,
  file: TEXTS.files.tournament,
  ...TEXTS.games.tournament,
};
export const STATISTICS_PAGE: Page = {
  route: ROUTES.statistics,
  file: TEXTS.files.statistics,
  ...TEXTS.games.statistics,
};
export const HOME_PAGE: Page = { route: ROUTES.home, file: TEXTS.files.home, title: TEXTS.home.title };
export const INSTRUCTIONS_PAGE: Page = {
  route: ROUTES.instructions,
  file: TEXTS.files.instructions,
  title: TEXTS.instructions.title,
};
