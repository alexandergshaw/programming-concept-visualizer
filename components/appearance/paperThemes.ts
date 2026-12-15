import { createTheme, type ThemeOptions } from '@mui/material';

const handwriting = "var(--font-kalam), 'Segoe Print', cursive";
const brush = `var(--font-caveat-brush), ${handwriting}`;
const paperSerif = 'var(--font-serif), Georgia, serif';

const paperPalettes = {
  calligraphy: {
    mode: 'light',
    primary: { main: '#824135', dark: '#703528', contrastText: '#faf1de' },
    secondary: { main: '#674664' },
    background: { default: '#f3e8cf', paper: '#faf1de' },
    text: { primary: '#302522', secondary: '#5f473d' },
    divider: '#ceb897',
    info: { main: '#254e61' }, success: { main: '#36563f' },
    warning: { main: '#6d4c21' }, error: { main: '#84392e' },
  },
  parchment: {
    mode: 'light',
    primary: { main: '#46645e', dark: '#374f4b', contrastText: '#f7f3e8' },
    secondary: { main: '#655571' },
    background: { default: '#eeebe1', paper: '#f7f3e8' },
    text: { primary: '#333b35', secondary: '#4f574e' },
    divider: '#d1d0c1',
    info: { main: '#38566a' }, success: { main: '#3f604a' },
    warning: { main: '#6c512d' }, error: { main: '#7d4745' },
  },
} satisfies Record<string, ThemeOptions['palette']>;

export function createPaperThemes(components: ThemeOptions['components'], sans: string) {
  return {
    calligraphy: createTheme({
      palette: paperPalettes.calligraphy,
      shape: { borderRadius: 7 },
      typography: {
        fontFamily: handwriting,
        h1: { fontFamily: brush }, h2: { fontFamily: brush }, h3: { fontFamily: brush },
        h4: { fontFamily: brush }, h5: { fontFamily: brush }, h6: { fontFamily: brush },
      },
      components,
    }),
    parchment: createTheme({
      palette: paperPalettes.parchment,
      shape: { borderRadius: 7 },
      typography: {
        fontFamily: sans,
        h1: { fontFamily: paperSerif }, h2: { fontFamily: paperSerif }, h3: { fontFamily: paperSerif },
        h4: { fontFamily: paperSerif }, h5: { fontFamily: paperSerif }, h6: { fontFamily: paperSerif },
      },
      components,
    }),
  };
}
