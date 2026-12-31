// Appearance and music that each person chooses. They are kept in the browser.
export const THEMES = ["classic", "vscode", "neon", "vapor", "earth", "space", "matrix"] as const;
export type Theme = (typeof THEMES)[number];

const TEXT_SCALE_KEY = "a11y:textScale";
const CONTRAST_KEY = "a11y:highContrast";
const THEME_KEY = "custom:theme";
const TRACK_KEY = "custom:music:track";
const MUTED_KEY = "custom:music:muted";

const MIN_TEXT_SCALE = 0.8;
const MAX_TEXT_SCALE = 1.6;

export function getTextScale(): number {
  return Number(localStorage.getItem(TEXT_SCALE_KEY)) || 1;
}

export function setTextScale(scale: number): void {
  const allowedScale = Math.min(MAX_TEXT_SCALE, Math.max(MIN_TEXT_SCALE, scale));
  localStorage.setItem(TEXT_SCALE_KEY, String(allowedScale));
  applyAppearance();
}

export function hasHighContrast(): boolean {
  return localStorage.getItem(CONTRAST_KEY) === "1";
}

export function setHighContrast(isHigh: boolean): void {
  localStorage.setItem(CONTRAST_KEY, isHigh ? "1" : "0");
  applyAppearance();
}

export function getTheme(): Theme {
  const theme = localStorage.getItem(THEME_KEY) as Theme;
  return THEMES.includes(theme) ? theme : "classic";
}

export function setTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme);
  applyAppearance();
}

export function applyAppearance(): void {
  const page = document.documentElement;
  page.style.setProperty("--text-scale", String(getTextScale()));
  page.dataset.theme = getTheme();
  page.dataset.contrast = hasHighContrast() ? "high" : "normal";
}

export function getTrack(): number {
  return Math.max(0, Number(localStorage.getItem(TRACK_KEY)) || 0);
}

export function setTrack(track: number): void {
  localStorage.setItem(TRACK_KEY, String(track));
}

/** There is no music until someone asks for it. */
export function isMusicOn(): boolean {
  return localStorage.getItem(MUTED_KEY) === "0";
}

export function setMusicOn(isOn: boolean): void {
  localStorage.setItem(MUTED_KEY, isOn ? "0" : "1");
}
