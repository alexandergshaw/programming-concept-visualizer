import type { PythonTrace } from './types';

export const projectTraces: Record<string, PythonTrace> = {
  'first-python-program': {
    title: 'Your First Python Program',
    description: 'Follow a value from a saved Python file through print() and into the terminal.',
    code: `def main():
    color = "Indigo"
    print("Color:", color)

if __name__ == "__main__":
    main()`,
    steps: [
      {
        line: 1,
        title: 'Start the Saved File',
        explanation: 'Save this as first_program.py and run python first_program.py in the same folder. Python sets __name__ to "__main__" and defines main. The lines inside main wait for a call.',
        state: [['Command', 'python first_program.py'], ['__name__', '"__main__"'], ['main', 'Defined']],
        output: '',
      },
      {
        line: 5,
        title: 'Check How the File Opened',
        explanation: 'The condition is true when this file runs directly. If another file imports this module, __name__ will be "first_program", and the call below will be skipped.',
        state: [['__name__', '"__main__"'], ['Condition', 'True']],
        output: '',
      },
      {
        line: 6,
        title: 'Call the Function',
        explanation: 'The parentheses call main. Python jumps to the indented body and starts with the assignment.',
        state: [['main', 'Running']],
        output: '',
      },
      {
        line: 2,
        title: 'Store the Text',
        explanation: 'The matching quotation marks enclose one string. The variable color keeps that string for the next line.',
        state: [['color', '"Indigo"']],
        output: '',
      },
      {
        line: 3,
        title: 'Read the Terminal',
        explanation: 'print() writes its two arguments separated by a space and ends the line. Edit the quoted color name, save, and run the same command to see what changes.',
        state: [['color', '"Indigo"']],
        output: 'Color: Indigo',
      },
    ],
    challenge: {
      question: 'What output appears if you change "Indigo" to "Violet"? What output appears if another script imports first_program?',
      answer: 'A direct run prints Color: Violet. Importing first_program prints nothing. If an edit raises SyntaxError, check both quotes and both parentheses on the reported line.',
    },
  },
  'program-design': {
    title: 'Design a Small Python Program',
    description: 'Design the input, validation, and output for a listener deciding whether to recommend a song.',
    code: `def validate_rating(rating):
    if not 1 <= rating <= 5:
        raise ValueError("rating must be 1 to 5")
    return rating

def recommendation_label(rating):
    return "Recommend" if rating >= 4 else "Skip"

song_id = "Song-12"
rating = validate_rating(4)
label = recommendation_label(rating)
print(f"{song_id}: {label}")`,
    steps: [
      {
        line: 9,
        title: 'Write Down the Inputs',
        explanation: 'This function needs the song ID and a numeric rating from 1 to 5. The ID will identify the result to the reader.',
        state: [['song_id', '"Song-12"'], ['Rating in the example', '4']],
        output: '',
      },
      {
        line: 10,
        title: 'Assign Validation One Job',
        explanation: 'validate_rating accepts 4. Write a second case, such as 6, and expect ValueError before the recommendation decision.',
        state: [['rating', '4'], ['Allowed range', '[1, 5]'], ['Expected invalid case', '6 → ValueError']],
        output: '',
      },
      {
        line: 11,
        title: 'Make the Decision',
        explanation: 'recommendation_label receives a validated value. The boundary rule says 4 and 5 qualify. A value of 3 does not qualify.',
        state: [['rating', '4'], ['label', '"Recommend"']],
        output: '',
      },
      {
        line: 12,
        title: 'Show the Intended Result',
        explanation: 'The output combines the ID with its decision. Record this result beside the input and add one ordinary case and one invalid case.',
        state: [['song_id', '"Song-12"'], ['label', '"Recommend"']],
        output: 'Song-12: Recommend',
      },
    ],
    challenge: {
      question: 'Write the expected results for rating 3 and rating 0. Which function is responsible for each result?',
      answer: 'Rating 3 produces Skip in recommendation_label. Rating 0 raises ValueError in validate_rating, so there is no recommendation label.',
    },
  },
  'project-testing': {
    title: 'Implement, Test, and Demonstrate a Python Feature',
    description: 'Check a small playlist summary against normal input, the rating boundary, and an invalid duration.',
    code: `def playlist_summary(songs, threshold=4):
    selected = []
    rejected = 0
    for song_id, rating, raw_minutes in songs:
        try:
            minutes = int(raw_minutes)
        except ValueError:
            rejected += 1
            continue
        if rating >= threshold:
            selected.append((song_id, minutes))
    return [song_id for song_id, _ in selected], sum(m for _, m in selected), rejected

cases = [
    ("mixed", [("Song-A", 5, "15"), ("Song-B", 3, "10"), ("Song-C", 4, "fast")], (["Song-A"], 15, 1)),
    ("boundary", [("Song-D", 4, "8")], (["Song-D"], 8, 0)),
    ("empty", [], ([], 0, 0)),
]
for name, songs, expected in cases:
    actual = playlist_summary(songs)
    assert actual == expected, (name, expected, actual)
    print(f"{name}: PASS")`,
    steps: [
      {
        line: 14,
        title: 'Write Expected Results First',
        explanation: 'Each case declares its input and expected IDs, minutes, and rejection count. Predict the mixed case by hand before stepping into the implementation.',
        state: [['Mixed expected', '(["Song-A"], 15, 1)'], ['Boundary expected', '(["Song-D"], 8, 0)'], ['Empty expected', '([], 0, 0)']],
        output: '',
      },
      {
        line: 9,
        title: 'Reject One Record and Keep Going',
        explanation: 'In the mixed case, int("fast") raises ValueError. The except block increments rejected. continue skips that record before the rating check.',
        state: [['selected', '[("Song-A", 15)]'], ['rejected', '1'], ['Ignored valid song', 'Song-B (rating 3)']],
        output: '',
      },
      {
        line: 21,
        title: 'Compare Actual and Expected',
        explanation: 'The first call returns the same three values as the mixed case expected. If a value differs, the assertion reports the case name, expected tuple, and actual tuple.',
        state: [['name', '"mixed"'], ['actual', '(["Song-A"], 15, 1)'], ['expected', '(["Song-A"], 15, 1)']],
        output: '',
      },
      {
        line: 22,
        title: 'Check the Boundary',
        explanation: 'The second case demonstrates that a rating equal to the threshold is included. The console records a pass for both cases so far.',
        state: [['name', '"boundary"'], ['actual', '(["Song-D"], 8, 0)'], ['Threshold comparison', '4 >= 4']],
        output: 'mixed: PASS\nboundary: PASS',
      },
      {
        line: 22,
        title: 'Finish a Repeatable Demo',
        explanation: 'Empty input still has a defined result. A demo partner can rerun the script and compare the same three console messages. Include the exact command and observed output in the demo notes.',
        state: [['name', '"empty"'], ['actual', '([], 0, 0)'], ['Cases passed', '3']],
        output: 'mixed: PASS\nboundary: PASS\nempty: PASS',
      },
    ],
    challenge: {
      question: 'If you accidentally replace >= with >, which case catches it and what does the function return for that case?',
      answer: 'The boundary case fails. Rating 4 is now excluded, so the function returns ([], 0, 0) instead of (["Song-D"], 8, 0).',
    },
  },
};
