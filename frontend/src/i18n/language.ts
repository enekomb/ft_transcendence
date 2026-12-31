// Language of the application. The key is shared with the portfolio and its other applications,
// so the language chosen in one of them is kept in all the others.
export type Language = "es" | "eu" | "en";
export type Message = Record<Language, string>;

const STORAGE_KEY = "i18n:lang";
const DEFAULT_LANGUAGE: Language = "en";
// Some browsers have no Basque formats: the Spanish ones, with the same numbers, are used instead.
export const LANGUAGES: { code: Language; name: string; locale: string | string[] }[] = [
  { code: "es", name: "Castellano", locale: "es-ES" },
  { code: "eu", name: "Euskara", locale: ["eu-ES", "es-ES"] },
  { code: "en", name: "English", locale: "en-GB" },
];

const listeners = new Set<() => void>();
let currentLanguage = detectLanguage();
document.documentElement.lang = currentLanguage;

function isSupported(code: string | null): code is Language {
  return LANGUAGES.some((language) => language.code === code);
}

function detectLanguage(): Language {
  const browserLanguages = navigator.languages.map((code) => code.slice(0, 2));
  return [localStorage.getItem(STORAGE_KEY), ...browserLanguages].find(isSupported) ?? DEFAULT_LANGUAGE;
}

function applyLanguage(code: Language): void {
  if (code === currentLanguage) return;
  currentLanguage = code;
  document.documentElement.lang = code;
  listeners.forEach((notify) => notify());
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function getLocale(): string | string[] {
  return LANGUAGES.find((language) => language.code === currentLanguage)!.locale;
}

export function setLanguage(code: Language): void {
  localStorage.setItem(STORAGE_KEY, code);
  applyLanguage(code);
}

/** Returns a function that stops listening. */
export function onLanguageChange(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** Chooses the text in the current language and fills in its {variables}. */
export function translate(message: Message, variables: Record<string, string | number> = {}): string {
  return message[currentLanguage].replace(/\{(\w+)\}/g, (placeholder, name) =>
    String(variables[name] ?? placeholder),
  );
}

// Another tab of the portfolio may change the language.
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY && isSupported(event.newValue)) applyLanguage(event.newValue);
});
