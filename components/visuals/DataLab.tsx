import { useState } from 'react';
import { Path, Studio } from './Studio';
import s from './Studio.module.css';
type RecordRow = Record<string, string | number>;
const scores: RecordRow[] = [
  { id: 1, team: 'A', pts: 4 },
  { id: 2, team: 'B', pts: 8 },
  { id: 3, team: 'A', pts: 6 },
];
const teams: RecordRow[] = [
  { team: 'A', name: 'Oak' },
  { team: 'B', name: 'Ash' },
  { team: 'C', name: 'Elm' },
];
type Query = [sql: string, rows: RecordRow[], note: string];
function query(id: string, b: boolean): Query {
  const [a, d, c] = scores;
  const high = [d, c],
    sum = [
      { team: 'A', total: 10 },
      { team: 'B', total: 8 },
    ],
    nulls = [a, d, { ...c, pts: 'NULL' }];
  const joined = scores.map((x) => ({ name: x.team === 'A' ? 'Oak' : 'Ash', pts: x.pts }));
  const choices: Record<string, Query> = {
    'what-is-sql': [
      'SELECT team FROM scores',
      [{ team: 'A' }, { team: 'B' }, { team: 'A' }],
      'A query describes the result you want. The original rows stay in the table.',
    ],
    'databases-tables': [
      'SELECT * FROM teams',
      teams,
      'A database can hold many tables. Changing FROM reads a different set of columns and rows.',
    ],
    'data-types': [
      'SELECT pts + 1 AS next FROM scores',
      scores.map((x) => ({ next: Number(x.pts) + 1 })),
      'The numeric column supports arithmetic. A text label such as team has a different purpose.',
    ],
    select: [
      'SELECT id, pts FROM scores',
      scores.map(({ id, pts }) => ({ id, pts })),
      'Projection selects columns. All three source rows still contribute.',
    ],
    where: [
      'SELECT * FROM scores WHERE pts >= 6',
      high,
      'Two rows meet the minimum. The row with exactly six points stays.',
    ],
    'conditional-filtering': [
      "SELECT * FROM scores WHERE team = 'A' AND pts > 4",
      [c],
      'Both tests must pass on the same row.',
    ],
    'order-by': [
      'SELECT * FROM scores ORDER BY pts DESC',
      [d, c, a],
      'Sorting changes position without changing the set of IDs.',
    ],
    limit: [
      'SELECT * FROM scores ORDER BY id LIMIT 1 OFFSET 1',
      [d],
      'Skip one row in ID order, then return one.',
    ],
    distinct: [
      'SELECT DISTINCT team FROM scores',
      [{ team: 'A' }, { team: 'B' }],
      'The repeated A collapses because only the team column is selected.',
    ],
    aliases: [
      'SELECT pts AS score FROM scores',
      scores.map((x) => ({ score: x.pts })),
      'The result heading changes. The source column keeps its original name.',
    ],
    operators: [
      "SELECT * FROM scores WHERE team = 'B' OR pts < 5",
      [a, d],
      'OR keeps a row when at least one condition passes.',
    ],
    'in-between-like': [
      'SELECT * FROM scores WHERE pts BETWEEN 4 AND 6',
      [a, c],
      'BETWEEN includes both endpoints.',
    ],
    null: [
      'SELECT * FROM scores WHERE pts IS NULL',
      [nulls[2]],
      'IS NULL selects the unknown value. Testing equality with NULL would not return true.',
    ],
    'aggregate-functions': [
      'SELECT SUM(pts) AS total FROM scores',
      [{ total: 18 }],
      'All three values contribute to one sum.',
    ],
    'group-by': [
      'SELECT team, SUM(pts) AS total FROM scores GROUP BY team',
      sum,
      'Both A rows contribute to 10. B contributes one row worth 8.',
    ],
    having: [
      'SELECT team, SUM(pts) AS total FROM scores GROUP BY team HAVING SUM(pts) > 8',
      [sum[0]],
      'HAVING tests completed groups. A totals 10 even though neither individual score exceeds 8.',
    ],
    keys: ["SELECT * FROM scores WHERE team = 'A'", [a, c], 'One team code links Oak to two scores.'],
    'inner-join': [
      'SELECT name, pts FROM teams INNER JOIN scores USING (team)',
      joined,
      'Oak matches twice, Ash once. Elm has no matching score.',
    ],
    'outer-joins': [
      'SELECT name, pts FROM teams LEFT JOIN scores USING (team)',
      [...joined, { name: 'Elm', pts: 'NULL' }],
      'The left table keeps Elm. NULL marks its missing score.',
    ],
    union: [
      'SELECT team FROM scores UNION SELECT team FROM teams',
      teams.map(({ team }) => ({ team })),
      'UNION keeps each distinct code once, including C from teams.',
    ],
    subqueries: [
      'SELECT * FROM scores WHERE pts > (SELECT AVG(pts) FROM scores)',
      [d],
      'The inner average is 6. The outer comparison keeps only 8.',
    ],
    cte: [
      'WITH top AS (SELECT * FROM scores WHERE pts >= 6) SELECT id FROM top',
      [{ id: 2 }, { id: 3 }],
      'The named intermediate result supplies rows for the outer query.',
    ],
    insert: [
      "INSERT INTO scores VALUES (4, 'B', 7);",
      [...scores, { id: 4, team: 'B', pts: 7 }],
      'One new record receives a unique ID. The preview shows the table after insertion.',
    ],
    update: [
      'UPDATE scores SET pts = 9 WHERE id = 1;',
      [{ ...a, pts: 9 }, d, c],
      'Only ID 1 changes. The other rows are untouched.',
    ],
    delete: [
      'DELETE FROM scores WHERE id = 2;',
      [a, c],
      'Only the matching row disappears. IDs are not renumbered.',
    ],
    transactions: [
      'BEGIN; UPDATE scores SET pts = 9 WHERE id = 1; ROLLBACK;',
      scores,
      'Rolling back discards the pending update. ID 1 still has four points.',
    ],
    'create-table': [
      'CREATE TABLE scores (id INTEGER PRIMARY KEY, team TEXT, pts INTEGER);',
      [{ id: 'integer', team: 'text', pts: 'integer' }],
      'The schema defines fields and types. A newly created table contains no data rows.',
    ],
    constraints: [
      "INSERT INTO scores VALUES (1, 'B', 7);",
      scores,
      'Rejected. ID 1 already exists and the primary key must be unique. The original rows stay intact.',
    ],
    indexes: [
      'CREATE INDEX by_team ON scores(team);',
      [
        { team: 'A', ids: '1, 3' },
        { team: 'B', ids: '2' },
      ],
      'A simplified index maps keys to row references. The database can choose to scan a very small table instead.',
    ],
    views: [
      'CREATE VIEW leaders AS SELECT * FROM scores WHERE pts >= 6;',
      high,
      'Querying leaders runs the saved selection against current rows.',
    ],
  };
  if (b) return choices[id];
  if (id === 'null')
    return [
      'SELECT * FROM scores',
      nulls,
      'ID 3 has no recorded score. A missing value is different from zero.',
    ];
  if (id === 'transactions')
    return [
      'BEGIN; UPDATE scores SET pts = 9 WHERE id = 1;',
      [{ ...a, pts: 9 }, d, c],
      'The transaction sees the pending change. Predict what remains after rollback.',
    ];
  if (id === 'outer-joins')
    return [
      'SELECT name, pts FROM teams INNER JOIN scores USING (team)',
      joined,
      'An inner join drops teams with no matching score.',
    ];
  return [
    'SELECT * FROM scores',
    scores,
    'The source has three records. Team A appears twice. Compare the result with the original IDs.',
  ];
}

