'use client';

import { useId, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Inline } from './Reading';
import { lessonExtensions } from './lessonExtensions';
import { transferCases, type TransferCase } from './transferCases';

const panel = {
  color: 'var(--ink)',
  bgcolor: 'var(--paper-raised)',
  border: '1px solid var(--line)',
  borderRadius: 2,
  paddingBlock: { xs: 1.25, sm: 1.75 },
  paddingInline: { xs: 1.5, sm: 2.25 },
  marginBlock: 2.5,
  minInlineSize: 0,
  overflowWrap: 'anywhere',
};

const disclosure = {
  '& > summary': {
    color: 'var(--ink)',
    cursor: 'pointer',
    fontWeight: 650,
    paddingBlock: 0.5,
  },
  '& > summary:focus-visible': { outline: '2px solid var(--info)', outlineOffset: 3 },
};

const actions = {
  justifyContent: 'start',
  textAlign: 'start',
  maxInlineSize: '100%',
  minBlockSize: 40,
  whiteSpace: 'normal',
  textTransform: 'none',
  '&:focus-visible': { outline: '2px solid var(--info)', outlineOffset: 3 },
};

function Evidence({ steps }: { steps: readonly string[] }) {
  return (
    <Box component="ol" sx={{ marginBlock: 0.5, paddingInlineStart: '1.5rem', '& > li + li': { marginBlockStart: 0.5 } }}>
      {steps.map(step => <li key={step}><Inline text={step} /></li>)}
    </Box>
  );
}

function TransferExercise({ exercise }: { exercise: TransferCase }) {
  const groupId = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState<number | null>(null);
  const choice = checked === null ? undefined : exercise.choices[checked];

  function select(index: number) {
    setSelected(index);
    setChecked(null);
  }

  function retry() {
    setSelected(null);
    setChecked(null);
  }

  return (
    <Box sx={{ display: 'grid', gap: 1.5, minInlineSize: 0, paddingBlockStart: 1 }}>
      <Typography>{exercise.outcome}</Typography>
      <Typography><strong>Worked example.</strong> <Inline text={exercise.worked} /></Typography>
      <Box component="pre" sx={{
        margin: 0, paddingBlock: 1.25, paddingInline: 1.5,
        bgcolor: 'var(--code-bg)', color: 'var(--code-fg)', borderRadius: 1,
        whiteSpace: 'pre-wrap', fontSize: '0.875rem', overflowWrap: 'anywhere',
      }}>{exercise.input}</Box>

      <Box component="fieldset" sx={{ display: 'grid', gap: 0.5, border: 0, margin: 0, padding: 0, minInlineSize: 0 }}>
        <Typography component="legend" fontWeight={700} sx={{ padding: 0, marginBlockEnd: 0.5 }}>
          {exercise.question}
        </Typography>
        {exercise.choices.map(({ label }, index) => (
          <Box component="label" key={label} sx={{
            display: 'grid', gridTemplateColumns: 'max-content minmax(0, 1fr)', alignItems: 'baseline',
            gap: 1, paddingBlock: 0.5, minBlockSize: 36, cursor: 'pointer',
            '&:focus-within': { outline: '2px solid var(--info)', outlineOffset: 2 },
          }}>
            <Box component="input" type="radio" name={groupId} checked={selected === index}
              onChange={() => select(index)}
              sx={{ margin: 0, inlineSize: '1rem', blockSize: '1rem', accentColor: 'var(--info)' }}
            />
            <span>{label}</span>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
        <Button type="button" variant="contained" disabled={selected === null} onClick={() => setChecked(selected)} sx={actions}>
          Check prediction
        </Button>
        <Button type="button" onClick={retry} sx={actions}>Retry</Button>
      </Box>
      <Box role="status" aria-atomic="true" sx={{ fontWeight: 650 }}>
        {choice && (checked === exercise.correct ? 'Correct' : 'Not quite')}
      </Box>
      {choice && (
        <Box component="section" aria-label="Prediction explanation" sx={{ display: 'grid', gap: 0.5 }}>
          <Typography><Inline text={choice.feedback} /></Typography>
          {exercise.evidence && <Evidence steps={exercise.evidence} />}
        </Box>
      )}
      <Box component="details" sx={disclosure}>
        <summary>Try a different case</summary>
        <Typography sx={{ marginBlock: 1 }}><Inline text={exercise.stretch} /></Typography>
        <Box component="details" sx={disclosure}>
          <summary>Show the reference explanation</summary>
          <Typography sx={{ marginBlock: 0.5 }}><Inline text={exercise.solution} /></Typography>
        </Box>
      </Box>
    </Box>
  );
}

function PracticeDisclosure({ route, exercise }: { route: string; exercise: TransferCase }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Box component="details" sx={{ ...panel, ...disclosure }}
      onToggle={event => setExpanded(event.currentTarget.open)}
      data-route-practice-key={route} data-no-permalink="">
      <summary onClick={event => setExpanded(!event.currentTarget.closest('details')?.open)}>
        Practice a new case · {exercise.title}
      </summary>
      <div hidden={!expanded}><TransferExercise exercise={exercise} /></div>
    </Box>
  );
}

export function TopicPractice({ route, concept }: { route: string; concept?: string }) {
  const exercise = transferCases[route];
  return exercise ? <PracticeDisclosure key={`${route}:${concept ?? ''}`} route={route} exercise={exercise} /> : null;
}

export function LessonComparison({ topic, concept }: { topic: string; concept: string }) {
  const caseKey = `${topic}:${concept}`;
  const example = lessonExtensions[caseKey];
  if (!example) return null;
  return (
    <Box component="details" key={caseKey} sx={{ ...panel, ...disclosure }}
      data-lesson-practice-key={caseKey} data-no-permalink="">
      <summary>Predict what changes</summary>
      <Box sx={{ display: 'grid', gap: 1.5, marginBlockStart: 1, minInlineSize: 0 }}>
        <Box component="section" aria-label="Worked sequence" data-lesson-worked-sequence="">
          <Typography><strong>In the example.</strong> <Inline text={example.landmark} /></Typography>
          <Typography sx={{ marginBlockStart: 0.5 }}><strong>Starting point.</strong> <Inline text={example.starting} /></Typography>
          <Evidence steps={example.workedEvidence} />
        </Box>
        <Box component="section" aria-label="Changed case">
          <Typography><strong>Change one thing.</strong> <Inline text={example.change} /></Typography>
          <Typography sx={{ marginBlockStart: 0.5 }}><Inline text={example.prediction} /></Typography>
          <Box component="details" sx={{ ...disclosure, marginBlockStart: 0.5 }}>
            <summary>Show the changed-case explanation</summary>
            <Box data-lesson-changed-sequence=""><Evidence steps={example.evidence} /></Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
