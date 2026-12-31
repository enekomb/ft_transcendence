import { getTrack, isMusicOn, setMusicOn, setTrack } from "./preferences.ts";

const TRACKS = ["night-shift.mp3", "long-rally.mp3", "match-point.mp3"].map(
  (file) => `${import.meta.env.BASE_URL}assets/music/${file}`,
);
const VOLUME = 0.4;

const audio = new Audio();
audio.loop = true;
audio.preload = "none";
audio.volume = VOLUME;

/** Plays or stops the music as the preferences say. */
function applyMusic(): void {
  if (!isMusicOn()) return audio.pause();
  const track = TRACKS[getTrack() % TRACKS.length];
  if (!audio.src.endsWith(track)) audio.src = track;
  audio.play().catch(() => {}); // The browser may forbid it: the page works the same without music.
}

/** The browser forbids sound until the first click on the page. */
export function startMusicOnFirstClick(): void {
  document.addEventListener("click", applyMusic, { once: true });
}

export function toggleMusic(): void {
  setMusicOn(!isMusicOn());
  applyMusic();
}

export function playNextTrack(): void {
  setTrack((getTrack() + 1) % TRACKS.length);
  setMusicOn(true);
  applyMusic();
}
