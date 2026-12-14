import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  introduction: {
    principle:
      'An authorized review has a named owner, a defined purpose and explicit boundaries for the work. The approved scope tells the reviewer which activities are covered.',
    worked:
      'An owner authorizes reviewing a training document. That permission covers the named document and does not extend to unrelated files.',
    cue: 'Look for a written decision from the owner covering the proposed task.',
  },
  'core-ethical-hacking': {
    principle:
      'Data minimization means keeping only the information necessary for an approved purpose. A review record can document a concern without exposing private details.',
    worked:
      'A reviewer reports that two forms contained unnecessary fields. The count explains the issue without retaining people’s completed forms.',
    cue: 'Identify what the reviewer must establish. Compare that need with the information each proposed copy contains.',
  },
  'hacker-types': {
    principle:
      'Intent describes why someone acts. Authorization comes from a responsible owner and defines what the person may do.',
    worked:
      'Two people want to help improve a policy. The designated reviewer has a written assignment. The volunteer still needs permission.',
    cue: 'Look for evidence of an approved role and scope before relying on a person’s stated motivation.',
  },
  'security-mindset': {
    principle:
      'An observation records what was seen. A hypothesis offers a possible explanation that still needs evidence.',
    worked:
      'A blank report establishes that no content appeared. Claiming that a particular service failed requires additional confirmation.',
    cue: 'Identify which statement someone could verify with the available evidence. Separate the observation from a proposed cause.',
  },
  'professional-ethics': {
    principle:
      'Responsible reporting sends sensitive information to the people assigned to resolve it through the approved channel.',
    worked:
      'A reviewer describes a privacy concern in a restricted ticket. A general update can say the issue is under review without exposing personal details.',
    cue: 'Compare the intended audience with the group that actually needs the details.',
  },
  'legal-frameworks': {
    principle:
      'An approval can limit a task by purpose, location and time. Changes to those boundaries need a new decision by the responsible owner.',
    worked:
      'A training review approved for Monday through Wednesday is covered on Tuesday. A Thursday session needs renewed permission.',
    cue: 'Check the proposed date against both ends of the written review window.',
  },
  'ethical-hacking': {
    principle:
      'Scope identifies exactly which environment a person is authorized to review. Similar names or shared ownership do not extend that scope.',
    worked:
      'A team receives approval to review a classroom simulation. A separate departmental application is absent from the approval.',
    cue: 'Match the proposed environment with the one named in the authorization.',
  },
  'hacking-phases': {
    principle:
      'A finding records a problem. Remediation addresses the cause. Verification checks whether the original concern has actually been resolved.',
    worked:
      'Someone proposes removing an unnecessary field from a form. Closure follows confirmation that the revised form no longer collects that information.',
    cue: 'Look for evidence of a completed change and a check against the original requirement.',
  },
  'system-architecture': {
    principle:
      'The operating system’s kernel manages shared resources. Ordinary applications request services through operating system interfaces.',
    worked:
      'A text editor asks the operating system to save a document. The kernel coordinates the storage operation with the device driver.',
    cue: 'Trace the request from the application to the component responsible for the device.',
  },
  'kernel-user-space': {
    principle:
      'User space is where ordinary applications run. Kernel space holds privileged operating system code and data. Memory protection keeps those areas separate.',
    worked:
      'A calculator updates its own working value. An operating system scheduling record belongs to a different protection domain.',
    cue: 'Identify which component owns the memory before deciding whether it belongs to the application.',
  },
  'system-calls': {
    principle:
      'A system call asks the kernel to perform an operation. The operating system evaluates the requested action against the caller’s permissions.',
    worked:
      'A reader can open a shared policy document but cannot save changes if the role permits reading alone.',
    cue: 'The role in this example is read-only. Match the requested action to that permission.',
  },
  'interrupt-handling': {
    principle:
      'An interrupt lets the processor pause work to handle an event. After handling it, execution can resume if the task remains runnable.',
    worked:
      'A timer event may leave the active task ready to continue. A fatal exception can end that task, leaving nothing to resume.',
    cue: 'Check whether the event was handled normally and whether the task still exists.',
  },
  'process-scheduling': {
    principle:
      'The scheduler chooses among tasks ready to run. A task waiting for an external event becomes eligible when the event completes.',
    worked:
      'A calculation can use CPU time now. A document reader waiting for storage must receive its data first.',
    cue: 'Distinguish a ready task waiting for CPU time from a blocked task waiting for input.',
  },
  footprinting: {
    principle:
      'A public information review checks which details serve the intended audience and which belong in an internal directory.',
    worked:
      'Publishing opening hours helps visitors plan a visit. Staff members’ private contact details are unnecessary for that purpose.',
    cue: 'State the visitor’s need first. Keep details that serve that need and respect the publication policy.',
  },
  osint: {
    principle:
      'Public information can be inaccurate or outdated. Credibility depends on origin, date and corroboration from independent evidence.',
    worked:
      'An undated notice lists a closing time. A current notice from the responsible office and a separate current calendar support the same time.',
    cue: 'Compare the author, date and supporting evidence for each claim.',
  },
  'passive-recon': {
    principle:
      'An archive preserves information beyond its original publication date. An approved public summary and its internal working notes can have different audiences.',
    worked:
      'A public meeting summary lists decisions. Private editorial comments stay in the internal record because approval covered only the summary.',
    cue: 'Check which version was approved for a public audience before retaining it in the public archive.',
  },
  'social-engineering-recon': {
    principle:
      'Personal profiles serve an audience. Details used to establish account ownership need more protection than information describing a professional role.',
    worked:
      'A directory can explain that a staff member coordinates events without including private account recovery information.',
    cue: 'Identify the public purpose of the profile. Exclude details tied to private account verification.',
  },
  'active-recon': {
    principle:
      'A review must stay within the activity and environment authorized by the owner. Approval for a classroom model is limited to that model.',
    worked:
      'A written exercise covers a fictional inventory. A request to extend it to a separate environment must go back to the owner.',
    cue: 'Read the approved boundary and compare it with the location named in the proposed activity.',
  },
  'network-scanning-intro': {
    principle:
      'An inventory records organizational assets, their responsible owners and their status. A record is more reliable when the owner has confirmed it recently.',
    worked:
      'A device entry verified by its department this week has an accountable source. An undated entry with no owner still needs review.',
    cue: 'Check for a responsible owner and evidence of confirmation before treating an entry as verified.',
  },
  'arp-scanning': {
    principle:
      'A network address is an assignment that can change. An asset record connects an organization’s device identifier with a responsible owner.',
    worked:
      'Two classroom devices can use the same temporary address at different times. The equipment register distinguishes them by asset tag and date.',
    cue: 'Look for a confirmed asset record. An address alone cannot establish lasting ownership.',
  },
  'icmp-scanning': {
    principle:
      'A status signal describes one aspect of a system. Service health also depends on whether users can complete the intended task.',
    worked:
      'A dashboard reports a machine is available while users still see an empty calendar. A successful calendar check would verify the missing outcome.',
    cue: 'Identify exactly what the observation confirms. Compare it with the service outcome users need.',
  },
  'live-hosts': {
    principle:
      'A status report describes conditions at the time it was recorded. The older the report, the more opportunity there has been for the state to change.',
    worked:
      'A room was open yesterday but closed this morning. Yesterday’s correct report is inadequate for deciding whether to visit now.',
    cue: 'Compare report timestamps and use the most recent reliable observation for a current-state decision.',
  },
  'open-services': {
    principle:
      'An approved service should have a documented purpose, an accountable owner and an appropriate review date. Unexplained entries require investigation by the responsible team.',
    worked:
      'A scheduling service has an owner and a current business need. A second entry with no purpose recorded stays flagged for review.',
    cue: 'Check whose responsibility the service is and which ongoing task depends on it.',
  },
  scanning: {
    principle:
      'Internal asset reports can contain sensitive operational details. An audience should receive only the information needed for its approved responsibilities.',
    worked:
      'A facilities owner gets the records needed to maintain assigned equipment. A broader audience receives an aggregate summary.',
    cue: 'Match the recipient’s responsibilities with the detail included in the report.',
  },
  'vulnerability-assessment': {
    principle:
      'Triage evaluates evidence, likely impact and affected users before assigning priority. An initial alert is a reason to review the issue.',
    worked:
      'One notice has a confirmed effect on a required service. A second notice lacks confirmation that the organization even uses the product.',
    cue: 'Compare the evidence for each finding and identify the user outcome that could be affected.',
  },
  'social-engineering': {
    principle:
      'Urgency can pressure people to skip routine checks. Identity and permission should be confirmed independently before acting on an unusual request.',
    worked:
      'An unexpected request asks for a restricted document. The recipient checks with the designated owner through an established contact channel before sharing.',
    cue: 'Separate a claim of urgency from verified identity and authorization for the requested action.',
  },
  'web-attacks': {
    principle:
      'Server validation checks submitted values against business rules before accepting them. The rule in this form requires a positive whole-number quantity.',
    worked:
      'A quantity of 2 represents two items. A quantity of zero fails the positive-value requirement even though it is a whole number.',
    cue: 'Check for a whole number and then compare it with zero. Both conditions must pass.',
  },
  'authentication-security': {
    principle:
      'A sign-in policy can require two independent factors. Satisfying one leaves the other requirement outstanding.',
    worked:
      'A person completes the first step of a two-factor sign-in. Until the second confirmation succeeds, the sign-in is incomplete.',
    cue: 'Count the required factors and compare that with how many were verified.',
  },
  networks: {
    principle:
      'Delivery means a message reached its destination. Interpretation requires a format and meaning the receiving application understands.',
    worked:
      'A calendar receives a date but expects a different format. The message arrived, yet the application cannot schedule the event.',
    cue: 'Separate evidence that the message arrived from evidence that the receiver could interpret it.',
  },
  malware: {
    principle:
      'Software provenance describes where an application came from and who supplied it. A managed installation policy can require both a verified supplier and an approved application.',
    worked:
      'A department lists an approved editor in its managed catalog. A similarly named file from an unknown source lacks that assurance.',
    cue: 'Compare the source with the organization’s approved supplier record. A familiar name alone is insufficient.',
  },
  'wireless-security': {
    principle:
      'A managed device policy identifies networks an organization has approved for its work. Availability and approval are separate properties.',
    worked:
      'Two wireless options are available in a building. Only the option confirmed by the responsible team is covered by the device policy.',
    cue: 'Look for confirmation that the network is approved for this device and purpose.',
  },
  cryptography: {
    principle:
      'Encryption transforms readable information into ciphertext. Decryption requires the corresponding key to recover the original content.',
    worked:
      'A file encrypted for an intended recipient opens with the matching key. Another person holding a different key cannot recover the document that way.',
    cue: 'Identify whether the available key corresponds to the encrypted message before evaluating the result.',
  },
  'web-security': {
    principle:
      'A browser uses a certificate to help verify the identity of the site it contacted. The requested hostname must be covered by that certificate.',
    worked:
      'A certificate valid only for `library.example` cannot establish the identity of `calendar.example`. Both names may belong to the same organization.',
    cue: 'Compare the requested name with the names covered by the certificate. Treat an identity warning as a reason to pause.',
  },
};
export default notes;
