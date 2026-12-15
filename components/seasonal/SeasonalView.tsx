'use client';

import { createContext, Suspense, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { isStandaloneSeasonalPage, STIR_SCENE, useCurrentSeason, useSeasonalPreferences } from './preferences';
import styles from './seasonal.module.css';

const Standalone = createContext(false);

export const useSeasonalAvailable = () => useContext(Standalone);

function RouteGuard({ setAllowed }: { setAllowed: (allowed: boolean) => void }) {
  const path = usePathname();
  const query = useSearchParams();
  useEffect(() => setAllowed(isStandaloneSeasonalPage()), [path, query, setAllowed]);
  return null;
}

export default function SeasonalView({ children, dark }: { children: ReactNode; dark: boolean }) {
  const [allowed, setAllowed] = useState(false);
  return (
    <Standalone.Provider value={allowed}>
      <Suspense fallback={null}><RouteGuard setAllowed={setAllowed} /></Suspense>
      {children}
      {allowed && <Layer dark={dark} />}
    </Standalone.Provider>
  );
}

function Layer({ dark }: { dark: boolean }) {
  const path = usePathname();
  const { effective, hemisphere } = useSeasonalPreferences();
  const season = useCurrentSeason(hemisphere);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !season || effective === 'off') return;
    let disposed = false;
    let stage: ReturnType<typeof import('./scene').mountScene> | undefined;
    let queued = false;
    const stir = () => {
      if (stage) stage.stir();
      else queued = true;
    };
    void import('./scene').then(({ mountScene }) => {
      if (disposed) return;
      stage = mountScene(canvas, season, effective === 'animated', dark);
      if (queued) stage.stir();
    }, () => { /* A missing optional art chunk leaves the lesson usable. */ });
    window.addEventListener(STIR_SCENE, stir);
    return () => {
      disposed = true;
      window.removeEventListener(STIR_SCENE, stir);
      stage?.dispose();
    };
  }, [path, season, effective, dark]);

  return season && effective !== 'off'
    ? <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" data-season={season} data-motion={effective} />
    : null;
}
