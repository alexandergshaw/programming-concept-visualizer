import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'what-is-a-database': {
    principle:
      'A database organizes records so related facts can be retrieved together. Relational tables connect through shared key values.',
    worked:
      'One author with code X has two books labeled X. Matching the code links both titles to that author without repeating the author’s name.',
    cue: 'Compare the team code in the left table with every code in the right table.',
  },
  'why-databases': {
    principle:
      'Storing a shared fact once reduces inconsistent updates. Other records can keep a stable key when the descriptive text changes.',
    worked:
      'A department changes its name but keeps ID 7. All employees referring to 7 still belong to the same department.',
    cue: 'Follow team A’s code through a rename. Check which table contains the full name.',
  },
  dbms: {
    principle:
      'A database management system handles requests and enforces rules. A unique primary key cannot identify two different rows.',
    worked:
      'A request to read row X leaves the data alone. Renaming X’s key to an existing Y would give two rows the same key and must fail.',
    cue: 'Check the team keys A, B and C before accepting a proposed change to B.',
  },
  'database-types': {
    principle:
      'Relational storage separates related records into tables. A document can embed a collection of related values inside a single record.',
    worked:
      'An order can link to two item rows by ID or contain a list of both items inside its own document.',
    cue: 'Locate the team’s points. Compare following a shared code with reading a nested list.',
  },
  'tables-rows-columns': {
    principle:
      'A row collects facts about one record. A column records the same kind of fact across many records.',
    worked:
      'The row `7, X, 12` describes one score. The points column alone may contain 12 alongside other scores.',
    cue: 'Follow a highlighted row horizontally across id, team and pts. Use the column headings to interpret each value.',
  },
  'database-tables': {
    principle:
      'A table can contain a parent record even when no child rows refer to it. Count related rows by matching the parent key.',
    worked: 'A category with ID 9 and no products still exists. Its matching product count is zero.',
    cue: 'Find Oak or Elm on the left. Look up that code in the scores table and count every match.',
  },
  'primary-keys': {
    principle:
      'The primary key must uniquely identify a record in its own table. The same value may appear many times as a reference elsewhere.',
    worked:
      'A library has one member with ID 6. Three loans may all record 6 without creating duplicate member records.',
    cue: 'Count occurrences of the selected code in teams first. Treat the corresponding scores as references.',
  },
  'foreign-keys': {
    principle:
      'A foreign key requires a non-null reference to match an existing parent key. This prevents a record from pointing to a missing parent.',
    worked:
      'If the parent table contains X and Y, a child labeled X is valid. A child labeled Z has no parent and fails the check.',
    cue: 'Compare each proposed code with the complete set of team keys A, B and C.',
  },
  'relationship-types': {
    principle:
      'One-to-many means a parent can have several children while each of those children belongs to one parent in this example.',
    worked: 'A customer can place three orders. Each of those order rows still identifies just one customer.',
    cue: 'Trace the same code from one team to all matching scores. Count links in each direction.',
  },
  'er-diagrams': {
    principle:
      'An entity represents a kind of record. A relationship joins two entity types. The symbol `1` marks a single parent and `*` allows many related records.',
    worked:
      'An invoice with four lines has one invoice record and four line records. Following a line back reaches one invoice.',
    cue: 'Read the diagram from teams to scores, then reverse direction. Compare the counts at the two ends.',
  },
  'schema-design': {
    principle:
      'A schema specifies where facts belong. A field describing a team belongs with that team’s key, while a measurement belongs with its score ID.',
    worked:
      'A book’s title is stored once with its book ID. A loan records the book ID and checkout date, so correcting the title takes one edit.',
    cue: 'Check whether a team name depends on the team code or on the individual score.',
  },
  normalization: {
    principle:
      'Normalization separates repeated facts into related tables so each fact has one place to be updated.',
    worked:
      'If two orders repeat a customer address, moving the address into a single customer row makes a correction apply to both orders through the key.',
    cue: 'Count copies of Oak before and after linking by team code. Shared key values can legitimately repeat.',
  },
  denormalization: {
    principle:
      'Denormalization deliberately copies related data to simplify a frequent read. Each copy adds work when the original fact changes.',
    worked:
      'Storing a product name on five report rows saves a lookup while reading. A corrected name can now require five coordinated updates.',
    cue: 'Count the repeated names in the score rows and consider how many edits a rename would require.',
  },
  crud: {
    principle:
      'Create, read, update and delete describe the four basic record operations. Reading preserves the records. Creating adds a new one.',
    worked:
      'Reading two orders returns the same two. Creating a third with a new ID increases the stored count by one.',
    cue: 'Compare the row count and highest score ID before and after Create.',
  },
  'data-integrity': {
    principle:
      'Referential integrity means that links between records remain valid. A foreign key check can reject a reference before it enters the table.',
    worked:
      'A score labeled Q cannot be linked if only teams R and S exist. Rejecting the row prevents an orphaned score.',
    cue: 'Look for the proposed team code in the parent table before accepting the score.',
  },
  indexes: {
    principle:
      'An index groups search values with pointers to matching rows. A scan examines the data directly. Both should identify the same matches.',
    worked:
      'For rows 2 and 6 labeled west, a west index entry points to both IDs. A complete scan finds the same two rows.',
    cue: 'List the IDs with team A, then compare the list with the index entry.',
  },
  'transactions-acid': {
    principle:
      'Atomicity requires all changes in one transaction to succeed together or be discarded together. A pending write is made durable by a successful commit.',
    worked:
      'Moving one item from shelf X to Y requires both counts to change. If the second change fails, rolling back restores both original counts.',
    cue: 'Trace the new score with ID 4. Compare the rows visible after commit with those after rollback.',
  },
  'sql-vs-nosql': {
    principle:
      'A relational model uses rows and keys. A document database can group nested values together. Both can represent the same facts.',
    worked:
      'An author and two related book rows can become one document containing the author and an array of two titles.',
    cue: 'Match each point value in the table with its place in the document. Check which key identifies the group.',
  },
  'nosql-types': {
    principle:
      'A key-value store retrieves a value by its lookup key. A document model represents named fields and nested structures within a record.',
    worked:
      'The pair `X → [2, 5]` gives two scores directly. A document can include those scores alongside a descriptive team name.',
    cue: 'Compare what you can learn from key A alone with the named fields in the document.',
  },
  choosing: {
    principle:
      'A useful data model supports common reads and updates. Embedding can gather related data for one read. Separate rows can simplify independent edits.',
    worked:
      'A frequently read menu may keep its sections together. Shared ingredient details are easier to correct when stored once.',
    cue: 'Trace how many structures you visit to retrieve a team name and every score. Consider where a later edit would go.',
  },
  backups: {
    principle:
      'A snapshot preserves the records present when it was taken. Changes after that point need a newer backup or a separate recovery history.',
    worked:
      'A copy made with IDs 1 and 2 cannot contain ID 3 added an hour later. Restoring that copy alone returns two records.',
    cue: 'Compare the IDs in the saved copy with current data. Identify the row added afterward.',
  },
  security: {
    principle:
      'A reporting role should receive the minimum detail required for its task. Aggregation can answer a totals question without revealing individual records.',
    worked:
      'Two values 3 and 5 can be reported as a group total of 8. The reader can use the total without seeing the separate rows.',
    cue: 'The reader needs team totals. Check which view supplies the sum while omitting individual score IDs.',
  },
  scaling: {
    principle:
      'A read replica is a copy that can serve queries while the primary handles updates. Replication may take time.',
    worked:
      'If the primary just added ID 10 but a replica ends at 9, a report on the replica can briefly miss the new row.',
    cue: 'Look for the newest score in both copies. Decide whether this read can tolerate a delay.',
  },
};
export default notes;
