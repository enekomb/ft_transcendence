// Course of a match: countdown, points, pauses and winner. It draws nothing and has no timers.
import type { Direction, Rally } from "./rally.ts";
import { POINTS_TO_WIN, type Side } from "./rules.ts";

export type Phase = "ready" | "countdown" | "playing" | "paused" | "over";
export type Scores = Partial<Record<Side, number>>;

/** Three, two, one and go. */
const COUNTDOWN_SECONDS = 4;

export class Match {
  readonly rally: Rally;
  scores: Scores = {};
  phase: Phase = "ready";
  winner: Side | null = null;
  /** Seconds of the match, without the pauses. */
  duration = 0;
  private countdown = 0;

  constructor(rally: Rally) {
    this.rally = rally;
    this.resetScores();
  }

  /** Number to show before each serve: 3, 2, 1 and 0, which means "go". */
  get countdownNumber(): number {
    return Math.ceil(this.countdown) - 1;
  }

  start(): void {
    this.resetScores();
    this.winner = null;
    this.duration = 0;
    this.prepareServe();
  }

  pause(): void {
    if (this.phase === "playing") this.phase = "paused";
  }

  resume(): void {
    if (this.phase === "paused") this.phase = "playing";
  }

  /** Moves everything forward. Returns the side that has scored, if any. */
  update(seconds: number, getDirection: (side: Side) => Direction): Side | null {
    if (this.phase === "countdown") this.count(seconds);
    if (this.phase !== "playing") return null;
    this.duration += seconds;
    this.rally.paddles.forEach((paddle) => paddle.move(getDirection(paddle.side), seconds));
    const scorer = this.rally.advance(seconds);
    if (scorer) this.addPoint(scorer);
    return scorer;
  }

  private resetScores(): void {
    this.scores = Object.fromEntries(this.rally.paddles.map(({ side }) => [side, 0]));
  }

  private prepareServe(): void {
    this.rally.serve();
    this.countdown = COUNTDOWN_SECONDS;
    this.phase = "countdown";
  }

  private count(seconds: number): void {
    this.duration += seconds;
    this.countdown -= seconds;
    if (this.countdown <= 0) this.phase = "playing";
  }

  private addPoint(scorer: Side): void {
    const score = this.scores[scorer]! + 1;
    this.scores[scorer] = score;
    if (score < POINTS_TO_WIN) return this.prepareServe();
    this.winner = scorer;
    this.phase = "over";
  }
}
