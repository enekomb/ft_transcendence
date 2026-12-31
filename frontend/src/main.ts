import { onLanguageChange, translate } from "./i18n/language.ts";
import { TEXTS } from "./i18n/texts.ts";
import { listenToLanguageSwitches } from "./layout/languageSwitch.ts";
import { listenToSettingsShortcuts } from "./layout/settingsPanel.ts";
import { openWorkbench } from "./layout/workbench.ts";
import { startMusicOnFirstClick } from "./music.ts";
import { ROUTES } from "./pages.ts";
import { applyAppearance } from "./preferences.ts";
import { type Routes, type View, getRoute, startRouter } from "./router.ts";
import { type Player, getUser, setUser } from "./session.ts";
import "./styles/main.css";
import { showTournament } from "./tournament/tournamentView.ts";
import { showDifficulties } from "./views/difficulty.ts";
import { showHome } from "./views/home.ts";
import { showInstructions } from "./views/instructions.ts";
import { showDuelLobby, showFourPlayersLobby, showTicTacToeLobby } from "./views/lobby.ts";
import { showNotFound } from "./views/notFound.ts";
import { showSignIn } from "./views/signIn.ts";
import { showStatistics } from "./views/statistics.ts";
import { showTicTacToe } from "./views/ticTacToe.ts";

type PongViews = typeof import("./pong/matchViews.ts");

/** The 3D engine is large: it is downloaded with the first match and not before. */
function loadPongView(name: keyof PongViews): View {
  return async (container, parameters) => {
    const route = getRoute();
    const pongViews = await import("./pong/matchViews.ts");
    if (route === getRoute()) pongViews[name](container, parameters);
  };
}

const VIEWS: Routes = {
  [ROUTES.home]: showHome,
  [ROUTES.instructions]: showInstructions,
  [ROUTES.statistics]: showStatistics,
  [ROUTES.machine]: showDifficulties,
  [ROUTES.duel]: showDuelLobby,
  [ROUTES.fourPlayers]: showFourPlayersLobby,
  [ROUTES.ticTacToe]: showTicTacToeLobby,
  [ROUTES.tournament]: showTournament,
  [ROUTES.machineMatch]: loadPongView("showMachineMatch"),
  [ROUTES.duelMatch]: loadPongView("showDuel"),
  [ROUTES.fourPlayersMatch]: loadPongView("showFourPlayers"),
  [ROUTES.tournamentMatch]: loadPongView("showTournamentMatch"),
  [ROUTES.ticTacToeMatch]: showTicTacToe,
};

const container = document.querySelector<HTMLElement>("#app")!;

function openApplication(user: Player): void {
  const redrawPage = startRouter(openWorkbench(container, user), VIEWS, showNotFound);
  onLanguageChange(() => {
    // A match changes its own texts: drawing it again would start it again.
    if (!getRoute().startsWith("#/match/")) redrawPage();
  });
}

function updateTitle(): void {
  document.title = translate(TEXTS.app.title);
}

applyAppearance();
startMusicOnFirstClick();
updateTitle();
onLanguageChange(updateTitle);
listenToLanguageSwitches();
listenToSettingsShortcuts();

const user = getUser();
if (user) {
  openApplication(user);
} else {
  showSignIn(container, (player) => {
    setUser(player);
    history.replaceState(null, "", ROUTES.instructions);
    openApplication(player);
  });
}
