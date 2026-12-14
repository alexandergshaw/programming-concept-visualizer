import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'what-is-sql': {
    principle:
      'SQL lets you describe a result using tables. FROM identifies the source, while SELECT names the values to return.',
    worked:
      'A table of four books has a title and a price per row. `SELECT title FROM books` returns four titles without changing any prices.',
    cue: 'Read the table name first. Follow the requested column down all three rows, keeping repeated entries.',
  },
  'databases-tables': {
    principle:
      'A database holds related tables. Each table describes one kind of record, so changing the table changes the available columns.',
    worked:
      'An inventory table has quantities while a supplier table has names. `SELECT *` returns all columns from whichever table FROM names.',
    cue: 'Compare the headings in scores and teams. Look at the table named immediately after FROM.',
  },
  'data-types': {
    principle:
      'A column’s type determines which operations make sense. Arithmetic can compute a new numeric result for each row.',
    worked:
      'For quantities 2 and 5, `qty + 1` returns 3 and 6. The calculation in SELECT leaves the stored quantities alone.',
    cue: 'Locate the numeric pts column. Add one separately to each value and read the output heading after AS.',
  },
  select: {
    principle:
      'Selecting a subset of columns is called projection. Without a filter, every row still contributes a result.',
    worked:
      'From rows with name, color and size, `SELECT name, size` keeps two fields per row in that order.',
    cue: 'Read the ordered column names between SELECT and FROM. Cross out the unlisted columns without removing rows.',
  },
  where: {
    principle:
      'WHERE evaluates a condition separately for each source row. Only rows where the test is true reach the result.',
    worked:
      'Scores 3, 5 and 7 tested against `>= 5` keep 5 and 7. The equals sign includes the threshold itself.',
    cue: 'Compare each pts value to 6. Mark the IDs that pass before applying the statement.',
  },
  'conditional-filtering': {
    principle:
      'AND requires every condition to hold on the same row. A match from one row cannot satisfy a test on another.',
    worked:
      "For `team = 'B' AND pts > 2`, B with 2 fails the score test and A with 5 fails the team test. B with 3 passes both.",
    cue: 'Find team A first. Among those rows, test which scores are strictly above 4.',
  },
  'order-by': {
    principle:
      'ORDER BY arranges result rows using a sort key. DESC puts larger numbers first. All fields move with their row.',
    worked:
      'Sorting `X:3, Y:9` by points descending gives `Y:9, X:3`. The labels remain attached to their values.',
    cue: 'Rank the pts values from largest to smallest. Write the matching ID beside each number.',
  },
  limit: {
    principle:
      'After sorting, OFFSET skips rows from the beginning and LIMIT caps how many of the remaining rows to return.',
    worked: 'For IDs 2, 4, 6 and 8, `LIMIT 2 OFFSET 1` skips 2 and returns 4 and 6.',
    cue: 'Sort by id. Cross out the skipped row before counting the one row allowed by LIMIT.',
  },
  distinct: {
    principle:
      'DISTINCT removes duplicate combinations of the selected columns. A difference in an unselected column cannot keep a duplicate.',
    worked:
      'For `red 1, red 2, blue 3`, selecting distinct colors returns red and blue. Selecting both fields would keep all three pairs.',
    cue: 'Ignore id and pts. Mark a team code only the first time you encounter it.',
  },
  aliases: {
    principle:
      'An alias gives an expression a different heading in the result. It leaves the underlying schema unchanged.',
    worked:
      '`SELECT price AS cost` displays the original prices beneath a heading of cost. A later query can still refer to price.',
    cue: 'Compare the name before AS with the one after it. Check whether the values changed as well.',
  },
  operators: {
    principle:
      'OR accepts a row if either condition is true. A row meeting both conditions still appears only once for that input row.',
    worked:
      "Under `color = 'red' OR qty < 3`, red with 8 passes by color and blue with 1 passes by quantity. Blue with 4 fails both.",
    cue: 'Mark team B rows and rows below 5 points separately. Combine those marks without double counting.',
  },
  'in-between-like': {
    principle:
      'IN tests membership, BETWEEN checks an inclusive range and LIKE matches a text pattern. Here the range includes both endpoints.',
    worked:
      '`BETWEEN 2 AND 5` includes 2, 3 and 5 but excludes 6. It is equivalent to requiring both `>= 2` and `<= 5`.',
    cue: 'Mark each pts value that reaches 4 without exceeding 6. Include exact matches at either end.',
  },
  null: {
    principle:
      'NULL represents an unknown or absent value. An ordinary comparison with NULL produces an unknown result. IS NULL tests for that absence directly.',
    worked: 'Given 0, NULL and 3, `IS NULL` keeps just the middle entry. Zero is a measured value.',
    cue: 'Read the pts column for a missing entry and keep its ID. Do not count zeros as missing.',
  },
  'aggregate-functions': {
    principle:
      'An aggregate summarizes many input values. SUM without grouping produces one total across all non-null values in the chosen column.',
    worked: 'For prices 2, 3 and 7, `SUM(price)` gives a single result of 12. No price row is rewritten.',
    cue: 'Add the three pts values, keeping the separate id numbers out of the sum.',
  },
  'group-by': {
    principle:
      'GROUP BY gathers rows with equal keys. The aggregate is calculated separately inside each group.',
    worked:
      'For `X:2, Y:5, X:4`, summing by letter yields X with 6 and Y with 5. The X entries contribute together even though they were separated.',
    cue: 'Create one running total for A and another for B. Add each row’s pts to only its own team.',
  },
  having: {
    principle:
      'HAVING tests completed groups. WHERE tests individual rows before grouping. Their thresholds can produce different results.',
    worked:
      'Two entries of 3 for X total 6. `HAVING SUM(pts) > 5` keeps X even though neither entry is above 5 alone.',
    cue: 'Sum the scores by team and compare each total with 8. A tie fails a strict greater-than test.',
  },
  keys: {
    principle:
      'A primary key identifies a row. A foreign key refers to a key in a related table, so the same team can have several scores.',
    worked:
      'One team X has scores 2 and 7. Filtering on X gives two score records, each with its own score ID.',
    cue: 'Find A in teams and then scan every score’s team code. Count score rows separately from team rows.',
  },
  'inner-join': {
    principle: 'An inner join emits a row for each matching pair. A row with no partner contributes nothing.',
    worked:
      'Team X has two scores and Y has none. The join produces two X rows and no Y row because only X forms pairs.',
    cue: 'Match the team code in both tables. For each team name, count the scores that can sit beside it.',
  },
  'outer-joins': {
    principle:
      'A left join preserves every row of the left table. When a left row has no match, the right-hand fields are NULL.',
    worked:
      'For buyers Sam and Lee with only Sam’s order, an inner join shows Sam. A left join from buyers also shows Lee with an empty order field.',
    cue: 'Start with the three teams on the left. Look for a team code absent from scores and check what fills its pts column.',
  },
  union: {
    principle:
      'UNION stacks compatible query results and removes duplicate rows. UNION ALL would keep repeated entries.',
    worked: 'Combining `[X, Y]` with `[Y, Z]` using UNION returns X, Y and Z once each.',
    cue: 'Collect codes from both team columns. Keep a single copy of every code, including ones seen in only one table.',
  },
  subqueries: {
    principle:
      'A subquery is a query inside another statement. Here the inner query produces a single average used by the outer comparison.',
    worked: 'For scores 1, 4 and 7 the average is 4. Testing each score against `> 4` leaves only 7.',
    cue: 'Add the three pts values and divide by three. Use that number in place of the parenthesized query.',
  },
  cte: {
    principle:
      'A common table expression gives a temporary name to a query result within one statement. The outer query can read that named result like a table.',
    worked:
      'Suppose ready contains two orders with IDs 5 and 9. `SELECT id FROM ready` returns those two IDs and drops the other columns.',
    cue: 'Apply the inner threshold first. From the rows named top, read only the field requested by the final SELECT.',
  },
  insert: {
    principle:
      'INSERT supplies values for a new row. Without an explicit column list in this table, the values follow the column order id, team and pts.',
    worked:
      "A row `(9, 'A', 3)` assigns 9 to id, A to team and 3 to pts. If the key is available, the row count grows by one.",
    cue: 'Compare the first new value with existing IDs. Match the other values to their column headings.',
  },
  update: {
    principle:
      'UPDATE changes named fields on rows matched by WHERE. A match on a unique ID can change at most one row.',
    worked:
      '`SET pts = 7 WHERE id = 3` replaces just the score on row 3. Existing team codes and row count stay fixed.',
    cue: 'Find the ID after WHERE. Change only the column after SET and compare all other fields.',
  },
  delete: {
    principle:
      'DELETE removes whole rows for which the condition is true. It does not automatically renumber the surviving primary keys.',
    worked: 'From IDs 4, 5 and 6, deleting ID 5 leaves 4 and 6. The last row still has key 6.',
    cue: 'Match the WHERE value against id. Cross out that whole row and retain the other IDs.',
  },
  transactions: {
    principle:
      'A transaction groups changes until a decision is made. COMMIT saves pending work. ROLLBACK discards it and restores the earlier state.',
    worked:
      'A transaction changes a price from 5 to 8. That transaction can see 8 before rollback. After rollback the stored value is 5 again.',
    cue: 'Write down ID 1’s score in the source table. Compare it with the pending update and the value after rollback.',
  },
  'create-table': {
    principle:
      'CREATE TABLE defines columns, types and constraints in a new table. Defining fields alone creates no records.',
    worked:
      'A new books table with integer id and text title has two columns and zero rows until data is inserted.',
    cue: 'Treat this definition as a fresh database. Count the declared columns and distinguish their types from example data.',
  },
  constraints: {
    principle:
      'A constraint is a rule the database enforces when data changes. A primary key must be unique and present.',
    worked:
      'If ID 8 already exists, inserting another row with ID 8 is rejected even when every other field differs.',
    cue: 'Compare the proposed id with each stored ID before inspecting the team or score.',
  },
  indexes: {
    principle:
      'An index associates search keys with row locations. Several rows can share one indexed value when the index is nonunique.',
    worked: 'For codes X, Y and X on IDs 5, 6 and 7, an index on code maps X to 5 and 7 and Y to 6.',
    cue: 'Group the row IDs by the column inside the index definition. Check whether the original table changes.',
  },
  views: {
    principle:
      'An ordinary view gives a query a name. Reading the view uses that query against the current underlying data.',
    worked:
      'A view of orders above $10 shows a $12 order. If its price falls to $8, it no longer qualifies on the next read.',
    cue: 'Find the stored selection rule after AS. Test each current score to determine which rows the view shows.',
  },
};
export default notes;
