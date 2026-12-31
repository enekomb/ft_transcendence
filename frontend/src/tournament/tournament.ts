// Knockout tournament: who plays against whom and who goes on. It draws nothing.
export type Competitor = { id: number; nickname: string; token: string };
/** With an odd number of players, the last one has no rival and goes on without playing. */
export type Pairing = { first: Competitor; second: Competitor | null };
export type Tournament = {
  round: number;
  pairings: Pairing[];
  /** One for each pairing already decided, in the same order. */
  winners: Competitor[];
  champion: Competitor | null;
};

export const MIN_COMPETITORS = 3;
export const MAX_COMPETITORS = 12;

export function pairCompetitors(competitors: Competitor[]): Pairing[] {
  const pairings: Pairing[] = [];
  for (let index = 0; index < competitors.length; index += 2) {
    pairings.push({ first: competitors[index], second: competitors[index + 1] ?? null });
  }
  return pairings;
}

function shuffle<Item>(items: Item[]): Item[] {
  return items
    .map((item) => ({ item, position: Math.random() }))
    .sort((first, second) => first.position - second.position)
    .map(({ item }) => item);
}

export function startTournament(competitors: Competitor[]): Tournament {
  return { round: 1, pairings: pairCompetitors(shuffle(competitors)), winners: [], champion: null };
}

export function getCurrentPairing(tournament: Tournament): Pairing | null {
  return tournament.pairings[tournament.winners.length] ?? null;
}

/** Notes who has won the current pairing and, at the end of a round, prepares the next one. */
export function recordWinner(tournament: Tournament, winner: Competitor): Tournament {
  const winners = [...tournament.winners, winner];
  if (winners.length < tournament.pairings.length) return { ...tournament, winners };
  if (winners.length === 1) return { ...tournament, winners, champion: winner };
  return { round: tournament.round + 1, pairings: pairCompetitors(winners), winners: [], champion: null };
}
