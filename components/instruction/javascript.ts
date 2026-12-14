import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  variables: {
    principle:
      'A variable declared with let can be assigned a new value. The shorthand `+=` adds to the current value and stores the result.',
    worked: 'After `let n = 3`, the update `n += 5` reads 3, adds 5 and writes 8.',
    cue: 'Find the initial score. Use it as the left operand when you reach the update.',
  },
  constants: {
    principle:
      'A const declaration fixes the binding between a name and a value. An object reached through that binding can still have writable properties.',
    worked:
      'For `const pen = {ink: 3}`, assigning `pen.ink = 2` changes the same object. Assigning `pen = {}` tries to replace the binding and fails.',
    cue: 'Look to the left of the assignment. Distinguish box itself from a property reached through box.',
  },
  'data types': {
    principle:
      'With primitive numbers, plus adds. When either primitive is a string, plus converts the other to text and joins them.',
    worked: '`2 + 8` produces 10. `"2" + 8` produces the string `"28"` because the left operand is text.',
    cue: 'Check for quote marks on either operand before deciding whether to calculate or join.',
  },
  'identity-operators': {
    principle:
      'For objects, strict equality compares identity. Two separate object creations give different references even when their contents match.',
    worked:
      'After `const b = a`, both names refer to one object, so `a === b` is true. Each separate `{}` creates another object.',
    cue: 'Count object creations and draw an arrow from each variable to the object it receives.',
  },
  'equality-operators': {
    principle:
      'Strict equality requires compatible values of the same type. Loose equality can convert numeric text to a number for comparison with a number.',
    worked:
      '`"8" == 8` becomes a numeric comparison and succeeds. `"8" === 8` fails because the types differ.',
    cue: 'Check the types on either side and count the equals signs. Apply conversion only when the operator allows it.',
  },
  'ternary-operator': {
    principle:
      'A conditional expression evaluates its test and chooses one of two expressions. The true path follows the question mark and the false path follows the colon.',
    worked:
      'With `n >= 3 ? "go" : "wait"`, 2 selects wait and 3 selects go because the boundary is included.',
    cue: 'Compare the age with 18 first. Follow only the side selected by that truth value.',
  },
  conditionals: {
    principle:
      'An if statement chooses a block based on a test. A strict greater-than comparison excludes equality.',
    worked: 'For `if (n > 2)`, 2 takes the else path and 3 enters the first block.',
    cue: 'Compare each input with 5. Read the actual symbol carefully before choosing the message.',
  },
  'switch-statement': {
    principle:
      'A switch compares its input to case labels using strict equality. If there is no match it can use default. A return ends the function immediately.',
    worked:
      'In a switch with a case for red and a default, blue reaches the default. Red would use the matching case instead.',
    cue: 'Compare the input string exactly with the A label. Follow the first return that runs.',
  },
  loops: {
    principle:
      'A counted loop initializes once, tests before each pass and updates after the body. A false test stops the loop.',
    worked:
      'Starting at 1 and repeating while `i < 4` prints 1, 2 and 3. The test at 4 fails before printing.',
    cue: 'Begin at zero. List the values strictly less than 3, then mark the first failed test.',
  },
  arrays: {
    principle:
      'Arrays store an ordered sequence indexed from zero. Push appends at the end. Unshift inserts at the front and shifts existing positions.',
    worked:
      'Starting with `[2, 4]`, pushing 7 gives `[2, 4, 7]`. Unshifting 7 into the original gives `[7, 2, 4]`.',
    cue: 'Start each option with the original three items. Find which end receives 9.',
  },
  sets: {
    principle:
      'A Set keeps each distinct member once. Adding an existing numeric value again leaves the size unchanged.',
    worked: 'Adding 6 twice to a new set gives one member. Adding 7 then raises its size to two.',
    cue: 'Check whether 5 or 9 is already present in the starting set. Count members rather than insertion attempts.',
  },
  maps: {
    principle:
      'A Map links each key to a value. Setting a known key updates its entry while setting a new key grows the collection.',
    worked: 'With `X → 2`, setting X to 7 keeps one entry. Setting Y to 7 as well creates a second entry.',
    cue: 'Compare each key with the original A and B. Count keys independently of their stored values.',
  },
  functions: {
    principle:
      'A call supplies arguments to parameters. An arrow function with an expression body returns that expression’s value.',
    worked: 'For `const triple = n => n * 3`, calling `triple(4)` substitutes 4 for n and returns 12.',
    cue: 'Read the argument inside the call. Substitute it into the multiplication before reading the result.',
  },
  'event listeners': {
    principle:
      'An event listener pairs a specific event type with a function. Registration sets up the response. The matching event causes the function to run.',
    worked:
      'A change listener on a field waits while the field merely gains focus. Committing a changed value triggers its handler.',
    cue: 'Read the event name in addEventListener. Match it with the action on the example button and watch the count.',
  },
  'event-driven dom': {
    principle:
      'An event handler can update a property on a document node. The Boolean hidden property controls whether that element is displayed.',
    worked: 'If `show` is true, `!show` is false. Assigning false to hidden makes the details visible.',
    cue: 'Locate panel in the code. Reverse show once for the exclamation mark, then interpret the hidden property.',
  },
  'javascript-errors': {
    principle:
      'A missing variable name causes a ReferenceError. Reading a property from a known null value causes a TypeError. The first failed operation stops the expression.',
    worked:
      '`unknownTotal + 2` fails at lookup if the name was never defined. `null.size` reaches the property access with an unusable value.',
    cue: 'Decide whether the name resolves to a value before examining the operation attempted on it.',
  },
  'try-catch-finally': {
    principle:
      'A try block runs first. If it throws, a matching catch handles the error. Finally runs as control leaves either path.',
    worked:
      'Parsing `"{}"` succeeds and proceeds to cleanup. Parsing `"{"` throws for a missing closing brace, so error handling runs before cleanup.',
    cue: 'Check that the array brackets match. Trace the catch only for invalid JSON and the final block on either path.',
  },
  'object-fundamentals': {
    principle:
      'Property lookup begins with the object, then searches its prototype chain. A property absent throughout gives undefined.',
    worked:
      'For `const book = {pages: 80}`, `book.pages` returns 80. A missing `book.price` returns undefined.',
    cue: 'Compare the name after the dot with the keys available on item. Check whether a value is actually stored.',
  },
  'inheritance-hierarchies': {
    principle:
      'A JavaScript object can delegate property lookup to its prototype. A property on the object itself takes precedence over an inherited one.',
    worked:
      'A prototype supplies color blue. Giving a child its own color red makes that child read red while the prototype stays blue.',
    cue: 'Check for an assignment to `a.x` first. If no own value exists, follow the prototype link.',
  },
  'object-patterns': {
    principle:
      'A factory function can create a fresh object on every call. Updating one object changes only that instance.',
    worked:
      'Two calls returning `{n: 1}` create separate counters. Increasing the first to 2 leaves the second at 1.',
    cue: 'Draw a new box for every call to make. Check which box the final property read uses.',
  },
  'function-parameters': {
    principle:
      'A default parameter supplies a value when the caller omits the argument or passes undefined. Zero is an explicit argument.',
    worked: 'With `function f(n = 6)`, calling `f()` starts n at 6 while `f(0)` starts n at 0.',
    cue: 'Read the parentheses of each call. Distinguish no argument from an argument whose numeric value is zero.',
  },
  'scope-closures': {
    principle:
      'A closure keeps access to the bindings in its surrounding scope. Later calls can read values changed by earlier calls.',
    worked:
      'A function that runs `++n` with an initial n of 4 returns 5 and then 6 because both calls update the same binding.',
    cue: 'Count the calls made after initialization. Apply each increment before returning its value.',
  },
  'modules-patterns': {
    principle:
      'A named export exposes a binding from a module. An import can keep that name or assign it a local alias.',
    worked:
      'If one file exports size, `import {size as width}` binds width in the receiving file. The original export is still called size.',
    cue: 'Read the exported name first. Look for `as` to decide which local name the receiving file uses.',
  },
  'jquery-basics': {
    principle:
      'A selector describes which elements a jQuery operation affects. A tag matches every element of that type and a dot adds a class requirement.',
    worked:
      'With two paragraphs and only one marked note, `$("p")` finds both while `$("p.note")` finds just the marked one.',
    cue: 'Both rows are list items. Gold alone has the featured class. Read the selector before applying the highlight.',
  },
  'jquery-selectors-chaining': {
    principle:
      'Each step in a chain operates on the selection returned by the previous step. The first method narrows the collection to one element.',
    worked:
      'For three matching paragraphs, `$("p").first().addClass("selected")` marks only the earliest paragraph in document order.',
    cue: 'Start with Blue followed by Gold. Check whether first runs before the class is added.',
  },
  'jquery-dom-manipulation': {
    principle:
      'Append puts a child after existing children. Prepend places it before them. Both preserve the relative order of the existing children.',
    worked: 'Starting with A and B, appending X gives A, B, X. Prepending X instead gives X, A, B.',
    cue: 'Find the selected parent list. Track which side of Blue and Gold receives the new item.',
  },
};
export default notes;
