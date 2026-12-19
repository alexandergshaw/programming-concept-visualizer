// Sidebar navigation data for every topic page, in one component-free module.
//
// Each topic page imports its own array from here (instead of defining it
// inline), and the landing-page search index (components/landing/conceptIndex.ts)
// imports all of them to build a searchable list of every concept. Keeping this
// as pure data — no `'use client'`, no component imports — means the landing
// bundle can read the concept list without pulling in any page's component code.
//
// `value` is the `?concept=` query value the matching page switches on; group
// nodes carry a `value` too, but only leaf nodes map to real concept pages.

import type { SidebarItem } from '@/components/common/Sidebar';

export const programmingBasicsNavItems: SidebarItem[] = [
  {
    label: 'How Computers Run Programs',
    value: 'how-computers-run-programs',
    children: [
      { label: 'Introduction', value: 'introduction-computers-run-programs' },
      { label: 'Interpreters & Compilers', value: 'compilers-interpreters' },
      { label: 'Hardware', value: 'hardware' },
      { label: 'Data', value: 'memory' },
    ],
  },
  {
    label: 'How We Design Programs',
    value: 'how-we-design-programs',
    children: [{ label: 'Big O Notation', value: 'big-o-notation' }],
  },
  {
    label: 'Data Structures',
    value: 'data-structures',
    children: [
      { label: 'Stacks', value: 'stacks' },
      { label: 'Queues', value: 'queues' },
      { label: 'Trees', value: 'trees' },
    ],
  },
  {
    label: 'Algorithms',
    value: 'algorithms',
    children: [
      { label: 'Algorithm Analysis & Design', value: 'algorithm-analysis' },
      { label: 'Recursion', value: 'recursion-viz' },
      { label: 'Searching', value: 'searching' },
      { label: 'Sorting', value: 'sorting' },
    ],
  },
  { label: 'Membership Operators', value: 'membership-operators' },
  { label: 'Boolean Logic', value: 'boolean-logic' },
  { label: 'None Type', value: 'none-type' },
  { label: 'String Methods', value: 'string-methods' },
  { label: 'Linked Lists', value: 'linked-lists' },
  { label: 'Searching Algorithms', value: 'searching-algorithms' },
];

export const pythonNavItems: SidebarItem[] = [
  { label: 'Your First Python Program', value: 'first-python-program' },
  {
    label: 'Turtle Graphics',
    value: 'turtle-graphics',
    children: [
      { label: 'Meet the Turtle', value: 'turtle-intro' },
      { label: 'Moving & Turning', value: 'turtle-moving' },
      { label: 'The Pen', value: 'turtle-pen' },
      { label: 'Drawing Shapes with Loops', value: 'turtle-shapes' },
    ],
  },
  {
    label: 'Storing Data',
    value: 'storing data',
    children: [
      { label: 'Variables', value: 'variables' },
      { label: 'Numeric Expressions', value: 'numeric-expressions' },
      { label: 'User Input', value: 'user input' },
      { label: 'String Manipulation', value: 'string manipulation' },
    ],
  },
  {
    label: 'Control Flow',
    value: 'control flow',
    children: [
      { label: 'If / Else', value: 'ifelse' },
      { label: 'Logical And / Or', value: 'logicalandor' },
      { label: 'For Loops', value: 'forloops' },
      { label: 'While Loops', value: 'whileloops' },
      { label: 'Nested Loops', value: 'nested-loops' },
      { label: 'Accumulator Pattern', value: 'accumulator-pattern' },
    ],
  },
  {
    label: 'Collections',
    value: 'collections',
    children: [
      { label: 'Lists', value: 'lists' },
      { label: 'Tuples', value: 'tuples' },
      { label: 'List and Tuple Slicing', value: 'sequence-slicing' },
      { label: 'Sets', value: 'sets' },
      { label: 'Dictionaries', value: 'dicts' },
      { label: 'Comprehensions and Sorting', value: 'comprehensions-sorting' },
    ],
  },
  {
    label: 'Functions',
    value: 'functions',
    children: [
      { label: 'Function Basics', value: 'function-basics' },
      { label: 'Recursion', value: 'recursion' },
    ],
  },
  {
    label: 'Code Organization',
    value: 'code-organization',
    children: [
      { label: 'Modules', value: 'modules' },
      { label: 'The math Library', value: 'math-library' },
      { label: 'Text Files and String Cleanup', value: 'text-files' },
      { label: 'Statistics and JSON', value: 'statistics-json' },
    ],
  },
  {
    label: 'Object-Oriented Programming',
    value: 'oop',
    children: [
      { label: 'Classes & Objects', value: 'classes-objects' },
      { label: 'Attributes & Methods', value: 'attributes-methods' },
      { label: 'Inheritance', value: 'inheritance' },
      { label: 'Encapsulation', value: 'encapsulation' },
      { label: 'Polymorphism', value: 'polymorphism' },
      { label: 'Abstraction', value: 'abstraction' },
    ],
  },
  {
    label: 'Reliable Programs and Projects',
    value: 'reliable-programs-and-projects',
    children: [
      { label: 'Exceptions and Input Validation', value: 'exceptions-validation' },
      { label: 'Debugging, Refactoring, and Regression Checks', value: 'debugging-refactoring' },
      { label: 'Design a Small Python Program', value: 'program-design' },
      { label: 'Implement, Test, and Demonstrate a Feature', value: 'project-testing' },
    ],
  },
  { label: 'len Function', value: 'len-function' },
];

