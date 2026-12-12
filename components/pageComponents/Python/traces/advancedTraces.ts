import type { PythonTrace } from './types';

export const advancedTraces: Record<string, PythonTrace> = {
  'statistics-json': {
    title: 'Summarize Data and Export JSON',
    description: 'Import tools from Python’s standard library, find two ways to describe a typical wait time, and turn the results into JSON text.',
    code: `import json
from statistics import mean, median

minutes = [2, 4, 12]
summary = {"mean": mean(minutes), "median": median(minutes)}
report = json.dumps(summary)
print(report)`,
    steps: [
      {
        line: 2,
        title: 'Import the Tools',
        explanation: 'The first line makes json available. The second line imports mean and median by name, so the program can call them directly.',
        state: [['Available tools', 'json, mean, median']],
        output: '',
      },
      {
        line: 4,
        title: 'Store the Measurements',
        explanation: 'The list contains three wait times in minutes. The longest wait is 12 minutes.',
        state: [['minutes', '[2, 4, 12]']],
        output: '',
      },
      {
        line: 5,
        title: 'Calculate the Summary',
        explanation: 'The mean divides the sum by three. The median is the middle value after sorting. The 12-minute wait pulls the mean above the median.',
        state: [['minutes', '[2, 4, 12]'], ['summary', "{'mean': 6, 'median': 4}"], ['Type of summary', 'dict']],
        output: '',
      },
      {
        line: 6,
        title: 'Convert the Dictionary to JSON',
        explanation: 'json.dumps returns a string with named fields that another program can read as JSON. It creates the text in memory.',
        state: [['report', '{"mean": 6, "median": 4}'], ['Type of report', 'str']],
        output: '',
      },
      {
        line: 7,
        title: 'Print the Report',
        explanation: 'print displays the JSON string in the terminal. Its keys use double quotes, as JSON requires.',
        state: [['report', '{"mean": 6, "median": 4}']],
        output: '{"mean": 6, "median": 4}',
      },
    ],
    challenge: {
      question: 'If a fourth wait of 6 minutes is added, what are the new mean and median?',
      answer: 'The mean stays 6 because (2 + 4 + 6 + 12) / 4 is 6. The median becomes 5, the average of the two middle values, 4 and 6.',
    },
  },
  'comprehensions-sorting': {
    title: 'Filter and Sort a List of Records',
    description: 'Use a list comprehension to keep unfinished tickets, give sorted a short lambda as its sort key, and see how ties stay in order.',
    code: `tickets = [("Ana", 2), ("Jin", 1), ("Maya", 2), ("Ivo", 0)]
active = [(name, hours) for name, hours in tickets if hours > 0]
ranked = sorted(active, key=lambda ticket: ticket[1])
work_order = [name for name, hours in ranked]
print(work_order)`,
    steps: [
      {
        line: 1,
        title: 'Read the Records',
        explanation: 'Each ticket holds two values: a name and the number of hours remaining. In a ticket, [0] accesses the name and [1] accesses the hours.',
        state: [['tickets', "[('Ana', 2), ('Jin', 1), ('Maya', 2), ('Ivo', 0)]"]],
        output: '',
      },
      {
        line: 2,
        title: 'Keep Unfinished Tickets',
        explanation: 'The if clause keeps a ticket only when its hours are greater than zero. Ivo’s ticket is skipped, and the remaining tickets stay in their original order.',
        state: [['active', "[('Ana', 2), ('Jin', 1), ('Maya', 2)]"]],
        output: '',
      },
      {
        line: 3,
        title: 'Sort by Hours',
        explanation: 'The lambda is a one-expression function that returns each ticket’s hours. Jin moves to the front. Ana stays ahead of Maya because Python preserves the input order when two sort keys are equal.',
        state: [['Keys Before Sorting', '[2, 1, 2]'], ['ranked', "[('Jin', 1), ('Ana', 2), ('Maya', 2)]"]],
        output: '',
      },
      {
        line: 4,
        title: 'Keep Only the Names',
        explanation: 'This comprehension reads each sorted pair and puts its name in the new list. There is no if clause because every ranked ticket is included.',
        state: [['work_order', "['Jin', 'Ana', 'Maya']"]],
        output: '',
      },
      {
        line: 5,
        title: 'Display the Work Order',
        explanation: 'The terminal shows the names from shortest remaining time to longest. The original tickets list still includes Ivo in its original place.',
        state: [['work_order', "['Jin', 'Ana', 'Maya']"]],
        output: "['Jin', 'Ana', 'Maya']",
      },
    ],
    challenge: {
      question: 'If Ivo’s remaining hours change from 0 to 1, in what order will the names print?',
      answer: 'Jin, Ivo, Ana, Maya. Ivo passes the filter and ties with Jin at 1 hour. Jin was earlier in the original list, so Jin comes first.',
    },
  },
  'debugging-refactoring': {
    title: 'Reproduce a Bug and Check the Fix',
    description: 'Turn a wrong result into a small test case, clarify the fee calculation, and check that the original case and a boundary case both pass.',
    code: `def total_with_fee(price):
    return price * 2

expected_total = 13
observed_total = total_with_fee(10)
if observed_total != expected_total:
    print(f"Before fix: expected {expected_total}, got {observed_total}.")

def add_fee(price, fee=3):
    return price + fee

assert add_fee(10) == expected_total
assert add_fee(0) == 3
print("After fix: both checks passed.")`,
    steps: [
      {
        line: 5,
        title: 'Reproduce the Bug With One Input',
        explanation: 'A price of 10 with a fee of 3 should give 13. The original function doubles the price, so this call returns 20.',
        state: [['Input Price', '10'], ['expected_total', '13'], ['observed_total', '20']],
        output: '',
      },
      {
        line: 7,
        title: 'Make the Difference Visible',
        explanation: 'The if condition is true because the two totals differ. Printing both values makes the bug easy to recognize and lets this walkthrough continue to the fix.',
        state: [['observed_total != expected_total', 'True']],
        output: 'Before fix: expected 13, got 20.',
      },
      {
        line: 9,
        title: 'Fix the Rule and Clarify the Function',
        explanation: 'The new function gives the fee a name and a default of 3. When called, it will add the fee to the price.',
        state: [['Default Fee', '3'], ['Calculation', 'price + fee']],
        output: 'Before fix: expected 13, got 20.',
      },
      {
        line: 12,
        title: 'Run the Original Case Again',
        explanation: 'The same input is now a regression check. assert will raise an error if this bug comes back. Here, the function returns 13, so the program continues.',
        state: [['add_fee(10)', '13'], ['Expected Total', '13'], ['Check', 'Pass']],
        output: 'Before fix: expected 13, got 20.',
      },
      {
        line: 13,
        title: 'Check a Boundary Value',
        explanation: 'A zero price still incurs the fee under this rule. The function returns 3, so the second check passes too.',
        state: [['add_fee(0)', '3'], ['Expected Total', '3'], ['Check', 'Pass']],
        output: 'Before fix: expected 13, got 20.',
      },
      {
        line: 14,
        title: 'Report the Result',
        explanation: 'The terminal reaches this message only after both assertions pass. The earlier line records the old behavior for comparison.',
        state: [['Regression Checks Passed', '2']],
        output: 'Before fix: expected 13, got 20.\nAfter fix: both checks passed.',
      },
    ],
    challenge: {
      question: 'What assertion would check that a custom fee of 5 works on a price of 10?',
      answer: 'Use assert add_fee(10, 5) == 15. Keep the two default-fee checks so changes to the custom fee do not break the original rule.',
    },
  },
};
