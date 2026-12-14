import { useState } from 'react';
import { Studio, Path } from './Studio';

type Decision = [question: string, boundary: string, ok: string, stop: string, why: string];
// Defensive decisions only. No connections, real targets, or system access.
const decisions: Record<string, Decision> = {
  introduction: [
    'When is a review authorized?',
    'Scope',
    'Written scope',
    'No approval',
    'Confirm the owner, boundaries and allowed work before starting.',
  ],
  'core-ethical-hacking': [
    'Can a reviewer keep a copy?',
    'Data policy',
    'Approved summary',
    'Raw private data',
    'Minimize retained evidence. A summary can establish the issue without exposing a record.',
  ],
  'hacker-types': [
    'Does good intent grant permission?',
    'Permission',
    'Owner approval',
    'Good intentions',
    'Permission comes from the owner. Intent alone cannot establish scope.',
  ],
  'security-mindset': [
    'What makes an observation reliable?',
    'Evidence',
    'Verified finding',
    'Assumption',
    'Separate an observed fact from a hypothesis before reporting a conclusion.',
  ],
  'professional-ethics': [
    'Where should sensitive findings go?',
    'Audience',
    'Designated team',
    'Public channel',
    'Share the minimum relevant evidence through an approved reporting channel.',
  ],
  'legal-frameworks': [
    'What happens when permission expires?',
    'Time window',
    'Within window',
    'Expired',
    'Pause when the approved period ends and obtain a renewed scope.',
  ],
  'ethical-hacking': [
    'Is every environment covered?',
    'Boundary',
    'Approved lab',
    'Unlisted system',
    'Treat each system as outside scope unless approval explicitly includes it.',
  ],
  'hacking-phases': [
    'When should a team close a finding?',
    'Remediation',
    'Fix verified',
    'Fix proposed',
    'A proposal describes an intention. Verification establishes the outcome.',
  ],
  'system-architecture': [
    'Which layer mediates access to hardware?',
    'Kernel',
    'OS request',
    'Direct app access',
    'In this model an ordinary application uses the operating system to request device access.',
  ],
  'kernel-user-space': [
    'Can a user process access privileged memory?',
    'Protection',
    'Own memory',
    'Kernel memory',
    'User mode isolates ordinary application memory from privileged kernel data.',
  ],
  'system-calls': [
    'Which file request can the OS grant?',
    'Permission',
    'Read allowed',
    'Write denied',
    'The kernel checks the requested operation and the process’s access rights.',
  ],
  'interrupt-handling': [
    'Can the same task resume immediately?',
    'Event',
    'Handled timer',
    'Fatal exception',
    'A handled timer can return control to scheduling. A fatal unhandled exception can terminate the task.',
  ],
  'process-scheduling': [
    'Can this process run now?',
    'Scheduler',
    'Ready',
    'Waiting for I/O',
    'The scheduler chooses runnable work. A blocked task waits for its event.',
  ],
  footprinting: [
    'Which information belongs on a public page?',
    'Review',
    'Office hours',
    'Private directory',
    'Review the information your team publishes and minimize unnecessary exposure.',
  ],
  osint: [
    'Should a public claim be trusted immediately?',
    'Attribution',
    'Corroborated',
    'Unknown origin',
    'Confirm source and date before relying on public information.',
  ],
  'passive-recon': [
    'What should a team keep in its public archive?',
    'Publication',
    'Approved summary',
    'Internal notes',
    'Limit accidental disclosure by reviewing public materials before release.',
  ],
  'social-engineering-recon': [
    'Which profile detail should remain private?',
    'Public profile',
    'Role description',
    'Recovery answers',
    'Keep account recovery details private even when a profile is publicly visible.',
  ],
  'active-recon': [
    'Is this review in scope?',
    'Authorization',
    'Training model',
    'Outside scope',
    'Use only the environment and activities explicitly included in the review.',
  ],
  'network-scanning-intro': [
    'When should an inventory entry be considered verified?',
    'Inventory',
    'Owner confirmed',
    'Owner unknown',
    'Reconcile the organization’s inventory with its asset owners. Flag ambiguous records for review.',
  ],
  'arp-scanning': [
    'Is a local address an enduring identity?',
    'Asset owner',
    'Verified record',
    'Address only',
    'A network address can change or be reassigned. Device ownership needs independent confirmation.',
  ],
  'icmp-scanning': [
    'Can you conclude a service is healthy from a single signal?',
    'Health check',
    'Service verified',
    'One signal',
    'A network response and a working application answer different questions.',
  ],
  'live-hosts': [
    'Which record describes current state?',
    'Freshness',
    'Current report',
    'Stale report',
    'Record the observation time. An old status can misrepresent present availability.',
  ],
  'open-services': [
    'Which service should stay in the inventory?',
    'Business need',
    'Owned service',
    'Unexplained entry',
    'Verify the owner and purpose. Escalate unknown services for an authorized review.',
  ],
  scanning: [
    'Can an inventory report be shared?',
    'Audience',
    'Asset owners',
    'Unrelated group',
    'Internal inventories belong with the responsible teams.',
  ],
  'vulnerability-assessment': [
    'Which finding has enough context for a decision?',
    'Triage',
    'Impact confirmed',
    'Unverified alert',
    'Confirm ownership, impact and evidence before prioritizing remediation.',
  ],
  'social-engineering': [
    'Should you act on an unexpected request?',
    'Identity',
    'Verified sender',
    'Urgent message',
    'Use a known contact channel to verify the request independently.',
  ],
  'web-attacks': [
    'Which input can a form accept?',
    'Server validation',
    'Quantity 3',
    'Quantity −1',
    'A positive quantity rule belongs on the server as well as in the interface.',
  ],
  'authentication-security': [
    'Has this sign-in met both requirements?',
    'Second factor',
    'Both verified',
    'One missing',
    'This example requires two distinct factors before granting access.',
  ],
  networks: [
    'Is delivery the same as understanding?',
    'Format',
    'Expected format',
    'Unreadable message',
    'Both endpoints need an agreed format to interpret delivered data.',
  ],
  malware: [
    'Is this application approved for installation?',
    'Provenance',
    'Verified supplier',
    'Unknown source',
    'Use approved software sources and refer untrusted files to the appropriate support team.',
  ],
  'wireless-security': [
    'Which connection fits a managed device policy?',
    'Network policy',
    'Approved network',
    'Unverified hotspot',
    'A familiar network name alone is insufficient evidence of trust.',
  ],
  cryptography: [
    'Can the intended recipient read encrypted content?',
    'Decryption',
    'Correct key',
    'Different key',
    'A matching key allows the receiver to recover the message. A different key cannot authenticate the protected contents.',
  ],
  'web-security': [
    'Should the browser trust this site identity?',
    'Certificate',
    'Valid identity',
    'Name mismatch',
    'A certificate must cover the requested hostname. Stop when the identity check fails.',
  ],
};
export default function SecurityLab({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0),
    [q, boundary, ok, stop, why] = decisions[id];
  return (
    <Studio title={title} question={q} options={[ok, stop]} value={v} onChange={set} note={why}>
      <Path
        nodes={[v ? stop : ok, boundary, v ? 'Stop here' : 'Check passed']}
        focus={v ? 1 : 2}
        stopped={!!v}
      />
    </Studio>
  );
}