export const javascriptNavItems: SidebarItem[] = [
  {
    label: 'Storing Data',
    value: 'storing data',
    children: [
      { label: 'Variables', value: 'variables' },
      { label: 'Constants', value: 'constants' },
      { label: 'Data Types', value: 'data types' },
    ],
  },
  {
    label: 'Operators',
    value: 'operators',
    children: [
      { label: 'Identity Operators', value: 'identity-operators' },
      { label: 'Equality Operators', value: 'equality-operators' },
    ],
  },
  {
    label: 'Control Flow',
    value: 'control flow',
    children: [
      { label: 'Ternary Operator', value: 'ternary-operator' },
      { label: 'If/Else', value: 'conditionals' },
      { label: 'Switch Statement', value: 'switch-statement' },
      { label: 'Loops', value: 'loops' },
    ],
  },
  {
    label: 'Collections',
    value: 'collections',
    children: [
      { label: 'Arrays', value: 'arrays' },
      { label: 'Sets', value: 'sets' },
      { label: 'Maps', value: 'maps' },
    ],
  },
  {
    label: 'Functions',
    value: 'functions',
    children: [
      { label: 'Functions', value: 'functions' },
      { label: 'Event Handlers', value: 'Event Listeners' },
      { label: 'Event-Driven DOM', value: 'event-driven dom' },
    ],
  },
  {
    label: 'Error Handling',
    value: 'error handling',
    children: [
      { label: 'Common Errors', value: 'javascript-errors' },
      { label: 'Try-Catch-Finally', value: 'try-catch-finally' },
    ],
  },
  {
    label: 'Object Oriented Programming',
    value: 'object oriented programming',
    children: [
      { label: 'Object Fundamentals', value: 'object-fundamentals' },
      { label: 'Inheritance & Hierarchies', value: 'inheritance-hierarchies' },
      { label: 'Object Patterns', value: 'object-patterns' },
    ],
  },
  {
    label: 'Advanced Topics',
    value: 'advanced javascript',
    children: [
      { label: 'Function Parameters', value: 'function-parameters' },
      { label: 'Scope & Closures', value: 'scope-closures' },
      { label: 'Modules & Patterns', value: 'modules-patterns' },
    ],
  },
  {
    label: 'jQuery',
    value: 'jquery',
    children: [
      { label: 'jQuery Basics', value: 'jquery-basics' },
      { label: 'Selectors & Chaining', value: 'jquery-selectors-chaining' },
      { label: 'DOM Manipulation', value: 'jquery-dom-manipulation' },
    ],
  },
];

