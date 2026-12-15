import { createHash } from 'node:crypto';

const standardKinds = ['scope', 'criteria', 'design', 'plan', 'test-design', 'test-support', 'implementation'];
const permittedAdvances = new Set(['scoped', 'criteria-accepted', 'design-accepted', 'ready-to-build']);
const decisions = new Set(['assignment.finish', 'review.record', 'transcription.verify']);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

export const historicalStateHash = '4ab60f29b3cd4121438e7b53dd4e15f35e8b1ba28f04107d8a66ea1d4725ecd3';
export const historicalRevision = 93;
export const ownerRepairPaths = [
  'public/fonts/RecMonoCasual-Regular-1.085.ttf',
  'public/fonts/Recursive-OFL.txt',
  'components/common/PythonCodeSnippet.tsx',
  'dispatch-artifacts/paper-modes/implementation-owner.md',
];
export const historicalImplementation = {
  id: 'implementation-v2',
  hash: '99a7983c7eba27fde95393413117b4882447b68fbe736bfe5425b9e682847d79',
  commit: 'c4038a7f4f4b53f0bb05a94a11ddfdd4b84e1b58',
  activity: 'paper-modes-implementation',
  reviews: [
    { id: '6e9bd15a-fe0f-4617-be05-01f0e0c71250', artifact: 'implementation', hash: 'ee7c5bbfc0ab37bdc808e2b9e91d44593fca9765c225fc94c5e211596f30c249' },
    { id: '23f2052d-ad5b-414b-814a-23403309a791', artifact: 'implementation-v2', hash: '99a7983c7eba27fde95393413117b4882447b68fbe736bfe5425b9e682847d79' },
  ],
};

export function validateOwnerNeededArchive(archive, candidate) {
  assert(archive?.schemaVersion === 1 && archive.candidate === candidate && /^[a-f0-9]{40}$/.test(candidate ?? ''), 'Archive candidate mismatch');
  assert(archive.sourceStateHash === historicalStateHash && archive.sourceRevision === historicalRevision, 'Unexpected original Windows ledger');
  assert(sha256(JSON.stringify(archive.events)) === 'da632c1fc55916ee37057cb2305dd3452a84ac421a1b2a84c2e745f1096f9dc7', 'Historical events do not match the reviewed ledger');
  assert(sha256(JSON.stringify(archive.historicalItem)) === '2cba50b667ff003d98c8fe2de5b6db47fc910554e8c020e282d6244297b8dff7', 'Historical item proposal does not match the reviewed ledger');
  const expectedItem = { ...archive.historicalItem, affectedPaths: [...archive.historicalItem.affectedPaths, ...ownerRepairPaths] };
  assert(JSON.stringify(archive.item) === JSON.stringify(expectedItem), 'Replay scope extends beyond the approved font and Python startup repair paths');
  assert(JSON.stringify(archive.historicalImplementation) === JSON.stringify(historicalImplementation), 'Historical implementation disposition mismatch');
  assert(JSON.stringify(Object.keys(archive.acceptances).sort()) === JSON.stringify(standardKinds.filter(kind => kind !== 'implementation').sort()), 'Only previously accepted source activities may carry acceptance');
}

export function hasImplementationAcceptance(events, artifact) {
  if (events.some(event => event.type === 'review.record' && event.payload.artifact === artifact.id &&
    event.payload.hash === artifact.hash && event.payload.verdict === 'clean')) return true;
  const authorization = events.find(event => event.type === 'decision.record' &&
    event.payload.disposition === 'bounded-acceptance' && event.payload.resultingArtifact === artifact.id &&
    event.payload.patch?.expectedHash === artifact.hash);
  if (!authorization) return false;
  const physicalCheck = events.find(event => event.type === 'transcription.verify' &&
    event.payload.decision === authorization.payload.id && event.payload.hash === artifact.hash &&
    event.payload.pass === true && event.payload.semanticFidelity === true);
  if (!physicalCheck) return false;
  const verifier = physicalCheck.payload.assignment;
  return events.some(event => event.type === 'assignment.start' && event.payload.id === verifier && event.payload.role === 'transcriber') &&
    events.some(event => event.type === 'assignment.finish' && event.payload.assignment === verifier);
}

