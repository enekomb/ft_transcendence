import { type Markup, html } from "../html.ts";

const HUE_STEP = 67; // Neighbouring players get very different colours.

/** The initial of a player on a colour of their own. */
export function drawAvatar({ id, nickname }: { id: number; nickname: string }): Markup {
  const [initial] = nickname;
  return html`
    <span class="avatar" style="--hue: ${(id * HUE_STEP) % 360}" aria-hidden="true">
      ${initial.toUpperCase()}
    </span>
  `;
}
