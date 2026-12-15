import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { replayArchive } from './replay.mjs';

const root = '/opt/visualizer-loop';
const workspace = `${root}/candidate`;
const proof = `${root}/proof`;
const store = `${root}/state`;
const exchange = `${root}/exchange`;
const sources = `${workspace}/dispatch-artifacts/ci`;
const node = `${root}/node/bin/node`;
const policyFile = `${exchange}/policy.json`;
const flags = ['--experimental-strip-types', '--experimental-loader', './src/tools/backlog/resolve-ts-hook.ts'];
const actor = 'operator';
const gates = {
  lint: ['node_modules/eslint/bin/eslint.js'],
  typecheck: ['node_modules/typescript/bin/tsc', '--noEmit', '--incremental', 'false'],
  test: ['node_modules/jest/bin/jest.js', '--ci'],
  build: ['node_modules/next/dist/bin/next', 'build'],
};
const eventTypes = new Set(['item.create', 'activity.create', 'assignment.start', 'item.advance', 'artifact.invalidate']);
const [operation, stage, input] = process.argv.slice(2);
const sha = process.env.VISUALIZER_CANDIDATE;
const writeJson = (file, content) => writeFileSync(file, JSON.stringify(content), { mode: 0o600, flag: 'wx' });
const safeName = (value) => {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(value)) throw new Error('Invalid mailbox name');
  return value;
};

function program(executable, args) {
  const result = spawnSync(executable, args, {
    cwd: workspace, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    env: { PATH: `${root}/node/bin:/usr/bin:/bin`, NODE_ENV: 'test', HOME: `${root}/home`, LANG: 'C.UTF-8', GIT_NO_REPLACE_OBJECTS: '1' },
  });
  return { stdout: result.stdout ?? '', stderr: result.stderr ?? '', status: result.status ?? 255 };
}

function archivedProgram(name, args, key) {
  const result = program(node, args);
  writeJson(`${exchange}/${key}.json`, result);
  if (result.status !== 0) throw new Error(`${name} exits ${result.status}; inspect encrypted checkpoint`);
  return result.stdout;
}

function loop(args, key, compact = true) {
  const argv = [...flags, 'src/tools/agnostic-loop/cli.ts', ...args, '--state', store, '--actor', actor];
  if (!compact) return archivedProgram(args[0], argv, key);
  const reply = program(node, argv);
  writeJson(`${exchange}/${key}.json`, reply.status === 0 ? { status: 0, command: args[0] } : reply);
  if (reply.status !== 0) throw new Error(`${args[0]} rejected a historical receipt; inspect encrypted checkpoint`);
  return JSON.parse(reply.stdout).result;
}

function checkCandidate() {
  const current = program('/usr/bin/git', ['rev-parse', 'HEAD']);
  const clean = program('/usr/bin/git', ['diff', '--quiet', 'HEAD', '--']);
  if (!/^[a-f0-9]{40}$/.test(sha ?? '') || current.status !== 0 || current.stdout.trim() !== sha || clean.status !== 0) {
    throw new Error('Candidate checkout does not match the clean pinned commit');
  }
}

function gitBytes(args, cwd = proof) {
  const result = spawnSync('/usr/bin/git', args, {
    cwd, encoding: 'buffer', maxBuffer: 16 * 1024 * 1024,
    env: { PATH: '/usr/bin:/bin', HOME: `${root}/home`, GIT_NO_REPLACE_OBJECTS: '1' },
  });
  if (result.status !== 0) throw new Error('Cannot read immutable product Git evidence');
  return result.stdout;
}

