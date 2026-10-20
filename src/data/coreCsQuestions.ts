export interface CoreCsQuestion {
  id: number;
  subject: 'DBMS' | 'Operating Systems' | 'Computer Networks' | 'OOP';
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  codeSnippet?: string;
  options: { id: string; label: string; text: string }[];
  correctOptionId: string;
  explanation: string;
  companies: string[];
}

export const CORE_CS_QUESTIONS: CoreCsQuestion[] = [
  // ===================== DBMS =====================
  {
    id: 101,
    subject: 'DBMS',
    topic: 'ACID Properties & Transactions',
    difficulty: 'Medium',
    question: 'Which property of a database transaction guarantees that either all operations of the transaction are reflected in the database or none are?',
    options: [
      { id: 'a', label: 'A', text: 'Atomicity' },
      { id: 'b', label: 'B', text: 'Consistency' },
      { id: 'c', label: 'C', text: 'Isolation' },
      { id: 'd', label: 'D', text: 'Durability' },
    ],
    correctOptionId: 'a',
    explanation: 'Atomicity ensures "all-or-nothing" execution. If any operation within a transaction fails, the entire transaction is rolled back.',
    companies: ['Amazon', 'Google', 'Microsoft', 'TCS'],
  },
  {
    id: 102,
    subject: 'DBMS',
    topic: 'Normalization & Dependencies',
    difficulty: 'Medium',
    question: 'A relational schema is in Boyce-Codd Normal Form (BCNF) if and only if for every non-trivial functional dependency X -> Y:',
    options: [
      { id: 'a', label: 'A', text: 'Y is a prime attribute' },
      { id: 'b', label: 'B', text: 'X is a superkey' },
      { id: 'c', label: 'C', text: 'X is a candidate key and Y is prime' },
      { id: 'd', label: 'D', text: 'No transitive dependencies exist' },
    ],
    correctOptionId: 'b',
    explanation: 'BCNF is a stricter version of 3NF where for every non-trivial functional dependency X -> Y, the determinant X must be a superkey.',
    companies: ['Oracle', 'Microsoft', 'Cisco'],
  },
  {
    id: 103,
    subject: 'DBMS',
    topic: 'Indexing & B-Trees',
    difficulty: 'Hard',
    question: 'Why are B+ Trees predominantly preferred over B-Trees and binary search trees for disk-based database indexing?',
    options: [
      { id: 'a', label: 'A', text: 'B+ Trees have a lower theoretical time complexity for search than B-Trees' },
      { id: 'b', label: 'B', text: 'All data records are stored only in leaf nodes linked sequentially, optimizing range queries and disk block utilization' },
      { id: 'c', label: 'C', text: 'B+ Trees do not require self-balancing rotations upon insertion' },
      { id: 'd', label: 'D', text: 'B+ Trees consume significantly less memory than hash indexes' },
    ],
    correctOptionId: 'b',
    explanation: 'In B+ trees, non-leaf nodes store only keys/pointers (fitting more pointers per disk block), while all actual data pointers reside in leaf nodes, which are linked together in a linked list for fast range scans.',
    companies: ['Google', 'Amazon', 'Uber'],
  },
  {
    id: 104,
    subject: 'DBMS',
    topic: 'SQL Joins & Performance',
    difficulty: 'Easy',
    question: 'Which SQL join returns all records from the left table and matched records from the right table, filling missing right table values with NULL?',
    options: [
      { id: 'a', label: 'A', text: 'INNER JOIN' },
      { id: 'b', label: 'B', text: 'CROSS JOIN' },
      { id: 'c', label: 'C', text: 'LEFT OUTER JOIN' },
      { id: 'd', label: 'D', text: 'FULL OUTER JOIN' },
    ],
    correctOptionId: 'c',
    explanation: 'LEFT OUTER JOIN preserves all rows from the left table. When no match exists in the right table, columns from the right table contain NULL.',
    companies: ['Accenture', 'Cognizant', 'Infosys'],
  },

  // ===================== OPERATING SYSTEMS =====================
  {
    id: 201,
    subject: 'Operating Systems',
    topic: 'Deadlocks & Concurrency',
    difficulty: 'Medium',
    question: 'Which of the following is NOT one of the four necessary Coffman conditions required for a deadlock to occur?',
    options: [
      { id: 'a', label: 'A', text: 'Mutual Exclusion' },
      { id: 'b', label: 'B', text: 'Preemption Allowed' },
      { id: 'c', label: 'C', text: 'Hold and Wait' },
      { id: 'd', label: 'D', text: 'Circular Wait' },
    ],
    correctOptionId: 'b',
    explanation: 'The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. If preemption is allowed, deadlock cannot occur.',
    companies: ['Microsoft', 'Qualcomm', 'Adobe'],
  },
  {
    id: 202,
    subject: 'Operating Systems',
    topic: 'Virtual Memory & Paging',
    difficulty: 'Hard',
    question: 'What is "Thrashing" in an operating system, and what causes it?',
    options: [
      { id: 'a', label: 'A', text: 'High disk fragmentation causing delayed read operations' },
      { id: 'b', label: 'B', text: 'Excessive page faults occurring because the sum of working sets of processes exceeds available physical RAM' },
      { id: 'c', label: 'C', text: 'Frequent context switches caused by round-robin scheduling with a very small time quantum' },
      { id: 'd', label: 'D', text: 'CPU cache invalidation due to multi-core cache coherency conflicts' },
    ],
    correctOptionId: 'b',
    explanation: 'Thrashing occurs when the system spends more time swapping pages in and out of backing store than executing instructions, typically caused by overcommitting physical memory.',
    companies: ['Google', 'Apple', 'NVIDIA'],
  },
  {
    id: 203,
    subject: 'Operating Systems',
    topic: 'Processes vs Threads',
    difficulty: 'Easy',
    question: 'Which resource is shared among all threads belonging to the same process?',
    options: [
      { id: 'a', label: 'A', text: 'Call Stack' },
      { id: 'b', label: 'B', text: 'Program Counter (PC)' },
      { id: 'c', label: 'C', text: 'Heap Memory & Open File Descriptors' },
      { id: 'd', label: 'D', text: 'Processor Registers' },
    ],
    correctOptionId: 'c',
    explanation: 'Threads share the code segment, data segment, heap memory, and open OS resources like file descriptors, but each thread has its own private stack, registers, and program counter.',
    companies: ['Amazon', 'Flipkart', 'Samsung'],
  },

  // ===================== COMPUTER NETWORKS =====================
  {
    id: 301,
    subject: 'Computer Networks',
    topic: 'Transport Layer Protocols',
    difficulty: 'Easy',
    question: 'Which of the following is a primary characteristic of UDP compared to TCP?',
    options: [
      { id: 'a', label: 'A', text: 'Connection-oriented with sequence acknowledgments' },
      { id: 'b', label: 'B', text: 'Connectionless, lightweight with minimal overhead, suitable for low-latency streaming' },
      { id: 'c', label: 'C', text: 'Guaranteed in-order delivery and flow control' },
      { id: 'd', label: 'D', text: 'Uses 3-way handshake prior to packet transmission' },
    ],
    correctOptionId: 'b',
    explanation: 'UDP (User Datagram Protocol) is a connectionless, unreliable protocol with low overhead (8-byte header vs 20-byte TCP header), making it ideal for live audio/video and gaming.',
    companies: ['Cisco', 'Cloudflare', 'Google'],
  },
  {
    id: 302,
    subject: 'Computer Networks',
    topic: 'TCP 3-Way Handshake',
    difficulty: 'Medium',
    question: 'What is the exact sequence of packet flags exchanged during a standard TCP connection establishment?',
    options: [
      { id: 'a', label: 'A', text: 'SYN -> SYN-ACK -> ACK' },
      { id: 'b', label: 'B', text: 'ACK -> SYN -> ACK' },
      { id: 'c', label: 'C', text: 'SYN -> ACK -> FIN' },
      { id: 'd', label: 'D', text: 'RST -> SYN -> ACK' },
    ],
    correctOptionId: 'a',
    explanation: 'The client sends a SYN packet, the server responds with a SYN-ACK packet, and the client sends an ACK packet to establish full-duplex communication.',
    companies: ['Microsoft', 'Amazon', 'Akamai'],
  },
  {
    id: 303,
    subject: 'Computer Networks',
    topic: 'DNS & HTTP',
    difficulty: 'Medium',
    question: 'What HTTP status code indicates that a requested resource has been permanently moved to a new URI?',
    options: [
      { id: 'a', label: 'A', text: '301 Moved Permanently' },
      { id: 'b', label: 'B', text: '302 Found / Temporary Redirect' },
      { id: 'c', label: 'C', text: '304 Not Modified' },
      { id: 'd', label: 'D', text: '410 Gone' },
    ],
    correctOptionId: 'a',
    explanation: 'HTTP 301 is the standard code for permanent redirection, informing browsers and search crawlers to update their cached bookmarks/indices.',
    companies: ['Freshworks', 'Zoho', 'Swiggy'],
  },

  // ===================== OOP PRINCIPLES =====================
  {
    id: 401,
    subject: 'OOP',
    topic: 'Polymorphism & Binding',
    difficulty: 'Medium',
    question: 'What mechanism allows a derived class to provide a specific implementation of a method already declared in its base class, resolved at runtime?',
    options: [
      { id: 'a', label: 'A', text: 'Method Overloading (Static Polymorphism)' },
      { id: 'b', label: 'B', text: 'Method Overriding (Dynamic Polymorphism via vtable)' },
      { id: 'c', label: 'C', text: 'Data Encapsulation' },
      { id: 'd', label: 'D', text: 'Multiple Inheritance' },
    ],
    correctOptionId: 'b',
    explanation: 'Method overriding enables runtime polymorphism (dynamic dispatch), where the target method implementation is resolved during execution based on the actual object instance type.',
    companies: ['Oracle', 'SAP Labs', 'Morgan Stanley'],
  },
  {
    id: 402,
    subject: 'OOP',
    topic: 'SOLID Principles',
    difficulty: 'Hard',
    question: 'Which SOLID principle states that objects of a superclass should be replaceable with objects of a subclass without altering the correctness of the program?',
    options: [
      { id: 'a', label: 'A', text: 'Single Responsibility Principle (SRP)' },
      { id: 'b', label: 'B', text: 'Open/Closed Principle (OCP)' },
      { id: 'c', label: 'C', text: 'Liskov Substitution Principle (LSP)' },
      { id: 'd', label: 'D', text: 'Dependency Inversion Principle (DIP)' },
    ],
    correctOptionId: 'c',
    explanation: 'The Liskov Substitution Principle (LSP) requires subclasses to fulfill all contracts and invariants of their base class so they can be substituted without causing runtime anomalies.',
    companies: ['Goldman Sachs', 'Microsoft', 'Adobe'],
  },
  {
    id: 403,
    subject: 'OOP',
    topic: 'Encapsulation & Access Modifiers',
    difficulty: 'Easy',
    question: 'In object-oriented programming, bundling data and the methods that operate on that data while restricting direct access to object internals is called:',
    options: [
      { id: 'a', label: 'A', text: 'Abstraction' },
      { id: 'b', label: 'B', text: 'Encapsulation' },
      { id: 'c', label: 'C', text: 'Inheritance' },
      { id: 'd', label: 'D', text: 'Cohesion' },
    ],
    correctOptionId: 'b',
    explanation: 'Encapsulation hides the internal representation of an object from outside interference and misuse, exposing access strictly through public getter/setter methods.',
    companies: ['TCS', 'Wipro', 'Capgemini'],
  },
];
