import fastifyJwt from "@fastify/jwt";
import Fastify from "fastify";
import { RequestError, rejectUnknownRoute, sendError } from "./errors.js";
import { addMatchRoutes } from "./routes/matches.js";
import { addPlayerRoutes } from "./routes/players.js";

const MAX_BODY_BYTES = 16 * 1024;
const SESSION_DURATION = "7d";

export async function createApp({ database, sessionKey, logLevel }) {
  const app = Fastify({ logger: { level: logLevel }, bodyLimit: MAX_BODY_BYTES });
  await app.register(fastifyJwt, { secret: sessionKey, sign: { expiresIn: SESSION_DURATION } });
  app.setNotFoundHandler(rejectUnknownRoute);
  app.setErrorHandler(sendError);

  /** Lets through only the requests of a player, who is left in `request.user`. */
  async function requirePlayer(request) {
    await request.jwtVerify().catch(() => {
      throw new RequestError(401, "sessionExpired");
    });
  }

  app.get("/health", async () => ({ status: "ok" }));
  addPlayerRoutes(app, database);
  addMatchRoutes(app, database, requirePlayer);
  return app;
}
