'use client';

import { useEffect, useState } from 'react';
import { acknowledgeSeasonalHint, useSeasonalPreferences } from './preferences';
import styles from './seasonal.module.css';

const BETWEEN_TRACES_MS = 24000;

export default function SeasonalHint({ floating, returnFocus }: { floating: boolean; returnFocus: () => void }) {
  const { acknowledged, effective } = useSeasonalPreferences();
  const [trace, setTrace] = useState(0);
  const [atTop, setAtTop] = useState(true);
  const show = !acknowledged && effective !== 'off';
  const motion = show && effective === 'animated';

  useEffect(() => {
    if (!floating || !show) return;
    const sync = () => setAtTop(window.scrollY <= 16);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, [floating, show]);

  useEffect(() => {
    if (!motion || !atTop) return;
    let timer: number;
    const sync = () => {
      window.clearInterval(timer);
      if (document.hidden) return;
      setTrace((cycle) => cycle + 1);
      timer = window.setInterval(() => setTrace((cycle) => cycle + 1), BETWEEN_TRACES_MS);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [motion, atTop]);

  if (!show || !atTop) return null;
  return (
    <div className={styles.hint} data-seasonal-hint data-motion={effective}>
      <button type="button" className={styles.dismiss} aria-label="Dismiss Seasonal view hint" onClick={() => {
        returnFocus();
        acknowledgeSeasonalHint();
      }}>×</button>
      <span className={styles.annotation}>Seasonal view<br />Change it in Settings</span>
      <svg key={trace} className={styles.arrow} aria-hidden="true" viewBox="0 0 50 28" fill="none">
        <path pathLength="1" d="M2 23C16 25 19 6 43 9M35 4l10 5-7 8" />
        <path className={styles.arrowBristle} pathLength="1" d="M3 24C17 24 21 7 40 9" />
      </svg>
    </div>
  );
}
