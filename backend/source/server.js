import { existsSync, readFileSync } from "node:fs";
import { createApp } from "./app.js";
import { openDatabase } from "./database.js";

const MIN_KEY_LENGTH = 32;
const {
  DATABASE_FILE = "/data/sqlite.db",
  HOST = "0.0.0.0",
  JWT_KEY,
  KEY_FILE = "/data/session.key",
  LOG_LEVEL = "info",
  PORT = "3000",
} = process.env;

/** The key of the environment, or else the one created with the database. */
function readSessionKey() {
  if (JWT_KEY) return JWT_KEY;
  return existsSync(KEY_FILE) ? readFileSync(KEY_FILE, "utf8").trim() : "";
}

const sessionKey = readSessionKey();

// Without a secret key anyone could sign valid sessions, so it is better not to start.
if (sessionKey.length < MIN_KEY_LENGTH) {
  console.error(`The key of the sessions must have at least ${MIN_KEY_LENGTH} characters.`);
  process.exit(1);
}

const database = openDatabase(DATABASE_FILE);
const app = await createApp({ database, sessionKey, logLevel: LOG_LEVEL });

async function stop() {
  await app.close();
  database.close();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

await app.listen({ host: HOST, port: Number(PORT) });
