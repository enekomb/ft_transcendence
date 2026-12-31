// Tests of the game, without a browser. Run them with: npm test
import assert from "node:assert";
import { test } from "node:test";
import { MachinePlayer } from "../src/pong/machinePlayer.ts";
import { Match } from "../src/pong/match.ts";
import { Rally } from "../src/pong/rally.ts";
import { DUEL_RULES, FOUR_PLAYER_RULES, MACHINE_RULES } from "../src/pong/rules.ts";

const FRAME = 1 / 60;

/** Prepares a rally with the ball where the test needs it. */
function createRally(rules, sides, ball, velocity) {
  const rally = new Rally(rules, sides);
  Object.assign(rally.ball, ball);
  Object.assign(rally.velocity, velocity);
  return rally;
}

function playUntilPoint(rally, maxFrames = 600) {
  for (let frame = 0; frame < maxFrames; frame++) {
    const scorer = rally.advance(FRAME);
    if (scorer) return scorer;
  }
  return null;
}

test("the serve always goes to one of the two players", () => {
  const rally = new Rally(DUEL_RULES, ["left", "right"]);
  for (let count = 0; count < 200; count++) {
    rally.serve();
    assert.ok(Math.abs(rally.velocity.x) > Math.abs(rally.velocity.z));
    assert.ok(Math.abs(rally.speed - DUEL_RULES.startSpeed) < 1e-9);
  }
});

test("a ball that passes the paddle is a point for the other player", () => {
  const toTheRight = createRally(DUEL_RULES, ["left", "right"], { x: 0, z: 8 }, { x: 20, z: 0 });
  assert.equal(playUntilPoint(toTheRight), "left");
  const toTheLeft = createRally(DUEL_RULES, ["left", "right"], { x: 0, z: 8 }, { x: -20, z: 0 });
  assert.equal(playUntilPoint(toTheLeft), "right");
});

test("a paddle returns the ball faster, even with few frames per second", () => {
  const rally = createRally(DUEL_RULES, ["left", "right"], { x: 14, z: 0 }, { x: 29, z: 0 });
  rally.advance(0.2);
  assert.ok(rally.velocity.x < 0);
  assert.ok(Math.abs(rally.speed - 29.5) < 1e-9);
});

test("the end of the paddle turns the ball, but not too much", () => {
  const rally = createRally(DUEL_RULES, ["left", "right"], { x: 16, z: 1.9 }, { x: 20, z: 0 });
  rally.advance(FRAME * 4);
  assert.ok(rally.velocity.x < 0 && rally.velocity.z > 0);
  assert.ok(rally.velocity.z / rally.speed <= DUEL_RULES.maxSidewaysRatio + 1e-9);
});

test("the ball never leaves the court", () => {
  const rally = new Rally(FOUR_PLAYER_RULES, ["left", "right", "top", "bottom"]);
  rally.serve();
  for (let frame = 0; frame < 5000; frame++) {
    if (rally.advance(FRAME)) rally.serve();
    assert.ok(Math.abs(rally.ball.x) < 20 && Math.abs(rally.ball.z) < 20);
  }
});

test("with four players, the point is for the last one who hit the ball", () => {
  const sides = ["left", "right", "top", "bottom"];
  const rally = createRally(FOUR_PLAYER_RULES, sides, { x: 16, z: 0 }, { x: 10, z: 0 });
  rally.paddles[0].move(1, 10); // The player on the left leaves the way free.
  assert.equal(playUntilPoint(rally), "right");
});

test("paddles stay inside the court", () => {
  const { paddles } = new Rally(DUEL_RULES, ["left", "right"]);
  paddles[0].move(1, 100);
  assert.equal(paddles[0].position.z, 12 - 2 - 0.6);
});

test("the machine goes to where the ball will arrive after bouncing", () => {
  const rally = createRally(MACHINE_RULES.hard, ["left", "right"], { x: 0, z: 0 }, { x: 18, z: 20 });
  const machine = new MachinePlayer(rally, rally.paddles[1], 500);
  assert.equal(machine.chooseDirection(0), 1); // 20 units up: it bounces at 12 and comes back to 4.
  rally.velocity.z = -20;
  assert.equal(machine.chooseDirection(100), 1); // It has not looked at the ball again.
  assert.equal(machine.chooseDirection(500), -1);
});

test("a larger paddle for the machine lasts one minute", () => {
  const { paddles } = new Rally(MACHINE_RULES.easy, ["left", "right"]);
  const machine = new MachinePlayer(new Rally(MACHINE_RULES.easy, ["left", "right"]), paddles[1], 1000);
  machine.boost(0);
  assert.equal(paddles[1].length, 6);
  machine.chooseDirection(59_999);
  assert.equal(paddles[1].length, 6);
  machine.chooseDirection(60_000);
  assert.equal(paddles[1].length, 4);
});

test("a match counts down before each serve, can be paused and ends at 3 points", () => {
  const match = new Match(new Rally(DUEL_RULES, ["left", "right"]));
  const stayStill = () => 0;
  assert.equal(match.update(1, stayStill), null); // Nothing happens until someone starts.
  match.start();
  assert.equal(match.countdownNumber, 3);
  match.update(3.5, stayStill);
  assert.equal(match.countdownNumber, 0);
  match.update(0.5, stayStill);
  assert.equal(match.phase, "playing");

  match.pause();
  const { x } = match.rally.ball;
  match.update(1, stayStill);
  assert.equal(match.rally.ball.x, x);
  match.resume();

  const leaveTheWayFree = () => 1;
  for (let frame = 0; frame < 60 * 120 && match.phase !== "over"; frame++) {
    match.update(FRAME, leaveTheWayFree);
  }
  assert.equal(match.phase, "over");
  assert.equal(match.scores[match.winner], 3);
});