export const reactNavItems: SidebarItem[] = [
  {
    label: 'Getting Started',
    value: 'getting started',
    children: [
      { label: 'React App Architecture', value: 'react-architecture' },
      { label: 'Components Basics', value: 'component-basics' },
      { label: 'JSX Syntax', value: 'jsx-syntax' },
    ],
  },
  {
    label: 'Core Concepts',
    value: 'core concepts',
    children: [
      { label: 'Props', value: 'props' },
      { label: 'State', value: 'state' },
      { label: 'Event Handling', value: 'event-handling' },
    ],
  },
  {
    label: 'Hooks',
    value: 'react hooks',
    children: [
      { label: 'useState & useEffect', value: 'hooks-basics' },
      { label: 'useContext', value: 'use-context' },
      { label: 'Custom Hooks', value: 'custom-hooks' },
    ],
  },
  {
    label: 'Advanced Topics',
    value: 'advanced topics',
    children: [
      { label: 'Conditional Rendering', value: 'conditional-rendering' },
      { label: 'Lists & Keys', value: 'lists-keys' },
      { label: 'Forms', value: 'forms' },
    ],
  },
];

export const sqlNavItems: SidebarItem[] = [
  {
    label: 'Getting Started',
    value: 'getting-started',
    children: [
      { label: 'What Is SQL?', value: 'what-is-sql' },
      { label: 'Databases & Tables', value: 'databases-tables' },
      { label: 'Data Types', value: 'data-types' },
    ],
  },
  {
    label: 'Reading Data',
    value: 'reading-data',
    children: [
      { label: 'SELECT & FROM', value: 'select' },
      { label: 'WHERE', value: 'where' },
      { label: 'ORDER BY', value: 'order-by' },
      { label: 'LIMIT & OFFSET', value: 'limit' },
      { label: 'DISTINCT', value: 'distinct' },
      { label: 'Aliases (AS)', value: 'aliases' },
    ],
  },
  {
    label: 'Filtering',
    value: 'filtering',
    children: [
      { label: 'Operators (AND/OR/NOT)', value: 'operators' },
      { label: 'IN, BETWEEN, LIKE', value: 'in-between-like' },
      { label: 'Working with NULL', value: 'null' },
    ],
  },
  {
    label: 'Aggregation',
    value: 'aggregation',
    children: [
      { label: 'Aggregate Functions', value: 'aggregate-functions' },
      { label: 'GROUP BY', value: 'group-by' },
      { label: 'HAVING', value: 'having' },
    ],
  },
  {
    label: 'Joining Tables',
    value: 'joins',
    children: [
      { label: 'Keys & Relationships', value: 'keys' },
      { label: 'INNER JOIN', value: 'inner-join' },
      { label: 'LEFT & RIGHT JOIN', value: 'outer-joins' },
      { label: 'UNION', value: 'union' },
    ],
  },
  {
    label: 'Subqueries & CTEs',
    value: 'subqueries-ctes',
    children: [
      { label: 'Subqueries', value: 'subqueries' },
      { label: 'Common Table Expressions', value: 'cte' },
    ],
  },
  {
    label: 'Changing Data',
    value: 'changing-data',
    children: [
      { label: 'INSERT', value: 'insert' },
      { label: 'UPDATE', value: 'update' },
      { label: 'DELETE', value: 'delete' },
      { label: 'Transactions', value: 'transactions' },
    ],
  },
  {
    label: 'Schema & Performance',
    value: 'schema',
    children: [
      { label: 'CREATE TABLE', value: 'create-table' },
      { label: 'Constraints', value: 'constraints' },
      { label: 'Indexes', value: 'indexes' },
      { label: 'Views', value: 'views' },
    ],
  },
  { label: 'Conditional Filtering', value: 'conditional-filtering' },
];

