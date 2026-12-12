import type { PythonTrace } from './types';

export const earlyTraces: Record<string, PythonTrace> = {
  'nested-loops': {
    title: 'Nested Loops',
    description: 'Trace how one loop can visit each cell inside each row of a grid.',
    code: `rows = 2
columns = 2

for row in range(1, rows + 1):
    for column in range(1, columns + 1):
        print(f"Row {row}, Column {column}")`,
    steps: [
      {
        line: 2,
        title: 'Set the Grid Size',
        explanation: 'There are two rows and two columns. range(1, 3) gives 1 and 2 because it stops before 3.',
        state: [['rows', '2'], ['columns', '2']],
        output: '',
      },
      {
        line: 5,
        title: 'Enter the Inner Loop',
        explanation: 'The outer loop is on row 1. The inner loop starts at its first column before anything prints.',
        state: [['row', '1'], ['column', '1']],
        output: '',
      },
      {
        line: 6,
        title: 'Print the First Cell',
        explanation: 'The f-string puts the current row and column numbers into the printed text.',
        state: [['row', '1'], ['column', '1']],
        output: 'Row 1, Column 1',
      },
      {
        line: 6,
        title: 'Finish the First Row',
        explanation: 'Only column changes. The inner loop completes before the outer loop can move to row 2.',
        state: [['row', '1'], ['column', '2']],
        output: 'Row 1, Column 1\nRow 1, Column 2',
      },
      {
        line: 5,
        title: 'Restart Columns for Row Two',
        explanation: 'The outer loop advances to row 2. The inner loop starts a fresh range, so column is 1 again.',
        state: [['row', '2'], ['column', '1']],
        output: 'Row 1, Column 1\nRow 1, Column 2',
      },
      {
        line: 6,
        title: 'Print the Last Cell',
        explanation: 'After column 1 of row 2 prints, one more pass prints column 2. Both loops have exhausted their ranges.',
        state: [['row', '2'], ['column', '2']],
        output: 'Row 1, Column 1\nRow 1, Column 2\nRow 2, Column 1\nRow 2, Column 2',
      },
    ],
    challenge: {
      question: 'If columns becomes 3 and rows stays 2, how many lines print and what is the last line?',
      answer: 'Six lines print, three for each row. The last line is Row 2, Column 3.',
    },
  },
  'sequence-slicing': {
    title: 'List and Tuple Slicing',
    description: 'Pick one item by its index or take a piece of a sequence using a start and stop.',
    code: `scores = [58, 62, 67, 71, 69]
first = scores[0]
middle = scores[1:4]
last_two = scores[-2:]
beyond_end = scores[3:20]
days = ("Mon", "Tue", "Wed")
first_days = days[:2]
print(first, middle, last_two, beyond_end, first_days)`,
    steps: [
      {
        line: 2,
        title: 'Read One Value by Index',
        explanation: 'Python counts from zero. Index 0 returns the first score as a single number.',
        state: [['scores', '[58, 62, 67, 71, 69]'], ['first', '58']],
        output: '',
      },
      {
        line: 3,
        title: 'Take a Middle Slice',
        explanation: 'Start at index 1 and stop before index 4. The result is a new list containing indices 1, 2, and 3.',
        state: [['start', '1'], ['stop', '4 (excluded)'], ['middle', '[62, 67, 71]']],
        output: '',
      },
      {
        line: 4,
        title: 'Count Back From the End',
        explanation: 'Index -2 starts at the second-to-last item. Leaving the stop empty takes everything through the end.',
        state: [['start', '-2'], ['last_two', '[71, 69]']],
        output: '',
      },
      {
        line: 5,
        title: 'Stop at the Available End',
        explanation: 'A slice can ask for a stop beyond the list. Python takes only the available values. A single index, such as scores[20], would raise IndexError.',
        state: [['beyond_end', '[71, 69]'], ['scores remains', '[58, 62, 67, 71, 69]']],
        output: '',
      },
      {
        line: 7,
        title: 'Slice a Tuple',
        explanation: 'An omitted start begins at index 0. Tuples use the same bounds as lists and a tuple slice returns a tuple.',
        state: [['days', "('Mon', 'Tue', 'Wed')"], ['first_days', "('Mon', 'Tue')"]],
        output: '',
      },
      {
        line: 8,
        title: 'Compare the Results',
        explanation: 'The first result is one number. Each slice preserves its sequence type and leaves the original sequence alone.',
        state: [['first', '58'], ['middle', '[62, 67, 71]'], ['first_days', "('Mon', 'Tue')"]],
        output: "58 [62, 67, 71] [71, 69] [71, 69] ('Mon', 'Tue')",
      },
    ],
    challenge: {
      question: 'What will scores[2:2] produce? Why?',
      answer: 'It produces an empty list. The start is index 2, and the stop excludes index 2.',
    },
  },
  'text-files': {
    title: 'Reading and Cleaning a Text File',
    description: 'Open a small practice file, remove extra whitespace, and keep the lines that contain names.',
    code: String.raw`from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as folder:
    path = Path(folder) / "teams.txt"
    path.write_text("  North  \n\n south\n   \n", encoding="utf-8")
    teams = []
    with path.open(encoding="utf-8") as file:
        for line in file:
            name = line.strip()
            if name:
                teams.append(name.capitalize())
    print(teams)`,
    steps: [
      {
        line: 5,
        title: 'Build the File Path',
        explanation: 'Path combines the temporary folder and the filename. This example creates its own data so it does not need a download or touch a file you already have.',
        state: [['filename', 'teams.txt'], ['folder', 'A new temporary directory']],
        output: '',
      },
      {
        line: 6,
        title: 'Write Four Practice Lines',
        explanation: 'Each escaped newline starts a new line. The file includes a padded name, an empty line, a lowercase name, and a line of only spaces.',
        state: [['line 1', '"  North  "'], ['line 2', '""'], ['line 3', '" south"'], ['line 4', '"   "']],
        output: '',
      },
      {
        line: 8,
        title: 'Open the File for Reading',
        explanation: 'The with block opens the file and closes it when the block ends. UTF-8 gives Python a consistent way to read the text.',
        state: [['file', 'Open for reading'], ['teams', '[]']],
        output: '',
      },
      {
        line: 12,
        title: 'Clean and Keep the First Name',
        explanation: 'strip() removes spaces and the line break from both ends. The remaining name passes the if check and is added to teams.',
        state: [['line', '"  North  \\n"'], ['name', '"North"'], ['teams', "['North']"]],
        output: '',
      },
      {
        line: 11,
        title: 'Skip an Empty Name',
        explanation: 'The second line contains only a line break. After strip() it is an empty string, so the append line does not run.',
        state: [['line', '"\\n"'], ['name', '""'], ['teams', "['North']"]],
        output: '',
      },
      {
        line: 13,
        title: 'Print the Clean List',
        explanation: 'The third line becomes South after capitalize(). The fourth line becomes empty and is skipped. The file is closed before the list prints.',
        state: [['file', 'Closed'], ['teams', "['North', 'South']"]],
        output: "['North', 'South']",
      },
    ],
    challenge: {
      question: 'What happens if you add a line containing only tabs and spaces?',
      answer: 'strip() removes that whitespace and returns an empty string. The program skips the line, so the list stays the same.',
    },
  },
  'exceptions-validation': {
    title: 'Exceptions, Validation, and Retry Loops',
    description: 'Follow three example entries and see how Python handles invalid text, rejects an out-of-range number, and accepts a valid count.',
    code: `attempts = ["two", "-1", "5"]

for raw in attempts:
    try:
        count = int(raw)
    except ValueError:
        print(f"{raw!r}: enter a whole number.")
        continue
    if count < 0:
        print(f"{raw!r}: enter zero or more.")
        continue
    print(f"Accepted: {count}")
    break
else:
    print("No valid count.")`,
    steps: [
      {
        line: 3,
        title: 'Start With the First Entry',
        explanation: 'This practice list stands in for a person typing three attempts. raw is always text when a new attempt starts.',
        state: [['raw', '"two"'], ['count', 'Not assigned']],
        output: '',
      },
      {
        line: 5,
        title: 'Catch a Conversion Error',
        explanation: 'int("two") raises ValueError. Python skips assigning count and moves to the matching except block.',
        state: [['raw', '"two"'], ['error', 'ValueError'], ['count', 'Not assigned']],
        output: '',
      },
      {
        line: 7,
        title: 'Explain and Retry',
        explanation: 'The message tells the person how to fix the input. The continue below it skips the rest of this attempt and lets the loop try the next entry.',
        state: [['raw', '"two"'], ['count', 'Not assigned']],
        output: "'two': enter a whole number.",
      },
      {
        line: 9,
        title: 'Check the Allowed Range',
        explanation: 'int("-1") produces the integer -1, so no exception occurs. The separate range check is true and rejects the number.',
        state: [['raw', '"-1"'], ['count', '-1'], ['count < 0', 'True']],
        output: "'two': enter a whole number.",
      },
      {
        line: 10,
        title: 'Explain the Different Problem',
        explanation: 'The output now explains the allowed range instead of asking for a whole number. The continue below it advances to the final attempt.',
        state: [['raw', '"-1"'], ['count', '-1']],
        output: "'two': enter a whole number.\n'-1': enter zero or more.",
      },
      {
        line: 12,
        title: 'Accept a Valid Count',
        explanation: 'The text "5" converts successfully and the range check is false. The program prints the accepted value, then break stops the loop.',
        state: [['raw', '"5"'], ['count', '5'], ['count < 0', 'False']],
        output: "'two': enter a whole number.\n'-1': enter zero or more.\nAccepted: 5",
      },
    ],
    challenge: {
      question: 'If the last entry changes from "5" to "three", what is the last line the program prints?',
      answer: 'It prints No valid count. The loop tries all three entries without reaching break, so its else block runs.',
    },
  },
};
