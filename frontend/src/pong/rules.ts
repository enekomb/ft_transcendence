// Kinds of match and what changes between them. Distances are in units of the court.
export type Side = "left" | "right" | "top" | "bottom";
export type Difficulty = "easy" | "normal" | "hard";

export type Rules = {
  courtWidth: number;
  courtDepth: number;
  paddleLength: number;
  paddleSpeed: number;
  startSpeed: number;
  maxSpeed: number;
  /** How much faster the ball goes after each hit. */
  speedGain: number;
  /** How much the ball turns when it is hit with the end of the paddle. */
  spin: number;
  /** Largest part of the speed that can go sideways, so that rallies are not endless: 1, all. */
  maxSidewaysRatio: number;
};

export const DIFFICULTIES: Difficulty[] = ["easy", "normal", "hard"];
export const POINTS_TO_WIN = 3;

const TWO_PLAYERS: Rules = {
  courtWidth: 40,
  courtDepth: 24,
  paddleLength: 4,
  paddleSpeed: 13,
  startSpeed: 11,
  maxSpeed: 30,
  speedGain: 0.5,
  spin: 0.55,
  maxSidewaysRatio: 0.45,
};

export const DUEL_RULES = TWO_PLAYERS;
export const TOURNAMENT_RULES: Rules = { ...TWO_PLAYERS, startSpeed: 10, maxSpeed: 20 };

export const FOUR_PLAYER_RULES: Rules = {
  courtWidth: 40,
  courtDepth: 40,
  paddleLength: 6,
  paddleSpeed: 13,
  startSpeed: 10,
  maxSpeed: 16.5,
  speedGain: 0.5,
  spin: 0.55,
  maxSidewaysRatio: 1,
};

export const MACHINE_RULES: Record<Difficulty, Rules> = {
  easy: { ...TWO_PLAYERS, paddleSpeed: 10, startSpeed: 8, maxSpeed: 14, speedGain: 1 },
  normal: { ...TWO_PLAYERS, paddleSpeed: 12, startSpeed: 10, maxSpeed: 20, speedGain: 1 },
  hard: { ...TWO_PLAYERS, paddleSpeed: 14, startSpeed: 12, maxSpeed: 30, speedGain: 1 },
};

/** Milliseconds between two decisions of the machine. */
export const MACHINE_THINKING_TIME: Record<Difficulty, number> = { easy: 1000, normal: 750, hard: 500 };