export const databasesNavItems: SidebarItem[] = [
  {
    label: 'Foundations',
    value: 'foundations',
    children: [
      { label: 'What Is a Database?', value: 'what-is-a-database' },
      { label: 'Why Not Spreadsheets?', value: 'why-databases' },
      { label: 'The DBMS', value: 'dbms' },
      { label: 'Types of Databases', value: 'database-types' },
    ],
  },
  {
    label: 'The Relational Model',
    value: 'relational-model',
    children: [
      { label: 'Tables, Rows & Columns', value: 'tables-rows-columns' },
      { label: 'Primary Keys', value: 'primary-keys' },
      { label: 'Foreign Keys', value: 'foreign-keys' },
      { label: 'Relationship Types', value: 'relationship-types' },
    ],
  },
  {
    label: 'Designing a Database',
    value: 'design',
    children: [
      { label: 'ER Diagrams', value: 'er-diagrams' },
      { label: 'Schema Design', value: 'schema-design' },
      { label: 'Normalization', value: 'normalization' },
      { label: 'Denormalization', value: 'denormalization' },
    ],
  },
  {
    label: 'Working with Data',
    value: 'working-with-data',
    children: [
      { label: 'CRUD Operations', value: 'crud' },
      { label: 'Constraints & Integrity', value: 'data-integrity' },
      { label: 'Indexes & Performance', value: 'indexes' },
      { label: 'Transactions & ACID', value: 'transactions-acid' },
    ],
  },
  {
    label: 'Beyond Relational',
    value: 'beyond-relational',
    children: [
      { label: 'SQL vs NoSQL', value: 'sql-vs-nosql' },
      { label: 'NoSQL Types', value: 'nosql-types' },
      { label: 'When to Use Which', value: 'choosing' },
    ],
  },
  {
    label: 'Operations & Safety',
    value: 'operations',
    children: [
      { label: 'Backups & Recovery', value: 'backups' },
      { label: 'Security & Access', value: 'security' },
      { label: 'Scaling', value: 'scaling' },
    ],
  },
  { label: 'Database Tables', value: 'database-tables' },
];

export const cybersecurityNavItems: SidebarItem[] = [
  {
    label: 'Introduction to Ethical Hacking',
    value: 'intro-ethical-hacking',
    children: [
      { label: 'Introduction', value: 'introduction' },
      { label: 'Core Concepts', value: 'core-ethical-hacking' },
      { label: 'Types of Hackers', value: 'hacker-types' },
      { label: 'Security Professional Mindset', value: 'security-mindset' },
      { label: 'Professional Ethics', value: 'professional-ethics' },
      { label: 'Legal Frameworks', value: 'legal-frameworks' },
      { label: 'What is Ethical Hacking?', value: 'ethical-hacking' },
      { label: 'Phases of a Hack', value: 'hacking-phases' },
    ],
  },
  {
    label: 'System Architecture & OS Internals',
    value: 'system-architecture-os',
    children: [
      { label: 'System Architecture', value: 'system-architecture' },
      { label: 'Kernel Mode & User Space', value: 'kernel-user-space' },
      { label: 'System Call Interface', value: 'system-calls' },
      { label: 'Interrupt Handling & Exceptions', value: 'interrupt-handling' },
      { label: 'Process Scheduling & Management', value: 'process-scheduling' },
    ],
  },
  {
    label: 'Reconnaissance & Footprinting',
    value: 'recon-footprinting',
    children: [
      { label: 'Footprinting & Recon Overview', value: 'footprinting' },
      { label: 'Open Source Intelligence (OSINT)', value: 'osint' },
      { label: 'Passive Reconnaissance', value: 'passive-recon' },
      { label: 'Social Engineering Recon', value: 'social-engineering-recon' },
      { label: 'Active Reconnaissance Tools', value: 'active-recon' },
    ],
  },
  {
    label: 'Network Scanning & Enumeration',
    value: 'network-scanning',
    children: [
      { label: 'Introduction to Network Scanning', value: 'network-scanning-intro' },
      { label: 'ARP Scanning', value: 'arp-scanning' },
      { label: 'ICMP Echo Request Scanning', value: 'icmp-scanning' },
      { label: 'Identifying Live Hosts', value: 'live-hosts' },
      { label: 'Identifying Open Services', value: 'open-services' },
      { label: 'Scanning & Enumeration', value: 'scanning' },
    ],
  },
  {
    label: 'Attacks & Techniques',
    value: 'attacks-and-techniques',
    children: [
      { label: 'Vulnerability Assessment', value: 'vulnerability-assessment' },
      { label: 'Social Engineering', value: 'social-engineering' },
      { label: 'Web App Attacks', value: 'web-attacks' },
      { label: 'Authentication Security', value: 'authentication-security' },
    ],
  },
  {
    label: 'Systems & Threats',
    value: 'systems-and-threats',
    children: [
      { label: 'Networks & Communication', value: 'networks' },
      { label: 'Malware', value: 'malware' },
      { label: 'Wireless Security', value: 'wireless-security' },
    ],
  },
  {
    label: 'Protecting Data',
    value: 'protecting-data',
    children: [
      { label: 'Cryptography', value: 'cryptography' },
      { label: 'Cryptography on the Web', value: 'web-security' },
    ],
  },
];

