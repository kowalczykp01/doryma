import type { MouseEvent } from 'react';

/**
 * Views have plain paths (spec 007). The host returns index.html for any path (ADR 0007),
 * so no router library is needed: History API plus one popstate listener in App.
 */
export type Route = 'landing' | 'app' | 'privacy';

export const PATHS: Record<Route, string> = { landing: '/', app: '/app', privacy: '/privacy' };

const ROUTES = new Map<string, Route>(Object.entries(PATHS).map(([route, path]) => [path, route as Route]));

/** Views as they were addressed in the hash before spec 007 (`/#/app`, `/#/prywatnosc`). */
const LEGACY_HASH_ROUTES = new Map<string, Route>([
  ['/', 'landing'],
  ['/app', 'app'],
  ['/prywatnosc', 'privacy'],
]);

/** View for a location and its canonical path. Old `#/…` links still work; unknown paths go to the landing page. */
export function parseLocation(pathname: string, hash: string): { route: Route; path: string } {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  // Old hash links only count on the root path; a real path wins over a hash.
  const route =
    path === '/' && hash.startsWith('#/')
      ? (LEGACY_HASH_ROUTES.get(hash.slice(1).replace(/\/+$/, '') || '/') ?? 'landing')
      : (ROUTES.get(path) ?? 'landing');
  return { route, path: PATHS[route] };
}

/** Moves to a view without reloading; App re-reads the location on popstate. */
export function navigate(path: string): void {
  if (window.location.pathname === path && window.location.hash === '') return;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

interface ClickLike {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}

/** Modified and middle clicks open a new tab or window, so the browser handles them (spec 007, criterion 6). */
export function isPlainLeftClick(e: ClickLike): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented;
}

/** onClick for `<a href="/app">` and the like: in-app navigation for plain clicks. */
export function followLink(e: MouseEvent<HTMLAnchorElement>): void {
  if (!isPlainLeftClick(e)) return;
  e.preventDefault();
  navigate(e.currentTarget.getAttribute('href') ?? '/');
}
