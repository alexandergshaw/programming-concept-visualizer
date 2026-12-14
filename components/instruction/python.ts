import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'first-python-program': {
    principle:
      'Defining a function saves its instructions. A call runs them. Python sets `__name__` to `"__main__"` when this file runs directly.',
    worked:
      'A guarded `main()` that prints Hi displays Hi on a direct run. An import gives the module its own name, so the guard skips the call.',
    cue: 'Trace the guard before entering main. When it runs, substitute the current string for color in print.',
  },
  'turtle-intro': {
    principle:
      'A turtle remembers a position and a heading. Forward moves in the current direction. A left turn rotates it in place by the stated angle.',
    worked:
      'A turtle facing north moves 10 units up, turns left 90 degrees and moves 5 units west. Its path has two straight segments.',
    cue: 'The turtle starts facing east. Track its direction after each turn and draw a line only for a movement.',
  },
  'turtle-moving': {
    principle:
      'Position is a location. Heading is the direction of the next forward movement. Turning changes only the heading.',
    worked:
      'Starting at (0, 0) facing east, forward 6 reaches (6, 0). Turning left 90 degrees leaves it there. Forward 2 now reaches (6, 2).',
    cue: 'Use 76 units for each leg. Mark the location before turning and the new direction before moving.',
  },
  'turtle-pen': {
    principle:
      'The pen controls whether movement leaves a visible line. Raising it preserves the turtle’s position and heading.',
    worked:
      'Move 20 units with the pen down and 10 with it up. The turtle travels 30 units while drawing only the first 20.',
    cue: 'Separate the distance traveled from the distance drawn. Mark the point where `penup()` runs.',
  },
  'turtle-shapes': {
    principle:
      'Walking around a regular polygon makes one complete turn. Divide 360 degrees by the number of equal sides to obtain the turn after each side.',
    worked:
      'A hexagon has six sides. Six 60-degree turns sum to 360 degrees and six equal moves return to the start.',
    cue: 'Count the sides in the selected shape. Multiply the loop count by the turn to check closure.',
  },
  variables: {
    principle:
      'A variable is a name bound to a value. An assignment evaluates its right side with the current bindings, then updates the name on the left.',
    worked: 'After `n = 6`, the statement `n = n + 3` reads 6, computes 9 and binds n to 9.',
    cue: 'Read score’s initial value before evaluating the addition. Replace it only after computing the sum.',
  },
  'numeric-expressions': {
    principle:
      'Parentheses group an expression. Within a group Python performs multiplication before addition.',
    worked:
      '`1 + 2 * 5` gives 11 because 2 times 5 runs first. `(1 + 2) * 5` gives 15 because the sum runs first.',
    cue: 'Mark the operation that comes first. Replace just that part with its value, then finish the remaining operation.',
  },
  'user input': {
    principle:
      'The input function returns text. Adding two strings joins characters. Adding numbers performs arithmetic, so a numeric entry may need conversion.',
    worked:
      'Joining `"6" + "1"` produces `"61"`. Converting the first string with `int("6")` and adding 1 produces 7.',
    cue: 'Check both operands for quotes and conversions before deciding what the plus sign does.',
  },
  'string manipulation': {
    principle:
      'The strip method removes whitespace from both ends. The replace method substitutes each matching substring, including matches in the middle.',
    worked: 'For `" a b "`, stripping leaves `"a b"`. Replacing every space with a dot gives `".a.b."`.',
    cue: 'Count the spaces on each side of Sky. Apply only the selected operation to the original string.',
  },
  ifelse: {
    principle:
      'A conditional expression chooses one of two values. An inclusive comparison accepts an input exactly at the threshold.',
    worked:
      'With `"yes" if n >= 4 else "no"`, a value of 3 gives no. A value of 4 gives yes because equality qualifies.',
    cue: 'Evaluate the comparison to 60 first. Take the value before if when true and the value after else otherwise.',
  },
  logicalandor: {
    principle:
      'Python stops evaluating a Boolean expression once the first operand determines the result. This is called short-circuiting.',
    worked:
      '`False and check()` cannot succeed, so the call is skipped. `False or check()` still needs the call to determine the result.',
    cue: 'Read the first value. Decide whether the second operand could change the outcome before tracing its call.',
  },
  forloops: {
    principle:
      'A for loop visits each item of an iterable. With one argument, range starts at zero and excludes the stop value.',
    worked: '`range(4)` supplies 0, 1, 2 and 3. The loop body runs four times and never receives 4.',
    cue: 'List the integers starting at zero and strictly below 3. Each becomes one printed line.',
  },
  whileloops: {
    principle:
      'A while loop tests its condition before every pass. The update inside the loop lets the next test see a different value.',
    worked:
      'Starting at 1 and printing while `i < 3`, adding one each time prints 1 and 2. Reaching 3 makes the next test fail.',
    cue: 'Start at zero here. Record the value before its increment and retest before each print.',
  },
  'nested-loops': {
    principle:
      'For every outer iteration, the inner loop starts over and runs through all its columns. Each pair produces one printed line.',
    worked: 'Three rows with two columns produce six pairs, beginning at (1, 1) and ending at (3, 2).',
    cue: 'Multiply rows by columns. Both ranges begin at 1 and end just before the specified stop value.',
  },
  'accumulator-pattern': {
    principle:
      'An accumulator carries an updated total from one iteration into the next. Initialize it once before the loop.',
    worked:
      'Starting at zero with 2, 7 and 1 gives successive totals of 2, 9 and 10. Each step adds exactly one new value.',
    cue: 'Use the previous sum as your starting point. Add just the highlighted number.',
  },
  lists: {
    principle:
      'A list stores items in order at positions starting from zero. In a nonempty list the last index is always one less than the length.',
    worked: 'Appending C to `[A, B]` puts it at index 2. Removing A shifts C left to index 1.',
    cue: 'Start with three entries. Update the length after each operation and count positions from zero.',
  },
  tuples: {
    principle:
      'A tuple’s positions cannot be changed after creation. Joining two tuples constructs a new one containing both sequences.',
    worked:
      '`(1, 2) + (7,)` yields `(1, 2, 7)`. The comma makes the right value a one-item tuple. The first tuple still contains two items.',
    cue: 'Count the positions in the result separately from those in the original tuple.',
  },
  'sequence-slicing': {
    principle:
      'A forward slice starts at the first index and stops before the second. A negative index counts backward from the end.',
    worked: 'From `[4, 6, 8, 9]`, `[1:3]` selects positions 1 and 2, giving `[6, 8]`. Index −1 refers to 9.',
    cue: 'List the positions at or above start and strictly below stop. Check whether any satisfy both limits when the bounds are equal.',
  },
  sets: {
    principle: 'A set stores distinct members. Adding a value already in the set leaves its size unchanged.',
    worked: 'Adding 2 to `{1, 2}` still leaves two members. Adding 4 creates a third.',
    cue: 'Look for the value among 3, 5 and 8. Ignore the display order when checking membership.',
  },
  dicts: {
    principle:
      'A dictionary pairs a unique key with a value. Assigning an existing key updates its value. A new key creates a new pair.',
    worked:
      'With `{"x": 1}`, assigning 4 to x leaves one pair. Assigning 4 to y too leaves two pairs with equal values.',
    cue: 'Count distinct keys. Compare A and C with the starting keys A and B.',
  },
  'comprehensions-sorting': {
    principle:
      'A comprehension can filter records before a sort. Python’s stable sort preserves the input order of records with equal keys.',
    worked:
      'Given Kai 2, Lin 1 and Sol 1, sorting by hours puts Lin and Sol before Kai. Lin stays ahead of Sol because they tie.',
    cue: 'Discard zero hours first. Group equal hours in original order before reading the names from smallest to largest.',
  },
  'function-basics': {
    principle:
      'Calling a function binds its arguments to parameters. Return passes the computed value back to the call site.',
    worked: 'For `def square(n): return n * n`, calling `square(4)` substitutes 4 twice and returns 16.',
    cue: 'Replace both occurrences of n with the argument in the chosen call. Multiply before returning.',
  },
  recursion: {
    principle:
      'Each recursive call has its own input and pauses while a smaller call computes a result. A base case returns without making another call.',
    worked: 'If `f(1) = 1` and `f(n) = n × f(n−1)`, then `f(2)` waits for 1 and multiplies by 2.',
    cue: 'Start at 3. Write each pending multiplier down, then use the value from the base case to finish the calls in reverse.',
  },
  modules: {
    principle:
      'An import decides which name is available in the current file. Importing the whole module requires a prefix to reach a function.',
    worked:
      'After `import math`, use `math.ceil(2.1)`. After `from math import ceil`, use `ceil(2.1)`. Both produce 3.',
    cue: 'Read the name that follows import. Determine whether sqrt needs the module prefix.',
  },
  'math-library': {
    principle:
      'Floor chooses the greatest integer at or below a value. Ceiling chooses the least integer at or above it. These directions still apply below zero.',
    worked:
      'For −1.7 the neighboring integers are −2 and −1. Floor moves left to −2 and ceiling moves right to −1.',
    cue: 'Place −2.3 between its two integer neighbors. Choose the lower or higher neighbor according to the function.',
  },
  'text-files': {
    principle:
      'Reading a file line by line includes whitespace. Stripping a whitespace-only line leaves an empty string, which fails a truth test.',
    worked:
      'A line containing `"  west  "` becomes west and is stored as West. A line containing only spaces becomes empty and is skipped.',
    cue: 'Apply strip before testing name. Append a capitalized value only if characters remain.',
  },
  'statistics-json': {
    principle:
      'The mean divides the total by the count. The median uses the ordered middle value or pair. JSON encoding represents those calculated results as text.',
    worked:
      'For `[1, 3, 5, 11]`, the mean is 20 ÷ 4 = 5. The two middle values average 4, giving the median.',
    cue: 'Insert 6 into the ordered minutes before choosing the middle pair. Recalculate the total and count independently.',
  },
  'classes-objects': {
    principle:
      'A class defines how to build an object. Each instance can store its own attributes. Here Point stores its argument in x.',
    worked: 'Creating `p = Point(5)` and `q = Point(9)` gives p an x of 5 and q an x of 9.',
    cue: 'Match the name before the dot to its own constructor call. Read the value passed to that instance.',
  },
  'attributes-methods': {
    principle:
      'An attribute holds a value on an object. A method can read or change that same object’s attributes. Here increment adds one.',
    worked:
      'A counter starting at 6 stays at 6 when read. Calling increment once makes the next read return 7.',
    cue: 'This counter starts at 2. Count method calls separately from simple reads.',
  },
  inheritance: {
    principle:
      'Python searches the object’s class for a method, then its parent classes. An override supplies a more specific implementation.',
    worked:
      'If Bird inherits Animal’s sound method, both use that implementation. Defining sound on Bird makes a Bird call use the newer method first.',
    cue: 'Check the Cat class for speak. If the body contains only pass, continue the lookup in Animal.',
  },
  encapsulation: {
    principle:
      'A public method can enforce a rule before changing an internal value. This setter accepts levels from 0 through 10 and raises ValueError outside that range.',
    worked: 'Setting level to 6 succeeds. Trying 11 fails the upper bound, so the stored level remains 6.',
    cue: 'Check each candidate against both ends of the allowed interval before writing it.',
  },
  polymorphism: {
    principle:
      'Different classes may answer the same method call using different formulas. The receiving object determines which implementation runs.',
    worked:
      'A square of side 2 returns 2 × 2 = 4 for area. A rectangle of width 2 and height 5 returns 2 × 5 = 10.',
    cue: 'Identify the shape before choosing the factors. A square uses its one side twice.',
  },
  abstraction: {
    principle:
      'An interface describes what an operation does while hiding storage details. Text streams can share a read operation regardless of their source.',
    worked:
      'A file containing sun and an in-memory stream containing sun both yield the same three characters when read from the start.',
    cue: 'Both sources here contain hi. Track where those characters come from and what reaches the caller.',
  },
  'exceptions-validation': {
    principle:
      'Conversion can raise an exception before a range check runs. A continue starts the next pass, a break exits, and a for-loop else runs only after completion without a break.',
    worked:
      'With inputs `"bad"` and `"-2"`, the first fails conversion and the second fails the range check. Neither reaches break, so the loop’s else runs.',
    cue: 'Mark each attempt as a conversion failure, a range failure or accepted. Check for a break before reading the last line.',
  },
  'debugging-refactoring': {
    principle:
      'An assertion compares actual behavior with an independently calculated expectation. An explicit argument replaces a default parameter value.',
    worked:
      'If a fee is added to the price, `assert add_fee(8, 2) == 10` checks a custom fee. Using only 8 would test the default instead.',
    cue: 'Add the given fee to the price by hand. Supply both arguments and compare the return value with that sum.',
  },
  'program-design': {
    principle:
      'Functions can divide responsibilities. Here validation checks that a rating is from 1 through 5, then a second function recommends ratings of at least 4.',
    worked:
      'A rating of 2 passes validation and receives Skip. A rating of 6 raises an error before any label is chosen.',
    cue: 'Check the allowed range first. Only valid inputs reach the recommendation threshold.',
  },
  'project-testing': {
    principle:
      'A regression test compares the full returned result with an expected result. Inputs exactly on a boundary expose the difference between strict and inclusive comparisons.',
    worked:
      'At a threshold of 3, a valid item rated 3 contributes its minutes with `>=` and contributes nothing with `>`. Its minutes were valid in both cases.',
    cue: 'Find a valid duration with a rating exactly equal to 4. Track selected IDs, total minutes and invalid durations separately.',
  },
  'len-function': {
    principle:
      'The length of a collection is the number of items it contains. For a string each character, including a space, contributes one.',
    worked: '`len("a b")` gives 3 while `len(["a b"])` gives 1 because the list contains one string.',
    cue: 'Identify the outer container. Count only the items directly inside it and keep that count separate from the last index.',
  },
};
export default notes;