export const softwareTestingNavItems: SidebarItem[] = [
  {
    label: 'Types of Testing',
    value: 'types of testing',
    children: [
      { label: 'User Acceptance Testing', value: 'user-acceptance-testing' },
      { label: 'Operation Testing', value: 'operation-testing' },
    ],
  },
];

export const websiteManagementNavItems: SidebarItem[] = [
  {
    label: 'Getting Started',
    value: 'getting-started',
    children: [
      { label: 'Introduction', value: 'introduction' },
      { label: 'Website Basics', value: 'website-basics' },
    ],
  },
  {
    label: 'Content Management',
    value: 'content-management',
    children: [
      { label: 'What is a CMS?', value: 'cms-components' },
      { label: 'Advantages of a CMS', value: 'cms-intro' },
    ],
  },
];

export const projectManagementNavItems: SidebarItem[] = [
  {
    label: 'Getting Started',
    value: 'getting-started',
    children: [
      { label: 'Introduction', value: 'introduction' },
      { label: 'Project Lifecycle', value: 'project-lifecycle' },
    ],
  },
  {
    label: 'Introduction',
    value: 'week1-intro',
    children: [
      { label: 'Projects vs Ongoing Operations', value: 'projects-vs-operations' },
      { label: 'The Project Manager Role', value: 'project-manager-role' },
      { label: 'PM Organisational Structures', value: 'org-structures' },
      { label: 'Key Project Stakeholders', value: 'key-stakeholders' },
      { label: 'Core Project Constraints', value: 'project-constraints' },
    ],
  },
  {
    label: 'Strategy & Selection',
    value: 'week2-strategy',
    children: [
      { label: 'Strategic Planning & Selection', value: 'strategic-planning' },
      { label: 'Aligning Projects with Goals', value: 'aligning-projects' },
      { label: 'Project Screening Models', value: 'screening-models' },
      { label: 'Qualitative Selection Criteria', value: 'qualitative-criteria' },
      { label: 'Financial Evaluation Models', value: 'financial-models' },
    ],
  },
  {
    label: 'Organisation Structures',
    value: 'week3-org-structures',
    children: [
      { label: 'Functional Structure', value: 'functional-org' },
      { label: 'Projectized Structure', value: 'projectized-org' },
      { label: 'Matrix Structure', value: 'matrix-org' },
      { label: 'Impacts of Structures', value: 'org-structure-impacts' },
      { label: 'PM Authority Levels', value: 'pm-authority-levels' },
    ],
  },
  {
    label: 'Defining the Scope',
    value: 'week4-scope',
    children: [
      { label: 'Defining Project Scope', value: 'defining-scope' },
      { label: 'Identifying Stakeholders', value: 'identifying-stakeholders' },
      { label: 'Setting Project Objectives', value: 'setting-objectives' },
      { label: 'Writing SMART Goals', value: 'smart-goals' },
      { label: 'Defining Project Deliverables', value: 'project-deliverables' },
    ],
  },
  {
    label: 'Week 1: Foundations of Agile',
    value: 'week1-agile-foundations',
    children: [
      { label: 'History of Agile Development', value: 'history-of-agile-development' },
      { label: 'Shift from Traditional Management', value: 'shift-from-traditional-management' },
      { label: 'Waterfall versus Agile Methodology', value: 'waterfall-versus-agile-methodology' },
      { label: 'The Agile Mindset Shift', value: 'the-agile-mindset-shift' },
      { label: 'Introduction to Agile Manifesto', value: 'introduction-to-agile-manifesto' },
    ],
  },
  {
    label: 'Week 2: Scrum Framework',
    value: 'week2-scrum-framework',
    children: [
      { label: 'Scrum core team roles', value: 'scrum-core-team-roles' },
      { label: 'Product Owner responsibilities', value: 'product-owner-responsibilities' },
      { label: 'Scrum Master servant leadership', value: 'scrum-master-servant-leadership' },
      { label: 'Development team cross functionality', value: 'development-team-cross-functionality' },
      { label: 'Understanding all Scrum artifacts', value: 'understanding-all-scrum-artifacts' },
    ],
  },
  {
    label: 'Week 3: Kanban and Flow',
    value: 'week3-kanban-flow',
    children: [
      { label: 'Exploring Kanban systems', value: 'exploring-kanban-systems' },
      { label: 'Core Kanban principles', value: 'core-kanban-principles' },
      { label: 'Visual management techniques', value: 'visual-management-techniques' },
      { label: 'Visualizing work with boards', value: 'visualizing-work-with-boards' },
      { label: 'Limiting work in progress', value: 'limiting-work-in-progress' },
    ],
  },
  {
    label: 'Week 4: Agile Roles and Leadership',
    value: 'week4-agile-roles',
    children: [
      { label: 'Agile servant leadership principles', value: 'agile-servant-leadership-principles' },
      { label: 'Cross functional team collaboration', value: 'cross-functional-team-collaboration' },
      { label: 'Product backlog management techniques', value: 'product-backlog-management-techniques' },
      { label: 'Scrum Master responsibilities', value: 'scrum-master-responsibilities' },
    ],
  },
  {
    label: 'Week 5: Agile Ceremonies',
    value: 'week5-agile-ceremonies',
    children: [
      { label: 'Defining sprint goals clearly', value: 'defining-sprint-goals-clearly' },
    ],
  },
  {
    label: 'Ways of Working',
    value: 'ways-of-working',
    children: [
      { label: 'Agile vs Waterfall', value: 'methodologies' },
      { label: 'Scrum & the Board', value: 'scrum' },
      { label: 'Kanban', value: 'kanban' },
    ],
  },
  {
    label: 'Delivering the Work',
    value: 'delivering-the-work',
    children: [
      { label: 'Estimation & Planning', value: 'estimation' },
      { label: 'Risk Management', value: 'risk-management' },
      { label: 'Stakeholder Management', value: 'stakeholders' },
    ],
  },
];