export function replayArchive(archive, candidate, { getState, apply, result, place, publish, keepReceipt }) {
  const reviewedKinds = standardKinds;
  validateOwnerNeededArchive(archive, candidate);
  assert(Array.isArray(archive.events) && archive.events.length <= 140 && Number.isSafeInteger(archive.sourceRevision), 'Invalid or oversized historical event sequence');
  assert(getState().revision === 0, 'Source receipts must be applied to a fresh Linux ledger');
  assert(!archive.item?.dependencies?.length && !Object.hasOwn(archive.item ?? {}, 'status'), 'Archive must identify one independent item without mutable status');
  const activities = new Map();
  const assignments = new Map();
  const artifactIds = new Set();
  let previousRevision = -1;

  for (const event of archive.events) {
    assert(Number.isSafeInteger(event.expectedRevision) && event.expectedRevision > previousRevision && event.expectedRevision < archive.sourceRevision, 'Archived event sequence is invalid');
    assert(typeof event.id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,129}$/.test(event.id), 'Invalid original event ID');
    previousRevision = event.expectedRevision;
    const payload = event.payload;
    switch (event.type) {
      case 'activity.create':
        assert(payload.item === archive.item.id && reviewedKinds.includes(payload.kind) && !activities.has(payload.id), 'Archived activity is outside the item or source stages');
        activities.set(payload.id, payload.kind);
        break;
      case 'assignment.start':
        assert(payload.item === archive.item.id && activities.has(payload.activity) && !assignments.has(payload.id), 'Archived assignment is outside the item');
        assignments.set(payload.id, payload);
        break;
      case 'artifact.submit': {
        const artifact = payload.artifact;
        const owner = assignments.get(payload.assignment);
        const encoded = archive.artifactBlobs?.[artifact.id];
        assert(owner?.activity === artifact.activity && owner.writePaths.includes(artifact.path) && !artifactIds.has(artifact.id), 'Archived artifact has no original owning assignment');
        assert(typeof encoded === 'string' && sha256(Buffer.from(encoded, 'base64')) === artifact.hash, 'Archive blob does not match its actual submission receipt');
        artifactIds.add(artifact.id);
        break;
      }
      case 'review.record':
        assert(assignments.get(payload.assignment)?.role === 'checker' && artifactIds.has(payload.artifact), 'Archived receipt lacks the original checker or submission');
        break;
      case 'decision.record':
        assert(activities.has(payload.activity) && artifactIds.has(payload.originalArtifact) && artifactIds.has(payload.resultingArtifact), 'Archived disposition lacks its original and resulting submissions');
        break;
      case 'transcription.verify':
        assert(assignments.get(payload.assignment)?.role === 'transcriber', 'Archived transcription lacks its actual transcriber');
        break;
      case 'assignment.cancel':
      case 'assignment.reconcile':
      case 'assignment.finish':
        assert(assignments.has(payload.assignment), 'Archived finish lacks its assignment');
        break;
      case 'item.advance':
        assert(payload.item === archive.item.id && permittedAdvances.has(payload.status) && !payload.evidence.length, 'Cannot replay Windows gates or post-implementation advancement');
        break;
      case 'item.configure':
        assert(payload.item === archive.item.id && artifactIds.has(payload.scopeArtifact) && artifactIds.has(payload.criteriaArtifact), 'Archived configuration does not identify its reviewed decision bodies');
        break;
      default:
        throw new Error('Archive contains an unauthorized event type');
    }
  }

  assert(activities.size === reviewedKinds.length && reviewedKinds.every((kind) => [...activities.values()].includes(kind)), 'Archive lacks a source activity');
  const implementation = historicalImplementation;
  assert(artifactIds.has(implementation.id), 'Archive lacks the original unaccepted implementation artifact');
  const implementationBody = Buffer.from(archive.artifactBlobs[implementation.id], 'base64').toString('utf8');
  assert(implementationBody.includes(implementation.commit) && !hasImplementationAcceptance(archive.events, implementation), 'Historical implementation must remain bound to its old rejected commit');

  keepReceipt(archive);
  apply('item.create', { ...archive.item, requiredGates: ['lint', 'build', 'typecheck', 'test'] }, `archive-item-${archive.sourceStateHash.slice(0, 20)}`);
  for (const event of archive.events) {
    // The reviewed scope/requirements are carried in item.create. The Windows
    // owner-grant event remains historical and is kept verbatim in the receipt.
    if (event.type === 'item.configure') continue;
    const id = `archive-${event.id}`;
    if (event.type === 'assignment.start') {
      const deadline = Math.min(Date.now() + 30 * 60 * 1000, getState().policy.deadline);
      apply(event.type, { ...event.payload, deadline }, id);
    } else if (event.type === 'artifact.submit') {
      const artifact = event.payload.artifact;
      place(artifact.path, Buffer.from(archive.artifactBlobs[artifact.id], 'base64'));
      publish(event.payload.assignment, artifact.id, artifact.path, artifact.hash);
    } else if (decisions.has(event.type)) {
      result(event.type, event.payload, id);
    } else {
      apply(event.type, event.payload, id);
    }
  }
  const state = getState();
  assert(state.items[archive.item.id].status === 'ready-to-build' && !Object.keys(state.evidence).length, 'Source relay must end at ready-to-build without runner evidence');
  for (const kind of reviewedKinds.filter(kind => kind !== 'implementation')) {
    const expected = archive.acceptances[kind];
    const actual = state.artifacts[expected.id];
    const activity = state.activities[actual?.activity];
    assert(actual?.acceptedHash === expected.hash && actual.hash === expected.hash && activity?.status === 'accepted' && activity.kind === kind, `Linux did not accept the exact historical ${kind} receipt`);
  }
  const replayed = state.activities[implementation.activity];
  assert(replayed?.status === 'owner-needed' && replayed.rounds === 2 && replayed.reviews.length === 2, 'Implementation must retain exactly two exhausted historical reviews');
  for (const [index, expected] of implementation.reviews.entries()) {
    const review = replayed.reviews[index];
    const artifact = state.artifacts[expected.artifact];
    assert(review.artifact === expected.artifact && review.hash === expected.hash && review.verdict === 'defective' &&
      artifact?.hash === expected.hash && artifact.acceptedHash === null, 'Historical implementation review or acceptance diverged during replay');
  }
}
