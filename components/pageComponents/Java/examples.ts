export const examples = [
  {
    "id": "java-git",
    "title": "Java and Git",
    "guide": "https://dev.java/learn/getting-started/",
    "question": "How can you keep a leading zero in a printed label, then prove which version you ran?",
    "explanation": "Java gives each variable a type. A String holds characters in order. Git keeps snapshots of source files. Saving changes the file, running executes it, and committing records staged edits. These are three different actions.",
    "code": "String label = \"07\";\nString result = \"Row \" + label;\nSystem.out.println(result);",
    "steps": [
      [
        "label = \"07\"",
        "The quotation marks preserve both characters. Java has no arithmetic to do."
      ],
      [
        "result = \"Row 07\"",
        "The + operator joins the prefix, including its space, with those two characters."
      ],
      [
        "Row 07",
        "println displays the joined text. Use git diff to inspect unstaged edits, git add to stage the file, then git commit to record it."
      ]
    ],
    "check": "Change the declaration to int label = 7. What prints?",
    "choices": [
      "Row 07",
      "Row 7",
      "Row 14"
    ],
    "answer": 1,
    "why": "After assigning the number 7, Java has no information about a leading zero. Joining a number to a String produces text.",
    "practice": "Replace the label with \"004\". Run it, inspect git diff and predict what a teammate can see before you push.",
    "solution": "Row 004. A local edit or local commit stays on your machine until you push a commit to the shared remote."
  },
  {
    "id": "objects",
    "title": "Classes and Objects",
    "guide": "https://dev.java/learn/classes-objects/",
    "question": "Can two variables change the same object?",
    "explanation": "A class describes fields and actions. An object is one instance of a class. A variable holding an object reference tells Java which instance to use. Imagine two keys opening the same locker.",
    "code": "class Counter { int n = 0; }\nCounter a = new Counter();\nCounter b = a;\nb.n++;\nSystem.out.println(a.n);",
    "steps": [
      [
        "a → Counter #1 { n = 0 }",
        "new creates one instance. The field n belongs to that instance."
      ],
      [
        "a, b → Counter #1",
        "The assignment copies the reference. Count the new expressions to count instances here."
      ],
      [
        "a.n = 1, b.n = 1",
        "The ++ operation changes the field on the shared object. Reading it through a prints 1."
      ]
    ],
    "check": "Replace Counter b = a; with Counter b = new Counter();. What prints?",
    "choices": [
      "0",
      "1",
      "2"
    ],
    "answer": 0,
    "why": "The second new creates a separate instance. Incrementing b.n leaves the first object at zero.",
    "practice": "Start with one object and two references again. Increment a.n twice and b.n once. Predict both fields.",
    "solution": "Both read 3. There is only one field to update."
  },
  {
    "id": "validation",
    "title": "Validation and Exceptions",
    "guide": "https://dev.java/learn/exceptions/",
    "question": "How can you tell malformed input from an integer outside an allowed range?",
    "explanation": "Parsing converts text to a number. Validation checks a rule. An exception interrupts the normal path and passes control to a matching catch block.",
    "code": "try {\n  int n = Integer.parseInt(\"0\");\n  if (n < 1) throw new IllegalArgumentException();\n  System.out.println(n);\n} catch (NumberFormatException e) {\n  System.out.println(\"Use digits\");\n} catch (IllegalArgumentException e) {\n  System.out.println(\"Use a positive number\");\n}",
    "steps": [
      [
        "n = 0",
        "The character 0 represents an integer. Parsing succeeds."
      ],
      [
        "0 < 1 → true",
        "throw stops this path before println(n). The explicit exception signals a range violation."
      ],
      [
        "Use a positive number",
        "The second handler matches. The more specific NumberFormatException handler comes first because it is a subclass of IllegalArgumentException."
      ]
    ],
    "check": "If the input becomes \"two\", which message appears?",
    "choices": [
      "Use a positive number",
      "2",
      "Use digits"
    ],
    "answer": 2,
    "why": "parseInt fails first. The comparison never executes, so the first handler runs.",
    "practice": "Try \"1\". Which lines now execute and which handlers run?",
    "solution": "1 < 1 is false. The program prints 1, and neither catch block runs."
  },
  {
    "id": "collections",
    "title": "Collections",
    "guide": "https://dev.java/learn/api/collections-framework/",
    "question": "When should repeated values count more than once?",
    "explanation": "A List keeps every addition in sequence. A Set keeps distinct elements. Decide whether you need to count observations or different values before selecting a collection.",
    "code": "var colors = List.of(\"red\", \"blue\", \"red\");\nvar unique = new HashSet<>(colors);\nSystem.out.println(colors.size());\nSystem.out.println(unique.size());",
    "steps": [
      [
        "List → [red, blue, red]",
        "The third observation has its own position. Lists permit equal elements."
      ],
      [
        "Set → {red, blue}",
        "A HashSet uses equality and hashing to recognize the repeated string. Its iteration order is unspecified."
      ],
      [
        "3 then 2",
        "size() counts the entries that each collection actually retained."
      ]
    ],
    "check": "Replace the last red with Red. How many distinct strings remain?",
    "choices": [
      "1",
      "2",
      "3"
    ],
    "answer": 2,
    "why": "String equality is case sensitive. Normalize the text before inserting it if the rule should ignore case.",
    "practice": "What if the input is three identical empty strings?",
    "solution": "The list has 3 entries. The set has 1. An empty string is still a value."
  },
  {
    "id": "inheritance",
    "title": "Inheritance",
    "guide": "https://dev.java/learn/inheritance/",
    "question": "Which method runs when the variable and object have different types?",
    "explanation": "A subclass can override an inherited instance method. The declared type determines which methods are available to call. The runtime object determines which override runs.",
    "code": "class Shape { String name() { return \"shape\"; } }\nclass Circle extends Shape {\n  @Override String name() { return \"circle\"; }\n}\nShape s = new Circle();\nSystem.out.println(s.name());",
    "steps": [
      [
        "Shape declares name()",
        "The compiler checks that a Shape variable has a callable name method."
      ],
      [
        "s → Circle",
        "extends lets this Circle be used wherever a Shape is accepted. new Circle() determines the runtime type."
      ],
      [
        "circle",
        "Java dispatches the call to the Circle override. @Override also lets the compiler catch a misspelled method signature."
      ]
    ],
    "check": "Remove the entire overriding method from Circle. What prints?",
    "choices": [
      "circle",
      "shape",
      "null"
    ],
    "answer": 1,
    "why": "The subclass inherits the existing method when it supplies no override.",
    "practice": "Keep both methods and construct new Shape() instead. What changes?",
    "solution": "The object is now a Shape, so name() returns shape."
  },
  {
    "id": "interfaces",
    "title": "Interfaces and Composition",
    "guide": "https://dev.java/learn/interfaces/",
    "question": "How can one calculation use several interchangeable rules?",
    "explanation": "An interface names an operation and its types. Composition means supplying an object that performs that operation. A lambda supplies the one abstract method of a functional interface.",
    "code": "interface Rule { int apply(int n); }\nRule twice = n -> 2 * n;\nRule plusOne = n -> n + 1;\nint x = twice.apply(3);\nSystem.out.println(plusOne.apply(x));",
    "steps": [
      [
        "twice and plusOne implement Rule",
        "Both take an int and return an int. Declaring the rules does not run either calculation."
      ],
      [
        "x = 2 × 3 = 6",
        "Calling apply on twice chooses the multiplication rule."
      ],
      [
        "6 + 1 = 7",
        "The second rule receives the first result. The order of these calls matters."
      ]
    ],
    "check": "What does twice.apply(plusOne.apply(3)) return?",
    "choices": [
      "8",
      "7",
      "6"
    ],
    "answer": 0,
    "why": "Evaluate the inner call first. It makes 4. Doubling 4 gives 8.",
    "practice": "Replace twice with n -> n * n. Evaluate the original two calls for 3.",
    "solution": "The square is 9. Adding one gives 10."
  },
  {
    "id": "files",
    "title": "Files",
    "guide": "https://dev.java/learn/java-io/",
    "question": "Why can a file with three lines contain only two usable values?",
    "explanation": "Reading a file gives you raw text. Whitespace can hide an empty field. Keep reading, cleaning and accepting a value as separate decisions. Here names.txt contains Ada, a line of spaces, then Jo.",
    "code": "var lines = Files.readAllLines(Path.of(\"names.txt\"));\nfor (String raw : lines) {\n  String name = raw.strip();\n  if (name.isEmpty()) continue;\n  System.out.println(name);\n}",
    "steps": [
      [
        "raw = \"Ada\" → Ada",
        "Assume the file exists and the caller handles IOException. The first line survives strip and prints."
      ],
      [
        "raw = \"   \" → \"\"",
        "strip removes surrounding whitespace. continue skips the rest of this iteration only."
      ],
      [
        "raw = \"Jo\" → Jo",
        "The loop resumes at the next line. Two names have printed even though three lines were read."
      ]
    ],
    "check": "Replace continue with break. Which names print?",
    "choices": [
      "Ada and Jo",
      "Jo only",
      "Ada only"
    ],
    "answer": 2,
    "why": "break exits the whole loop at the first blank line. Jo is never visited.",
    "practice": "What if the file exists but contains zero lines? Compare that with a missing path.",
    "solution": "An empty file gives zero iterations. A missing file can throw an IOException before the loop."
  },
  {
    "id": "debugging",
    "title": "Debugging and Tests",
    "guide": "https://dev.java/learn/debugging/",
    "question": "Which test can expose a one-character comparison bug?",
    "explanation": "A specification says that 12 or more qualifies. Write the expected result before reading the implementation. Then compare the values immediately below, at and above the boundary.",
    "code": "boolean qualifies(int age) {\n  return age > 12;\n}",
    "steps": [
      [
        "11 → expected false | actual false",
        "11 is below the cutoff. Both the written rule and the implementation reject it."
      ],
      [
        "12 → expected true | actual false",
        "12 equals the cutoff. The implementation excludes equality. This is the smallest failing example here."
      ],
      [
        "13 → expected true | actual true",
        "Testing only above and below would miss the defect. Change > to >= and rerun all three cases."
      ]
    ],
    "check": "Which input distinguishes > 20 from >= 20?",
    "choices": [
      "19",
      "20",
      "21"
    ],
    "answer": 1,
    "why": "Equality is the only point at which the comparisons disagree.",
    "practice": "The requirement changes to strictly older than 12. What is the expected result at 12?",
    "solution": "False. The original > operator now matches that revised requirement. Update the test expectation as well."
  },
  {
    "id": "sql",
    "title": "SQL and Data Modeling",
    "guide": "https://www.sqlite.org/lang_select.html",
    "question": "How can a query return only the rows you need in a predictable order?",
    "explanation": "A table stores records as rows. A primary key identifies one row. A WHERE condition selects rows, and ORDER BY determines the result order. Use a second ordering field to resolve ties.",
    "code": "-- scores(id, name, points)\n-- (1, 'Jo', 8), (2, 'Al', 6), (3, 'Bo', 8)\nSELECT name FROM scores\nWHERE points >= 8\nORDER BY points DESC, name ASC;",
    "steps": [
      [
        "3 rows in scores",
        "Start with all three rows. The id distinguishes records even if names repeat."
      ],
      [
        "Jo and Bo remain",
        "Both have exactly 8. The >= comparison includes the boundary. Al has only 6."
      ],
      [
        "Bo, Jo",
        "The points tie. Alphabetical order puts Bo first. Only name appears because SELECT requested that column."
      ]
    ],
    "check": "Change the condition to points > 8. How many rows return?",
    "choices": [
      "0",
      "1",
      "2"
    ],
    "answer": 0,
    "why": "Neither 8 is strictly larger than 8. An empty result is valid.",
    "practice": "Lower the minimum to 6. Predict the order before running the query.",
    "solution": "Bo, Jo, Al. Both eights precede the six. Names break the tie."
  },
  {
    "id": "persistence",
    "title": "Database Persistence",
    "guide": "https://www.sqlite.org/lang_upsert.html",
    "question": "Why can two saves produce one database row?",
    "explanation": "A primary key enforces identity. An upsert inserts a new row or updates the row with the same key. Use the same on-disk database and commit your transaction to read the result after reopening.",
    "code": "CREATE TABLE prefs (id INTEGER PRIMARY KEY, theme TEXT);\nINSERT INTO prefs VALUES (1, 'light');\nINSERT INTO prefs VALUES (1, 'dark')\nON CONFLICT(id) DO UPDATE SET theme=excluded.theme;\nSELECT theme FROM prefs WHERE id=1;",
    "steps": [
      [
        "prefs → empty",
        "Run the setup once on an empty database. The primary key makes duplicate ids conflict."
      ],
      [
        "1 → light",
        "The first insert has no conflict. There is now one row."
      ],
      [
        "1 → dark",
        "The second insert finds id 1. excluded.theme refers to the proposed value. The update changes that single row."
      ]
    ],
    "check": "Change only the second insert to id 2. What does the final SELECT return?",
    "choices": [
      "dark",
      "light",
      "Two rows"
    ],
    "answer": 1,
    "why": "The second insert creates a separate row. The WHERE clause still selects only id 1.",
    "practice": "Repeat the original upsert three times and count the rows.",
    "solution": "One row remains. Its theme is dark. Repeating this particular write does not change the final state."
  },
  {
    "id": "events",
    "title": "Events and Controls",
    "guide": "https://docs.oracle.com/javase/tutorial/uiswing/events/actionlistener.html",
    "question": "Why does a button appear before any of its action code runs?",
    "explanation": "A listener is code registered to run when an event arrives. Here the button and label are already on a visible Swing window. The setup runs on the event dispatch thread.",
    "code": "var count = new AtomicInteger(0);\nbutton.addActionListener(e -> {\n  int n = count.incrementAndGet();\n  label.setText(\"Clicks \" + n);\n});",
    "steps": [
      [
        "count = 0",
        "Registration supplies the action. The code inside the braces waits for a click."
      ],
      [
        "First click → Clicks 1",
        "The listener increments the shared counter and then updates the label."
      ],
      [
        "Second click → Clicks 2",
        "The same listener runs again. The count was initialized once, outside the handler."
      ]
    ],
    "check": "Move the counter declaration inside the listener. What will the second click show?",
    "choices": [
      "Clicks 0",
      "Clicks 2",
      "Clicks 1"
    ],
    "answer": 2,
    "why": "Each event creates a fresh counter at zero and increments it exactly once.",
    "practice": "With the original code, what happens after three clicks followed by a pause?",
    "solution": "Clicks 3 remains displayed. Waiting does not generate another click."
  },
  {
    "id": "accessibility",
    "title": "Accessible Interfaces",
    "guide": "https://docs.oracle.com/javase/tutorial/uiswing/components/label.html",
    "question": "How does someone know what a field expects after its placeholder disappears?",
    "explanation": "A visible label, a programmatic connection and keyboard access solve different problems. Check each one in a real interface. Color alone cannot communicate a required action.",
    "code": "var field = new JTextField(12);\nvar label = new JLabel(\"City\");\nlabel.setLabelFor(field);\nlabel.setDisplayedMnemonic(KeyEvent.VK_C);",
    "steps": [
      [
        "Field → 12 columns",
        "The width helps with layout. A width does not give the field a meaningful name."
      ],
      [
        "City → field",
        "setLabelFor associates the visible label with the input. This relationship can be exposed to assistive technology."
      ],
      [
        "Mnemonic → C",
        "On a platform that supports this shortcut, invoking the mnemonic transfers focus to the associated field. Verify the focus indicator and Tab order."
      ]
    ],
    "check": "Which line establishes the explicit association?",
    "choices": [
      "setLabelFor(field)",
      "new JTextField(12)",
      "setDisplayedMnemonic(...)"
    ],
    "answer": 0,
    "why": "The mnemonic provides a shortcut. The association identifies which input the label describes.",
    "practice": "A required field turns red after an error. What could help a keyboard or screen reader user recover?",
    "solution": "Show a specific text error such as Enter a city, associate it with the field and verify keyboard access to the correction."
  },
  {
    "id": "queues",
    "title": "Queues and Waitlists",
    "guide": "https://dev.java/learn/api/collections-framework/",
    "question": "What is the difference between looking at a queue and removing its next entry?",
    "explanation": "A first-in, first-out queue serves entries in arrival order. offer adds to the tail, peek inspects the head, and poll removes and returns the head. ArrayDeque disallows null entries.",
    "code": "Queue<String> q = new ArrayDeque<>();\nq.offer(\"A\");\nq.offer(\"B\");\nString first = q.peek();\nString next = q.poll();",
    "steps": [
      [
        "front → A, B ← back",
        "A arrived first. B joins behind A."
      ],
      [
        "first = A | queue = [A, B]",
        "peek returns A without changing the queue."
      ],
      [
        "next = A | queue = [B]",
        "poll returns the same A and removes it. B is now first."
      ]
    ],
    "check": "Call poll twice more. What does the last call return?",
    "choices": [
      "A",
      "B",
      "null"
    ],
    "answer": 2,
    "why": "The first additional poll removes B. An empty ArrayDeque returns null from poll.",
    "practice": "Replace peek with poll in the original fragment. Predict first, next and the final queue.",
    "solution": "first is A, next is B and the queue is empty. Both reads now remove an entry."
  },
  {
    "id": "rates",
    "title": "Usage Charts",
    "guide": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html",
    "question": "Can the larger count represent the smaller share?",
    "explanation": "A rate compares part with whole. State the denominator before comparing groups. Converting to a decimal before division avoids integer truncation. An empty group has no defined proportion.",
    "code": "double percent(int yes, int total) {\n  if (total == 0) throw new IllegalArgumentException();\n  return 100.0 * yes / total;\n}",
    "steps": [
      [
        "A → 4 of 8",
        "Four is the part, eight is the whole. 400.0 divided by 8 gives 50%."
      ],
      [
        "B → 6 of 15",
        "The count rose, but the group grew faster. 600.0 divided by 15 gives 40%."
      ],
      [
        "50% − 40% = 10 percentage points",
        "A has the larger share. Compare bars on the same zero-to-100 scale and show both sample sizes."
      ]
    ],
    "check": "What happens if the expression becomes yes / total * 100 for group A?",
    "choices": [
      "50",
      "0",
      "0.5"
    ],
    "answer": 1,
    "why": "Both operands of the first division are integers. Java truncates 4 / 8 to zero before multiplying.",
    "practice": "Compare 3 of 4 with 6 of 8. Do the groups have equal counts or equal shares?",
    "solution": "Both shares are 75%. Their counts differ. You still need the group sizes to interpret the result."
  },
  {
    "id": "integration",
    "title": "Integration and Review",
    "guide": "https://dev.java/learn/api/collections-framework/",
    "question": "Where can a value become incorrect even though each individual method seems to work?",
    "explanation": "Integration checks the agreement between steps. Specify the type and unit each step accepts and returns. A correct number with the wrong unit can pass a type check.",
    "code": "String text = \" 2 \";\nint minutes = Integer.parseInt(text.strip());\nint seconds = Math.multiplyExact(minutes, 60);\nString display = seconds + \" s\";",
    "steps": [
      [
        "text = \" 2 \" → \"2\"",
        "Clean the raw text before parsing. strip returns a new string."
      ],
      [
        "minutes = 2 → seconds = 120",
        "Parsing supplies an integer. Conversion changes its unit. multiplyExact reports integer overflow instead of silently wrapping."
      ],
      [
        "display = \"120 s\"",
        "The label agrees with the conversion. Compare the final result with an expectation calculated independently."
      ]
    ],
    "check": "What is the earliest failing operation for input \"2.5\"?",
    "choices": [
      "Integer.parseInt",
      "strip",
      "String concatenation"
    ],
    "answer": 0,
    "why": "strip can handle the text. Integer.parseInt expects a whole number, so the conversion to seconds never runs.",
    "practice": "The display reads 120 min for the original input. Which boundary would you inspect first?",
    "solution": "Check the last step, where a value expressed in seconds was labeled as minutes."
  },
  {
    "id": "release",
    "title": "Scenario Testing and Release",
    "guide": "https://dev.java/learn/classes-objects/",
    "question": "How do you know a change fixed a defect without breaking another case?",
    "explanation": "A regression test captures behavior that must continue working. Choose examples with a known expected result, change one condition at a time and rerun the entire set after a fix.",
    "code": "static int clamp(int x) {\n  return Math.max(0, Math.min(x, 10));\n}\n// Evaluate clamp(-1), clamp(6), clamp(12).",
    "steps": [
      [
        "−1 → min(−1, 10) = −1 → max(0, −1) = 0",
        "The lower bound corrects a value below zero."
      ],
      [
        "6 → min(6, 10) = 6 → max(0, 6) = 6",
        "An ordinary value stays unchanged. This guards against a method that always returns a limit."
      ],
      [
        "12 → min(12, 10) = 10 → max(0, 10) = 10",
        "The upper bound limits a large input. Include the exact boundaries 0 and 10 as additional cases."
      ]
    ],
    "check": "A change removes Math.max(0, ...). Which case catches the regression?",
    "choices": [
      "6",
      "12",
      "−1"
    ],
    "answer": 2,
    "why": "Only the negative input relies on the lower bound. Without it, −1 is returned unchanged.",
    "practice": "Suppose the upper bound changes to 9 by mistake. Pick the smallest whole-number input that exposes it.",
    "solution": "10 should return 10 but now returns 9. Keep it as a targeted regression check."
  }
];
