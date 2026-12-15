'use client';

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Typography } from '@mui/material';
import type { ThemePreference } from '../common/themeConfig';
import { setHemisphere, setSeasonalMode, STIR_SCENE, useCurrentSeason, useSeasonalPreferences } from './preferences';
import { sceneActions, seasonalNames } from './season';

export function SeasonalSettings({ open, onClose, returnFocus, themes, theme, setTheme }: {
  open: boolean;
  onClose: () => void;
  returnFocus: () => void;
  themes: readonly { value: ThemePreference; label: string }[];
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
}) {
  const { effective, mode, reduced, hemisphere } = useSeasonalPreferences();
  const season = useCurrentSeason(hemisphere);
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="seasonal-settings-title"
      disableRestoreFocus slotProps={{ transition: { onExited: returnFocus } }}>
      <DialogTitle id="seasonal-settings-title">Seasonal view</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        <FormControl>
          <FormLabel id="seasonal-theme-label">Theme</FormLabel>
          <RadioGroup aria-labelledby="seasonal-theme-label" value={theme} row onChange={(_, value) => {
            const selection = themes.find((option) => option.value === value);
            if (selection) setTheme(selection.value);
          }} sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            {themes.map(({ value, label }) => <FormControlLabel key={value} value={value} control={<Radio />} label={label} />)}
          </RadioGroup>
        </FormControl>
        <Typography variant="body2" color="text.secondary" aria-live="polite">
          {season ? `${seasonalNames[season]} · ` : ''}Changes with the month on your device.
        </Typography>
        <FormControl>
          <FormLabel id="seasonal-motion-label">Decorations</FormLabel>
          <RadioGroup aria-labelledby="seasonal-motion-label" value={mode} onChange={(_, value) => {
            if (value === 'animated' || value === 'still' || value === 'off') setSeasonalMode(value);
          }}>
            <FormControlLabel value="animated" control={<Radio />} label="Animated" />
            <FormControlLabel value="still" control={<Radio />} label="Still" />
            <FormControlLabel value="off" control={<Radio />} label="Off" />
          </RadioGroup>
          {effective === 'still' && <Typography variant="body2" color="text.secondary">
            {reduced ? 'Your device requests reduced motion. Scene actions are paused.' : 'Scene actions are available in Animated.'}
          </Typography>}
        </FormControl>
        <FormControl>
          <FormLabel id="seasonal-calendar-label">Season calendar</FormLabel>
          <RadioGroup aria-labelledby="seasonal-calendar-label" value={hemisphere} onChange={(_, value) => {
            if (value === 'north' || value === 'south') setHemisphere(value);
          }}>
            <FormControlLabel value="north" control={<Radio />} label="Northern Hemisphere" />
            <FormControlLabel value="south" control={<Radio />} label="Southern Hemisphere" />
          </RadioGroup>
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap' }}>
        {season && effective === 'animated' && <Button onClick={() => {
          onClose();
          window.dispatchEvent(new Event(STIR_SCENE));
        }}>{sceneActions[season]}</Button>}
        <Button onClick={onClose}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}
