import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = '/opt/visualizer-loop';
const candidate = `${root}/candidate`;
const store = `${root}/state`;
const incoming = `${root}/rehydration`;
const node = `${root}/node/bin/node`;
const source = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const gitSha = v => /^[a-f0-9]{40}$/.test(v ?? '');
const sha256 = v => /^[a-f0-9]{64}$/.test(v ?? '');
const require = (test, label) => { if (!test) throw new Error(`Restore rejected: ${label}`); };
const env = { PATH: `${root}/node/bin:/usr/bin:/bin`, NODE_ENV: 'test', HOME: `${root}/home`, LANG: 'C.UTF-8', GIT_NO_REPLACE_OBJECTS: '1' };

function run(executable, args) {
  const out = spawnSync(executable, args, { cwd: candidate, env, encoding: 'utf8', maxBuffer: 12 * 1024 * 1024 });
  if (out.status !== 0) throw new Error(`${path.basename(executable)} could not validate the restored checkpoint`);
  return out.stdout;
}

require(source.kind === 'compact-rehydration' && source.version === 1 &&
  gitSha(source.candidate) && source.candidate === process.env.VISUALIZER_CANDIDATE &&
  sha256(source.archiveSha256) && sha256(source.stateSha256) && sha256(source.candidateDigest) &&
  Number.isSafeInteger(source.revision) && typeof source.archiveBase64 === 'string', 'checkpoint envelope');
const blank = JSON.parse(readFileSync(`${store}/state.json`, 'utf8'));
require(blank.revision === 0 && Object.keys(blank.items).length === 0, 'runner store is not fresh');
require(run('/usr/bin/git', ['rev-parse', 'HEAD']).trim() === source.candidate, 'Git checkout mismatch');
run('/usr/bin/git', ['diff', '--quiet', 'HEAD', '--']);

const archive = Buffer.from(source.archiveBase64, 'base64');
require(archive.length <= 16 * 1024 * 1024 && hash(archive) === source.archiveSha256, 'authenticated archive bytes');
mkdirSync(incoming, { mode: 0o700 });
const archiveFile = `${incoming}/prior.tar.gz`;
writeFileSync(archiveFile, archive, { mode: 0o600, flag: 'wx' });
const names = run('/usr/bin/tar', ['-tzf', archiveFile]).trim().split('\n');
const allowed = /^(?:state\/(?:state\.json|blobs\/[a-f0-9]{64})?|state\/blobs\/|candidate\/dispatch-artifacts\/(?:[a-zA-Z0-9_-]+\/?(?:\/[a-zA-Z0-9._-]+)?)?|exchange\/policy\.json)$/;
require(new Set(names).size === names.length && names.includes('state/state.json') && names.includes('exchange/policy.json') &&
  names.every(name => allowed.test(name) && !name.split('/').some(part => part === '..' || part === '.')), 'archive entry paths');
const entries = run('/usr/bin/tar', ['-tvzf', archiveFile]).trim().split('\n');
require(entries.length === names.length && entries.every(line => /^[-d]/.test(line)), 'archive entry types');
run('/usr/bin/tar', ['-xzf', archiveFile, '-C', incoming, '--no-same-owner', '--no-same-permissions']);

const restoredState = readFileSync(`${incoming}/state/state.json`);
require(hash(restoredState) === source.stateSha256, 'restored state SHA-256');
const old = JSON.parse(restoredState);
require(old.revision === source.revision && old.policy.workspace === candidate && Date.now() < old.policy.deadline &&
  old.items['landing-learning-paths']?.status === 'ready-to-build' &&
  Object.values(old.operations).every(op => op.status === 'terminated' && op.reconciled), 'restored revision, bounds and runner quiescence');
const current = run(node, ['--experimental-strip-types', '--experimental-loader', './src/tools/backlog/resolve-ts-hook.ts',
  process.argv[3], `${incoming}/state/state.json`, `${incoming}/exchange/policy.json`]).trim();
require(current === source.candidateDigest && Object.values(old.evidence).every(e => e.candidate.digest === current),
  'new runner runtime, policy, and candidate digests do not match original execution');
for (const proof of Object.values(old.evidence)) {
  const name = path.basename(proof.outputPath);
  require(sha256(name) && hash(readFileSync(`${incoming}/state/blobs/${name}`)) === name, 'retained raw trusted gate output');
}

renameSync(store, `${incoming}/empty-state`);
renameSync(`${incoming}/state`, store);
renameSync(`${candidate}/dispatch-artifacts`, `${incoming}/empty-artifact-directory`);
renameSync(`${incoming}/candidate/dispatch-artifacts`, `${candidate}/dispatch-artifacts`);
writeFileSync(`${root}/exchange/policy.json`, readFileSync(`${incoming}/exchange/policy.json`));
writeFileSync(`${root}/exchange/restore-receipt.json`, JSON.stringify({
  candidate: source.candidate, candidateDigest: current, stateSha256: source.stateSha256,
  sourceRun: source.sourceRun, sourceRevision: source.revision, currentRun: process.env.GITHUB_RUN_ID,
  originalGateIds: Object.keys(old.evidence), retained: 'authentic original Linux observations and audit state',
}));
