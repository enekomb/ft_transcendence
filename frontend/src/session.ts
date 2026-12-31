// Who is playing on this device. It is kept in the browser.
import type { Competitor, Tournament } from "./tournament/tournament.ts";

export type Player = Competitor;

const KEY_PREFIX = "pong:";
const USER_KEY = `${KEY_PREFIX}user`;
const RIVALS_KEY = `${KEY_PREFIX}rivals`;
const COMPETITORS_KEY = `${KEY_PREFIX}competitors`;
const TOURNAMENT_KEY = `${KEY_PREFIX}tournament`;
const MAX_RIVALS = 3;

function readStored<Value>(key: string): Value | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function store(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function isPlayer(value: Player | null): value is Player {
  return typeof value?.id === "number" && typeof value.nickname === "string";
}

export function getUser(): Player | null {
  const user = readStored<Player>(USER_KEY);
  return isPlayer(user) ? user : null;
}

export function setUser(user: Player): void {
  store(USER_KEY, user);
}

/** Forgets every player of this device, but not its settings, and goes back to the sign-in page. */
export function signOut(): void {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(KEY_PREFIX))
    .forEach((key) => localStorage.removeItem(key));
  location.hash = "";
  location.reload();
}

/** The other players of a match on this device. A free seat is null. */
export function getRivals(): (Player | null)[] {
  const rivals = readStored<(Player | null)[]>(RIVALS_KEY) ?? [];
  return Array.from({ length: MAX_RIVALS }, (_, seat) => rivals[seat] ?? null);
}

export function setRival(seat: number, rival: Player | null): void {
  const rivals = getRivals();
  rivals[seat] = rival;
  store(RIVALS_KEY, rivals);
}

/** Players of the tournament, without the user. */
export function getCompetitors(): Player[] {
  return readStored<Player[]>(COMPETITORS_KEY) ?? [];
}

export function setCompetitors(competitors: Player[]): void {
  store(COMPETITORS_KEY, competitors);
}

export function getTournament(): Tournament | null {
  return readStored<Tournament>(TOURNAMENT_KEY);
}

export function setTournament(tournament: Tournament | null): void {
  store(TOURNAMENT_KEY, tournament);
}
