import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'php-strings': {
    principle:
      'PHP uses a dot to join strings and a plus sign for arithmetic. The echo statement writes the result into the response.',
    worked:
      '`echo "1" . "8"` writes 18 because it places the characters side by side. `echo 1 + 8` writes 9 because it adds the numbers.',
    cue: 'Read the operator between the values first. When joining strings, include only spaces actually inside the quotes.',
  },
  'php-variables': {
    principle:
      'A PHP variable begins with a dollar sign. Assignment computes the expression on the right, then stores it under the name on the left.',
    worked: 'If `$n = 2`, then `$n = $n + 6` reads 2 and stores 8. A later `echo $n` writes 8.',
    cue: 'Read assignments from top to bottom. Cross out the old value only after using it to calculate the new one.',
  },
  'php-comparisons': {
    principle:
      'For numeric text and an integer, `==` compares their numeric values. The stricter `===` requires the same type as well. A conditional expression selects the text after ? for true or after the colon for false.',
    worked:
      '`"3" == 3` succeeds because the text is numeric. `"3" === 3` fails because one is text and one is an integer.',
    cue: 'Check for quotes and count the equals signs before choosing a branch.',
  },
  'php-conditions': {
    principle:
      'An if statement runs its first block when a test is true. Otherwise it runs the else block. Only one block runs.',
    worked:
      'At a limit of 10, `10 >= 10` accepts equality and `10 > 10` rejects it. The same input takes different paths.',
    cue: 'Compare the number with its limit. Read the equals sign carefully and follow just the matching echo statement.',
  },
  'php-loops': {
    principle:
      'A for loop initializes its counter once. Before each pass it tests the condition, runs the body if true, then updates the counter.',
    worked:
      'Starting at 2 and repeating while the counter is below 4 prints 2 and 3. With no separator, the response reads 23.',
    cue: 'List the first counter value and every later value that passes the test. Join those digits in execution order.',
  },
  'php-functions': {
    principle:
      'A function parameter takes the value supplied by a call. A return statement sends the calculated value back to the surrounding expression.',
    worked:
      'A function that adds 3 returns 8 for input 5. Doubling that returned value before echo gives 16.',
    cue: 'Substitute the argument for the parameter. Finish the return expression first, then any arithmetic outside the call.',
  },
  'php-arrays': {
    principle:
      'An associative array pairs keys with values using `=>`. A key inside square brackets selects its paired value.',
    worked:
      'For `$bag = ["color" => "tan", "qty" => 3]`, the lookup `$bag["qty"]` yields 3 because qty names the second pair.',
    cue: 'Match the quoted key inside the brackets with a key on the left of an arrow. Read the value on its right.',
  },
  'php-defaults': {
    principle:
      'The null coalescing operator `??` uses the right operand when the left value is missing or null. Zero and empty text are present values.',
    worked: 'With `$row["qty"] ?? 5`, a stored 0 survives as 0. A missing qty or a value of null produces 5.',
    cue: 'Check whether the key exists and then whether its value is null. A numeric zero passes both checks for a usable value.',
  },
  'php-foreach': {
    principle:
      'A foreach loop visits array entries in insertion order. The variable before the arrow receives the key and the one after it receives the value.',
    worked:
      'For `["P" => 2, "Q" => 8]`, printing keys gives PQ. Printing values gives 28 because echo writes each number in sequence.',
    cue: 'Make a pair for each pass. Check which variable echo uses and join the printed pieces without adding spaces.',
  },
};
export default notes;
