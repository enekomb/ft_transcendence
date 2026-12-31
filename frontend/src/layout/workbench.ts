// Frame of the page once someone has signed in. It looks like a code editor.
import { type Markup, find, html, show } from "../html.ts";
import { type Message, onLanguageChange, translate } from "../i18n/language.ts";
import { TEXTS } from "../i18n/texts.ts";
import { ROUTES } from "../pages.ts";
import { navigate } from "../router.ts";
import { type Player, signOut } from "../session.ts";
import { drawAvatar } from "../views/avatar.ts";
import { drawFileExplorer } from "./fileExplorer.ts";
import { ICONS } from "./icons.ts";
import { drawLanguageSwitch } from "./languageSwitch.ts";
import { openSearchDialog } from "./searchDialog.ts";
import { startSettingsPanel } from "./settingsPanel.ts";
import { log, startTerminal } from "./terminal.ts";

const SMALL_SCREEN = matchMedia("(max-width: 767px)");

const WORKBENCH = html`
  <a class="skip-link" href="#content"></a>
  <div class="workbench">
    <header></header>
    <div class="toolbar" role="group"></div>
    <nav class="explorer"></nav>
    <main id="content" tabindex="-1"></main>
    <section class="terminal">
      <h2></h2>
      <div role="log" tabindex="0"></div>
    </section>
    <footer>ft_transcendence · 42 Urduliz</footer>
  </div>
  <section class="settings-panel" hidden></section>
  <dialog class="search-dialog"></dialog>
`;

function drawTool(name: string, label: Message, icon: Markup): Markup {
  const text = translate(label);
  return html`
    <button type="button" class="icon-button" data-tool="${name}" aria-label="${text}" title="${text}">
      ${icon}
    </button>
  `;
}

function drawToolbar(user: Player): Markup {
  const { workbench, games } = TEXTS;
  return html`
    ${drawTool("explorer", workbench.explorer, ICONS.explorer)}
    ${drawTool("ticTacToe", games.ticTacToe.title, ICONS.ticTacToe)}
    ${drawTool("search", workbench.search, ICONS.search)}
    <span class="user" title="${user.nickname}">${drawAvatar(user)}</span>
    ${drawTool("signOut", workbench.signOut, ICONS.signOut)}
    ${drawTool("settings", workbench.settings, ICONS.settings)}
  `;
}

/** Shows the frame in `container` and returns the place for the pages. */
export function openWorkbench(container: HTMLElement, user: Player): HTMLElement {
  show(container, WORKBENCH);
  const toolbar = find(container, ".toolbar");
  const explorer = find(container, ".explorer");
  const settingsPanel = find(container, ".settings-panel");
  const drawSettings = startSettingsPanel(settingsPanel);
  startTerminal(find(container, "[role=log]"));

  const drawExplorer = () => {
    const folder = explorer.querySelector("details");
    show(explorer, drawFileExplorer(folder?.open ?? true));
  };
  const drawTexts = () => {
    show(
      find(container, "header"),
      html`<a href="${ROUTES.home}">🏓 ft_transcendence</a>${drawLanguageSwitch()}`,
    );
    show(toolbar, drawToolbar(user));
    drawExplorer();
    drawSettings();
    find(container, ".skip-link").textContent = translate(TEXTS.app.skipToContent);
    find(container, ".terminal h2").textContent = translate(TEXTS.workbench.terminal);
    find(container, "[role=log]").ariaLabel = translate(TEXTS.workbench.terminal);
    toolbar.ariaLabel = translate(TEXTS.workbench.tools);
    explorer.ariaLabel = translate(TEXTS.workbench.explorer);
    settingsPanel.ariaLabel = translate(TEXTS.workbench.settings);
  };
  const toggleSettings = (isOpen: boolean) => {
    settingsPanel.hidden = !isOpen;
    find(toolbar, "[data-tool=settings]").ariaExpanded = String(isOpen);
  };

  const tools: Record<string, () => void> = {
    explorer: () => explorer.toggleAttribute("hidden"),
    ticTacToe: () => navigate(ROUTES.ticTacToe),
    search: () => openSearchDialog(find(container, ".search-dialog")),
    signOut: () => confirm(translate(TEXTS.workbench.confirmSignOut)) && signOut(),
    settings: () => toggleSettings(settingsPanel.hidden),
  };
  toolbar.addEventListener("click", ({ target }) => {
    const button = (target as Element).closest<HTMLElement>("[data-tool]");
    if (button) tools[button.dataset.tool!]();
  });
  document.addEventListener("pointerdown", ({ target }) => {
    if (!settingsPanel.contains(target as Node) && !toolbar.contains(target as Node)) toggleSettings(false);
  });
  document.addEventListener("keydown", ({ key }) => key === "Escape" && toggleSettings(false));

  // The link would change the address, which is what chooses the page.
  find(container, ".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    find(container, "main").focus();
  });

  // On a small screen the explorer covers the page, so it closes once a page is chosen.
  const adaptExplorer = () => {
    if (SMALL_SCREEN.matches) explorer.hidden = true;
    drawExplorer();
  };
  addEventListener("hashchange", adaptExplorer);
  onLanguageChange(drawTexts);
  drawTexts();
  adaptExplorer();
  log(TEXTS.log.welcome, { nickname: user.nickname });
  return find(container, "main");
}