function mainProof(step, key) {
  if (stage !== 'terminal' || !/^[a-f0-9]{40}$/.test(step.baselineCommit ?? '')) throw new Error('Main proof requires the terminal stage and a full baseline commit');
  if (gitBytes(['rev-parse', 'HEAD']).toString('utf8').trim() !== sha) throw new Error('Main proof checkout is at a different commit');
  const itemId = safeName(step.item);
  const state = JSON.parse(readFileSync(`${store}/state.json`, 'utf8'));
  const item = state.items[itemId];
  const artifactId = safeName(step.finalArtifact);
  const artifact = state.artifacts[artifactId];
  const report = state.finalReports[artifactId];
  if (item?.status !== 'shipped' || !artifact?.acceptedHash || artifact.acceptedHash !== artifact.hash || state.activities[artifact.activity]?.item !== itemId || !report?.candidate?.files) {
    throw new Error('Main proof requires a shipped item and its accepted final candidate');
  }
  const exclusions = JSON.parse(readFileSync(policyFile, 'utf8')).candidateExclusions;
  const affectedPaths = item.affectedPaths.filter((name) => !exclusions.some((excluded) => name === excluded || name.startsWith(`${excluded}/`)));
  if (!affectedPaths.length || affectedPaths.some((name) => exclusions.some((excluded) => excluded.startsWith(`${name}/`)))) {
    throw new Error('Main proof needs explicit product paths disjoint from candidate exclusions');
  }
  const underOwnedPath = (file) => affectedPaths.some((name) => file === name || file.startsWith(`${name}/`));
  const baselineFiles = Object.create(null);
  const entries = gitBytes(['ls-tree', '-r', '-z', '--full-tree', step.baselineCommit, '--', ...affectedPaths.map((name) => `:(literal)${name}`)]).toString('utf8').split('\0').filter(Boolean);
  for (const entry of entries) {
    const match = /^100(?:644|755) blob ([a-f0-9]{40})\t([\s\S]+)$/.exec(entry);
    if (!match) throw new Error('Baseline proof contains a non-regular file');
    baselineFiles[match[2]] = createHash('sha256').update(gitBytes(['cat-file', 'blob', match[1]])).digest('hex');
  }
  const finalFiles = Object.fromEntries(Object.entries(report.candidate.files).filter(([file]) => underOwnedPath(file)));
  const evidence = `${exchange}/${key}-evidence.json`;
  writeJson(evidence, [{ item: { ...item, affectedPaths }, baselineFiles, finalFiles }]);
  archivedProgram('main-delivery.ts', [...flags, 'src/tools/agnostic-loop/main-delivery.ts', evidence, proof, 'origin/main'], key);
}

function initialize() {
  mkdirSync(sources, { recursive: true });
  const policy = {
    owner: actor, workspace,
    allowedActions: ['read', 'write', 'review', 'run', 'import'],
    candidateExclusions: ['.git', 'node_modules', '.next', '.agnostic-loop', 'dispatch-artifacts', 'next-env.d.ts', 'tsconfig.tsbuildinfo', 'coverage'],
    environmentKeys: ['PATH'], externalFiles: [],
    gates: Object.fromEntries(Object.entries(gates).map(([name, args]) => [name, {
      executable: node, args, resources: ['workspace'], testingEnvironment: 'linux',
    }])),
    concurrency: 4, deadline: Date.now() + 5 * 60 * 60 * 1000, maxAssignments: 70, commandTimeout: 20 * 60 * 1000,
  };
  writeJson(policyFile, policy);
  loop(['init', '--workspace', workspace, '--policy', policyFile], 'bootstrap');
}

function getState() {
  return JSON.parse(readFileSync(`${store}/state.json`, 'utf8'));
}

function excludedSource(relative) {
  if (!/^dispatch-artifacts\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(relative)) throw new Error('Source path must be in the fixed excluded artifact tree');
  const filename = path.join(workspace, relative);
  mkdirSync(path.dirname(filename), { recursive: true });
  if (realpathSync(path.dirname(filename)) !== path.dirname(filename)) throw new Error('Artifact parent path is a symlink');
  const existing = lstatSync(filename, { throwIfNoEntry: false });
  if (existing && !existing.isFile()) throw new Error('Artifact is not a regular file');
  return filename;
}

function relay(step, key) {
  if (stage !== 'replay') throw new Error('A source archive is allowed only in the replay stage');
  let counter = 0;
  const eventKey = () => `${key}-${counter++}`;
  replayArchive(step.archive, sha, {
    getState,
    apply(type, payload, id) {
      const name = eventKey();
      const filename = `${exchange}/${name}-event.json`;
      writeJson(filename, { id, actor, expectedRevision: getState().revision, type, payload });
      loop(['apply', filename], name, true);
    },
    result(type, payload, id) {
      const name = eventKey();
      const filename = `${exchange}/${name}-result.json`;
      const state = getState();
      const assignment = state.assignments[payload.assignment];
      writeJson(filename, { schemaVersion: 1, id, expectedRevision: state.revision, assignment: assignment.id, worker: assignment.worker,
        publicationToken: assignment.publicationToken, event: { type, payload }, usage: 'operator-attested' });
      loop(['result', filename], name, true);
    },
    place(relative, bytes) {
      const filename = excludedSource(relative);
      if (Object.values(getState().artifacts).some((artifact) => artifact.path === relative && artifact.acceptedHash)) {
        throw new Error('Historical receipt cannot overwrite accepted artifact bytes');
      }
      writeFileSync(filename, bytes, { mode: 0o600 });
    },
    publish(assignment, id, relative, hash) {
      const imported = loop(['import', safeName(assignment), safeName(id), excludedSource(relative)], eventKey(), true);
      if (imported.hash !== hash) throw new Error('Public import did not reproduce the archived artifact hash');
    },
    keepReceipt(archive) {
      writeJson(`${exchange}/${key}-historical-receipt.json`, archive);
    },
  });
}

