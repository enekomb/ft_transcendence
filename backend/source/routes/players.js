import { RequestError } from "../errors.js";

const MIN_NICKNAME_LENGTH = 2;
const MAX_NICKNAME_LENGTH = 20;

const newPlayerSchema = {
  body: {
    type: "object",
    required: ["nickname"],
    additionalProperties: false,
    properties: { nickname: { type: "string", maxLength: 100 } },
  },
};

export function addPlayerRoutes(app, database) {
  const insertPlayer = database.prepare("INSERT INTO players (nickname) VALUES (?)");

  /** There are no passwords: whoever chooses a nickname gets the token of a new player. */
  app.post("/players", { schema: newPlayerSchema }, async (request, reply) => {
    const nickname = request.body.nickname.trim();
    if (nickname.length < MIN_NICKNAME_LENGTH || nickname.length > MAX_NICKNAME_LENGTH) {
      throw new RequestError(400, "invalidNickname");
    }
    const id = Number(insertPlayer.run(nickname).lastInsertRowid);
    return reply.code(201).send({ id, nickname, token: app.jwt.sign({ id }) });
  });
}
