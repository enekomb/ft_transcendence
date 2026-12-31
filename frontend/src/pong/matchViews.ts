// The four kinds of match. Each one says who plays, with which rules, and what happens at the end.
import { ApiError, type NewMatch, saveMatch } from "../api.ts";
import { translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { log } from "../layout/terminal.ts";
import { ROUTES } from "../pages.ts";
import { type View, getRoute, navigate, redirect } from "../router.ts";
import { type Player, getRivals, getTournament, getUser, setTournament } from "../session.ts";
import { getCurrentPairing, recordWinner } from "../tournament/tournament.ts";
import { describeRound } from "../tournament/tournamentView.ts";
import { showMatch } from "./matchPage.ts";
import {
  DIFFICULTIES,
  DUEL_RULES,
  type Difficulty,
  FOUR_PLAYER_RULES,
  MACHINE_RULES,
  type Side,
  TOURNAMENT_RULES,
} from "./rules.ts";
import { FOUR_PLAYERS_RIVAL_ID, MACHINE_ID } from "./setups.ts";

const TIME_TO_READ_THE_WINNER = 2500;

function describeWinner({ nickname }: Player): string {
  return translate(TEXTS.match.winner, { nickname });
}

function assignSide(side: Side, { nickname }: Player) {
  return { side, getNickname: () => nickname };
}

async function save(player: Player, match: NewMatch): Promise<void> {
  try {
    await saveMatch(player.token, match);
    log(TEXTS.log.matchSaved);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    log(TEXTS.log.matchNotSaved, { reason: error.description });
  }
}

export const showMachineMatch: View = (container, parameters) => {
  const user = getUser()!;
  const difficulty = parameters.get("difficulty") as Difficulty;
  if (!DIFFICULTIES.includes(difficulty)) return redirect(ROUTES.machine);

  showMatch(container, {
    getTitle: () => `${translate(TEXTS.games.machine.title)} · ${translate(TEXTS.difficulty[difficulty])}`,
    getHelp: () => translate(TEXTS.match.machineHelp),
    exitRoute: ROUTES.machine,
    rules: MACHINE_RULES[difficulty],
    players: [
      assignSide("left", user),
      { side: "right", getNickname: () => translate(TEXTS.players.machine) },
    ],
    machine: difficulty,
    describeWinner: (winner) => translate(winner === "left" ? TEXTS.match.victory : TEXTS.match.defeat),
    endHint: TEXTS.match.clickToRepeat,
    onEnd: ({ scores, durationSeconds }) =>
      save(user, {
        rivalId: MACHINE_ID,
        ownScore: scores.left!,
        rivalScore: scores.right!,
        durationSeconds,
      }),
    canRepeat: true,
  });
};

export const showDuel: View = (container) => {
  const user = getUser()!;
  const [rival] = getRivals();
  if (!rival) return redirect(ROUTES.duel);

  showMatch(container, {
    getTitle: () => translate(TEXTS.games.duel.title),
    getHelp: () => translate(TEXTS.match.duelHelp, { first: user.nickname, second: rival.nickname }),
    exitRoute: ROUTES.duel,
    rules: DUEL_RULES,
    players: [assignSide("left", user), assignSide("right", rival)],
    describeWinner: (winner) => describeWinner(winner === "left" ? user : rival),
    endHint: TEXTS.match.clickToRepeat,
    onEnd: ({ scores, durationSeconds }) =>
      save(user, {
        rivalId: rival.id,
        rivalToken: rival.token,
        ownScore: scores.left!,
        rivalScore: scores.right!,
        durationSeconds,
      }),
    canRepeat: true,
  });
};

export const showFourPlayers: View = (container) => {
  const user = getUser()!;
  const [second, third, fourth] = getRivals();
  if (!second || !third || !fourth) return redirect(ROUTES.fourPlayers);
  const players: Record<Side, Player> = { left: user, right: second, top: third, bottom: fourth };

  showMatch(container, {
    getTitle: () => translate(TEXTS.games.fourPlayers.title),
    getHelp: () =>
      translate(TEXTS.match.fourPlayersHelp, {
        first: user.nickname,
        second: second.nickname,
        third: third.nickname,
        fourth: fourth.nickname,
      }),
    exitRoute: ROUTES.fourPlayers,
    rules: FOUR_PLAYER_RULES,
    players: (Object.keys(players) as Side[]).map((side) => assignSide(side, players[side])),
    describeWinner: (winner) => describeWinner(players[winner]),
    endHint: TEXTS.match.clickToRepeat,
    onEnd: ({ scores, durationSeconds }) =>
      save(user, {
        rivalId: FOUR_PLAYERS_RIVAL_ID,
        ownScore: scores.left!,
        rivalScore: Math.max(scores.right!, scores.top!, scores.bottom!),
        durationSeconds,
      }),
    canRepeat: true,
  });
};

export const showTournamentMatch: View = (container) => {
  const tournament = getTournament();
  const pairing = tournament && getCurrentPairing(tournament);
  if (!pairing?.second) return redirect(ROUTES.tournament);
  const { first, second } = pairing;
  const getWinner = (side: Side) => (side === "left" ? first : second);

  showMatch(container, {
    getTitle: () => describeRound(tournament!),
    getHelp: () => translate(TEXTS.match.duelHelp, { first: first.nickname, second: second.nickname }),
    exitRoute: ROUTES.tournament,
    rules: TOURNAMENT_RULES,
    players: [assignSide("left", first), assignSide("right", second)],
    describeWinner: (winner) => describeWinner(getWinner(winner)),
    endHint: TEXTS.match.backToTournament,
    onEnd: ({ scores, winner, durationSeconds }) => {
      setTournament(recordWinner(tournament!, getWinner(winner)));
      void save(first, {
        rivalId: second.id,
        rivalToken: second.token,
        ownScore: scores.left!,
        rivalScore: scores.right!,
        durationSeconds,
      });
      setTimeout(() => {
        if (getRoute() === ROUTES.tournamentMatch) navigate(ROUTES.tournament);
      }, TIME_TO_READ_THE_WINNER);
    },
    canRepeat: false,
  });
};
