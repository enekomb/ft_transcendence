// Page of a match: the 3D court, with the score and the messages on top.
import { find, html, show } from "../html.ts";
import { type Message, onLanguageChange, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { log } from "../layout/terminal.ts";
import { onLeave } from "../router.ts";
import { Controls, isTyping } from "./controls.ts";
import { CourtScene, type SideColors } from "./courtScene.ts";
import { MachinePlayer } from "./machinePlayer.ts";
import { Match, type Scores } from "./match.ts";
import { Rally } from "./rally.ts";
import { type Difficulty, MACHINE_THINKING_TIME, POINTS_TO_WIN, type Rules, type Side } from "./rules.ts";

export type MatchOptions = {
  /** Texts are asked for each time, because the language may change during the match. */
  getTitle: () => string;
  getHelp: () => string;
  exitRoute: string;
  rules: Rules;
  /** Who plays on each side, in the order of the scoreboard. */
  players: { side: Side; getNickname: () => string }[];
  /** If there is one, the right side is not a person. */
  machine?: Difficulty;
  describeWinner: (winner: Side) => string;
  /** What the page says at the end, besides who has won. */
  endHint: Message;
  onEnd: (result: { scores: Scores; winner: Side; durationSeconds: number }) => void;
  canRepeat: boolean;
};

const TWO_PLAYER_COLORS: SideColors = { left: "#33ff66", right: "#33ccff" };
const FOUR_PLAYER_COLORS: SideColors = {
  left: "#ff5555",
  right: "#7777ff",
  top: "#ffff33",
  bottom: "#33ff66",
};
/** A pointer that moves more than this, in pixels, was turning the camera. */
const MAX_CLICK_MOVEMENT = 5;

export function showMatch(container: HTMLElement, options: MatchOptions): void {
  const page = new MatchPage(container, options);
  onLeave(() => page.close());
}

class MatchPage {
  private readonly container: HTMLElement;
  private readonly options: MatchOptions;
  private readonly match: Match;
  private readonly machine: MachinePlayer | null;
  private readonly controls: Controls;
  private readonly scene: CourtScene;
  private readonly listeners = new AbortController();
  private readonly stopListeningToLanguage: () => void;
  private readonly court: HTMLElement;
  private hasReachedMaxSpeed = false;
  private pointerStart = { x: 0, y: 0, isTouch: false };

  constructor(container: HTMLElement, options: MatchOptions) {
    const { rules, players, machine } = options;
    const colors = players.length === 2 ? TWO_PLAYER_COLORS : FOUR_PLAYER_COLORS;
    this.container = container;
    this.options = options;
    this.drawPage(colors);
    this.court = find(container, ".court");

    const rally = new Rally(
      rules,
      players.map(({ side }) => side),
    );
    this.match = new Match(rally);
    this.machine = machine
      ? new MachinePlayer(rally, rally.paddles[1], MACHINE_THINKING_TIME[machine])
      : null;

    const people = players.map(({ side }) => side).filter((side) => !machine || side === "left");
    this.controls = new Controls(this.court, people, this.listeners.signal);
    this.scene = new CourtScene(find<HTMLCanvasElement>(container, "canvas"), rally, rules, colors);
    this.scene.start((seconds) => this.update(seconds));
    this.stopListeningToLanguage = onLanguageChange(() => this.drawTexts());
    this.drawTexts();
    this.listen();
  }

  close(): void {
    this.listeners.abort();
    this.stopListeningToLanguage();
    if (document.fullscreenElement) void document.exitFullscreen();
    this.scene.dispose();
  }

  private drawPage(colors: SideColors): void {
    const { players, exitRoute } = this.options;
    show(
      this.container,
      html`
        <div class="match">
          <header>
            <h1></h1>
            <button type="button" class="icon-button" data-background>🎨</button>
            <a class="danger-button" href="${exitRoute}"></a>
          </header>
          <p class="help"></p>
          <div class="court">
            <canvas tabindex="0" role="img"></canvas>
            <ul class="scoreboard">
              ${players.map(
                ({ side }) => html`
                  <li data-side="${side}" style="--color: ${colors[side]}">
                    <span></span>
                    <strong>0</strong>
                  </li>
                `,
              )}
            </ul>
            <p class="message" role="status"><strong></strong><span></span></p>
          </div>
        </div>
      `,
    );
  }

  /** Texts that only change with the language. */
  private drawTexts(): void {
    const { getTitle, getHelp, players } = this.options;
    const background = find(this.container, "[data-background]");
    find(this.container, "h1").textContent = getTitle();
    find(this.container, ".help").textContent = getHelp();
    find(this.container, "header a").textContent = translate(TEXTS.match.exit);
    find(this.container, "canvas").ariaLabel = translate(TEXTS.match.board);
    background.ariaLabel = background.title = translate(TEXTS.match.changeBackground);
    players.forEach(({ side, getNickname }) => {
      find(this.container, `[data-side="${side}"] span`).textContent = getNickname();
    });
  }

  private listen(): void {
    const { signal } = this.listeners;
    const canvas = find(this.container, "canvas");
    find(this.container, "[data-background]").addEventListener("click", () => {
      this.scene.changeBackground();
      canvas.focus(); // So that the space bar starts the match and does not press the button again.
    });
    canvas.addEventListener("pointerdown", ({ clientX, clientY, pointerType }) => {
      this.pointerStart = { x: clientX, y: clientY, isTouch: pointerType === "touch" };
    });
    canvas.addEventListener("click", (event) => this.handleClick(event));
    window.addEventListener("keydown", (event) => this.handleKey(event), { signal });
    document.addEventListener(
      "fullscreenchange",
      () => {
        if (!document.fullscreenElement) this.match.pause();
      },
      { signal },
    );
  }

  private handleClick({ clientX, clientY }: MouseEvent): void {
    const { x, y, isTouch } = this.pointerStart;
    if (Math.hypot(clientX - x, clientY - y) > MAX_CLICK_MOVEMENT) return;
    // On a touch screen, touching the court during a rally moves the paddle.
    if (isTouch && this.match.phase === "playing") return;
    // iPhones have no full screen: the match is played in the page.
    if (!document.fullscreenElement) this.court.requestFullscreen?.().catch(() => {});
    this.changePhase();
  }

  private handleKey(event: KeyboardEvent): void {
    if (event.code === "Escape") this.match.pause();
    if (event.code !== "Space" || event.repeat || isTyping(event)) return;
    event.preventDefault();
    this.changePhase();
  }

  /** The same key or click starts the match, pauses it, continues it and plays another one. */
  private changePhase(): void {
    const { phase } = this.match;
    if (phase === "playing") this.match.pause();
    if (phase === "paused") this.match.resume();
    if (phase === "ready" || (phase === "over" && this.options.canRepeat)) this.startMatch();
  }

  private startMatch(): void {
    this.machine?.endBoost();
    this.match.start();
    this.hasReachedMaxSpeed = false;
    const players = this.options.players.map(({ getNickname }) => getNickname()).join(", ");
    log(TEXTS.log.matchStarts, { players });
  }

  /** Runs before each frame. */
  private update(seconds: number): void {
    const scorer = this.match.update(seconds, (side) =>
      this.machine && side === "right"
        ? this.machine.chooseDirection(performance.now())
        : this.controls.getDirection(side),
    );
    if (scorer) this.handlePoint(scorer);
    else this.announceMaxSpeed();
    this.drawState();
  }

  private announceMaxSpeed(): void {
    if (this.hasReachedMaxSpeed || this.match.rally.speed < this.options.rules.maxSpeed) return;
    this.hasReachedMaxSpeed = true;
    log(TEXTS.log.maxSpeed);
  }

  private handlePoint(scorer: Side): void {
    const { scores, winner, duration } = this.match;
    const { players, onEnd } = this.options;
    const nickname = players.find(({ side }) => side === scorer)!.getNickname();
    const score = players.map(({ side }) => scores[side]).join("–");
    this.hasReachedMaxSpeed = false;
    log(winner ? TEXTS.log.matchEnds : TEXTS.log.point, { nickname, score });
    if (winner) {
      onEnd({ scores, winner, durationSeconds: Math.max(1, Math.round(duration)) });
    } else if (this.machine && scorer === "left" && scores.left === POINTS_TO_WIN - 1) {
      this.machine.boost(performance.now());
      log(TEXTS.log.machineBoost);
    }
  }

  private drawState(): void {
    const [title, hint] = this.describePhase();
    setText(find(this.container, ".message strong"), title);
    setText(find(this.container, ".message span"), hint);
    for (const [side, score] of Object.entries(this.match.scores)) {
      setText(find(this.container, `[data-side="${side}"] strong`), String(score));
    }
  }

  private describePhase(): [title: string, hint: string] {
    const { phase, countdownNumber, winner } = this.match;
    const { match } = TEXTS;
    if (phase === "ready") return ["", translate(match.clickToStart)];
    if (phase === "countdown")
      return [countdownNumber > 0 ? String(countdownNumber) : translate(match.go), ""];
    if (phase === "paused") return [translate(match.paused), translate(match.clickToContinue)];
    if (phase === "over") return [this.options.describeWinner(winner!), translate(this.options.endHint)];
    return ["", ""];
  }
}

/** Changes a text only if it is different, because this runs in every frame. */
function setText(element: HTMLElement, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}
