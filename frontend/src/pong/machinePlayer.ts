import type { Direction, Paddle, Rally } from "./rally.ts";

const DEAD_ZONE = 0.2;
const BOOST_FACTOR = 1.5;
const BOOST_DURATION = 60_000;
const IDLE_DIRECTIONS: Direction[] = [-1, 0, 1];

/**
 * Plays with the right paddle like a person: it only sees the ball from time to time and it can only
 * "press" up or down.
 */
export class MachinePlayer {
  private readonly rally: Rally;
  private readonly paddle: Paddle;
  private readonly thinkingTime: number;
  private direction: Direction = 0;
  private nextDecision = 0;
  private readonly normalLength: number;
  private boostEnd = 0;

  constructor(rally: Rally, paddle: Paddle, thinkingTime: number) {
    this.rally = rally;
    this.paddle = paddle;
    this.thinkingTime = thinkingTime;
    this.normalLength = paddle.length;
  }

  /** Makes its paddle larger for a while, so that it can fight back when it is about to lose. */
  boost(now: number): void {
    this.paddle.length = this.normalLength * BOOST_FACTOR;
    this.boostEnd = now + BOOST_DURATION;
  }

  endBoost(): void {
    this.paddle.length = this.normalLength;
  }

  /** `now` in milliseconds. Between two decisions, it keeps doing the same. */
  chooseDirection(now: number): Direction {
    if (now >= this.boostEnd) this.endBoost();
    if (now >= this.nextDecision) {
      this.direction = this.decide();
      this.nextDecision = now + this.thinkingTime;
    }
    return this.direction;
  }

  private decide(): Direction {
    const target = this.predictBall();
    if (target === null) return IDLE_DIRECTIONS[Math.floor(Math.random() * IDLE_DIRECTIONS.length)];
    const distance = target - this.paddle.position.z;
    if (Math.abs(distance) < Math.max(DEAD_ZONE, this.paddle.length / 2)) return 0;
    return distance > 0 ? 1 : -1;
  }

  /** Where the ball will reach the paddle, counting its bounces, or null if it goes away. */
  private predictBall(): number | null {
    const { ball, velocity } = this.rally;
    if (velocity.x <= 0) return null;
    const seconds = (this.paddle.position.x - ball.x) / velocity.x;
    if (seconds <= 0) return null;

    // A ball that bounces between two walls is like one that goes on through mirrored courts.
    const { courtLength } = this.paddle;
    const straight = ball.z + velocity.z * seconds + courtLength / 2;
    const period = 2 * courtLength;
    const folded = ((straight % period) + period) % period;
    return (folded <= courtLength ? folded : period - folded) - courtLength / 2;
  }
}
