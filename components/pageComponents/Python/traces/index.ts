import { advancedTraces } from './advancedTraces';
import { earlyTraces } from './earlyTraces';
import { projectTraces } from './projectTraces';

export const pythonTraces = new Map(Object.entries({
  ...projectTraces,
  ...earlyTraces,
  ...advancedTraces,
}));
