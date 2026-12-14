import { Box, Link, Typography } from '@mui/material';
import { conceptIndex } from './conceptIndex';

const paths = [
  {
    title: 'Get comfortable reading code',
    outcome: 'Track a value, predict a branch, then follow several loop iterations.',
    steps: [
      ['Track a Python variable', 'python', 'variables'],
      ['Choose an if/else branch', 'python', 'ifelse'],
      ['Trace a Python for loop', 'python', 'forloops'],
    ],
  },
  {
    title: 'Follow a browser request',
    outcome: 'Connect a URL, an HTTP status, and the page a visitor sees.',
    steps: [
      ['Follow a URL to a page', 'web-development', 'request'],
      ['Interpret an API response', 'apis', 'status'],
      ['Trace publishing a page', 'web-development', 'publish', '/skills/deploying-a-website'],
    ],
  },
  {
    title: 'Work from records to a result',
    outcome: 'Identify what a key represents, join rows, and interpret a summary.',
    steps: [
      ['Identify a primary key', 'databases', 'primary-keys'],
      ['Predict an inner join', 'sql', 'inner-join'],
      ['Compare mean and median', 'data-science', 'summary'],
    ],
  },
  {
    title: 'Review a change before release',
    outcome: 'Check expected behavior, share the change, and verify the release you can see.',
    steps: [
      ['Check expected behavior', 'software-testing', 'user-acceptance-testing'],
      ['Follow a branch and pull request', 'web-development', 'git', '/skills/github'],
      ['Check what production serves', 'web-development', 'publish', '/skills/deploying-a-website'],
    ],
  },
] as const;

export default function LearningPaths() {
  return (
    <Box component="section" aria-labelledby="learning-paths-title" sx={{ mt: 3, mb: 4 }}>
      <Typography id="learning-paths-title" component="h2" variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>
        Start with a goal
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 1.5 }}>
        {paths.map(({ title, outcome, steps }) => (
          <Box key={title} sx={{ p: 2, border: '1px solid var(--line)', borderBlockStart: '3px solid var(--info)', borderRadius: 2, bgcolor: 'var(--paper-raised)', minInlineSize: 0, overflowWrap: 'anywhere' }}>
            <Typography component="h3" fontWeight={700}>{title}</Typography>
            <Typography variant="body2" sx={{ color: 'var(--ink-soft)', mt: 0.5 }}>{outcome}</Typography>
            <Box component="ol" sx={{ mt: 1, mb: 0, paddingInlineStart: 2.5, listStyleType: 'decimal', '& li + li': { mt: 0.75 } }}>
              {steps.map(([label, topic, concept, alias]) => {
                const entry = conceptIndex.find(item => item.topicId === topic && item.value === concept);
                if (!entry) return null;
                const href = alias ? alias + '?concept=' + encodeURIComponent(entry.value) : entry.url;
                return <li key={label}><Link href={href} color="inherit" underline="always">{label}</Link></li>;
              })}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
