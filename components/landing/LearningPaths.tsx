import { useEffect, useId, useRef, useState } from 'react';
import { Box, Link, Typography } from '@mui/material';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import AltRouteRounded from '@mui/icons-material/AltRouteRounded';
import LanguageRounded from '@mui/icons-material/LanguageRounded';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';
import RocketLaunchOutlined from '@mui/icons-material/RocketLaunchOutlined';

const goals = [
  {
    label: 'Trace Python code',
    icon: AltRouteRounded,
    title: 'Predict what the code does',
    description: 'Follow a value as it changes, then use it to predict a branch and trace a loop.',
    steps: [
      ['Track a variable', '/languages/python?concept=variables'],
      ['Choose an if/else branch', '/languages/python?concept=ifelse'],
      ['Trace a for loop', '/languages/python?concept=forloops'],
    ],
  },
  {
    label: 'Follow a web request',
    icon: LanguageRounded,
    title: 'See what the browser receives',
    description: 'Follow a URL to a page, read the response status, and handle the data or error that comes back.',
    steps: [
      ['Follow a URL to a page', '/languages/html?concept=request'],
      ['Interpret an API status', '/skills/apis?concept=status'],
      ['Handle Fetch results and errors', '/languages/html?concept=fetch'],
    ],
  },
  {
    label: 'Query and summarize data',
    icon: TableChartOutlined,
    title: 'Turn records into an answer',
    description: 'Identify a record, predict which rows join, and see how a summary changes.',
    steps: [
      ['Identify a primary key', '/skills/databases?concept=primary-keys'],
      ['Predict an inner join', '/languages/sql?concept=inner-join'],
      ['Compare mean and median', '/skills/data-science?concept=summary'],
    ],
  },
  {
    label: 'Test and ship a change',
    icon: RocketLaunchOutlined,
    title: 'Follow a change into production',
    description: 'Check the expected behavior, follow a pull request, and verify what the live site serves.',
    steps: [
      ['Check expected behavior', '/skills/software-testing?concept=user-acceptance-testing'],
      ['Follow a branch and pull request', '/skills/github?concept=git'],
      ['Check what production serves', '/skills/deploying-a-website?concept=publish'],
    ],
  },
] as const;

const focusRing = { outline: '2px solid var(--accent-strong)', outlineOffset: '-3px' };

export default function LearningPaths({ hidden }: { hidden: boolean }) {
  const name = useId();
  const [selected, setSelected] = useState(0);
  const group = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    let frame = 0;
    const readRestoredChoice = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // History traversal can restore native form controls after the page renders.
        const checked = group.current?.querySelector<HTMLInputElement>('input:checked');
        const index = goals.findIndex(goal => goal.label === checked?.value);
        if (index >= 0) setSelected(index);
      });
    };
    readRestoredChoice();
    window.addEventListener('pageshow', readRestoredChoice);
    return () => {
      window.removeEventListener('pageshow', readRestoredChoice);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (hidden) return null;

  const goal = goals[selected];

  return (
    <Box component="section" aria-labelledby="learning-paths-title" sx={{ mt: 4, mb: 4 }}>
      <Typography id="learning-paths-title" component="h2" variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>
        Learning paths
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 2fr) minmax(0, 3fr)' }, gap: 2 }}>
        <Box component="fieldset" ref={group} aria-label="Learning goals" sx={{ m: 0, p: 0, border: 0, minInlineSize: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
          {goals.map(({ label, icon: Icon }, index) => (
            <Box component="label" key={label} sx={{
              display: 'grid', position: 'relative', minInlineSize: 0, cursor: 'pointer',
              '& input': { position: 'absolute', inset: 0, m: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' },
              '& input:checked + span': { borderColor: 'var(--accent-strong)', bgcolor: 'var(--accent-bg)' },
              '& input:checked + span .goal-indicator': { border: '5px solid var(--accent-strong)' },
              '& input:focus-visible + span': focusRing,
              '&:hover .goal-face': { borderColor: 'var(--accent-strong)' },
            }}>
              <input type="radio" name={name} value={label} checked={selected === index} onChange={() => setSelected(index)} onClick={() => setSelected(index)} />
              <Box component="span" className="goal-face" data-paper-surface sx={{
                display: 'grid', gridTemplateColumns: '1fr auto', alignContent: 'center', alignItems: 'center', gap: 0.75,
                minHeight: 86, minInlineSize: 0, p: { xs: 1.15, sm: 1.5 }, borderRadius: 2,
                border: '1px solid var(--line-strong)', bgcolor: 'var(--paper-raised)', color: 'var(--ink)',
              }}>
                <Icon sx={{ color: 'var(--accent-strong)', fontSize: 22 }} />
                <Box component="span" className="goal-indicator" aria-hidden sx={{ width: 15, height: 15, borderRadius: '50%', border: '1px solid var(--ink-soft)', boxSizing: 'border-box' }} />
                <Typography component="span" sx={{ gridColumn: '1 / -1', fontSize: '0.9rem', fontWeight: 650, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{label}</Typography>
              </Box>
            </Box>
          ))}
        </Box>

        <Box data-paper-surface sx={{ minInlineSize: 0, p: { xs: 1.5, sm: 2 }, borderRadius: 2.5, border: '1px solid var(--line)', bgcolor: 'var(--paper-raised)', color: 'var(--ink)' }}>
          <Box aria-live="polite" aria-atomic="true" sx={{ mb: 1.25 }}>
            <Typography component="h3" sx={{ fontSize: { xs: '1.16rem', sm: '1.28rem' }, lineHeight: 1.2, fontWeight: 750, textWrap: 'balance' }}>{goal.title}</Typography>
            <Typography variant="body2" sx={{ color: 'var(--ink-soft)', mt: 0.5 }}>{goal.description}</Typography>
          </Box>
          <Box component="ol" role="list" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 0.5 }}>
            {goal.steps.map(([label, href], index) => (
              <li key={href}>
                <Link href={href} underline="none" color="inherit" sx={{
                  display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', gap: 1,
                  minHeight: index === 0 ? 44 : 38, px: 1, py: 0.75, borderRadius: 1.5, fontSize: '0.9rem', overflowWrap: 'anywhere',
                  ...(index === 0 ? { bgcolor: 'var(--accent-strong)', color: 'var(--paper)', fontWeight: 700 } : { fontWeight: 550 }),
                  '&:hover': index === 0 ? { textDecoration: 'underline' } : { bgcolor: 'var(--paper-sunken)', textDecoration: 'underline' },
                  '&:focus-visible': index === 0 ? { ...focusRing, outlineColor: 'var(--paper)' } : focusRing,
                }}>
                  <Box component="span" aria-hidden sx={{ width: 19, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{index + 1}</Box>
                  <span>{index === 0 ? `Start: ${label}` : label}</span>
                  <ArrowForwardRounded sx={{ fontSize: 17, '&:dir(rtl)': { transform: 'scaleX(-1)' } }} />
                </Link>
              </li>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
