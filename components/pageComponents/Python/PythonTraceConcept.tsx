'use client';

import Reading, { PracticeGuide, type Note } from '@/components/instruction/Reading';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ConceptWrapper from '@/components/common/ConceptWrapper';
import Section from '@/components/common/Section';
import ExecutionPath from './ExecutionPath';
import s from '../Visuals.module.css';
import type { PythonTrace } from './traces/types';

const panel = {
  bgcolor: 'var(--paper-raised)',
  border: '1px solid var(--line)',
  borderRadius: 2,
  p: { xs: 1.5, sm: 2.25 },
  minWidth: 0,
};

export default function PythonTraceConcept({ trace, note }: { trace: PythonTrace; note: Note }) {
  const [current, setCurrent] = useState(0);
  const steps = trace.steps;
  const step = steps[current];
  const previous = new Map(steps[current-1]?.state);

  return (
    <ConceptWrapper title={trace.title} description={trace.description}>
      <Section title="Step Through the Example" fragmentId="interactive-example">
        <Reading note={note} />
        <Typography variant="body2" sx={{ color: 'var(--ink-soft)', mt: 1, mb: 2 }}>
          Use Next Step to see which code runs, how values change, and what Python prints.
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 2fr)' },
            alignItems: 'start',
            gap: 2,
          }}
        >
          <Box sx={panel}>
            <Typography component="h3" variant="subtitle1" fontWeight={700}>Python Code</Typography>
            <Box
              component="pre"
              aria-label="Python code"
              sx={{
                bgcolor: 'var(--code-bg)',
                color: 'var(--code-fg)',
                borderRadius: 1,
                fontSize: '0.875rem',
                lineHeight: 1.65,
                overflowX: 'auto',
                my: 1,
                py: 0.75,
              }}
            >
              <code>
                {trace.code.split('\n').map((line, index) => {
                  const active = index + 1 === step.line;
                  return (
                    <Box
                      component="span"
                      key={index}
                      aria-current={active ? 'step' : undefined}
                      sx={{
                        display: 'block',
                        minWidth: 'max-content',
                        px: 1,
                        borderInlineStart: `4px solid ${active ? 'var(--accent)' : 'transparent'}`,
                        bgcolor: active ? 'var(--accent-bg)' : undefined,
                        color: active ? 'var(--ink)' : undefined,
                      }}
                    >
                      <Box component="span" aria-hidden="true" sx={{ opacity: 0.85, display: 'inline-block', width: '3ch', userSelect: 'none' }}>
                        {index + 1}
                      </Box>
                      {line || ' '}
                    </Box>
                  );
                })}
              </code>
            </Box>
            <ExecutionPath trace={trace} current={current} onPick={setCurrent}/>
          </Box>

          <Stack spacing={2} component="section" aria-label="Current step">
            <Box sx={panel}>
              <Box aria-live="polite" aria-atomic="true">
                <Typography variant="overline" sx={{ color: 'var(--ink-soft)' }}>
                  Step {current + 1} of {steps.length}
                </Typography>
                <Typography component="h3" variant="h6" data-no-permalink sx={{ mb: 0.75 }}>{step.title}</Typography>
                <Typography variant="body2">{step.explanation}</Typography>
              </Box>
              <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 2 }}>
                <Button variant="outlined" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
                  Previous Step
                </Button>
                <Button variant="contained" disabled={current >= steps.length - 1} onClick={() => setCurrent(current + 1)}>
                  Next Step
                </Button>
                <Button disabled={current === 0} onClick={() => setCurrent(0)}>Reset</Button>
              </Stack>
            </Box>

            <Box sx={panel}>
              <Typography component="h3" variant="subtitle1" fontWeight={700}>State at This Step</Typography>
              <Box component="dl" sx={{ m: 0, mt: 0.75, display: 'grid', gap: 0.8 }}>
                {step.state.map(([label, value]) => (
                  <Box key={label} className={s.delta}>
                    <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
                    <Box component="dd" sx={{ m: 0, mt: 0.25, overflowWrap: 'anywhere' }}>{previous.has(label) && previous.get(label)!==value
                      ? <><del>{previous.get(label)}</del> → <ins><code>{value}</code></ins></>
                      : <code>{value}</code>}</Box>
                  </Box>
                ))}
              </Box>
              <Typography component="h3" variant="subtitle1" fontWeight={700} sx={{ mt: 2 }}>Terminal Output</Typography>
              {step.output ? (
                <Box
                  component="pre"
                  aria-label="Terminal output"
                  sx={{ bgcolor: 'var(--code-bg)', color: 'var(--code-fg)', px: 1, py: 0.75, borderRadius: 1, mb: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                >
                  {step.output}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">Nothing printed yet.</Typography>
              )}
            </Box>
          </Stack>
        </Box>
      </Section>

      <Section title="Try It Yourself" fragmentId="try-it-yourself">
        <PracticeGuide note={note} />
        <Typography variant="body2" sx={{ mb: 1 }}>{trace.challenge.question}</Typography>
        <Box component="details" sx={panel}>
          <Box component="summary" sx={{ cursor: 'pointer', fontWeight: 700, color: 'var(--accent-strong)' }}>Reveal the Answer</Box>
          <Typography variant="body2" sx={{ mt: 1 }}>{trace.challenge.answer}</Typography>
        </Box>
      </Section>
    </ConceptWrapper>
  );
}
