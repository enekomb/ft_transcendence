import { DatabaseSync } from "node:sqlite";

export function openDatabase(file) {
  const database = new DatabaseSync(file);
  database.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  return database;
}
