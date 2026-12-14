import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'introduction-computers-run-programs': {
    principle:
      'A program supplies instructions and values. The processor executes each instruction, then saves the result for later steps.',
    worked:
      'An add instruction given 4 and 5 writes 9. A multiply instruction given those same values writes 20.',
    cue: 'Keep 2 and 3 fixed and read the operation between them. Identify which part of the input changed.',
  },
  'compilers-interpreters': {
    principle:
      'Translation turns source code into operations a machine can perform. A compiler can produce a runnable file in advance. An interpreter processes instructions during execution.',
    worked:
      'One program is built on Monday and its executable runs Tuesday. Another is handed to an interpreter on Tuesday. Only the first path shows a separate build.',
    cue: 'Look for the product of translation and whether it already exists when execution begins. Some real systems combine both paths.',
  },
  hardware: {
    principle:
      'Working memory holds active data while powered. Persistent storage keeps saved data across a shutdown.',
    worked:
      'You save a draft, type another sentence and lose power before saving again. With autosave off, the saved draft remains and the latest change is lost.',
    cue: 'Identify which version reached storage before power was removed.',
  },
  memory: {
    principle:
      'A bit pattern needs an interpretation. The places in a byte have weights 128, 64, 32, 16, 8, 4, 2 and 1. ASCII assigns characters to numbers.',
    worked:
      '`01000010` sets 64 and 2. Its numeric value is 66, which represents B in ASCII. The alphabet starts at 65 for A.',
    cue: 'Add only the weights under ones. Use that sum directly for a number or find its letter in the ASCII mapping.',
  },
  'big-o-notation': {
    principle:
      'Big O describes how work grows with input size. A scan visits every item, while repeated halving removes half the remaining possibilities each time.',
    worked:
      'Going from 2 to 4 items takes a full scan from 2 to 4 visits. Halving to reach one item takes 1 step at size 2 and 2 at size 4.',
    cue: 'Compare the printed counts for log₂ n, n and n² as n doubles. The chart rescales for each input.',
  },
  stacks: {
    principle:
      'A stack adds and removes items at the same end, called the top. The most recent addition leaves first.',
    worked: 'Push A and then B. Popping removes B, uncovering A. Pushing C now puts C above A.',
    cue: 'The rightmost cell is the top. Remove one item there before adding 9.',
  },
  queues: {
    principle: 'A queue accepts items at the back and serves them from the front in arrival order.',
    worked: 'For a line of A, B and C, serving once leaves B and C. Adding D puts it behind C.',
    cue: 'The left end is the front. Track who remains first when 9 arrives at the right.',
  },
  trees: {
    principle:
      'A binary search tree keeps smaller values in the left subtree and larger ones in the right. Each comparison rules out a branch.',
    worked:
      'Searching for 7 from a root of 10 goes left. If that node holds 5, go right next because 7 is larger than 5.',
    cue: 'Compare 12 with the highlighted value each time. Stop on equality.',
  },
  'algorithm-analysis': {
    principle:
      'Operation counts let us compare algorithms without relying on one computer’s speed. A pair of full nested loops performs one operation for every ordered pair.',
    worked:
      'Three outer passes with three inner steps give 9 operations. Six passes with six steps give 36. Both loop lengths doubled.',
    cue: 'Compute n times n for the pairs and compare it with one pass over n items. Read the values at the ends of the bars.',
  },
  'recursion-viz': {
    principle:
      'A recursive call pauses its caller until a smaller version of the problem returns. A base case supplies the first value that needs no further calls.',
    worked: 'For `f(n) = n × f(n−1)` and `f(1) = 1`, the call `f(2)` waits for 1 and then returns 2 × 1.',
    cue: 'Write down each waiting multiplier starting at 3. Apply them in reverse order once the input reaches 1.',
  },
  searching: {
    principle:
      'Searching compares a target with a candidate. Knowing that values are ordered lets one comparison rule out many candidates.',
    worked:
      'For `[2, 4, 6]` and target 6, comparing with 4 rules out both 4 and everything smaller. Only 6 remains.',
    cue: 'Start at 8 and compare the target 12 with each visited value. Keep the branch where a match is still possible.',
  },
  sorting: {
    principle:
      'An adjacent swap exchanges two neighbors that are out of order. Repeating that comparison moves a large value to the right.',
    worked:
      'One pass over `[7, 2, 4]` first gives `[2, 7, 4]` and then `[2, 4, 7]`. Only two positions change per swap.',
    cue: 'Follow 8 through the row. Compare it with just its next neighbor each time.',
  },
  'membership-operators': {
    principle:
      'A membership test asks whether the collection contains a matching item. Its result is a Boolean value.',
    worked:
      '`2 in [1, 2, 4]` is true. Testing 3 gives false even though it falls between two stored numbers.',
    cue: 'Compare the requested value with the actual entries in `[2, 3, 5]`, one at a time.',
  },
  'boolean-logic': {
    principle: 'For Boolean inputs, AND requires both conditions and OR requires at least one.',
    worked:
      'With a valid ticket and no wristband, a rule requiring both fails. A rule accepting either succeeds.',
    cue: 'Keep the two truth values fixed. Count how many true inputs the selected operator requires.',
  },
  'none-type': {
    principle:
      'Python uses `None` to represent the absence of a value. Zero is a known number, even though both fail a simple truth test.',
    worked:
      'A survey with no recorded count uses `None`. A completed survey reporting no visitors stores 0. Only the first has a missing count.',
    cue: 'Read `is None` as an identity check for the special missing value.',
  },
  'string-methods': {
    principle:
      'Strings are immutable. A case conversion returns another string, leaving the original characters available for reuse.',
    worked:
      'If `word = "Tea"`, then `word.upper()` produces `"TEA"`. Reading word again still gives `"Tea"`.',
    cue: 'Apply the selected method to Blue and check whether the new value is assigned back to the original name.',
  },
  'linked-lists': {
    principle:
      'A linked list stores a reference to the next node in each node. Traversal follows these references in order.',
    worked: 'To add B between A and C, point B to C and A to B. The next visit after A now reaches B.',
    cue: 'Read the arrows out of 3 and 4. A node becomes unreachable from the start if no remaining link leads to it.',
  },
  'searching-algorithms': {
    principle:
      'A linear search checks candidates in sequence. An ordered search can skip a whole subtree when its values are on the wrong side of the target.',
    worked:
      'To find 9, a search starting at 6 skips everything below 6. If its next node is 11, only smaller descendants of 11 can still qualify.',
    cue: 'Keep a lower and upper limit for 12. Narrow the interval after each visit to 8 and 14.',
  },
};
export default notes;
