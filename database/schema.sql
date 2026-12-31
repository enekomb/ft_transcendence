CREATE TABLE players (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nickname   TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Rivals that are not a person: the machine, and the three opponents of a four-player match.
INSERT INTO players (id, nickname) VALUES (0, 'machine'), (1, 'four-players');

-- There are no draws, so the winner is always the player with more points.
CREATE TABLE matches (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id        INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    rival_id         INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    player_score     INTEGER NOT NULL,
    rival_score      INTEGER NOT NULL,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    played_at        TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (player_id <> rival_id),
    CHECK (player_score <> rival_score)
);

CREATE INDEX matches_by_player ON matches (player_id);
CREATE INDEX matches_by_rival ON matches (rival_id);
