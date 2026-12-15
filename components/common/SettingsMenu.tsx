'use client';

import { useRef, useState } from 'react';
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  ListItemText,
  ListItemIcon,
  ListSubheader,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import CheckIcon from '@mui/icons-material/Check';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import { acknowledgeSeasonalHint } from '../seasonal/preferences';
import SeasonalHint from '../seasonal/SeasonalHint';
import { SeasonalSettings } from '../seasonal/SeasonalSettings';
import { useSeasonalAvailable } from '../seasonal/SeasonalView';
import { useThemePreference, type ThemePreference } from './settings';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'corporate', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'academic', label: 'Academic' },
  { value: 'terminal', label: 'Terminal' },
  { value: 'calligraphy', label: 'Calligraphy' },
  { value: 'parchment', label: 'Parchment' },
];

/**
 * Settings gear that opens the appearance menu. Reused by the topic-page
 * toolbar and as a floating control on the landing page.
 */
export default function SettingsMenu({
  edge = false,
  color = 'inherit',
  floating = false,
}: {
  edge?: 'start' | 'end' | false;
  color?: string;
  floating?: boolean;
}) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [seasonalOpen, setSeasonalOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const launchSeasonal = useRef(false);
  const open = Boolean(anchorEl);
  const [themePreference, setThemePreference] = useThemePreference();
  const seasonalAvailable = useSeasonalAvailable();
  const returnFocus = () => button.current?.focus();

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative', color }}>
        <IconButton
          edge={edge}
          ref={button}
          aria-label="Settings"
          aria-haspopup="true"
          aria-expanded={open}
          onClick={(e) => {
            if (seasonalAvailable) acknowledgeSeasonalHint();
            setAnchorEl(e.currentTarget);
          }}
          sx={{ color, order: 1 }}
        >
          <SettingsIcon />
        </IconButton>
        {seasonalAvailable && <Box sx={floating ? {
          position: 'absolute', insetInlineEnd: '100%', top: '50%', transform: 'translateY(-50%)',
          display: 'flex', pointerEvents: 'none',
        } : { display: 'flex', mr: 0.5 }}>
          <SeasonalHint floating={floating} returnFocus={returnFocus} />
        </Box>}
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        disableRestoreFocus
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 220 } }, transition: { onExited: () => {
          if (launchSeasonal.current) {
            launchSeasonal.current = false;
            setSeasonalOpen(true);
          } else returnFocus();
        } } }}
      >
        <ListSubheader sx={{ bgcolor: 'transparent', lineHeight: '36px' }}>Theme</ListSubheader>
        {THEME_OPTIONS.map((opt) => (
          <MenuItem
            key={opt.value}
            selected={themePreference === opt.value}
            aria-current={themePreference === opt.value ? 'true' : undefined}
            onClick={() => {
              setThemePreference(opt.value);
              setAnchorEl(null);
            }}
          >
            <ListItemIcon>
              {themePreference === opt.value && <CheckIcon fontSize="small" />}
            </ListItemIcon>
            <ListItemText primary={opt.label} />
          </MenuItem>
        ))}
        {seasonalAvailable && <MenuItem onClick={() => {
          launchSeasonal.current = true;
          setAnchorEl(null);
        }}>
          <ListItemIcon><AutoAwesomeOutlined fontSize="small" /></ListItemIcon>
          <ListItemText primary="Seasonal view" />
        </MenuItem>}
      </Menu>
      {seasonalAvailable && <SeasonalSettings open={seasonalOpen} onClose={() => setSeasonalOpen(false)} returnFocus={returnFocus}
        themes={THEME_OPTIONS} theme={themePreference} setTheme={setThemePreference} />}
    </>
  );
}
