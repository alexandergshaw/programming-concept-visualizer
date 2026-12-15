import { readFileSync } from 'node:fs';
import { captureCandidate } from '/opt/visualizer-loop/candidate/src/tools/agnostic-loop/candidate.ts';
import { canonical } from '/opt/visualizer-loop/candidate/src/tools/agnostic-loop/json.ts';
import { validatePolicy } from '/opt/visualizer-loop/candidate/src/tools/agnostic-loop/validation.ts';

const [statePath, policyPath] = process.argv.slice(2);
const state = JSON.parse(readFileSync(statePath, 'utf8'));
const policy = validatePolicy(JSON.parse(readFileSync(policyPath, 'utf8')));
if (canonical(state.policy) !== canonical(policy)) throw new Error('Restored policy does not match the accepted state');
process.stdout.write((await captureCandidate(policy)).digest);
