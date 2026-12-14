import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  introduction: {
    principle:
      'A dependency means one activity needs another to finish first. With no overlap or spare time, extending an earlier task delays everything downstream.',
    worked:
      'One week of planning, three weeks of work and one week of review finish in five weeks. Adding a week of work moves the finish to week six.',
    cue: 'Read the bars from left to right. Keep definition and review at one week each while the build changes from two to four.',
  },
  'project-lifecycle': {
    principle:
      'A lifecycle organizes work into phases. In this schedule the acceptance phase requires a completed delivery that reviewers can inspect.',
    worked:
      'A one-week plan followed by three weeks of delivery ends in week four. Acceptance can begin in week five.',
    cue: 'Locate the last filled delivery week. Place the first acceptance week immediately after it.',
  },
  'projects-vs-operations': {
    principle:
      'A project produces a defined change and has a finish. Operations repeat to keep a service working after the change.',
    worked:
      'Opening a help desk ends when it is ready for visitors. Answering new requests continues every working day.',
    cue: 'Look for a final handoff or a repeating cycle. A chart’s last visible week can simply be the edge of the display.',
  },
  methodologies: {
    principle:
      'A sequential plan reviews a completed phase. An iterative plan reviews smaller increments and uses the feedback to guide later work.',
    worked:
      'A six-week effort can show a first draft in week two, leaving time for revisions before the full delivery.',
    cue: 'Identify the earliest review on each schedule. Compare that date separately from the final finish.',
  },
  estimation: {
    principle:
      'An estimate predicts a duration under stated assumptions. Comparing estimates shows which completion dates depend on that assumption.',
    worked:
      'One week to prepare, three to implement and one to test gives five weeks. If implementation takes five weeks, the total becomes seven.',
    cue: 'Hold preparation and testing at one week each. Add the selected implementation time between them.',
  },
  'project-constraints': {
    principle:
      'Scope describes what must be produced. With staffing and working pace fixed, extra sequential work can require more time.',
    worked:
      'A team delivers one change per week. Adding two changes to a full plan pushes review out by two weeks if nothing else moves.',
    cue: 'Keep the team and review duration fixed. Watch the weeks assigned to new scope and the start of review.',
  },
  'defining-scope': {
    principle:
      'A scope decision determines which requested work belongs to the current commitment. Accepted additions need time in the plan.',
    worked:
      'One week of core work and one of acceptance take two weeks. An extra week of work before acceptance makes three.',
    cue: 'Compare zero added weeks for a deferred request with two added weeks for an included request.',
  },
  'project-deliverables': {
    principle:
      'A deliverable is a concrete output. Acceptance means an authorized reviewer has confirmed that it meets the agreed criteria.',
    worked:
      'A draft exists on Monday. Review finds a missing section, so acceptance waits until the correction is checked Wednesday.',
    cue: 'Track the end of review separately from the end of drafting. Follow any rework to the sign-off step.',
  },
  'project-manager-role': {
    principle:
      'The project manager coordinates competing work within delegated authority. The sponsor decides changes beyond those limits.',
    worked:
      'A manager can reorder two approved tasks. A new funding commitment beyond the approved budget goes to the sponsor.',
    cue: 'Check whether the proposed action stays inside the current plan. Follow the decision to the role authorized to approve it.',
  },
  'org-structures': {
    principle:
      'An organizational structure assigns decision rights. A functional department usually controls its own staffing, while a dedicated project can give its lead staffing authority.',
    worked:
      'A designer shared across departments needs the department lead’s agreement for a transfer. A dedicated team can rearrange its own assignments.',
    cue: 'Identify who controls the people in the chosen structure. Look for the highlighted decision maker.',
  },
  'functional-org': {
    principle:
      'In a functional organization, specialists report through their departments. A coordinator can assemble a staffing request while a department manager decides it.',
    worked:
      'A coordinator identifies a need for two reporting days. The analyst’s manager checks other commitments and approves the time.',
    cue: 'Separate gathering the request from committing a person’s time. Follow each action to its owner.',
  },
  'projectized-org': {
    principle:
      'A dedicated project lead can direct assigned resources within the project’s limits. Changing the approved funding requires a higher decision here.',
    worked:
      'Moving a team member from drafting to review uses existing capacity. Adding another paid position changes the budget.',
    cue: 'Decide whether the request rearranges existing resources or asks for new funding.',
  },
  'matrix-org': {
    principle:
      'A matrix combines department and project reporting. A weak matrix favors the functional lead, a balanced one shares authority and a strong one favors the project lead.',
    worked:
      'If two deadlines compete under a balanced matrix, both leads must agree on the specialist’s time.',
    cue: 'Read the matrix type first. Follow the highlight from department control through shared authority to project control.',
  },
  'org-structure-impacts': {
    principle:
      'Reporting relationships affect how many people must agree to a change. Shared resources introduce competing commitments.',
    worked:
      'A dedicated writer can change tasks after talking with the project lead. A shared writer may also need a department manager to adjust another commitment.',
    cue: 'Check whether the staff member is dedicated or shared. Count the decision steps before work can change.',
  },
  'pm-authority-levels': {
    principle:
      'Delegated authority defines which decisions someone may make independently and which need escalation to another role.',
    worked:
      'With a $500 approval limit, a $300 change stays with the manager. A $700 request needs sponsor approval.',
    cue: 'Compare the request with the delegated limit before following the approval path.',
  },
  'strategic-planning': {
    principle:
      'Strategy gives a decision a priority. A proposal can score differently depending on which outcome matters most.',
    worked:
      'A small launch reaches one location next week. A larger launch reaches four next month. Speed favors the first and reach favors the second.',
    cue: 'Read the priority first. Compare the two illustrative scores out of ten under that same priority.',
  },
  'aligning-projects': {
    principle:
      'Alignment measures how directly a proposal contributes to a chosen objective. A new objective can change the ranking without changing either proposal.',
    worked:
      'Extending hours improves access for late visitors. Adding staff at noon may reduce waits more directly. Each helps a different goal.',
    cue: 'Identify whether access or waiting time has priority. Compare scores within that scenario only.',
  },
  'screening-models': {
    principle:
      'A weighted score multiplies each criterion’s rating by its share of the decision and sums the products. The weights total 100%.',
    worked:
      'Scores of 8 and 4 with weights 75% and 25% give `0.75 × 8 + 0.25 × 4 = 7`. Reversing the weights gives 5.',
    cue: 'A has fit 9 and affordability 5. B has fit 5 and affordability 9. Give 75% to the priority and 25% to the other rating.',
  },
  'qualitative-criteria': {
    principle:
      'A qualitative rating translates a judgment into a score using an agreed scale. A change in supporting evidence can change the rating.',
    worked:
      'On a ten-point scale, documented commitments may justify 9 for support. Unconfirmed interest may justify only 3. Compare both against a fixed readiness score.',
    cue: 'Hold readiness at 7 and compare support at 9 or 3. Treat these as example judgments and identify what evidence would justify each.',
  },
  'financial-models': {
    principle:
      'Simple payback occurs when cumulative savings reach the initial cost. Add each year’s savings to the previous total without counting the same year twice.',
    worked:
      'A $6,000 investment saving $2,000 a year reaches $6,000 after three years. Year two alone leaves $2,000 unrecovered.',
    cue: 'The cost is $10,000. Compare steady annual savings of $5,000 or $3,000. The last bar already includes year one.',
  },
  'setting-objectives': {
    principle:
      'An objective needs a measurable outcome. The remaining gap is the target minus the current result. Progress since the start uses a different subtraction.',
    worked: 'A team starts at 2 and reaches 5 on a target of 8. It completed 3 more and still needs 3.',
    cue: 'Subtract the current review count from 10. Use the baseline only to calculate progress since the beginning.',
  },
  'smart-goals': {
    principle:
      'A specific, measurable goal states an outcome and a deadline. A checkpoint compares actual progress with the target for that point in time.',
    worked:
      '“Complete six reviews by Friday” lets a team check whether four on Wednesday leaves two to finish before the deadline.',
    cue: 'Here the team must complete ten reviews by the end of week four. Compare each count with both the target and the date.',
  },
  'risk-management': {
    principle:
      'Likelihood estimates how probable an event is. Impact describes its consequence. A preventive action can lower likelihood while leaving impact high.',
    worked:
      'Keeping spare supplies makes an interruption less likely. If supplies still run out, a scheduled event could still be canceled.',
    cue: 'Read likelihood horizontally and impact vertically. Follow which coordinate changes after mitigation.',
  },
  'key-stakeholders': {
    principle:
      'Interest measures how closely someone follows the outcome. Influence measures how much they can change a decision. High scores on both usually call for active collaboration.',
    worked:
      'An interested adviser contributes suggestions. An interested sponsor who controls funding also needs to take part in key decisions.',
    cue: 'Both roles here have high interest. Compare their vertical positions to see who has more decision authority.',
  },
  'identifying-stakeholders': {
    principle:
      'A stakeholder can affect a decision or experience its consequences. Formal approval power is only one reason to include someone.',
    worked:
      'A manager approves a new form, while staff complete it every day. Staff may identify confusing questions the manager never encounters.',
    cue: 'Look for high interest even at low influence. Compare who signs off with who uses the result.',
  },
  stakeholders: {
    principle:
      'A communication plan should reflect how much influence and interest someone has. High interest often calls for more frequent two-way discussion.',
    worked:
      'A sponsor who wants occasional summaries begins attending design decisions. Short working sessions may now be more useful than monthly reports.',
    cue: 'Keep influence high in both cases. Use the horizontal change in interest to decide how closely to involve the person.',
  },
  scrum: {
    principle:
      'A team’s Definition of Done states the conditions an increment must meet. Sending work for review leaves those conditions to be checked.',
    worked:
      'If an item needs a passing test and an approved review, a submitted draft with only the test complete still has work remaining.',
    cue: 'Follow task A. Move it to Done only when the review confirms all agreed checks have passed.',
  },
  kanban: {
    principle:
      'A work-in-progress limit caps unfinished work in a stage. Finishing an item makes room to pull another task from the ready queue.',
    worked:
      'With a limit of three and three tasks in progress, no slot remains. Moving one to Done opens one slot.',
    cue: 'Doing has a limit of two. Count A and B before trying to move C, then recount after finishing A.',
  },
};
export default notes;
