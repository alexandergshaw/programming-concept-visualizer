import type { PythonTrace } from './types';

export const projectTraces: Record<string, PythonTrace> = {
  'first-python-program': {
    title: 'Your First Python Program',
    description: 'Follow a value from a saved Python file through print() and into the terminal.',
    code: `def main():
    area = "Pump room"
    print("Checking:", area)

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
        explanation: 'The matching quotation marks enclose one string. The variable area keeps that string for the next line.',
        state: [['area', '"Pump room"']],
        output: '',
      },
      {
        line: 3,
        title: 'Read the Terminal',
        explanation: 'print() writes its two arguments separated by a space and ends the line. Edit the quoted room name, save, and run the same command to see what changes.',
        state: [['area', '"Pump room"']],
        output: 'Checking: Pump room',
      },
    ],
    challenge: {
      question: 'What output appears if you change "Pump room" to "Boiler room"? What output appears if another script imports first_program?',
      answer: 'A direct run prints Checking: Boiler room. Importing first_program prints nothing. If an edit raises SyntaxError, check both quotes and both parentheses on the reported line.',
    },
  },
  'program-design': {
    title: 'Design a Small Python Program',
    description: 'Design the input, validation, and output for a dispatcher deciding whether to escalate a work order.',
    code: `def validate_priority(priority):
    if not 1 <= priority <= 5:
        raise ValueError("priority must be 1 to 5")
    return priority

def escalation_label(priority):
    return "Escalate" if priority >= 4 else "Routine"

order_id = "WO-12"
priority = validate_priority(4)
label = escalation_label(priority)
print(f"{order_id}: {label}")`,
    steps: [
      {
        line: 9,
        title: 'Write Down the Inputs',
        explanation: 'This dispatcher needs the work-order ID and a numeric priority from 1 to 5. The ID will identify the result to the reader.',
        state: [['order_id', '"WO-12"'], ['Priority in the example', '4']],
        output: '',
      },
      {
        line: 10,
        title: 'Assign Validation One Job',
        explanation: 'validate_priority accepts 4. Write a second case, such as 6, and expect ValueError before the escalation decision.',
        state: [['priority', '4'], ['Allowed range', '[1, 5]'], ['Expected invalid case', '6 → ValueError']],
        output: '',
      },
      {
        line: 11,
        title: 'Make the Decision',
        explanation: 'escalation_label receives a validated value. The boundary rule says 4 and 5 escalate. A value of 3 remains routine.',
        state: [['priority', '4'], ['label', '"Escalate"']],
        output: '',
      },
      {
        line: 12,
        title: 'Show the Intended Result',
        explanation: 'The output combines the ID with its decision. Before coding a larger panel, record this result beside the input and add one ordinary case and one invalid case.',
        state: [['order_id', '"WO-12"'], ['label', '"Escalate"']],
        output: 'WO-12: Escalate',
      },
    ],
    challenge: {
      question: 'Write the expected results for priority 3 and priority 0. Which function is responsible for each result?',
      answer: 'Priority 3 produces Routine in escalation_label. Priority 0 raises ValueError in validate_priority, so there is no escalation label.',
    },
  },
  'project-testing': {
    title: 'Implement, Test, and Demonstrate a Python Feature',
    description: 'Check a small dispatch summary against normal input, the priority boundary, and an invalid duration.',
    code: `def dispatch_summary(orders, threshold=4):
    selected = []
    rejected = 0
    for order_id, priority, raw_minutes in orders:
        try:
            minutes = int(raw_minutes)
        except ValueError:
            rejected += 1
            continue
        if priority >= threshold:
            selected.append((order_id, minutes))
    return [order_id for order_id, _ in selected], sum(m for _, m in selected), rejected

cases = [
    ("mixed", [("WO-A", 5, "15"), ("WO-B", 3, "10"), ("WO-C", 4, "fast")], (["WO-A"], 15, 1)),
    ("boundary", [("WO-D", 4, "8")], (["WO-D"], 8, 0)),
    ("empty", [], ([], 0, 0)),
]
for name, orders, expected in cases:
    actual = dispatch_summary(orders)
    assert actual == expected, (name, expected, actual)
    print(f"{name}: PASS")`,
    steps: [
      {
        line: 14,
        title: 'Write Expected Results First',
        explanation: 'Each case declares its input and expected IDs, minutes, and rejection count. Predict the mixed case by hand before stepping into the implementation.',
        state: [['Mixed expected', '(["WO-A"], 15, 1)'], ['Boundary expected', '(["WO-D"], 8, 0)'], ['Empty expected', '([], 0, 0)']],
        output: '',
      },
      {
        line: 9,
        title: 'Reject One Record and Keep Going',
        explanation: 'In the mixed case, int("fast") raises ValueError. The except block increments rejected. continue skips that record before the priority check.',
        state: [['selected', '[("WO-A", 15)]'], ['rejected', '1'], ['Ignored valid order', 'WO-B (priority 3)']],
        output: '',
      },
      {
        line: 21,
        title: 'Compare Actual and Expected',
        explanation: 'The first call returns the same three values as the mixed case expected. If a value differs, the assertion reports the case name, expected tuple, and actual tuple.',
        state: [['name', '"mixed"'], ['actual', '(["WO-A"], 15, 1)'], ['expected', '(["WO-A"], 15, 1)']],
        output: '',
      },
      {
        line: 22,
        title: 'Check the Boundary',
        explanation: 'The second case demonstrates that a priority equal to the threshold is included. The console records a pass for both cases so far.',
        state: [['name', '"boundary"'], ['actual', '(["WO-D"], 8, 0)'], ['Threshold comparison', '4 >= 4']],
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
      answer: 'The boundary case fails. Priority 4 is now excluded, so the function returns ([], 0, 0) instead of (["WO-D"], 8, 0).',
    },
  },
};
