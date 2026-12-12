export const examples = [
  {
    "id": "java-git",
    "title": "Java and Git",
    "problem": "A technician scans a kit. One consistent label keeps the same item recognizable in the display and the loan log.",
    "explanation": "A string keeps leading zeros. A method gives one name to a repeatable step. Git saves revisions so you can compare a change before merging it.",
    "code": "String tag = \"B-\" + code;",
    "runs": [
      [
        "09",
        "B-09",
        "label keeps the zero"
      ],
      [
        "9",
        "B-9",
        "one character shorter"
      ]
    ],
    "pitfall": "Converting 03 to an integer drops its first zero. Keep the ID as text.",
    "guide": "https://dev.java/learn/getting-started/"
  },
  {
    "id": "objects",
    "title": "Classes and Objects",
    "problem": "Two people ask for the same camera. The object needs to remember the first loan.",
    "explanation": "A class describes the rules. Each object has its own state. A private field changes through a method, so every request follows the same rule.",
    "code": "if (free) { free = false; }",
    "runs": [
      [
        "First request",
        "free is true",
        "reserve the room"
      ],
      [
        "Second request",
        "free is false",
        "reject the request"
      ]
    ],
    "pitfall": "A new object inside the loop forgets past loans. Create it once before the loop.",
    "guide": "https://dev.java/learn/classes-objects/"
  },
  {
    "id": "validation",
    "title": "Validation and Exceptions",
    "problem": "Typing a word in the days field should leave a clear path back to checkout.",
    "explanation": "Parse the text before using it. A catch block handles a specific conversion failure. A separate range check handles valid numbers that break a rule.",
    "code": "int count = Integer.parseInt(text.trim());",
    "runs": [
      [
        "\" 2 \"",
        "remove spaces",
        "parse 2",
        "check the range"
      ],
      [
        "\"two\"",
        "no integer",
        "NumberFormatException",
        "explain the format"
      ]
    ],
    "pitfall": "Parsing zero succeeds. Check the lower bound separately.",
    "guide": "https://dev.java/learn/exceptions/"
  },
  {
    "id": "collections",
    "title": "Collections",
    "problem": "A scanner sometimes sends a code twice. The inventory count must still describe physical kits.",
    "explanation": "A list keeps repeated values. A set keeps one copy of each equal value. Normalize the text before counting to make the comparison fair.",
    "code": "Set<String> seen = new HashSet<>();",
    "runs": [
      [
        "X, Y, X",
        "add X",
        "add Y",
        "skip X",
        "size 2"
      ],
      [
        "X, x",
        "two spellings",
        "normalize case first",
        "size 1"
      ]
    ],
    "pitfall": "A blank string is still an element. Test isBlank before insertion.",
    "guide": "https://dev.java/learn/api/collections-framework/"
  },
  {
    "id": "inheritance",
    "title": "Inheritance",
    "problem": "A laptop and a camera share a checkout process but have different loan periods.",
    "explanation": "A subclass inherits behavior and can replace one method. At runtime Java selects the override on the actual object, even through a parent reference.",
    "code": "Pass p = new DayPass(); p.hours();",
    "runs": [
      [
        "Pass object",
        "base method",
        "24 hours"
      ],
      [
        "DayPass object",
        "overridden method",
        "8 hours"
      ]
    ],
    "pitfall": "A method with a parameter would overload days. Use @Override on the no-argument method.",
    "guide": "https://dev.java/learn/inheritance/"
  },
  {
    "id": "interfaces",
    "title": "Interfaces and Composition",
    "problem": "Staff want one reminder that can appear by email or by text without sending a real message.",
    "explanation": "An interface names an operation. A caller uses that operation while a chosen implementation determines the details. Composition means giving an object a collaborator.",
    "code": "Printer p = new LabelPrinter(); p.print(id);",
    "runs": [
      [
        "Ticket",
        "LabelPrinter",
        "short label"
      ],
      [
        "Ticket",
        "ReceiptPrinter",
        "full receipt"
      ]
    ],
    "pitfall": "Printing a reminder leaves no value to test. Return the formatted string.",
    "guide": "https://dev.java/learn/interfaces/"
  },
  {
    "id": "files",
    "title": "Files",
    "problem": "A shift change should preserve the order of the loans, including repeat visits.",
    "explanation": "Writing turns memory into stored text. Reading it back checks the saved representation. Specify the character set and keep one record per line.",
    "code": "List<String> rows = Files.readAllLines(path);",
    "runs": [
      [
        "X then Y",
        "write two lines",
        "read [X, Y]"
      ],
      [
        "X then X",
        "write two lines",
        "read [X, X]"
      ]
    ],
    "pitfall": "A set removes repeated loans. Read back a list in its original order.",
    "guide": "https://dev.java/learn/java-io/"
  },
  {
    "id": "debugging",
    "title": "Debugging and Tests",
    "problem": "A reminder sent on the due day makes an on-time borrower look late.",
    "explanation": "A boundary separates two valid outcomes. Write a failing example at the boundary, correct the comparison and keep the example as a regression check.",
    "code": "boolean over = minutes > 30;",
    "runs": [
      [
        "30 minutes",
        "30 > 30 is false",
        "no fee"
      ],
      [
        "31 minutes",
        "31 > 30 is true",
        "fee"
      ]
    ],
    "pitfall": "Using >= includes the due day. Trace zero before editing.",
    "guide": "https://dev.java/learn/debugging/"
  },
  {
    "id": "sql",
    "title": "SQL and Data Modeling",
    "problem": "The desk needs a sorted list of available codes without guessing from a screen count.",
    "explanation": "A row represents one kit. A primary key identifies it. A filter keeps matching rows. Explicit ordering makes output predictable.",
    "code": "SELECT name FROM room WHERE seats >= ? ORDER BY name;",
    "runs": [
      [
        "Minimum 5",
        "A has 8, B has 4",
        "keep A"
      ],
      [
        "Minimum 4",
        "include equality",
        "keep A and B"
      ]
    ],
    "pitfall": "A table has no promised row order. Add ORDER BY code.",
    "guide": "https://www.sqlite.org/lang_select.html"
  },
  {
    "id": "persistence",
    "title": "Persistent Loans",
    "problem": "Two checkout attempts may arrive almost together. A second open loan must leave the saved count unchanged.",
    "explanation": "A unique key expresses a rule inside the database. A transaction groups related writes. A bound parameter passes a value separately from SQL syntax.",
    "code": "db.setAutoCommit(false); save(db); db.commit();",
    "runs": [
      [
        "New reservation",
        "insert row",
        "commit",
        "visible after restart"
      ],
      [
        "Save fails",
        "roll back",
        "previous rows unchanged"
      ]
    ],
    "pitfall": "A second plain INSERT fails for a duplicate primary key. Handle that specific conflict without discarding unrelated errors.",
    "guide": "https://www.sqlite.org/lang_upsert.html"
  },
  {
    "id": "events",
    "title": "Events and Controls",
    "problem": "A checkout button should change the message only after activation.",
    "explanation": "An event listener stores work for later. The interface calls it when a person activates the button. Keep the action short so the screen stays responsive.",
    "code": "button.addActionListener(e -> label.setText(\"Sent\"));",
    "runs": [
      [
        "Build form",
        "attach listener",
        "label still reads Draft"
      ],
      [
        "Activate button",
        "handler runs",
        "label reads Sent"
      ]
    ],
    "pitfall": "Calling setText during construction changes the message before the click.",
    "guide": "https://docs.oracle.com/javase/tutorial/uiswing/events/actionlistener.html"
  },
  {
    "id": "accessibility",
    "title": "Accessible Interfaces",
    "problem": "People need to find equipment without a mouse, even when no matching kit exists.",
    "explanation": "A label names the input. A mnemonic focuses it. A document listener responds to edits, including pasted text. Empty results need a readable message.",
    "code": "label.setLabelFor(field); label.setDisplayedMnemonic('R');",
    "runs": [
      [
        "Focus shortcut",
        "Room field",
        "type B",
        "B1 shown"
      ],
      [
        "Paste Z",
        "document changes",
        "no match",
        "clear previous result"
      ]
    ],
    "pitfall": "A key listener can miss paste. Let the starter document listener call your filter.",
    "guide": "https://docs.oracle.com/javase/tutorial/uiswing/components/label.html"
  },
  {
    "id": "queues",
    "title": "Queues and Waitlists",
    "problem": "A return frees one kit. The first person waiting should receive the first offer.",
    "explanation": "A queue adds to the back and removes from the front. A stack reverses that order. Use a queue for arrival order and decide what an empty queue means.",
    "code": "Deque<String> line = new ArrayDeque<>();",
    "runs": [
      [
        "Arrivals L then M",
        "offer each",
        "poll returns L",
        "M waits"
      ],
      [
        "No arrivals",
        "poll returns null",
        "show empty state"
      ]
    ],
    "pitfall": "Using push places the newest request first. Use offer and test two distinct requests.",
    "guide": "https://dev.java/learn/api/collections-framework/"
  },
  {
    "id": "rates",
    "title": "Usage Charts",
    "problem": "A large pool can have more loans yet a smaller fraction in use.",
    "explanation": "A rate compares a part with its own whole. Use the same 0 to 100 scale for every bar. No inventory means the rate is unknown, not zero.",
    "code": "double share = 100.0 * part / total;",
    "runs": [
      [
        "2 of 4",
        "200.0 / 4",
        "50%"
      ],
      [
        "4 of 10",
        "400.0 / 10",
        "40%"
      ]
    ],
    "pitfall": "Dividing integers first loses fractions. Multiply by 100.0 before division.",
    "guide": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html"
  },
  {
    "id": "integration",
    "title": "Integration and Review",
    "problem": "A returned camera should reappear once. Repeating the same request must not create inventory.",
    "explanation": "An operation is idempotent when repeating it leaves the same final state. A small integration test can exercise several objects through one request.",
    "code": "reserved.remove(id);",
    "runs": [
      [
        "Reserved X and Y",
        "return X",
        "only Y remains"
      ],
      [
        "Return X again",
        "remove returns false",
        "Y still remains"
      ]
    ],
    "pitfall": "Subtracting a counter twice makes the inventory wrong. Remove by identity.",
    "guide": "https://dev.java/learn/api/collections-framework/"
  },
  {
    "id": "release",
    "title": "Scenario Testing and Release",
    "problem": "A reviewer wants evidence that your desk can reject a duplicate, handle a return and recover.",
    "explanation": "A scenario checks a sequence of events. Describe the expected state after each event, then compare that prediction to the observed result.",
    "code": "for (String event : events) log.add(desk.step(event));",
    "runs": [
      [
        "Reserve room",
        "repeat request",
        "blocked",
        "release",
        "free"
      ],
      [
        "Unknown request",
        "show error",
        "reserve",
        "release",
        "free"
      ]
    ],
    "pitfall": "Reporting only the final state hides a failed intermediate decision. Preserve the decision for each step.",
    "guide": "https://dev.java/learn/classes-objects/"
  }
];