export const javaNavItems: SidebarItem[] = [
  {
    label: 'Essentials', value: 'java-essentials',
    children: [
      { label: 'Java and Git', value: 'java-git' },
      { label: 'Classes and Objects', value: 'objects' },
      { label: 'Validation and Exceptions', value: 'validation' },
    ],
  },
  {
    label: 'Collections and Object Design', value: 'java-design',
    children: [
      { label: 'Collections', value: 'collections' },
      { label: 'Inheritance', value: 'inheritance' },
      { label: 'Interfaces and Composition', value: 'interfaces' },
    ],
  },
  {
    label: 'Files and Debugging', value: 'java-files',
    children: [
      { label: 'Files', value: 'files' },
      { label: 'Debugging and Tests', value: 'debugging' },
    ],
  },
  {
    label: 'Databases', value: 'java-data',
    children: [
      { label: 'SQL and Data Modeling', value: 'sql' },
      { label: 'Database Persistence', value: 'persistence' },
    ],
  },
  {
    label: 'Interactive Applications', value: 'java-apps',
    children: [
      { label: 'Events and Controls', value: 'events' },
      { label: 'Accessible Interfaces', value: 'accessibility' },
      { label: 'Queues and Waitlists', value: 'queues' },
      { label: 'Usage Charts', value: 'rates' },
    ],
  },
  {
    label: 'Integration and Release', value: 'java-release',
    children: [
      { label: 'Integration and Review', value: 'integration' },
      { label: 'Scenario Testing and Release', value: 'release' },
    ],
  },
];

