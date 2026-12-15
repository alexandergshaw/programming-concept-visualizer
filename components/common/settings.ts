'use client';

import { useEffect, useState } from 'react';
import { THEME_KEY, THEME_COOKIE, DEFAULT_THEME, normalizeTheme } from './themeConfig';
import type { ThemePreference } from './themeConfig';

export type { ThemePreference } from './themeConfig';

/**
 * Lightweight, client-only user preferences persisted to localStorage.
 *
 * A custom window event keeps every subscriber in sync without a reload (and the
 * native `storage` event keeps other tabs in sync too).
 */

const SETTINGS_EVENT = 'pcv:settingschange';
let sessionTheme: ThemePreference | undefined;

// --- Theme preference -------------------------------------------------------

/** The selected color theme. "corporate" is the default look. */
export function getThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  if (sessionTheme) return sessionTheme;
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored !== null) return normalizeTheme(stored);
  } catch {
    // Storage can be blocked independently of the preference cookie.
  }
  try {
    const cookie = document.cookie.split(';').map(entry => entry.trim())
      .find(entry => entry.startsWith(`${THEME_COOKIE}=`));
    return normalizeTheme(cookie?.slice(THEME_COOKIE.length + 1));
  } catch {
    return DEFAULT_THEME;
  }
}

export function setThemePreference(value: ThemePreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_KEY, value);
    sessionTheme = undefined;
  } catch {
    // Embedded browsers can deny storage. The theme still works for this page.
    sessionTheme = value;
  }
  try {
    // Keep a cookie copy so the server-rendered HTML matches on the next load.
    document.cookie = `${THEME_COOKIE}=${value}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Persistence is optional in an iframe.
  }
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

/**
 * Subscribe to the theme preference. Returns the current value and a setter; a
 * change made anywhere updates every subscriber. Pass the server-resolved theme
 * as `initial` so the first client render matches the SSR markup.
 */
export function useThemePreference(
  initial: ThemePreference = DEFAULT_THEME,
): [ThemePreference, (value: ThemePreference) => void] {
  const [value, setValue] = useState<ThemePreference>(initial);

  useEffect(() => {
    const sync = () => setValue(getThemePreference());
    sync();
    window.addEventListener(SETTINGS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SETTINGS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return [value, setThemePreference];
}

// --- Per-topic open/closed section state ------------------------------------

const sectionsKey = (title: string) => `pcv:sections:${title}`;

/** Load the saved set of expanded section values for a topic, or null if none. */
export function loadOpenSections(title: string): string[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(sectionsKey(title));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : null;
  } catch {
    return null;
  }
}

/** Persist the set of expanded section values for a topic. */
export function saveOpenSections(title: string, values: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(sectionsKey(title), JSON.stringify(values));
  } catch {
    /* ignore quota / private-mode write failures */
  }
}
