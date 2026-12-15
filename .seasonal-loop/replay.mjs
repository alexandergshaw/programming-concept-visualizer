import { createHash } from 'node:crypto';

const standardKinds = ['scope', 'criteria', 'design', 'plan', 'test-design', 'test-support', 'design-support', 'implementation'];
const repairKind = 'implementation-remediation';
const permittedAdvances = new Set(['scoped', 'criteria-accepted', 'design-accepted', 'ready-to-build']);
const decisions = new Set(['assignment.finish', 'review.record', 'transcription.verify']);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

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
  const reviewedKinds = archive.acceptances?.[repairKind] ? [...standardKinds, repairKind] : standardKinds;
  assert(archive?.schemaVersion === 1 && archive.candidate === candidate && /^[a-f0-9]{64}$/.test(archive.sourceStateHash ?? ''), 'Archive candidate or origin digest mismatch');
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
      case 'assignment.finish':
        assert(assignments.has(payload.assignment), 'Archived finish lacks its assignment');
        break;
      case 'item.advance':
        assert(payload.item === archive.item.id && permittedAdvances.has(payload.status) && !payload.evidence.length, 'Cannot replay Windows gates or post-implementation advancement');
        break;
      case 'artifact.invalidate':
        assert(payload.artifact === 'seasonal-clearance' && artifactIds.has(payload.artifact), 'Archived invalidation must refer to the original compact evidence remediation');
        break;
      case 'item.configure':
        assert(payload.item === archive.item.id && artifactIds.has(payload.scopeArtifact) && artifactIds.has(payload.criteriaArtifact), 'Archived configuration does not identify its reviewed decision bodies');
        break;
      default:
        throw new Error('Archive contains an unauthorized event type');
    }
  }

  assert(activities.size === reviewedKinds.length && reviewedKinds.every((kind) => [...activities.values()].includes(kind)), 'Archive lacks a source activity');
  const implementation = archive.acceptances?.[repairKind] ?? archive.acceptances?.implementation;
  assert(artifactIds.has(implementation?.id), 'Archive lacks the accepted implementation artifact');
  const implementationBody = Buffer.from(archive.artifactBlobs[implementation.id], 'base64').toString('utf8');
  assert(new RegExp(`(?:^|[^a-fA-F0-9])${candidate}(?:$|[^a-fA-F0-9])`).test(implementationBody) &&
    hasImplementationAcceptance(archive.events, implementation), 'No genuine implementation review or mechanically checked owner decision is bound to this commit');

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
  for (const kind of reviewedKinds) {
    const expected = archive.acceptances[kind];
    const actual = state.artifacts[expected.id];
    const activity = state.activities[actual?.activity];
    assert(actual?.acceptedHash === expected.hash && actual.hash === expected.hash && activity?.status === 'accepted' && activity.kind === kind, `Linux did not accept the exact historical ${kind} receipt`);
  }
}
