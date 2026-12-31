const RECENT_MATCHES = 6;

/** Sums up the matches of a player, which come from the oldest to the newest. */
export function calculateStatistics(matches) {
  const statistics = {
    wins: 0,
    losses: 0,
    pointsScored: 0,
    pointsReceived: 0,
    currentStreak: 0,
    bestStreak: 0,
    recentMatches: matches.slice(-RECENT_MATCHES).reverse(),
  };
  for (const { ownScore, rivalScore } of matches) {
    const hasWon = ownScore > rivalScore;
    if (hasWon) statistics.wins += 1;
    else statistics.losses += 1;
    statistics.pointsScored += ownScore;
    statistics.pointsReceived += rivalScore;
    statistics.currentStreak = hasWon ? statistics.currentStreak + 1 : 0;
    statistics.bestStreak = Math.max(statistics.bestStreak, statistics.currentStreak);
  }
  return statistics;
}
