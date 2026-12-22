import { describe, expect, it } from 'vitest';
import { isPlainLeftClick, parseLocation } from './routing';

describe('path routing (spec 007)', () => {
  it('007-1: maps the view paths', () => {
    expect(parseLocation('/', '')).toEqual({ route: 'landing', path: '/' });
    expect(parseLocation('/app', '')).toEqual({ route: 'app', path: '/app' });
    expect(parseLocation('/privacy', '')).toEqual({ route: 'privacy', path: '/privacy' });
  });

  it('007-2: drops a trailing slash', () => {
    expect(parseLocation('/app/', '')).toEqual({ route: 'app', path: '/app' });
    expect(parseLocation('/privacy/', '')).toEqual({ route: 'privacy', path: '/privacy' });
  });

  it('007-3: turns old hash links into paths', () => {
    expect(parseLocation('/', '#/app')).toEqual({ route: 'app', path: '/app' });
    expect(parseLocation('/', '#/prywatnosc')).toEqual({ route: 'privacy', path: '/privacy' });
    expect(parseLocation('/', '#/')).toEqual({ route: 'landing', path: '/' });
    expect(parseLocation('/', '#')).toEqual({ route: 'landing', path: '/' });
  });

  it('007-3: a path wins over a hash', () => {
    expect(parseLocation('/privacy', '#/app')).toEqual({ route: 'privacy', path: '/privacy' });
  });

  it('007-4: sends unknown paths to the landing page', () => {
    expect(parseLocation('/xyz', '')).toEqual({ route: 'landing', path: '/' });
    expect(parseLocation('/app/wynik', '')).toEqual({ route: 'landing', path: '/' });
    expect(parseLocation('/', '#/xyz')).toEqual({ route: 'landing', path: '/' });
    // `/prywatnosc` was only ever a hash view, never a public path.
    expect(parseLocation('/prywatnosc', '')).toEqual({ route: 'landing', path: '/' });
  });

  it('007-6: leaves modified and middle clicks to the browser', () => {
    const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
    expect(isPlainLeftClick(click)).toBe(true);
    expect(isPlainLeftClick({ ...click, button: 1 })).toBe(false);
    expect(isPlainLeftClick({ ...click, metaKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...click, ctrlKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...click, shiftKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...click, altKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...click, defaultPrevented: true })).toBe(false);
  });
});
