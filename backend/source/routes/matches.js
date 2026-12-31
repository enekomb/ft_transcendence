import { RequestError } from "../errors.js";
import { calculateStatistics } from "../statistics.js";

// The machine and "three rivals": they have no session. See database/schema.sql.
const LAST_ID_WITHOUT_SESSION = 1;
const MAX_TOKEN_LENGTH = 1000;
const MAX_SCORE = 99;
const MAX_DURATION_SECONDS = 24 * 60 * 60;

const scoreSchema = { type: "integer", minimum: 0, maximum: MAX_SCORE };
const newMatchSchema = {
  body: {
    type: "object",
    required: ["rivalId", "ownScore", "rivalScore", "durationSeconds"],
    additionalProperties: false,
    properties: {
      rivalId: { type: "integer", minimum: 0 },
      rivalToken: { type: "string", maxLength: MAX_TOKEN_LENGTH },
      ownScore: scoreSchema,
      rivalScore: scoreSchema,
      durationSeconds: { type: "integer", minimum: 0, maximum: MAX_DURATION_SECONDS },
    },
  },
};

const INSERT_MATCH = `
  INSERT INTO matches (player_id, rival_id, player_score, rival_score, duration_seconds)
  VALUES (?, ?, ?, ?, ?)`;

/** Matches seen from the player who asks, whichever side they played on. */
const SELECT_MATCHES = `
  SELECT own.id, own.ownScore, own.rivalScore, own.playedAt, own.rivalId, rival.nickname AS rivalNickname
  FROM (
    SELECT id, player_score AS ownScore, rival_score AS rivalScore, played_at AS playedAt, rival_id AS rivalId
    FROM matches WHERE player_id = :playerId
    UNION ALL
    SELECT id, rival_score, player_score, played_at, player_id
    FROM matches WHERE rival_id = :playerId
  ) AS own
  JOIN players AS rival ON rival.id = own.rivalId
  ORDER BY own.id`;

export function addMatchRoutes(app, database, requirePlayer) {
  const findPlayer = database.prepare("SELECT id FROM players WHERE id = ?");
  const insertMatch = database.prepare(INSERT_MATCH);
  const selectMatches = database.prepare(SELECT_MATCHES);

  /** Both play on the same device, so it has the session of the two: nobody can write matches for someone else. */
  function hasRivalPlayed(rivalId, rivalToken) {
    if (rivalId <= LAST_ID_WITHOUT_SESSION) return true;
    try {
      return app.jwt.verify(rivalToken ?? "").id === rivalId;
    } catch {
      return false;
    }
  }

  app.post("/matches", { onRequest: requirePlayer, schema: newMatchSchema }, async (request, reply) => {
    const { rivalId, rivalToken, ownScore, rivalScore, durationSeconds } = request.body;
    const playerId = request.user.id;
    if (rivalId === playerId || ownScore === rivalScore) throw new RequestError(400, "badRequest");
    if (!findPlayer.get(playerId)) throw new RequestError(401, "sessionExpired");
    if (!findPlayer.get(rivalId)) throw new RequestError(404, "unknownRival");
    if (!hasRivalPlayed(rivalId, rivalToken)) throw new RequestError(403, "rivalSessionExpired");
    insertMatch.run(playerId, rivalId, ownScore, rivalScore, durationSeconds);
    return reply.code(201).send();
  });

  app.get("/statistics", { onRequest: requirePlayer }, async (request) =>
    calculateStatistics(selectMatches.all({ playerId: request.user.id })),
  );
}
