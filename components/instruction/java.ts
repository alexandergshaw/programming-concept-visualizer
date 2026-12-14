import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'java-git': {
    principle:
      'A string stores characters, including leading zeros. An integer stores a number. When one side of `+` is text, Java joins the display values.',
    worked:
      '`"Box " + "03"` yields `Box 03`. With the integer 3 the same expression produces `Box 3` because no formatting was stored.',
    cue: 'Check the type of label before joining it. Printing uses your local file. Sharing a revision requires committing and pushing it.',
  },
  objects: {
    principle:
      'A reference tells Java which object to use. Assigning one reference to another copies that connection. Each `new` creates a separate instance.',
    worked:
      'If x and y point to one counter at 4, `y.n++` makes `x.n` read 5. If y points to a second counter, x stays at 4.',
    cue: 'Draw one box per `new Counter()`. Point a and b to their boxes, then update only the box reached through b.',
  },
  validation: {
    principle:
      'Parsing asks whether text can be read as an integer. A range check asks whether that integer is allowed. An exception skips to the first matching handler.',
    worked:
      '`"cat"` fails while parsing. `"-3"` parses successfully, then fails a positive-number rule. The failures come from different lines.',
    cue: 'Start with `parseInt`. Reach the comparison only if conversion succeeds. Match the first exception to a catch block.',
  },
  collections: {
    principle:
      'A list keeps repeated entries. A set stores each distinct value once. Java string equality distinguishes lowercase and uppercase letters.',
    worked:
      'The list `["A","A","a"]` has three items. A set made from it has two because the uppercase copies are equal.',
    cue: 'Compare spelling and case character by character. Count all entries for the list and one representative per distinct spelling for the set.',
  },
  inheritance: {
    principle:
      'For an overridden instance method, Java starts with the actual object’s class and uses the inherited implementation if the subclass supplies none.',
    worked:
      'A variable declared Animal holds a Dog. Its call to speak uses Dog’s implementation when available. Removing that override reveals Animal’s version.',
    cue: 'Find the class after `new`. Look there for `name()` first, then look in its parent.',
  },
  interfaces: {
    principle:
      'Two objects can implement the same operation differently. In nested calls, the inner call produces the argument consumed by the outer one.',
    worked:
      'Starting with 4, doubling and then adding one gives 9. Adding one and then doubling gives 10 because doubling now includes the extra one.',
    cue: 'Write the result of the innermost `apply` beside it. Substitute that number into the next rule.',
  },
  files: {
    principle:
      'A loop reads the lines in order. `strip()` removes surrounding whitespace. `continue` skips one iteration, while `break` exits the loop.',
    worked:
      'With lines Sam, blank and Lee, skipping the blank prints both names. Stopping at the blank prints only Sam.',
    cue: 'The example file contains Ada, a blank line and Jo, in that order. At the blank line, check whether another iteration is possible.',
  },
  debugging: {
    principle:
      'A boundary test uses the exact value where a rule changes. Strict and inclusive comparisons differ precisely at equality.',
    worked: 'For “at least 5,” both `> 5` and `>= 5` reject 4 and accept 6. Only the second accepts 5.',
    cue: 'Write the required result at the threshold first. Compare it with the operator in the code, then test one value on either side.',
  },
  sql: {
    principle:
      'A WHERE condition filters each row before sorting. A second sort key decides the order when the first values tie.',
    worked:
      'If Ana and Eli both score 5, `points >= 5` includes both. Alphabetical order puts Ana first. A strict `> 5` excludes both.',
    cue: 'Use the three rows in the comments. Cross out scores that fail the new operator and alphabetize tied names.',
  },
  persistence: {
    principle:
      'An upsert inserts a new key or updates a row matching a unique key. A later SELECT still uses its own condition.',
    worked:
      'A saved row has ID 4 and theme blue. Writing red to ID 4 replaces blue. Writing red to ID 5 leaves a later lookup of ID 4 blue.',
    cue: 'Track each ID in its own row. Compare the second insert’s ID with the existing key, then reread the last WHERE clause.',
  },
  events: {
    principle:
      'An event listener runs once per event. A counter created outside the listener can persist between calls. A local counter created inside starts over each time.',
    worked:
      'A shared counter starting at 5 displays 6 and then 7. Creating it at 5 for each click displays 6 twice.',
    cue: 'Find where the counter is constructed relative to the braces. Write its starting value for each click before adding one.',
  },
  accessibility: {
    principle:
      'A visible label, a programmatic association and a keyboard shortcut serve different purposes. An association links descriptive text to a particular input.',
    worked:
      'Creating a label reading Email places text on screen. Calling `emailLabel.setLabelFor(emailField)` identifies the control that the label describes.',
    cue: 'Find the call that receives the field object. A key code configures keyboard access. A text error should also explain how to correct a value.',
  },
  queues: {
    principle:
      'A queue serves items in arrival order. `peek` reads the head, `poll` removes and returns it, and polling an empty ArrayDeque returns `null`.',
    worked: 'For `[X, Y]`, peeking returns X and leaves both items. Polling returns X and leaves only Y.',
    cue: 'Write the queue after each call. Cross out a name only when it is removed, then check whether any item remains for the next call.',
  },
  rates: {
    principle:
      'Java evaluates multiplication and division left to right at equal precedence. Dividing two integers discards the fractional part before a later multiplication can use it.',
    worked:
      '`3 / 5 * 100` becomes `0 * 100`. Starting with `100.0 * 3 / 5` keeps the fractional precision and gives 60.0.',
    cue: 'Group A has 4 yes out of 8 and group B has 6 out of 15. Check the operands of the first division before considering the return type.',
  },
  integration: {
    principle:
      'Each operation consumes the previous output. Text cleanup, whole-number parsing, unit conversion and formatting can fail independently.',
    worked:
      '`" 3 "` becomes `"3"`, then 3, then 180 seconds. `"3.5"` still contains a decimal point after trimming, so integer parsing fails.',
    cue: 'Write down the value and its type after each call. Stop at the first operation that cannot accept that input.',
  },
  release: {
    principle:
      'A clamp enforces two bounds. The inner minimum caps the high end. The outer maximum raises any value below the floor.',
    worked:
      'Clamping to 2 through 8 turns 1 into 2 and 12 into 8. Removing the lower check lets 1 through unchanged.',
    cue: 'Test below, inside and above the range. Compare the intermediate minimum with the final value and find the case where the outer call matters.',
  },
};
export default notes;
