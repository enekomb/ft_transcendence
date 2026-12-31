import { TEXTS } from "./i18n/texts.ts";
import { log } from "./layout/terminal.ts";

export type View = (container: HTMLElement, parameters: URLSearchParams) => void | Promise<void>;
export type Routes = Record<string, View>;

const HOME = "#/";
const leaveListeners: (() => void)[] = [];

/** Route of the current page, without its parameters. */
export function getRoute(): string {
  return location.hash.split("?")[0] || HOME;
}

export function navigate(route: string): void {
  location.hash = route;
}

/** Goes to another page and leaves no trace of the current one in the history. */
export function redirect(route: string): void {
  location.replace(route);
}

/** Notes what must stop when the current page is left: matches, listeners… */
export function onLeave(stop: () => void): void {
  leaveListeners.push(stop);
}

function leavePage(): void {
  leaveListeners.splice(0).forEach((stop) => stop());
}

/** Shows in `container` the page of the address, now and each time that it changes. */
export function startRouter(container: HTMLElement, routes: Routes, notFound: View): () => void {
  const showPage = async () => {
    leavePage();
    container.replaceChildren();
    container.scrollTop = 0;
    const view = routes[getRoute()] ?? notFound;
    await view(container, new URLSearchParams(location.hash.split("?")[1]));
  };
  const openPage = () => {
    log(TEXTS.log.page, { route: getRoute() });
    void showPage();
  };
  addEventListener("hashchange", openPage);
  openPage();
  return showPage;
}
