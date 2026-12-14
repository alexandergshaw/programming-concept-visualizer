import { useState } from 'react';
import { Studio, Path, Bars } from './Studio';
import s from './Studio.module.css';

type Plan = [question: string, labels: string[], choices: string[], explain: string];
const plans: Record<string, Plan> = {
  introduction: [
    'Which activities depend on an earlier finish?',
    ['Define', 'Build', 'Review'],
    ['Baseline', 'Longer build'],
    'A longer build pushes the dependent review to the right. The bars show weeks, not effort hours.',
  ],
  'project-lifecycle': [
    'When can acceptance begin?',
    ['Plan', 'Deliver', 'Accept'],
    ['On schedule', 'Delivery delay'],
    'Acceptance depends on completed work. A delay carries through to the final phase.',
  ],
  'projects-vs-operations': [
    'Does this work end or repeat?',
    ['Set up', 'Operate', 'Review'],
    ['One-time launch', 'Recurring work'],
    'A launch has a defined finish. Recurring service activities continue after the launch.',
  ],
  methodologies: [
    'How soon can the team get feedback?',
    ['Design', 'Build', 'Review'],
    ['Sequential', 'Iterative'],
    'A short iteration brings the first review forward. The next cycle can incorporate that feedback.',
  ],
  estimation: [
    'How does an uncertain estimate affect the finish?',
    ['Prepare', 'Implement', 'Test'],
    ['Two weeks', 'Four weeks'],
    'Keep the start and test duration fixed. Two extra weeks of implementation move the finish by two weeks.',
  ],
  'project-constraints': [
    'Which constraint absorbs extra work?',
    ['Existing work', 'New scope', 'Review'],
    ['Small addition', 'Larger addition'],
    'With the same team and review time, increasing the scope extends this schedule.',
  ],
  'defining-scope': [
    'What happens when a change is accepted?',
    ['Core work', 'New request', 'Acceptance'],
    ['Defer', 'Include'],
    'Deferring leaves the original commitment intact. Including the request adds work before acceptance.',
  ],
  'project-deliverables': [
    'When is the output accepted?',
    ['Draft', 'Review', 'Sign-off'],
    ['First review', 'Rework'],
    'Completing a draft produces an output. Acceptance waits for the review criteria to be met.',
  ],
  'project-manager-role': [
    'Who coordinates competing priorities?',
    ['Team', 'Project manager', 'Sponsor'],
    ['Within plan', 'Escalate'],
    'The manager coordinates work within delegated authority. A change beyond that authority needs a sponsor decision.',
  ],
  'org-structures': [
    'Which manager controls resource decisions?',
    ['Functional lead', 'Shared', 'Project lead'],
    ['Functional', 'Projectized'],
    'Resource authority shifts from the department to the project lead as the structure changes.',
  ],
  'functional-org': [
    'Where does a staffing request go?',
    ['Team', 'Coordinator', 'Functional lead'],
    ['Coordinate', 'Approve'],
    'A coordinator can collect requests. The functional manager controls the department’s staffing.',
  ],
  'projectized-org': [
    'Who can reassign the dedicated team?',
    ['Team', 'Project lead', 'Sponsor'],
    ['Reassign work', 'Change funding'],
    'The project lead organizes assigned resources. Funding outside the approved budget goes to the sponsor.',
  ],
  'matrix-org': [
    'Which role has more influence in this matrix?',
    ['Functional lead', 'Shared', 'Project lead'],
    ['Weak matrix', 'Balanced', 'Strong matrix'],
    'Authority can favor either manager. In the middle, they must agree on competing demands.',
  ],
  'org-structure-impacts': [
    'How far does a cross-team decision travel?',
    ['Team', 'Project lead', 'Department'],
    ['Dedicated', 'Shared staff'],
    'A dedicated team may decide locally. Shared specialists can add a departmental approval step.',
  ],
  'pm-authority-levels': [
    'How does delegated authority affect approval?',
    ['Team', 'Project lead', 'Sponsor'],
    ['Within limit', 'Over limit'],
    'A manager can approve work within agreed limits. A larger change requires escalation.',
  ],
  'strategic-planning': [
    'Which option best serves the chosen priority?',
    ['Faster delivery', 'Wider reach'],
    ['Speed first', 'Reach first'],
    'The two options trade delivery speed for reach. Changing the weights can change the preferred choice.',
  ],
  'aligning-projects': [
    'What if the most important goal changes?',
    ['Improve access', 'Reduce wait'],
    ['Access first', 'Wait first'],
    'An option can be attractive on one measure and weak on another. State the goal before ranking alternatives.',
  ],
  'screening-models': [
    'Which proposal gets the larger weighted score?',
    ['Option A', 'Option B'],
    ['Fit first', 'Cost first'],
    'A scores 9 for fit and 5 for affordability. B scores 5 and 9. The first criterion carries 75% of the weight, the other 25%.',
  ],
  'qualitative-criteria': [
    'Can a change in judgment alter a ranking?',
    ['Team readiness', 'Sponsor support'],
    ['Strong support', 'Limited support'],
    'These are illustrative ratings out of ten. Document the evidence behind a rating before combining it with other criteria.',
  ],
  'financial-models': [
    'When does the investment pay back?',
    ['Initial cost', 'Year 1 savings', 'Year 2 cumulative'],
    ['Steady savings', 'Lower savings'],
    'Compare cumulative savings to the initial cost of $10,000. This simple payback example ignores discounting.',
  ],
  'setting-objectives': [
    'How far is the team from its target?',
    ['Baseline', 'Current', 'Target'],
    ['First check', 'Second check'],
    'Count completed reviews against a target of ten. Compare the same measure at each checkpoint.',
  ],
  'smart-goals': [
    'Does a target include a deadline?',
    ['Starting count', 'Completed', 'Target'],
    ['Week 1', 'Week 4'],
    'Complete ten reviews by the end of week four. The target is measurable and the deadline makes the final check meaningful.',
  ],
  'risk-management': [
    'Which risk deserves attention first?',
    ['Low likelihood', 'High likelihood'],
    ['Initial risk', 'After mitigation'],
    'Reducing likelihood moves the point left. Impact stays high, so a contingency plan can still be useful.',
  ],
  'key-stakeholders': [
    'How closely should this decision maker be involved?',
    ['Interest', 'Influence'],
    ['Adviser', 'Sponsor'],
    'A sponsor with high influence and interest calls for close collaboration. Keep an interested adviser informed.',
  ],
  'identifying-stakeholders': [
    'Whose involvement might be overlooked?',
    ['Interest', 'Influence'],
    ['Approver', 'Daily user'],
    'A daily user can be highly affected even with limited authority. Include their perspective in requirements.',
  ],
  stakeholders: [
    'How should communication change?',
    ['Interest', 'Influence'],
    ['Low interest', 'High interest'],
    'An influential stakeholder with rising interest may need more frequent two-way communication.',
  ],
  scrum: [
    'When is a sprint item truly done?',
    ['To do', 'In progress', 'Done'],
    ['Start', 'Review', 'Accepted'],
    'Move work to Done only after the agreed checks pass. A review request alone does not meet the definition of done.',
  ],
  kanban: [
    'Can the team pull another task?',
    ['Ready', 'Doing', 'Done'],
    ['At limit', 'Finish one', 'Pull next'],
    'With a limit of two in progress, finish an item before pulling a new one. Watch the count in the center lane.',
  ],
};
export function PlanLab({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0),
    [q, labels, options, why] = plans[id];
  const common = { title, question: q, options, value: v, onChange: set, note: why };
  if (['scrum', 'kanban'].includes(id)) {
    const tasks =
      id === 'kanban'
        ? [
            ['C', 'AB', ''],
            ['C', 'B', 'A'],
            ['', 'BC', 'A'],
          ]
        : [
            ['AB', '', ''],
            ['B', 'A', ''],
            ['B', '', 'A'],
          ];
    return (
      <Studio {...common}>
        <div className={s.board}>
          {labels.map((l, i) => (
            <div key={l}>
              <b>
                {l} · {tasks[v][i].length}
              </b>
              {[...tasks[v][i]].map((x) => (
                <span key={x}>Task {x}</span>
              ))}
            </div>
          ))}
        </div>
      </Studio>
    );
  }
  if (['stakeholders', 'risk-management', 'key-stakeholders', 'identifying-stakeholders'].includes(id)) {
    const risk = id === 'risk-management',
      x = risk
        ? v
          ? 24
          : 80
        : id === 'stakeholders' || id === 'identifying-stakeholders'
          ? v
            ? 80
            : 20
          : 80,
      y = id === 'key-stakeholders' ? (v ? 80 : 22) : id === 'identifying-stakeholders' ? (v ? 22 : 80) : 80;
    return (
      <Studio
        {...common}
        result={
          (x > 50 ? 'High ' : 'Low ') +
          (risk ? 'likelihood' : 'interest') +
          ' · ' +
          (y > 50 ? 'high ' : 'low ') +
          (risk ? 'impact' : 'influence')
        }
      >
        <div className={s.matrix}>
          <b>{risk ? 'Impact' : 'Influence'} ↑</b>
          <div>
            <span style={{ left: x + '%', bottom: y + '%' }} />
          </div>
          <strong>{risk ? 'Likelihood' : 'Interest'} →</strong>
        </div>
      </Studio>
    );
  }
  if (
    [
      'strategic-planning',
      'aligning-projects',
      'screening-models',
      'qualitative-criteria',
      'financial-models',
      'setting-objectives',
      'smart-goals',
    ].includes(id)
  ) {
    const money = id === 'financial-models',
      vals = money
        ? [10, v ? 3 : 5, v ? 6 : 10]
        : labels.length === 3
          ? [2, v ? 10 : 4, 10]
          : id === 'qualitative-criteria'
            ? [7, v ? 3 : 9]
            : v
              ? [6, 8]
              : [8, 6];
    return (
      <Studio
        {...common}
        result={
          money ? 'Thousands of dollars' : labels.length === 3 ? 10 - vals[1] + ' left' : 'Scores out of 10'
        }
      >
        <Bars values={vals} labels={labels} max={10} focus={vals.indexOf(Math.max(...vals))} />
      </Studio>
    );
  }
  if (
    [
      'org-structures',
      'matrix-org',
      'functional-org',
      'projectized-org',
      'project-manager-role',
      'org-structure-impacts',
      'pm-authority-levels',
    ].includes(id)
  ) {
    const focus = id === 'org-structures' ? v * 2 : id === 'matrix-org' ? v : v + 1;
    return (
      <Studio {...common} result={labels[focus]}>
        <Path nodes={labels} focus={focus} />
      </Studio>
    );
  }
  const cycles = id === 'methodologies' && v,
    recurring = id === 'projects-vs-operations' && v;
  const durations = [1, id === 'defining-scope' ? (v ? 2 : 0) : v ? 4 : 2, 1];
  return (
    <Studio
      {...common}
      result={cycles ? 'First review in week 3' : recurring ? 'Ongoing' : durations[1] + 2 + ' weeks'}
    >
      <div className={s.schedule}>
        {['Week', ...labels].map((label, i) => (
          <div key={i}>
            <b>{label}</b>
            {Array.from({ length: 6 }, (_, week) => {
              const active = cycles
                ? week % 3 === i - 1
                : recurring
                  ? i === 1
                    ? week === 0
                    : i === 2
                      ? week > 0
                      : week === 2 || week === 5
                  : week >= durations.slice(0, i - 1).reduce((x, y) => x + y, 0) &&
                    week < durations.slice(0, i).reduce((x, y) => x + y, 0);
              return i ? (
                <span key={week} data-on={active} aria-label={active ? 'Week ' + (week + 1) : undefined} />
              ) : (
                <small key={week}>{week + 1}</small>
              );
            })}
          </div>
        ))}
      </div>
    </Studio>
  );
}

export function TestLab({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0),
    ops = id === 'operation-testing',
    pass = v === 0;
  return (
    <Studio
      title={title}
      question={
        ops ? 'Does the service meet its response time target?' : 'Would the user accept this checkout?'
      }
      options={ops ? ['10 visitors', '100 visitors'] : ['Correct total', 'Rounding defect']}
      value={v}
      onChange={set}
      result={pass ? 'Pass' : 'Fail'}
      note={
        ops
          ? 'The target is at most 500 ms. Compare observed latency at each simulated load with that threshold.'
          : 'Two items at $2.95 must total $5.90. A functioning checkout button alone does not satisfy this acceptance criterion.'
      }
    >
      {ops ? (
        <Bars labels={['Target', 'Observed']} values={[500, v ? 810 : 260]} focus={1} max={900} unit=" ms" />
      ) : (
        <Path
          nodes={['2 × $2.95', 'Expect $5.90', v ? 'Actual $6.00' : 'Actual $5.90']}
          focus={2}
          stopped={!pass}
        />
      )}
    </Studio>
  );
}
