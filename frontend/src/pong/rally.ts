// Movement of the ball and the paddles. It draws nothing, so it can be tested without a browser.
import type { Rules, Side } from "./rules.ts";

export const BALL_RADIUS = 0.6;
export const PADDLE_THICKNESS = 0.9;
/** Distance between the centre of a paddle and the edge of the court behind it. */
const PADDLE_MARGIN = 2;
/** Goals and walls are a little inside the drawn edge. */
const EDGE_MARGIN = 0.6;
const WALL_FRICTION = 0.98;
/** Longest path of the ball between two checks, so that it cannot go through a paddle. */
const MAX_STEP = 0.2;
const MAX_SERVE_ANGLE = Math.PI / 5;

type Axis = "x" | "z";
export type Vector = Record<Axis, number>;
/** -1 and 1 move the paddle towards the smaller and the larger coordinates of its edge. */
export type Direction = -1 | 0 | 1;

/** A paddle faces the ball across one axis and moves along the other one. */
const SIDES: Record<Side, { across: Axis; along: Axis; sign: 1 | -1 }> = {
  left: { across: "x", along: "z", sign: -1 },
  right: { across: "x", along: "z", sign: 1 },
  top: { across: "z", along: "x", sign: 1 },
  bottom: { across: "z", along: "x", sign: -1 },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export class Paddle {
  readonly side: Side;
  readonly position: Vector;
  readonly speed: number;
  readonly courtLength: number;
  length: number;

  constructor(side: Side, rules: Rules) {
    const { across, along, sign } = SIDES[side];
    const courtSize = { x: rules.courtWidth, z: rules.courtDepth };
    this.side = side;
    this.length = rules.paddleLength;
    this.speed = rules.paddleSpeed;
    this.courtLength = courtSize[along];
    this.position = { x: 0, z: 0 };
    this.position[across] = sign * (courtSize[across] / 2 - PADDLE_MARGIN);
  }

  get isVertical(): boolean {
    return SIDES[this.side].along === "z";
  }

  move(direction: Direction, seconds: number): void {
    const { along } = SIDES[this.side];
    const limit = (this.courtLength - this.length) / 2 - EDGE_MARGIN;
    this.position[along] = clamp(this.position[along] + direction * this.speed * seconds, -limit, limit);
  }
}

export class Rally {
  readonly paddles: Paddle[];
  readonly ball: Vector = { x: 0, z: 0 };
  readonly velocity: Vector = { x: 0, z: 0 };
  private readonly rules: Rules;
  private lastHitter: Side | null = null;

  constructor(rules: Rules, sides: Side[]) {
    this.rules = rules;
    this.paddles = sides.map((side) => new Paddle(side, rules));
  }

  get speed(): number {
    return Math.hypot(this.velocity.x, this.velocity.z);
  }

  /** Leaves the ball in the centre with a random direction, always towards someone's side. */
  serve(random: () => number = Math.random): void {
    const maxAngle = this.paddles.length === 2 ? MAX_SERVE_ANGLE : Math.PI / 2;
    const angle = (random() * 2 - 1) * maxAngle + (random() < 0.5 ? Math.PI : 0);
    this.ball.x = 0;
    this.ball.z = 0;
    this.velocity.x = Math.cos(angle) * this.rules.startSpeed;
    this.velocity.z = Math.sin(angle) * this.rules.startSpeed;
    this.lastHitter = null;
  }

  /** Moves the ball in small steps. Returns the side that has scored, if any. */
  advance(seconds: number): Side | null {
    const steps = Math.ceil((this.speed * seconds) / MAX_STEP);
    for (let step = 0; step < steps; step++) {
      this.ball.x += (this.velocity.x * seconds) / steps;
      this.ball.z += (this.velocity.z * seconds) / steps;
      this.paddles.forEach((paddle) => this.bounceOnPaddle(paddle));
      const scorer = this.checkEdges();
      if (scorer) return scorer;
    }
    return null;
  }

  private checkEdges(): Side | null {
    const courtSize = { x: this.rules.courtWidth, z: this.rules.courtDepth };
    for (const side of Object.keys(SIDES) as Side[]) {
      const { across, sign } = SIDES[side];
      const limit = courtSize[across] / 2 - EDGE_MARGIN - BALL_RADIUS;
      if (this.ball[across] * sign <= limit) continue;
      const scorer = this.findScorer(side);
      if (scorer) return scorer;
      this.ball[across] = sign * limit;
      this.velocity[across] = -sign * Math.abs(this.velocity[across]) * WALL_FRICTION;
      this.setSpeed(Math.max(this.speed, this.rules.startSpeed * 0.9)); // Friction must not stop the ball.
    }
    return null;
  }

  /** Who scores when the ball reaches a side. Nobody if it is a wall or if the ball was not hit. */
  private findScorer(side: Side): Side | null {
    if (!this.paddles.some((paddle) => paddle.side === side)) return null;
    if (this.paddles.length === 2) return this.paddles.find((paddle) => paddle.side !== side)!.side;
    return this.lastHitter === side ? null : this.lastHitter;
  }

  private bounceOnPaddle(paddle: Paddle): void {
    const { across, along, sign } = SIDES[paddle.side];
    const isMovingAway = this.velocity[across] * sign <= 0;
    if (isMovingAway || !this.touches(paddle)) return;

    const offset = (this.ball[along] - paddle.position[along]) / (paddle.length / 2);
    this.reflect(across, along, -sign, clamp(offset, -1, 1) * this.rules.spin);
    this.limitSidewaysSpeed(across, along);
    this.setSpeed(Math.min(this.speed + this.rules.speedGain, this.rules.maxSpeed));
    this.ball[across] = paddle.position[across] - sign * (PADDLE_THICKNESS / 2 + BALL_RADIUS);
    this.lastHitter = paddle.side;
  }

  /** A circle touches a rectangle if the nearest point of the rectangle is inside the circle. */
  private touches(paddle: Paddle): boolean {
    const { across, along } = SIDES[paddle.side];
    const { position, length } = paddle;
    const halfThickness = PADDLE_THICKNESS / 2;
    const nearestAcross = clamp(
      this.ball[across],
      position[across] - halfThickness,
      position[across] + halfThickness,
    );
    const nearestAlong = clamp(this.ball[along], position[along] - length / 2, position[along] + length / 2);
    return Math.hypot(this.ball[across] - nearestAcross, this.ball[along] - nearestAlong) <= BALL_RADIUS;
  }

  /** Mirrors the velocity on a surface that is turned a little by the spin. */
  private reflect(across: Axis, along: Axis, facing: number, spin: number): void {
    const length = Math.hypot(1, spin);
    const [normalAcross, normalAlong] = [facing / length, spin / length];
    const projection = this.velocity[across] * normalAcross + this.velocity[along] * normalAlong;
    this.velocity[across] -= 2 * projection * normalAcross;
    this.velocity[along] -= 2 * projection * normalAlong;
    this.velocity[across] = facing * Math.abs(this.velocity[across]);
  }

  private limitSidewaysSpeed(across: Axis, along: Axis): void {
    const speed = this.speed;
    const maxSideways = speed * this.rules.maxSidewaysRatio;
    if (Math.abs(this.velocity[along]) <= maxSideways) return;
    this.velocity[along] = Math.sign(this.velocity[along]) * maxSideways;
    this.velocity[across] = Math.sign(this.velocity[across]) * Math.sqrt(speed ** 2 - maxSideways ** 2);
  }

  private setSpeed(speed: number): void {
    const factor = speed / this.speed;
    this.velocity.x *= factor;
    this.velocity.z *= factor;
  }
}
