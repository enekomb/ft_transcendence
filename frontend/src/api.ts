import { describeErrorCode } from "./i18n/texts.ts";
import { type Player, getUser, signOut } from "./session.ts";

// The API hangs from the same address as the page: see `base` in vite.config.ts.
const API_URL = `${import.meta.env.BASE_URL}api`;
const TIMEOUT = 10_000;

export type NewMatch = {
  rivalId: number;
  /** Proves that the rival is on this device too. The machine has none. */
  rivalToken?: string;
  ownScore: number;
  rivalScore: number;
  durationSeconds: number;
};
export type RecentMatch = {
  id: number;
  rivalId: number;
  rivalNickname: string;
  ownScore: number;
  rivalScore: number;
  playedAt: string;
};
export type Statistics = {
  wins: number;
  losses: number;
  pointsScored: number;
  pointsReceived: number;
  currentStreak: number;
  bestStreak: number;
  recentMatches: RecentMatch[];
};

/** The code says what went wrong; `description` tells it in the current language. */
export class ApiError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }

  get description(): string {
    return describeErrorCode(this.code);
  }
}

type RequestOptions = { token?: string; body?: unknown };

async function request<Answer>(path: string, { token, body }: RequestOptions): Promise<Answer> {
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT),
  }).catch(() => {
    throw new ApiError("offline");
  });
  const data = await response.json().catch(() => null);
  if (response.ok) return data;
  if (response.status === 401 && token === getUser()?.token) signOut();
  // The proxy, which has no codes, is the one that limits the number of requests.
  if (response.status === 429) throw new ApiError("tooManyRequests");
  throw new ApiError(data?.code ?? "unexpected");
}

export function createPlayer(nickname: string): Promise<Player> {
  return request("/players", { body: { nickname } });
}

/** `token` is the one of the player whose score is `ownScore`. */
export function saveMatch(token: string, match: NewMatch): Promise<void> {
  return request("/matches", { token, body: match });
}

export function fetchStatistics(token: string): Promise<Statistics> {
  return request("/statistics", { token });
}