function accept(batch) {
  if (batch.version !== 1 || batch.stage !== stage || batch.candidate !== sha || !Array.isArray(batch.operations) || batch.operations.length > 40) {
    throw new Error('Invalid batch metadata or operation count');
  }
  for (const [index, step] of batch.operations.entries()) {
    const key = `${safeName(stage)}-${index}`;
    if (step.op === 'relay') {
      relay(step, key);
    } else if (step.op === 'apply' || step.op === 'result') {
      const paperOwnerDisposition = stage === 'admit' && step.payload?.type === 'decision.record' &&
        step.payload.payload?.id === 'paper-browser-owner-approved' &&
        step.payload.payload?.activity === 'paper-modes-implementation';
      if (step.op === 'apply' && !eventTypes.has(step.payload?.type) && !paperOwnerDisposition) throw new Error('This event must use a bounded result or runner command');
      if (step.payload?.type === 'artifact.invalidate' && stage !== 'postdeploy-report-admit') throw new Error('Invalidate provisional testing only on admission of the post-deploy testing report');
      const file = `${exchange}/${key}-input.json`;
      writeJson(file, step.payload);
      loop([step.op, file], key);
    } else if (step.op === 'packet') {
      loop(['packet', safeName(step.assignment), `${exchange}/${key}-packet.json`], key);
    } else if (step.op === 'run' && Object.hasOwn(gates, step.gate)) {
      loop(['run', safeName(step.assignment), step.gate], key);
    } else if (step.op === 'source') {
      const file = step.path ? excludedSource(step.path) : path.join(sources, safeName(step.name));
      if (typeof step.base64 !== 'string' || !/^[a-zA-Z0-9+/]*={0,2}$/.test(step.base64)) throw new Error('Malformed source encoding');
      let flag = 'wx';
      if (step.replaceArtifact !== undefined) {
        const stored = getState();
        const previous = stored.artifacts[safeName(step.replaceArtifact)];
        const kind = previous && stored.activities[previous.activity]?.kind;
        const replacingTesting = stage === 'postdeploy-report' && kind === 'testing-phase';
        const replacingUnacceptedBrowser = stage === 'observe-revise-record' && kind === 'testing-observation' &&
          step.replaceArtifact === 'pre-browser-observation' && step.path === 'dispatch-artifacts/pedagogy/testing-observation.json';
        if (!(replacingTesting || replacingUnacceptedBrowser) || previous?.acceptedHash !== null || previous?.path !== step.path ||
            createHash('sha256').update(readFileSync(file)).digest('hex') !== previous.hash) {
          throw new Error('Only the designated unaccepted and unchanged testing source may be replaced');
        }
        flag = 'w';
      }
      writeFileSync(file, Buffer.from(step.base64, 'base64'), { mode: 0o600, flag });
    } else if (step.op === 'import') {
      const file = step.path ? excludedSource(step.path) : path.join(sources, safeName(step.source));
      loop(['import', safeName(step.assignment), safeName(step.artifact), file], key);
    } else if (step.op === 'check' && (step.phase === 'pre-release' || step.phase === 'post-deploy')) {
      archivedProgram('testing:check', [...flags, 'src/tools/agnostic-loop/testing-check.ts', store, safeName(step.item), '--phase', step.phase, '--repository', workspace, '--candidate', sha], key);
    } else if (step.op === 'delivery') {
      // The shell launcher fetches full origin/main history before delivery verification.
      if (stage !== 'delivery') throw new Error('Delivery proof is limited to the delivery stage');
      archivedProgram('delivery:check', ['src/tools/main-delivery-check.mjs', sha, '--testing-state', store, '--testing-item', safeName(step.item)], key);
    } else if (step.op === 'handoff') {
      archivedProgram('manual-handoff.ts', [...flags, 'src/tools/agnostic-loop/manual-handoff.ts', store, safeName(step.item)], key);
    } else if (step.op === 'main-proof') {
      mainProof(step, key);
    } else {
      throw new Error('Mailbox operation is outside the fixed operator interface');
    }
  }
}

checkCandidate();
if (operation === 'bootstrap') {
  initialize();
} else if (operation === 'accept') {
  safeName(stage);
  accept(JSON.parse(readFileSync(input, 'utf8')));
} else {
  throw new Error('Unknown controller operation');
}
checkCandidate();