export const apiNavItems: SidebarItem[] = [
  {
    "value": "request",
    "label": "HTTP Requests and Responses"
  },
  {
    "value": "json",
    "label": "JSON Objects and Arrays"
  },
  {
    "value": "status",
    "label": "Status Codes and Validation"
  },
  {
    "value": "pagination",
    "label": "Filtering and Pagination"
  },
  {
    "value": "methods",
    "label": "GET, POST and Duplicate Requests"
  }
];
export const scienceNavItems: SidebarItem[] = [
  {
    "value": "clean",
    "label": "Cleaning Missing Values"
  },
  {
    "value": "summary",
    "label": "Mean, Median and Outliers"
  },
  {
    "value": "filter",
    "label": "Filtering and Sorting"
  },
  {
    "value": "groups",
    "label": "Grouping and Counting"
  },
  {
    "value": "compare",
    "label": "Rates and Sample Sizes"
  }
];

export const webNavItems = [
  { label: 'Browser and HTML', value: 'structure', children: [
    { label: 'URLs, HTTP and Rendering', value: 'request' },
    { label: 'HTML Document and Live Preview', value: 'document' },
    { label: 'Semantic HTML and Headings', value: 'html' },
    { label: 'Links and Relative Paths', value: 'paths' },
  ] },
  { label: 'CSS and Layout', value: 'styles', children: [
    { label: 'CSS Box Model', value: 'box-model' },
    { label: 'CSS Cascade and Specificity', value: 'cascade' },
    { label: 'Responsive Flexbox and Grid', value: 'responsive' },
  ] },
  { label: 'Accessible Design', value: 'design', children: [
    { label: 'Accessibility, Contrast and Alt Text', value: 'accessibility' },
    { label: 'Keyboard Focus and ARIA', value: 'keyboard' },
    { label: 'Gestalt and Visual Hierarchy', value: 'gestalt' },
    { label: 'Visual Data Encoding', value: 'encoding' },
  ] },
  { label: 'Browser JavaScript', value: 'interaction', children: [
    { label: 'JavaScript Loop Debugging', value: 'trace' },
    { label: 'DOM Events and Elements', value: 'dom' },
    { label: 'HTML Forms and Validation', value: 'forms' },
    { label: 'Fetch, JSON and Errors', value: 'fetch' },
  ] },
  { label: 'Review and Release', value: 'release', children: [
    { label: 'Peer Review and Retesting', value: 'review' },
    { label: 'Git Branches and Pull Requests', value: 'git' },
    { label: 'GitHub Pages Deployment', value: 'publish' },
  ] },
] as const satisfies SidebarItem[];

export type WebConcept = (typeof webNavItems)[number]['children'][number]['value'];

export const phpNavItems: SidebarItem[] = [
  { label: 'Values and Expressions', value: 'php-basics', children: [
    { label: 'Strings and Numbers', value: 'php-strings' },
    { label: 'Variables and Assignment', value: 'php-variables' },
    { label: 'Comparisons and Types', value: 'php-comparisons' },
  ] },
  { label: 'Control Flow and Functions', value: 'php-flow', children: [
    { label: 'Conditional Branches', value: 'php-conditions' },
    { label: 'Counting Loops', value: 'php-loops' },
    { label: 'Functions and Return Values', value: 'php-functions' },
  ] },
  { label: 'Arrays and Iteration', value: 'php-collections', children: [
    { label: 'Associative Arrays', value: 'php-arrays' },
    { label: 'Default Values', value: 'php-defaults' },
    { label: 'Traversing an Array', value: 'php-foreach' },
  ] },
];

export const typescriptNavItems: SidebarItem[] = [
  { label: 'Type Checking', value: 'type-checking', children: [
    { label: 'Type Annotations', value: 'annotations' },
    { label: 'Union Type Narrowing', value: 'narrowing' },
    { label: 'Optional Properties', value: 'optional-properties' },
  ] },
];
