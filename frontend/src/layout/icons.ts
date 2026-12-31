import { type Markup, html } from "../html.ts";

function drawIcon(path: Markup): Markup {
  return html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
}

export const ICONS = {
  explorer: drawIcon(html`<path d="M4 7h16M4 12h16M4 17h16" />`),
  ticTacToe: drawIcon(html`<path d="M9 4v16M15 4v16M4 9h16M4 15h16" />`),
  search: drawIcon(html`<circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" />`),
  settings: drawIcon(html`
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" />
  `),
  signOut: drawIcon(html`<path d="M14 5H5v14h9M10 12h10M17 9l3 3-3 3" />`),
  contrast: drawIcon(
    html`<circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />`,
  ),
  play: drawIcon(html`<path d="M8 5v14l11-7z" fill="currentColor" />`),
  pause: drawIcon(html`<path d="M8 5v14M16 5v14" stroke-width="4" />`),
  nextTrack: drawIcon(html`<path d="M6 5v14l9-7zM18 5v14" />`),
};