function Table({
  rows,
  name,
  selected,
}: {
  rows: RecordRow[];
  name: string;
  selected?: (r: RecordRow) => boolean;
}) {
  const columns = Object.keys(rows[0]);
  return (
    <div className={s.table}>
      <table>
        <caption>{name}</caption>
        <thead>
          <tr>
            {columns.map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} data-hit={selected?.(row)}>
              {columns.map((k) => (
                <td key={k}>{row[k]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SqlLab({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0);
  const [, result, why] = query(id, !!v);
  const source = query(id === 'null' ? 'null' : 'select', false)[1];
  const creating = id === 'create-table';
  const joins = ['inner-join', 'outer-joins', 'keys', 'union'].includes(id);
  const ops = [
    'insert',
    'update',
    'delete',
    'transactions',
    'create-table',
    'constraints',
    'indexes',
    'views',
  ].includes(id);
  return (
    <Studio
      title={title}
      question={
        joins
          ? 'Which teams appear in the result?'
          : ops
            ? 'What changes after this statement?'
            : 'Which rows and columns will you get back?'
      }
      options={
        id === 'transactions'
          ? ['Pending', 'Roll back']
          : id === 'outer-joins'
            ? ['Inner join', 'Left join']
            : creating
              ? ['Before', 'Create table']
              : ['Source', 'Apply ' + title]
      }
      value={v}
      onChange={set}
      evidence={
        creating ? (
          <span>Start with an empty database.</span>
        ) : (
          <div className={s.source}>
            <Table
              name="scores"
              rows={source}
              selected={
                v && result[0].id !== undefined && !ops ? (r) => result.some((x) => x.id === r.id) : undefined
              }
            />
            {(joins || id === 'databases-tables') && <Table rows={teams} name="teams" />}
          </div>
        )
      }
      code={query(id, true)[0]}
      note={
        creating && !v
          ? 'The table does not exist yet. Check the column names and types in its definition.'
          : why
      }
      result={
        v && id === 'constraints' ? 'Duplicate key' : v && id === 'create-table' ? 'Empty table' : undefined
      }
    >
      {!v && id !== 'transactions' && id !== 'outer-joins' ? (
        <Path
          nodes={
            creating
              ? ['Empty database', 'Define columns', 'New table']
              : [joins ? 'Match keys' : 'Read source', 'Apply statement', 'Inspect result']
          }
          focus={0}
        />
      ) : (
        <Table
          rows={result}
          name={
            v && ops
              ? (
                  {
                    indexes: 'Index entries',
                    'create-table': 'Column types',
                    views: 'View contents',
                  } as Record<string, string>
                )[id] || 'Table after statement'
              : !v
                ? id === 'transactions'
                  ? 'Pending changes'
                  : 'Inner join result'
                : 'Result'
          }
        />
      )}
    </Studio>
  );
}

const dataNotes: Record<string, [string, string, string, string]> = {
  'what-is-a-database': [
    'What connects two tables?',
    'Team A',
    'Team B',
    'A shared team code lets a query retrieve related scores without copying the name.',
  ],
  'why-databases': [
    'What needs editing when a team changes name?',
    'Oak',
    'Pine',
    'Edit the team record once. Both linked scores keep using A.',
  ],
  dbms: [
    'Which request can the database manager accept?',
    'Read',
    'Change ID to B',
    'The manager can read A but must reject a change that duplicates the existing key B.',
  ],
  'database-types': [
    'Where do related values live?',
    'Tables',
    'Document',
    'A document can embed scores in a team record. A relational design can link separate rows with a key.',
  ],
  'tables-rows-columns': [
    'Which values make up a record?',
    'Row 1',
    'Row 2',
    'Each row is a single score. The columns describe its ID, team and points.',
  ],
  'database-tables': [
    'How many scores belong to one team?',
    'Oak',
    'Elm',
    'A team can exist even if there are no scores pointing to it.',
  ],
  'primary-keys': [
    'Which key selects exactly one team?',
    'Key A',
    'Key B',
    'A primary key identifies one team row. The same code can appear in multiple score rows.',
  ],
  'foreign-keys': [
    'Can a score point to a missing team?',
    'Existing A',
    'Missing Z',
    'With a foreign key constraint, Z fails because the teams table has no such key.',
  ],
  'relationship-types': [
    'What makes this one-to-many?',
    'Team A',
    'Team B',
    'One team can own several scores. Each score has one team code in this design.',
  ],
  'er-diagrams': [
    'How do you read the relationship?',
    'One team',
    'Many scores',
    'Read the line from the team primary key to the score foreign key. One team can have zero or more scores.',
  ],
  'schema-design': [
    'Where should the full team name live?',
    'Team row',
    'Score row',
    'Keeping the name in teams avoids repeating it for every score.',
  ],
  normalization: [
    'Which duplicate values can we remove?',
    'Repeated names',
    'Linked keys',
    'The normalized version keeps one team name and replaces repeated text with a reference.',
  ],
  denormalization: [
    'What does a faster read cost?',
    'Linked keys',
    'Copy names',
    'Copied names can save a join. Future changes must keep every copy consistent.',
  ],
  crud: [
    'What changes after a new score arrives?',
    'Read',
    'Create',
    'A new score adds one linked row. The parent team already exists.',
  ],
  'data-integrity': [
    'Will the database accept this link?',
    'Valid A',
    'Unknown Z',
    'The foreign key rejects a missing reference, preventing an orphaned score.',
  ],
  indexes: [
    'How many entries match a lookup?',
    'Scan',
    'Index A',
    'A scan examines rows. A team index can point directly to the two A records.',
  ],
  'transactions-acid': [
    'Can a failed write leave a partial result?',
    'Commit',
    'Roll back',
    'The trial adds one score for A. A rollback cancels the change as a unit.',
  ],
  'sql-vs-nosql': [
    'How else could the same data be stored?',
    'Relational',
    'Document',
    'A document groups related values. A relational query can join them on demand.',
  ],
  'nosql-types': [
    'How do lookup keys differ from nested records?',
    'Key and value',
    'Document',
    'A key can fetch a whole value. A document store can also expose fields inside a record.',
  ],
  choosing: [
    'What if the main read is a complete team?',
    'Join',
    'Embed',
    'Embedding helps reads that always need one team together. Independent updates may favor separate records.',
  ],
  backups: [
    'Which rows would a restore recover?',
    'Saved copy',
    'Current data',
    'The new row was added after the saved copy. Recovering it requires a later backup or suitable log.',
  ],
  security: [
    'What should a reporting role see?',
    'Full table',
    'Team totals',
    'A limited view can expose just the totals required for a report.',
  ],
  scaling: [
    'Where can read traffic go?',
    'Primary',
    'Read replica',
    'A replica can serve reads but may temporarily lag behind the primary. Here the newest row has not arrived yet.',
  ],
};
export function DatabaseLab({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0);
  const [q, a, b, why] = dataNotes[id];
  const key = v
    ? ['data-integrity', 'foreign-keys'].includes(id)
      ? 'Z'
      : id === 'database-tables'
        ? 'C'
        : ['what-is-a-database', 'tables-rows-columns', 'primary-keys', 'relationship-types'].includes(id)
          ? 'B'
          : 'A'
    : 'A';
  const add =
    (['crud', 'backups'].includes(id) && v) || (['transactions-acid', 'scaling'].includes(id) && !v);
  const rows = add ? [...scores, { id: 4, team: 'A', pts: 7 }] : scores;
  const names = teams.map((t) =>
    v && id === 'why-databases' && t.team === 'A' ? { ...t, name: 'Pine' } : t,
  );
  const copy = id === 'normalization' ? !v : ['schema-design', 'denormalization'].includes(id) && v;
  const doc = ['database-types', 'sql-vs-nosql', 'nosql-types', 'choosing'].includes(id);
  const matches = rows.filter((x) => x.team === key);
  return (
    <Studio
      title={title}
      evidence={
        <span>
          Team codes are A for Oak, B for Ash and C for Elm. The original scores are A with 4 points, B with 8
          and A with 6.
        </span>
      }
      question={q}
      options={[a, b]}
      value={v}
      onChange={set}
      note={why}
      result={
        key === 'Z' || (v && id === 'dbms')
          ? 'Rejected'
          : key + ' · ' + matches.length + ' linked ' + (matches.length === 1 ? 'score' : 'scores')
      }
    >
      <div className={s.tables}>
        <Table
          name="Teams · primary key"
          rows={names}
          selected={(x) =>
            id === 'dbms' && v ? x.team === 'B' : id === 'er-diagrams' && v ? false : x.team === key
          }
        />
        <span>{key === 'Z' ? '×' : id === 'er-diagrams' ? '1 → ∗' : '→'}</span>
        {doc && v ? (
          <pre className={s.code}>
            {JSON.stringify({ team: key, name: 'Oak', pts: matches.map((x) => x.pts) }, null, 2)}
          </pre>
        ) : id === 'nosql-types' ? (
          <code>A → [4, 6]</code>
        ) : (
          <Table
            name={
              v && id === 'security'
                ? 'Totals'
                : v && id === 'indexes'
                  ? 'Team index'
                  : copy
                    ? 'Repeated names'
                    : 'Scores · foreign key'
            }
            selected={(x) =>
              id === 'tables-rows-columns'
                ? x.id === v + 1
                : id === 'er-diagrams' && !v
                  ? false
                  : x.team === key
            }
            rows={
              v && id === 'security'
                ? [
                    { team: 'A', pts: 10 },
                    { team: 'B', pts: 8 },
                  ]
                : v && id === 'indexes'
                  ? [
                      { team: 'A', ids: '1, 3' },
                      { team: 'B', ids: '2' },
                    ]
                  : copy
                    ? rows.map((x) => ({ ...x, name: x.team === 'A' ? 'Oak' : 'Ash' }))
                    : rows
            }
          />
        )}
      </div>
    </Studio>
  );
}
