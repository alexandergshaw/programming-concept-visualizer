'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { seasonOn, type Hemisphere, type SeasonalMode } from './season';

const MODE = 'pcv:seasonal:mode';
const HEMISPHERE = 'pcv:seasonal:hemisphere';
const ACKNOWLEDGED = 'pcv:seasonal:hint-dismissed';
const CHANGE = 'pcv:seasonal:change';
export const STIR_SCENE = 'pcv:seasonal:stir';
const MOTION = '(prefers-reduced-motion: reduce)';
const fallback = new Map<string, string>();

function read(key: string) {
  if (fallback.has(key)) return fallback.get(key);
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    fallback.delete(key);
  } catch {
    fallback.set(key, value);
  }
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(sync: () => void) {
  window.addEventListener(CHANGE, sync);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(CHANGE, sync);
    window.removeEventListener('storage', sync);
  };
}

const getMode = () => {
  const value = read(MODE);
  return value === 'off' || value === 'still' ? value : 'animated';
};
const getHemisphere = () => read(HEMISPHERE) === 'south' ? 'south' : 'north';
const getAcknowledged = () => read(ACKNOWLEDGED) === '1';

function subscribeMotion(sync: () => void) {
  const preference = window.matchMedia?.(MOTION);
  preference?.addEventListener?.('change', sync);
  return () => preference?.removeEventListener?.('change', sync);
}

export function useSeasonalPreferences() {
  const mode = useSyncExternalStore<SeasonalMode>(subscribe, getMode, () => 'off');
  const hemisphere = useSyncExternalStore<Hemisphere>(subscribe, getHemisphere, () => 'north');
  const acknowledged = useSyncExternalStore(subscribe, getAcknowledged, () => true);
  const reduced = useSyncExternalStore(subscribeMotion, () => !!window.matchMedia?.(MOTION).matches, () => true);
  return {
    mode, hemisphere, acknowledged, reduced,
    effective: mode === 'animated' && reduced ? 'still' as const : mode,
  };
}

export const setSeasonalMode = (value: SeasonalMode) => save(MODE, value);
export const setHemisphere = (value: Hemisphere) => save(HEMISPHERE, value);
export const acknowledgeSeasonalHint = () => save(ACKNOWLEDGED, '1');

export function useCurrentSeason(hemisphere: Hemisphere) {
  const [date, setDate] = useState<Date>();
  useEffect(() => {
    let timer: number;
    const sync = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const now = new Date();
      setDate(now);
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(sync, midnight.getTime() - now.getTime() + 50);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);
  return date && seasonOn(date, hemisphere);
}

export function isStandaloneSeasonalPage() {
  return window.self === window.top && new URLSearchParams(window.location.search).get('embed') !== '1';
}
