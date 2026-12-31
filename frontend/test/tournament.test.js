import assert from "node:assert";
import { test } from "node:test";
import {
  MAX_COMPETITORS,
  MIN_COMPETITORS,
  getCurrentPairing,
  recordWinner,
  startTournament,
} from "../src/tournament/tournament.ts";

function createCompetitors(count) {
  return Array.from({ length: count }, (_, id) => ({ id, nickname: `Player ${id}`, token: "" }));
}

test("every tournament ends with one champion after the right number of matches", () => {
  for (let count = MIN_COMPETITORS; count <= MAX_COMPETITORS; count++) {
    let tournament = startTournament(createCompetitors(count));
    let matches = 0;
    while (!tournament.champion) {
      const { first, second } = getCurrentPairing(tournament);
      if (second) matches += 1;
      tournament = recordWinner(tournament, second ?? first);
    }
    assert.equal(matches, count - 1); // Each match leaves one player out.
  }
});

test("with an odd number of players, one goes on without playing", () => {
  const { pairings } = startTournament(createCompetitors(5));
  assert.deepEqual(
    pairings.map(({ second }) => second !== null),
    [true, true, false],
  );
});
