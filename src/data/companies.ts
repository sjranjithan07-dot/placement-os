import { CompanyProfile } from '../types/company';

export const MOCK_COMPANIES: CompanyProfile[] = [
  {
    "id": "google",
    "name": "Google",
    "role": "Software Engineer (L3 Campus Track)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Hard",
    "about": "Global technology leader in search, cloud, AI, and systems software. Hiring demands exceptional algorithmic problem solving, clean code, time complexity proofs, and Googleyness leadership culture.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Ambiguity Navigation",
      "Graph Traversal (BFS/DFS)",
      "Binary Trees",
      "Binary Search",
      "Priority Queues",
      "Constructive Feedback"
    ],
    "interviewPattern": [
      "Online Technical Assessment (OA)",
      "Technical Screen 1: DSA & Problem Solving",
      "Technical Screen 2: Advanced Coding & Trade-offs"
    ],
    "logoBg": "from-red-500/20 via-yellow-500/20 to-blue-500/20 border-blue-500/40 text-blue-400",
    "logoLetter": "G",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b935 - 52 LPA",
    "compensation": {
      "total_ctc": "\u20b935 - 52 LPA",
      "fixed_salary": "\u20b922 - 26 LPA",
      "variable_bonus": "\u20b93 - 5 LPA",
      "stock_esops": "\u20b915 - 25 LPA (4-year vest)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "University Graduate SWE (L3)",
        "compensation": "\u20b935 - 52 LPA",
        "focus": "Algorithms, DP, Graphs, Googleyness"
      },
      {
        "track_name": "Early Career SWE",
        "compensation": "\u20b940 - 60 LPA",
        "focus": "Large-scale systems, Distributed algorithms"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Technical Assessment (OA)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "2 algorithmic challenges on Google's proprietary testing portal. Evaluates optimal time & space complexity, edge-case resilience, and large scale constraints.",
        "keyTopics": [
          "Dynamic Programming",
          "Graph Traversal (BFS/DFS)",
          "Sliding Window",
          "Binary Search"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Screen 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "1:1 live Google Meet coding session on Google Docs / CoderPad. Focuses on tree/graph traversals, mathematical induction proofs, and clean architecture.",
        "keyTopics": [
          "Binary Trees",
          "Tries",
          "Topological Sort",
          "Complexity Analysis"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Screen 2: Advanced Coding & Trade-offs",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Deep algorithmic drill with changing requirement constraints. Evaluates adaptability, concurrency awareness, and API clarity.",
        "keyTopics": [
          "Shortest Path Algorithms (Dijkstra)",
          "Priority Queues",
          "LRU Cache Design",
          "Memory Layout"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Googleyness & Behavioral Leadership",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Evaluates cultural fit: doing the right thing, thriving in ambiguity, proactive cross-functional collaboration, and intellectual humility.",
        "keyTopics": [
          "Ambiguity Navigation",
          "Conflict Resolution",
          "Diversity & Inclusion",
          "Constructive Feedback"
        ]
      }
    ]
  },
  {
    "id": "microsoft",
    "name": "Microsoft",
    "role": "Software Engineer (IDC Track)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Hard",
    "about": "Global leader in cloud computing (Azure), enterprise software, operating systems, and developer tools. Focuses on data structures, operating systems fundamentals, and growth mindset.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Linked List Reversals",
      "DBMS Normalization & B+ Trees",
      "Binary Search Trees",
      "Recursion",
      "Bit Manipulation",
      "Strings & Arrays"
    ],
    "interviewPattern": [
      "Codility Online Assessment",
      "Technical Interview: Data Structures & Algorithms",
      "CS Fundamentals & Low-Level Design"
    ],
    "logoBg": "from-blue-600/20 to-cyan-500/20 border-blue-500/40 text-blue-400",
    "logoLetter": "M",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b940 - 48 LPA",
    "compensation": {
      "total_ctc": "\u20b940 - 48 LPA",
      "fixed_salary": "\u20b916 - 18 LPA",
      "variable_bonus": "\u20b93 - 5 LPA",
      "stock_esops": "\u20b920 - 25 LPA (4-year vest)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "IDC Campus Track (L59/L60)",
        "compensation": "\u20b940 - 48 LPA",
        "focus": "Codility OA, Trees, OS & Memory Internals"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Codility Online Assessment",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 coding questions on Codility testing string manipulations, greedy algorithms, and memory allocation constraints.",
        "keyTopics": [
          "Strings & Arrays",
          "Prefix Sums",
          "Bit Manipulation",
          "Greedy Techniques"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview: Data Structures & Algorithms",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Live coding interview covering linked lists, trees, and edge cases with emphasis on writing testable, production-grade code.",
        "keyTopics": [
          "Binary Search Trees",
          "Linked List Reversals",
          "Recursion",
          "Stack/Queue Design"
        ]
      },
      {
        "roundNumber": 3,
        "name": "CS Fundamentals & Low-Level Design",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Deep probe into operating systems, thread safety, deadlocks, virtual memory, and SQL indexing.",
        "keyTopics": [
          "Operating Systems (Paging, Semaphores)",
          "DBMS Normalization & B+ Trees",
          "Object-Oriented Design"
        ]
      },
      {
        "roundNumber": 4,
        "name": "As-Appropriate (AA) / Managerial Round",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Led by Partner Director or Principal Engineering Manager. Evaluates growth mindset, engineering passion, and customer-first focus.",
        "keyTopics": [
          "Growth Mindset",
          "Failure Recovery",
          "Project Architecture",
          "Collaboration"
        ]
      }
    ]
  },
  {
    "id": "amazon",
    "name": "Amazon",
    "role": "Software Development Engineer I (SDE-1)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Hard",
    "about": "Pioneering e-commerce, cloud computing (AWS), and streaming enterprise. Demands mastery of 16 Amazon Leadership Principles alongside rapid algorithmic problem solving and low-level system design.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Trees & Graphs",
      "Bias for Action",
      "Earn Trust Principle",
      "HashMaps",
      "Deliver Results",
      "Leadership Principles Scenarios"
    ],
    "interviewPattern": [
      "Online Assessment (OA1 + OA2)",
      "Technical Interview 1: Data Structures & Algorithms",
      "Technical Interview 2: Object-Oriented Design (OOD)"
    ],
    "logoBg": "from-amber-500/20 to-orange-500/20 border-amber-500/40 text-amber-400",
    "logoLetter": "A",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b932 - 45 LPA",
    "compensation": {
      "total_ctc": "\u20b932 - 45 LPA",
      "fixed_salary": "\u20b916 - 20 LPA",
      "variable_bonus": "\u20b96 - 10 LPA (Sign-on Yr 1 & 2)",
      "stock_esops": "\u20b915 - 20 LPA (5/15/40/40 vesting)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "SDE-1 University Hire",
        "compensation": "\u20b932 - 45 LPA",
        "focus": "16 Leadership Principles, Bar Raiser, Trees/Graphs/OOP"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (OA1 + OA2)",
        "type": "OA",
        "durationMinutes": 105,
        "description": "Part 1: 2 algorithmic coding problems. Part 2: Amazon Work Simulation Assessment and Leadership Principles survey.",
        "keyTopics": [
          "Priority Queues",
          "HashMaps",
          "BST",
          "Leadership Principles Scenarios"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: Data Structures & Algorithms",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Algorithmic coding with 2 Leadership Principles questions (Customer Obsession, Ownership).",
        "keyTopics": [
          "Trees & Graphs",
          "Dynamic Programming",
          "Two Pointers",
          "Leadership Principles"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: Object-Oriented Design (OOD)",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Low-level system design (e.g. Locker System, Parking Lot, Chess Game) evaluating SOLID principles and design patterns.",
        "keyTopics": [
          "Factory Pattern",
          "Strategy Pattern",
          "Class Diagrams",
          "Earn Trust Principle"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Bar Raiser Interview",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Conducted by an independent Amazon interviewer outside the hiring team to ensure candidate raises the bar of talent.",
        "keyTopics": [
          "High-level Scalability",
          "Bias for Action",
          "Deliver Results",
          "Deep Dive into Past Projects"
        ]
      }
    ]
  },
  {
    "id": "adobe",
    "name": "Adobe",
    "role": "Software Engineer (Digital Experience)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-15",
    "difficulty": "Hard",
    "about": "Global leader in digital media and digital marketing solutions. Preparation focuses on data structures, algorithmic efficiency, clean OOP, and low-level memory optimizations.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Graphs",
      "Time-Space Trade-offs",
      "DBMS",
      "Binary Trees",
      "Team Collaboration",
      "Operating Systems"
    ],
    "interviewPattern": [
      "HackerRank Coding Assessment",
      "Technical Interview 1: DSA & Logic",
      "Technical Interview 2: OOP & System Design"
    ],
    "logoBg": "from-red-600/20 to-pink-500/20 border-red-500/40 text-red-400",
    "logoLetter": "A",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b925 - 40 LPA",
    "compensation": {
      "total_ctc": "\u20b925 - 40 LPA",
      "fixed_salary": "\u20b914 - 18 LPA",
      "variable_bonus": "\u20b92 - 4 LPA",
      "stock_esops": "\u20b910 - 18 LPA",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": "Difference between on-campus Member of Technical Staff 1 (MTS-1) drive vs Adobe SheCodes off-campus diversity track. Campus drives mandate 3 technical rounds with heavy multithreading focus, while hackathon entries skip the preliminary OA.",
    "hiring_tracks": [
      {
        "track_name": "MTS-1 Campus Track",
        "compensation": "\u20b925 - 40 LPA",
        "focus": "HackerRank OA, C++/Java Internals, Operating Systems, Trees"
      },
      {
        "track_name": "Adobe SheCodes / Diversity",
        "compensation": "\u20b925 - 38 LPA",
        "focus": "Project Deep Dive, Algorithmic Coding"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "HackerRank Coding Assessment",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 coding questions ranging from medium to hard difficulty covering dynamic programming and trees.",
        "keyTopics": [
          "Dynamic Programming",
          "Binary Trees",
          "Array Manipulation"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Logic",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Complex tree traversals, graphs, and memory optimization.",
        "keyTopics": [
          "Segment Trees",
          "Graphs",
          "Time-Space Trade-offs"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: OOP & System Design",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Object-oriented design patterns, REST API architecture, and database indexing.",
        "keyTopics": [
          "Design Patterns",
          "DBMS",
          "Operating Systems"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Hiring Manager & HR Round",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Culture alignment, project deep dive, and creativity assessment.",
        "keyTopics": [
          "Creativity",
          "Team Collaboration",
          "Problem Formulation"
        ]
      }
    ]
  },
  {
    "id": "atlassian",
    "name": "Atlassian",
    "role": "Graduate Software Engineer",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Hard",
    "about": "Makers of Jira, Confluence, Trello, and Bitbucket. Emphasizes clean code craftsmanship, collaborative design, and strong adherence to Atlassian Values.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Refactoring",
      "Recursion",
      "Values Alignment",
      "Customer Empathy",
      "Matrix Traversal",
      "HashMaps"
    ],
    "interviewPattern": [
      "Karat Coding Interview",
      "Technical Coding & Craftsmanship",
      "System Architecture & Design"
    ],
    "logoBg": "from-blue-700/20 to-indigo-500/20 border-blue-500/40 text-blue-400",
    "logoLetter": "A",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b945 - 60 LPA",
    "compensation": {
      "total_ctc": "\u20b945 - 60 LPA",
      "fixed_salary": "\u20b918 - 22 LPA",
      "variable_bonus": "\u20b93 - 5 LPA",
      "stock_esops": "\u20b925 - 35 LPA (4-year vest)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Associate Software Engineer (Grad)",
        "compensation": "\u20b945 - 60 LPA",
        "focus": "Pair Programming, System Architecture Basics, Values Interview"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.5,
      "interview": 0.35
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Karat Coding Interview",
        "type": "OA",
        "durationMinutes": 60,
        "description": "60-minute interview with Karat platform: 10 mins CS theory questions followed by 2 algorithmic coding problems.",
        "keyTopics": [
          "Strings",
          "HashMaps",
          "Matrix Traversal",
          "Recursion"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Coding & Craftsmanship",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Coding with heavy focus on clean variable naming, modular functions, unit testing, and maintainability.",
        "keyTopics": [
          "Data Structures",
          "Refactoring",
          "Edge Case Testing"
        ]
      },
      {
        "roundNumber": 3,
        "name": "System Architecture & Design",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Designing extensible software modules (e.g. rate limiter, notification system, file sharing).",
        "keyTopics": [
          "Object-Oriented Design",
          "APIs",
          "Concurrency"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Atlassian Values Interview",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Assessment of cultural fit based on core values: 'Open company, no bullshit', 'Build with heart and balance', 'Play, as a team'.",
        "keyTopics": [
          "Values Alignment",
          "Openness",
          "Customer Empathy"
        ]
      }
    ]
  },
  {
    "id": "flipkart",
    "name": "Flipkart",
    "role": "Software Development Engineer I (SDE-1)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Hard",
    "about": "India's homegrown e-commerce pioneer (Walmart group). Famous for rigorous Machine Coding rounds emphasizing clean object-oriented architecture and fast algorithmic problem solving.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Low Level Design",
      "Customer First",
      "Project Deep Dive",
      "Exception Handling",
      "Ownership",
      "Graph Shortest Path"
    ],
    "interviewPattern": [
      "Online Assessment (OA)",
      "Machine Coding Round (Low Level Design)",
      "Problem Solving & Data Structures"
    ],
    "logoBg": "from-blue-500/20 to-yellow-500/20 border-blue-500/40 text-blue-400",
    "logoLetter": "F",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b926 - 34 LPA",
    "compensation": {
      "total_ctc": "\u20b926 - 34 LPA",
      "fixed_salary": "\u20b918 - 22 LPA",
      "variable_bonus": "\u20b92 - 4 LPA",
      "stock_esops": "\u20b96 - 10 LPA (4-year vest)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": "Hiring process differs between campus placement drives (Mandatory 90-min Machine Coding round) and Flipkart GRiD national hackathon (fast-tracked technical interview).",
    "hiring_tracks": [
      {
        "track_name": "SDE-1 Campus / GRiD Track",
        "compensation": "\u20b926 - 34 LPA",
        "focus": "Machine Coding (LLD), Graph Algorithms, DP, Concurrency"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (OA)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 algorithmic questions on HackerEarth/Mettle. High benchmark on optimal time & space complexity.",
        "keyTopics": [
          "Dynamic Programming",
          "Graph Shortest Path",
          "Bit Manipulation"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Machine Coding Round (Low Level Design)",
        "type": "Technical",
        "durationMinutes": 90,
        "description": "Implement a fully working, modular console application (e.g. Splitwise, Ride Sharing, In-memory Key-Value store) in 90 minutes. Must follow SOLID principles and handle edge cases.",
        "keyTopics": [
          "Low Level Design",
          "Design Patterns",
          "OOP",
          "Code Extensibility"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Problem Solving & Data Structures",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live algorithmic coding on trees, graphs, dynamic programming, and data structure trade-offs.",
        "keyTopics": [
          "Binary Trees & BST",
          "Graph BFS/DFS",
          "Priority Queues",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Hiring Manager & Culture Fit",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Deep discussion on past projects, technical failures, customer-first ownership, and adaptability in high-pressure e-commerce cycles.",
        "keyTopics": [
          "Customer First",
          "Bias for Action",
          "Project Deep Dive",
          "Ownership"
        ]
      }
    ]
  },
  {
    "id": "uber",
    "name": "Uber",
    "role": "Software Engineer I",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Hard",
    "about": "Global mobility and logistics technology platform. Engineering culture emphasizes extreme concurrency, distributed systems, clean code, and algorithmic mastery.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Ownership",
      "Producer-Consumer",
      "Graphs & Trees",
      "Matrix Algorithms",
      "Time Complexity",
      "Dynamic Programming"
    ],
    "interviewPattern": [
      "Online Assessment (OA)",
      "Technical Coding 1: Algorithms & Data Structures",
      "Technical Coding 2: Systems & Concurrency"
    ],
    "logoBg": "from-slate-700/20 to-zinc-800/20 border-slate-500/40 text-slate-300",
    "logoLetter": "U",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b945 - 62 LPA",
    "compensation": {
      "total_ctc": "\u20b945 - 62 LPA",
      "fixed_salary": "\u20b920 - 25 LPA",
      "variable_bonus": "\u20b93 - 5 LPA",
      "stock_esops": "\u20b922 - 32 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": "Uber She++ diversity program uses an accelerated 2-round interview process, whereas general off-campus hiring requires CodeSignal OA score >= 820 before technical screens.",
    "hiring_tracks": [
      {
        "track_name": "Software Engineer I (Campus)",
        "compensation": "\u20b945 - 62 LPA",
        "focus": "CodeSignal OA, Advanced Algorithms, Concurrency & Low Level Architecture"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (OA)",
        "type": "OA",
        "durationMinutes": 70,
        "description": "CodeSignal General Coding Assessment / HackerRank: 3-4 problems on matrix operations, arrays, dynamic programming, and greedy algorithms.",
        "keyTopics": [
          "Dynamic Programming",
          "Matrix Algorithms",
          "Hash Maps",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Coding 1: Algorithms & Data Structures",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Hard algorithmic problem-solving with Uber engineers on CoderPad. Focuses on graph traversal, recursion, and mathematical logic.",
        "keyTopics": [
          "Graphs & Trees",
          "Dijkstra / Shortest Path",
          "Recursion & Backtracking"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Coding 2: Systems & Concurrency",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Evaluation of multithreading, concurrency locks, memory models, and data structure trade-offs.",
        "keyTopics": [
          "Concurrency Locks",
          "Producer-Consumer",
          "LRU Cache",
          "Memory Models"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Bar Raiser & Cultural Values",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Culture fit assessment evaluating Uber values: Go get it, Trip obsessed, Build with heart, See the forest and the trees.",
        "keyTopics": [
          "Uber Values",
          "Dealing with Conflict",
          "Ownership",
          "Ambiguity"
        ]
      }
    ]
  },
  {
    "id": "salesforce",
    "name": "Salesforce",
    "role": "Associate Member of Technical Staff (AMTS)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Hard",
    "about": "Global cloud enterprise CRM titan. Hiring for Associate Member of Technical Staff (AMTS) focuses on OOP, clean code, relational database internals, and solid algorithmic foundations.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Continuous Learning",
      "Recursion",
      "Ohana Values",
      "Dynamic Programming",
      "Binary Trees",
      "Time Complexity"
    ],
    "interviewPattern": [
      "Online Assessment (HackerRank)",
      "Technical Interview 1: DSA & Problem Solving",
      "Technical Interview 2: OOP & Core Systems"
    ],
    "logoBg": "from-sky-500/20 to-blue-500/20 border-sky-500/40 text-sky-400",
    "logoLetter": "S",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b932 - 42 LPA",
    "compensation": {
      "total_ctc": "\u20b932 - 42 LPA",
      "fixed_salary": "\u20b918 - 22 LPA",
      "variable_bonus": "\u20b92 - 4 LPA",
      "stock_esops": "\u20b912 - 16 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "AMTS (Associate Member Technical Staff)",
        "compensation": "\u20b932 - 42 LPA",
        "focus": "HackerRank OA, Trees/Graphs, OOP & Design, Core CS"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerRank)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 Coding problems on HackerRank covering arrays, strings, dynamic programming, and graph BFS.",
        "keyTopics": [
          "Dynamic Programming",
          "Graph Traversal",
          "Hash Maps"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "In-depth coding on Binary Trees, Hashmaps, Recursion, and edge case proofs.",
        "keyTopics": [
          "Binary Trees",
          "Heaps",
          "Recursion",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: OOP & Core Systems",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Focus on Object Oriented Design principles, DBMS transactions, indexing, and OS process synchronization.",
        "keyTopics": [
          "OOP Principles",
          "DBMS Indexing",
          "ACID Properties",
          "Operating Systems"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Managerial & Ohana Culture",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on Salesforce Ohana values: Trust, Customer Success, Innovation, and Equality.",
        "keyTopics": [
          "Ohana Values",
          "Teamwork",
          "Continuous Learning",
          "Integrity"
        ]
      }
    ]
  },
  {
    "id": "apple",
    "name": "Apple",
    "role": "Software Development Engineer",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Hard",
    "about": "World leader in consumer hardware, operating systems (iOS/macOS), and cloud services. Engineering hiring demands deep knowledge of system internals, low-level memory, and architectural elegance.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Apple Values",
      "Pointers & References",
      "Bit Manipulation",
      "Tree Traversal",
      "Binary Search",
      "LRU / Cache Lines"
    ],
    "interviewPattern": [
      "Technical Coding Screen",
      "Technical Deep Dive 1: DSA & Memory",
      "Technical Deep Dive 2: Systems & Design"
    ],
    "logoBg": "from-zinc-500/20 to-slate-400/20 border-zinc-400/40 text-zinc-300",
    "logoLetter": "A",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b945 - 65 LPA",
    "compensation": {
      "total_ctc": "\u20b945 - 65 LPA",
      "fixed_salary": "\u20b922 - 26 LPA",
      "variable_bonus": "\u20b93 - 5 LPA",
      "stock_esops": "\u20b920 - 34 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": "Apple conducts team-specific decentralized hiring. Hardware-adjacent teams (GPU/Silicon/Firmware) focus heavily on C, pointers, memory models, while Cloud/Apps teams focus on Swift, Java, and Distributed Systems.",
    "hiring_tracks": [
      {
        "track_name": "Software Development Engineer (Campus)",
        "compensation": "\u20b945 - 65 LPA",
        "focus": "Pointers & Memory, DSA, Concurrency, Systems Architecture"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Technical Coding Screen",
        "type": "OA",
        "durationMinutes": 90,
        "description": "Online coding assessment focusing on optimal algorithms, string processing, and memory-constrained data structures.",
        "keyTopics": [
          "Binary Search",
          "Dynamic Programming",
          "Bit Manipulation"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Deep Dive 1: DSA & Memory",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live coding on CoderPad. Strict inspection of pointer arithmetic, cache locality, memory leaks, and runtime complexities.",
        "keyTopics": [
          "Pointers & References",
          "Tree Traversal",
          "LRU / Cache Lines",
          "Memory Layout"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Deep Dive 2: Systems & Design",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Low-level component design, concurrency synchronization, and OS kernel interface fundamentals.",
        "keyTopics": [
          "Deadlock Prevention",
          "Virtual Memory & Paging",
          "Socket Programming",
          "OOP"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Engineering Leadership & Culture Fit",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Assessment of attention to detail, passion for craft, user privacy ethics, and collaboration in cross-functional teams.",
        "keyTopics": [
          "Attention to Detail",
          "Apple Values",
          "Craftsmanship",
          "Conflict Resolution"
        ]
      }
    ]
  },
  {
    "id": "walmart",
    "name": "Walmart Global Tech",
    "role": "Software Development Engineer I (SDE-1)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Hard",
    "about": "The technological powerhouse behind the world's largest retail enterprise. Engineers solve massive-scale supply chain, inventory prediction, checkout, and distributed transactional problems.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Graphs",
      "Low Level Design",
      "Database Indexing",
      "Concurrency",
      "Service to the Customer",
      "Graph Shortest Path"
    ],
    "interviewPattern": [
      "Online Assessment (HackerEarth)",
      "Technical Interview 1: DSA & Problem Solving",
      "Technical Interview 2: OOP & Low Level Design"
    ],
    "logoBg": "from-blue-600/20 to-amber-500/20 border-blue-500/40 text-blue-400",
    "logoLetter": "W",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b922 - 28 LPA",
    "compensation": {
      "total_ctc": "\u20b922 - 28 LPA",
      "fixed_salary": "\u20b915 - 18 LPA",
      "variable_bonus": "\u20b92.5 - 3.5 LPA",
      "stock_esops": "\u20b94.5 - 6.5 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": "Hiring process differs between Walmart CodeHers (diversity track with 2 rounds of coding + tech interview) and general campus placement drives (which include low-level system design questions).",
    "hiring_tracks": [
      {
        "track_name": "SDE-1 Campus Track",
        "compensation": "\u20b922 - 28 LPA",
        "focus": "DSA, Java/Spring Boot or Python, Core CS, Low Level Design"
      },
      {
        "track_name": "Walmart CodeHers Track",
        "compensation": "\u20b922 - 28 LPA",
        "focus": "Competitive Programming, Algorithmic Speed, CS Fundamentals"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerEarth)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "2 Coding questions (Medium/Hard) + 15 MCQs on core CS fundamentals (DBMS, OS, OOP, CN).",
        "keyTopics": [
          "Dynamic Programming",
          "Graphs",
          "DBMS Transactions",
          "OS Scheduling"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live coding on HackerEarth / Teams. Problem solving with emphasis on time complexity, edge cases, and clean code.",
        "keyTopics": [
          "Binary Trees",
          "Priority Queues",
          "Graph Shortest Path",
          "Sliding Window"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: OOP & Low Level Design",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Object-oriented modeling, database schema normalization, indexing, and mini-system design (e.g. Parking Lot, Elevator System).",
        "keyTopics": [
          "Low Level Design",
          "Design Patterns",
          "Database Indexing",
          "Concurrency"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Hiring Manager & Leadership Round",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on past projects, conflict handling, agile teamwork, and alignment with Walmart core values.",
        "keyTopics": [
          "Service to the Customer",
          "Respect for the Individual",
          "Strive for Excellence",
          "Act with Integrity"
        ]
      }
    ]
  },
  {
    "id": "linkedin",
    "name": "LinkedIn",
    "role": "Software Engineer (Early Career)",
    "tier": "TIER_1",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Hard",
    "about": "World's largest professional network (Microsoft group). Bengaluru engineering center builds critical distributed infrastructure, data pipelines, search, and feed ranking systems.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Graphs",
      "Caching & Invalidation",
      "Humility",
      "Recursion",
      "Hash Tables",
      "Binary Trees"
    ],
    "interviewPattern": [
      "Online Assessment (HackerRank)",
      "Technical Coding 1: Data Structures",
      "Technical Coding 2: Systems & Algorithms"
    ],
    "logoBg": "from-blue-600/20 to-sky-600/20 border-blue-500/40 text-blue-400",
    "logoLetter": "L",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b940 - 52 LPA",
    "compensation": {
      "total_ctc": "\u20b940 - 52 LPA",
      "fixed_salary": "\u20b920 - 24 LPA",
      "variable_bonus": "\u20b93 - 5 LPA",
      "stock_esops": "\u20b918 - 25 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Engineer (University Graduate)",
        "compensation": "\u20b940 - 52 LPA",
        "focus": "HackerRank OA, Advanced Algorithmic Coding, Systems Fundamentals, Host Matching"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerRank)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 challenging algorithmic questions focusing on graph traversal, dynamic programming, and string manipulation.",
        "keyTopics": [
          "Graphs",
          "Dynamic Programming",
          "Tries",
          "Complexity Analysis"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Coding 1: Data Structures",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live pair programming on CoderPad. Focuses on tree algorithms, heaps, and writing modular, production-ready code.",
        "keyTopics": [
          "Binary Trees",
          "Priority Queues",
          "Hash Tables",
          "Modular Code"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Coding 2: Systems & Algorithms",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Advanced algorithmic problem solving and exploration of basic system architecture, caching, and database queries.",
        "keyTopics": [
          "Graph Shortest Paths",
          "Caching & Invalidation",
          "SQL Optimization",
          "Recursion"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Host Matching & Cultural Alignment",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Cultural conversation exploring LinkedIn values: Transformation, Integrity, Collaboration, Humor, and Results.",
        "keyTopics": [
          "LinkedIn Culture",
          "Collaboration",
          "Humility",
          "Curiosity"
        ]
      }
    ]
  },
  {
    "id": "goldman_sachs",
    "name": "Goldman Sachs",
    "role": "Engineering Analyst (Campus)",
    "tier": "TIER_1",
    "company_type": "GCC / Finance",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Hard",
    "about": "Premier global financial institution. The Bengaluru and Hyderabad engineering centers build high-frequency trading platforms, risk management engines, and financial cloud infrastructure.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Partnership",
      "Process Synchronization",
      "Probability & Combinatorics",
      "Graph Theory",
      "Deadlocks",
      "Binary Trees"
    ],
    "interviewPattern": [
      "Aptitude & Coding Assessment (HackerRank)",
      "Technical Interview 1: DSA & Problem Solving",
      "Technical Interview 2: Core CS & Systems"
    ],
    "logoBg": "from-sky-700/20 to-blue-900/20 border-sky-500/40 text-sky-300",
    "logoLetter": "G",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b924 - 32 LPA",
    "compensation": {
      "total_ctc": "\u20b924 - 32 LPA",
      "fixed_salary": "\u20b916 - 20 LPA",
      "variable_bonus": "\u20b94 - 7 LPA",
      "stock_esops": "\u20b93 - 5 LPA",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Engineering Campus Hiring Track (Analyst)",
        "compensation": "\u20b924 - 32 LPA",
        "focus": "Aptitude & Advanced Math, DSA, OS/DBMS, Systems Architecture"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.25,
      "coding": 0.45,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Aptitude & Coding Assessment (HackerRank)",
        "type": "OA",
        "durationMinutes": 135,
        "description": "Rigorous test with sections: Numerical Computation, Advanced Mathematics & Probability, CS MCQs, and 2 Coding problems.",
        "keyTopics": [
          "Probability & Combinatorics",
          "Quantitative Aptitude",
          "Dynamic Programming",
          "Graph Theory"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Algorithmic problem solving on CoderPad. Focus on binary trees, dynamic programming, priority queues, and time/space mathematical proofs.",
        "keyTopics": [
          "Binary Trees",
          "Priority Queues",
          "DP on Subsets",
          "Mathematical Proofs"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: Core CS & Systems",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Operating systems internals (process vs thread, synchronization), database transaction isolation levels, and low-level object-oriented design.",
        "keyTopics": [
          "Process Synchronization",
          "DB Isolation Levels",
          "OOP Design",
          "Deadlocks"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Senior Leadership & Behavioral Fit",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion with Managing Directors on past projects, high-stakes trade-offs, analytical problem solving, and Goldman Sachs core values.",
        "keyTopics": [
          "Integrity",
          "Client Service",
          "Excellence",
          "Partnership"
        ]
      }
    ]
  },
  {
    "id": "intuit",
    "name": "Intuit",
    "role": "Software Engineer 1",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Global financial technology platform powering TurboTax, QuickBooks, and Credit Karma. Bangalore engineering center focuses on clean code craftsmanship, customer-driven innovation, and resilient microservices.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Graphs",
      "Refactoring",
      "Testing Strategies",
      "Customer Empathy",
      "Dynamic Programming",
      "Binary Trees"
    ],
    "interviewPattern": [
      "Online Assessment (HackerRank)",
      "Craft Demonstration & Project Presentation",
      "Technical Coding & Problem Solving"
    ],
    "logoBg": "from-blue-600/20 to-emerald-500/20 border-blue-500/40 text-blue-400",
    "logoLetter": "I",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b928 - 36 LPA",
    "compensation": {
      "total_ctc": "\u20b928 - 36 LPA",
      "fixed_salary": "\u20b916 - 18 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b910 - 15 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Engineer 1 (Campus)",
        "compensation": "\u20b928 - 36 LPA",
        "focus": "Craft Demonstration, DSA, Clean Code, Customer Obsession"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerRank)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3-4 algorithmic problems covering arrays, strings, hash tables, and dynamic programming.",
        "keyTopics": [
          "Dynamic Programming",
          "Hash Maps",
          "Strings",
          "Complexity Analysis"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Craft Demonstration & Project Presentation",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Candidate presents a significant technical project, explaining architecture, design choices, unit testing, and trade-offs.",
        "keyTopics": [
          "System Architecture",
          "Design Patterns",
          "Testing Strategies",
          "Code Craftsmanship"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Coding & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Pair programming on Trees, Graphs, and Hashmaps with strict evaluation of clean code and readability.",
        "keyTopics": [
          "Binary Trees",
          "Graphs",
          "Hash Tables",
          "Refactoring"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Values & Assessor Interview",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Evaluation of Intuit values: Be passionate, Be bold, Be decisive, Learn fast, Win together.",
        "keyTopics": [
          "Customer Empathy",
          "Winning Together",
          "Courage",
          "Curiosity"
        ]
      }
    ]
  },
  {
    "id": "phonepe",
    "name": "PhonePe",
    "role": "Software Engineer",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "India's market-leading UPI digital payments platform. Renowned for its challenging Machine Coding rounds testing Low Level Design, thread-safety, and clean OOP architecture.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Low Level Design",
      "Trees & Graphs",
      "Ownership",
      "Engineering Excellence",
      "In-memory Storage",
      "Binary Search on Answer"
    ],
    "interviewPattern": [
      "Online Assessment (OA)",
      "Machine Coding Round (LLD)",
      "Problem Solving & Core CS"
    ],
    "logoBg": "from-purple-600/20 to-indigo-500/20 border-purple-500/40 text-purple-400",
    "logoLetter": "P",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b928 - 35 LPA",
    "compensation": {
      "total_ctc": "\u20b928 - 35 LPA",
      "fixed_salary": "\u20b918 - 22 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b98 - 12 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Engineer (Early Career)",
        "compensation": "\u20b928 - 35 LPA",
        "focus": "Machine Coding (LLD), Advanced DSA, Multi-threading"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (OA)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 Algorithmic problems on HackerEarth. High emphasis on binary search, dynamic programming, and graphs.",
        "keyTopics": [
          "Dynamic Programming",
          "Binary Search on Answer",
          "Graph Traversal"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Machine Coding Round (LLD)",
        "type": "Technical",
        "durationMinutes": 150,
        "description": "2.5-hour live implementation challenge (e.g. In-memory Message Broker, Splitwise, Bowling Alley). Evaluated on working code, concurrency locks, and design patterns.",
        "keyTopics": [
          "Low Level Design",
          "SOLID Principles",
          "Thread Safety",
          "In-memory Storage"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Problem Solving & Core CS",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "In-depth DSA coding, time-space trade-offs, database indexing, and transaction ACID properties.",
        "keyTopics": [
          "Trees & Graphs",
          "DBMS Indexing",
          "Transactions",
          "Operating Systems"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Techno-Managerial & Culture Fit",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Evaluation of engineering excellence, ownership, problem decomposition, and culture alignment with PhonePe leadership.",
        "keyTopics": [
          "Ownership",
          "Bias for Action",
          "Engineering Excellence",
          "High-Scale Mindset"
        ]
      }
    ]
  },
  {
    "id": "razorpay",
    "name": "Razorpay",
    "role": "Software Development Engineer I",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "India's premier fintech payments and banking platform for businesses. Engineering evaluates clean code, reliable API design, idempotent payment flows, and data structures.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Graphs",
      "Arrays",
      "REST APIs",
      "Recursion",
      "Database Transactions",
      "Ownership"
    ],
    "interviewPattern": [
      "Online Assessment (HackerRank)",
      "Technical Round 1: DSA & Problem Solving",
      "Technical Round 2: Architecture & Clean Code"
    ],
    "logoBg": "from-blue-600/20 to-cyan-500/20 border-blue-500/40 text-blue-400",
    "logoLetter": "R",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b922 - 30 LPA",
    "compensation": {
      "total_ctc": "\u20b922 - 30 LPA",
      "fixed_salary": "\u20b916 - 20 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b94 - 7 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Development Engineer I (SDE-1)",
        "compensation": "\u20b922 - 30 LPA",
        "focus": "DSA, Clean OOP, REST API Design, Database Transactions"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerRank)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 coding problems on arrays, hash maps, binary trees, and basic dynamic programming.",
        "keyTopics": [
          "Arrays",
          "Binary Trees",
          "Hash Tables",
          "Greedy Algorithms"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Round 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Algorithmic problem solving focusing on clean code, edge cases, and runtime efficiency.",
        "keyTopics": [
          "Graphs",
          "Heaps",
          "Recursion",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Round 2: Architecture & Clean Code",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Object-oriented design, database indexing, idempotency in transactional systems, and REST API conventions.",
        "keyTopics": [
          "Idempotency",
          "Database Transactions",
          "OOP Design",
          "REST APIs"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Culture Fit & Hiring Manager",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on Razorpay values: Transparency, Ownership, Speed with Quality, and Customer First.",
        "keyTopics": [
          "Ownership",
          "Customer Obsession",
          "Speed of Execution",
          "Integrity"
        ]
      }
    ]
  },
  {
    "id": "swiggy",
    "name": "Swiggy",
    "role": "Software Development Engineer I (SDE-1)",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Leading on-demand convenience and food delivery platform. Renowned for practical Machine Coding, clean Low Level Design, and algorithmic efficiency.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Low Level Design",
      "Ownership",
      "Recursion",
      "Error Handling",
      "Binary Trees",
      "Graph BFS/DFS"
    ],
    "interviewPattern": [
      "Online Assessment (HackerRank)",
      "Machine Coding Round (LLD)",
      "DSA & Problem Solving"
    ],
    "logoBg": "from-orange-600/20 to-amber-500/20 border-orange-500/40 text-orange-400",
    "logoLetter": "S",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b924 - 32 LPA",
    "compensation": {
      "total_ctc": "\u20b924 - 32 LPA",
      "fixed_salary": "\u20b916 - 19 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b96 - 10 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "SDE-1 (Early Career)",
        "compensation": "\u20b924 - 32 LPA",
        "focus": "Machine Coding (LLD), Algorithmic DSA, Multi-threading"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerRank)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 algorithmic questions on dynamic programming, arrays, and graph traversal.",
        "keyTopics": [
          "Dynamic Programming",
          "Graph BFS/DFS",
          "Binary Search"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Machine Coding Round (LLD)",
        "type": "Technical",
        "durationMinutes": 90,
        "description": "Design and code a working low-level system in 90 minutes (e.g. Food Delivery Routing, Coupon System, Snake & Ladder).",
        "keyTopics": [
          "Low Level Design",
          "Design Patterns",
          "Code Extensibility",
          "Error Handling"
        ]
      },
      {
        "roundNumber": 3,
        "name": "DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Deep algorithmic drill on binary trees, graph algorithms, and space-time optimization.",
        "keyTopics": [
          "Binary Trees",
          "Priority Queues",
          "Graph Shortest Paths",
          "Recursion"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Hiring Manager & Values Round",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on Swiggy values: Consumer Comes First, Displaying Urgency, Always Be Curious, and Stand Out.",
        "keyTopics": [
          "Customer Obsession",
          "Ownership",
          "Urgency",
          "Team Dynamics"
        ]
      }
    ]
  },
  {
    "id": "zomato",
    "name": "Zomato",
    "role": "Software Development Engineer",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Leading food delivery and quick-commerce (Blinkit) ecosystem. Fast-paced engineering culture emphasizing speed of execution, algorithmic problem solving, and backend architecture.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Graphs",
      "Complexity",
      "Ownership",
      "Dynamic Programming",
      "Problem Solving",
      "OOP"
    ],
    "interviewPattern": [
      "Online Coding Assessment",
      "Technical Round 1: DSA & Speed Coding",
      "Technical Round 2: Core CS & System Basics"
    ],
    "logoBg": "from-red-600/20 to-rose-500/20 border-red-500/40 text-red-400",
    "logoLetter": "Z",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b920 - 28 LPA",
    "compensation": {
      "total_ctc": "\u20b920 - 28 LPA",
      "fixed_salary": "\u20b915 - 18 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b93 - 7 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Development Engineer (Campus)",
        "compensation": "\u20b920 - 28 LPA",
        "focus": "Fast Algorithmic Coding, Backend Fundamentals, OOP, Database Optimization"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Coding Assessment",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 competitive coding problems focusing on arrays, dynamic programming, and greedy algorithms.",
        "keyTopics": [
          "Dynamic Programming",
          "Hash Maps",
          "Greedy Algorithms"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Round 1: DSA & Speed Coding",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live pair programming with strong focus on code correctness, edge cases, and time complexity.",
        "keyTopics": [
          "Trees",
          "Graphs",
          "String Algorithms",
          "Complexity"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Round 2: Core CS & System Basics",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Database indexing, caching with Redis, asynchronous queues, and OOP design.",
        "keyTopics": [
          "Database Normalization",
          "Caching Strategies",
          "Message Queues",
          "OOP"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Founder / Cultural Fit Round",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on mindset, hustle, ownership, and handling hyper-growth e-commerce delivery peaks.",
        "keyTopics": [
          "Ownership",
          "Hustle Mindset",
          "Team Collaboration",
          "Problem Solving"
        ]
      }
    ]
  },
  {
    "id": "meesho",
    "name": "Meesho",
    "role": "Software Development Engineer I",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "India's fastest-growing social commerce and e-commerce marketplace. Engineering focuses on scalable microservices, low cost-per-order architecture, and algorithmic optimization.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Low Level Design",
      "Ownership",
      "Recursion",
      "Speed over Perfection",
      "Hash Tables",
      "Binary Trees"
    ],
    "interviewPattern": [
      "Online Assessment (HackerEarth)",
      "Problem Solving & DSA",
      "Machine Coding / Core Systems"
    ],
    "logoBg": "from-pink-600/20 to-purple-500/20 border-pink-500/40 text-pink-400",
    "logoLetter": "M",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b922 - 30 LPA",
    "compensation": {
      "total_ctc": "\u20b922 - 30 LPA",
      "fixed_salary": "\u20b916 - 18 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b94 - 9 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "SDE-1 (Campus & Early Career)",
        "compensation": "\u20b922 - 30 LPA",
        "focus": "Algorithmic DSA, Machine Coding basics, Clean Code, Core Systems"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerEarth)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 Coding questions on dynamic programming, arrays, and graph algorithms.",
        "keyTopics": [
          "Dynamic Programming",
          "Binary Search",
          "Hash Tables"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Problem Solving & DSA",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live algorithmic problem solving on CoderPad. Trees, recursion, dynamic programming, and heaps.",
        "keyTopics": [
          "Binary Trees",
          "Heaps",
          "Sliding Window",
          "Recursion"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Machine Coding / Core Systems",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Low-level design of mini services, thread safety, database schema design, and ACID transactions.",
        "keyTopics": [
          "Low Level Design",
          "DBMS Transactions",
          "OS Threads",
          "Clean Code"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Cultural Values & Managerial",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Evaluation against Meesho cultural mantas: User first, Think 10X, Act with speed, and Take ownership.",
        "keyTopics": [
          "User First",
          "Speed over Perfection",
          "Ownership",
          "Problem Solving"
        ]
      }
    ]
  },
  {
    "id": "cred",
    "name": "CRED",
    "role": "Software Engineer",
    "tier": "TIER_2",
    "company_type": "Startup",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Fintech platform rewarding creditworthy individuals. Famous for extremely high design standards, strict Machine Coding expectations, and clean modular code.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Low Level Design",
      "High Agency",
      "Concurrency",
      "Extreme Ownership",
      "Complexity",
      "Graph Theory"
    ],
    "interviewPattern": [
      "Online Assessment (HackerEarth)",
      "Machine Coding Round (LLD)",
      "Data Structures & Algorithmic Drill"
    ],
    "logoBg": "from-zinc-800/30 to-black/40 border-zinc-600/40 text-zinc-200",
    "logoLetter": "C",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b930 - 40 LPA",
    "compensation": {
      "total_ctc": "\u20b930 - 40 LPA",
      "fixed_salary": "\u20b918 - 24 LPA",
      "variable_bonus": "\u20b93 - 4 LPA",
      "stock_esops": "\u20b99 - 14 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Engineer (Backend / Frontend)",
        "compensation": "\u20b930 - 40 LPA",
        "focus": "Strict Machine Coding, Low Level Architecture, Problem Solving, High Bar"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.55,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerEarth)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 Hard algorithmic problems with strict time constraints on dynamic programming and graph structures.",
        "keyTopics": [
          "Dynamic Programming",
          "Graph Theory",
          "String Parsing"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Machine Coding Round (LLD)",
        "type": "Technical",
        "durationMinutes": 120,
        "description": "2-hour implementation challenge. Requires runnable code, modular interfaces, unit tests, and design patterns (e.g. Snake & Ladder, In-memory Cache, Payment Gateway router).",
        "keyTopics": [
          "Low Level Design",
          "Design Patterns",
          "SOLID Principles",
          "Unit Testing"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Data Structures & Algorithmic Drill",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Advanced algorithmic problem solving, concurrency primitives, and memory efficiency.",
        "keyTopics": [
          "Advanced Trees",
          "Tries",
          "Concurrency",
          "Complexity"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Culture & Leadership Round",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Deep discussion on high agency, aesthetic taste, self-drive, and ownership.",
        "keyTopics": [
          "High Agency",
          "Aesthetic Bar",
          "Extreme Ownership",
          "Truth Seeking"
        ]
      }
    ]
  },
  {
    "id": "freshworks",
    "name": "Freshworks",
    "role": "Product Engineer",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Global SaaS company building customer engagement and ITSM software. Engineering culture values craftsmanship, REST APIs, database indexing, and user-friendly product development.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "SQL Joins & Indexing",
      "Recursion",
      "Customer Empathy",
      "RESTful APIs",
      "Hash Tables",
      "Binary Trees"
    ],
    "interviewPattern": [
      "Online Assessment (HackerEarth)",
      "Technical Interview 1: DSA & Coding",
      "Technical Interview 2: Web Tech & DBMS"
    ],
    "logoBg": "from-orange-500/20 to-emerald-500/20 border-orange-500/40 text-orange-400",
    "logoLetter": "F",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b914 - 18 LPA",
    "compensation": {
      "total_ctc": "\u20b914 - 18 LPA",
      "fixed_salary": "\u20b910 - 14 LPA",
      "variable_bonus": "\u20b91.5 - 2 LPA",
      "stock_esops": "\u20b92.5 - 4 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Product Engineer (Campus)",
        "compensation": "\u20b914 - 18 LPA",
        "focus": "Aptitude & Coding OA, DSA, Web Tech & Databases, OOP"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.25,
      "coding": 0.45,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerEarth)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "20 MCQs on CS fundamentals, Aptitude, plus 2 Coding questions on arrays, strings, and hash maps.",
        "keyTopics": [
          "Quantitative Aptitude",
          "Data Structures",
          "DBMS Queries",
          "OOP"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Coding",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Pair programming on binary trees, arrays, recursion, and string manipulation.",
        "keyTopics": [
          "Binary Trees",
          "Hash Tables",
          "Recursion",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: Web Tech & DBMS",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Evaluation of database indexing, SQL joins, REST architecture, HTTP protocol, and mini-design.",
        "keyTopics": [
          "SQL Joins & Indexing",
          "RESTful APIs",
          "OOP Design",
          "Web Protocols"
        ]
      },
      {
        "roundNumber": 4,
        "name": "HR & Cultural Alignment",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on Freshworks values (CHAT: Craftsmanship, Happy Work Environment, Agility, True Friend to Customer).",
        "keyTopics": [
          "Craftsmanship",
          "Happy Work Environment",
          "Customer Empathy",
          "Teamwork"
        ]
      }
    ]
  },
  {
    "id": "zoho",
    "name": "Zoho",
    "role": "Software Developer",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Medium",
    "about": "Global SaaS and enterprise cloud business software leader. Renowned for practical, raw problem solving without using built-in libraries, testing low-level C pointer mastery, and full terminal application design.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Pointers in C",
      "Spiral Matrix",
      "String Permutations",
      "Data Structure Justification",
      "Exception Handling",
      "Passion for SaaS"
    ],
    "interviewPattern": [
      "Round 1: Aptitude & C/Java Output Tracing",
      "Round 2: Basic Programming (L1)",
      "Round 3: Advanced Programming / Application Design (L2/L3)"
    ],
    "logoBg": "from-red-500/20 via-green-500/20 to-blue-500/20 border-emerald-500/40 text-emerald-400",
    "logoLetter": "Z",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b96 - 10 LPA",
    "compensation": {
      "total_ctc": "\u20b96 - 10 LPA",
      "fixed_salary": "\u20b96 - 8.5 LPA",
      "variable_bonus": "\u20b90.5 - 1.5 LPA",
      "stock_esops": "None (Private bootstrapped company)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Developer (Campus / Off-campus)",
        "compensation": "\u20b96 - 10 LPA",
        "focus": "C/Java Output MCQs, Pattern/Basic Programming, Advanced Loops/Recursion, Mini Design"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.25,
      "coding": 0.5,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Round 1: Aptitude & C/Java Output Tracing",
        "type": "OA",
        "durationMinutes": 90,
        "description": "Pen-and-paper or online test with mathematical puzzles and C output tracing questions involving pointer arithmetic, pre/post increment, and bitwise operations.",
        "keyTopics": [
          "Pointers in C",
          "Increment/Decrement Operators",
          "Operator Precedence",
          "Mathematical Puzzles"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Round 2: Basic Programming (L1)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "5 coding problems focusing on patterns, nested loops, matrix transformations, and string formatting without using built-in helper functions.",
        "keyTopics": [
          "Spiral Matrix",
          "Pattern Printing",
          "String Permutations",
          "Number Systems"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Round 3: Advanced Programming / Application Design (L2/L3)",
        "type": "Technical",
        "durationMinutes": 150,
        "description": "Design and build a fully functional console/terminal application (e.g. Railway Reservation, Lift Management, Splitwise, Taxi Booking System) with state persistence and corner cases.",
        "keyTopics": [
          "Object Modeling",
          "Console Input Handling",
          "State Management",
          "Exception Handling"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Round 4: Technical HR & General HR",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Code review of the L2 application with the senior architect, time complexity optimization, and evaluation of product engineering passion.",
        "keyTopics": [
          "Code Walkthrough",
          "Data Structure Justification",
          "Passion for SaaS",
          "Work Culture Fit"
        ]
      }
    ]
  },
  {
    "id": "groww",
    "name": "Groww",
    "role": "Software Development Engineer I",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "India's leading financial investment and stockbroking platform. Engineering culture is focused on high-throughput microservices, transaction reliability, and algorithmic problem solving.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Customer First",
      "Ownership",
      "Hash Tables",
      "Binary Trees",
      "Dynamic Programming",
      "Time Complexity"
    ],
    "interviewPattern": [
      "Online Assessment (HackerEarth)",
      "Technical Interview 1: DSA & Problem Solving",
      "Technical Interview 2: Core CS & Low Level Design"
    ],
    "logoBg": "from-emerald-600/20 to-teal-500/20 border-emerald-500/40 text-emerald-400",
    "logoLetter": "G",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b920 - 26 LPA",
    "compensation": {
      "total_ctc": "\u20b920 - 26 LPA",
      "fixed_salary": "\u20b915 - 18 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b93 - 6 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "SDE-1 (Campus)",
        "compensation": "\u20b920 - 26 LPA",
        "focus": "DSA, Java / Go / Spring Boot, Database Transactions, OOP"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerEarth)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "3 Coding problems on arrays, dynamic programming, and trees.",
        "keyTopics": [
          "Dynamic Programming",
          "Binary Trees",
          "Hash Tables"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Pair programming on binary trees, graph traversals, and hash map design.",
        "keyTopics": [
          "Binary Trees",
          "Graph Traversal",
          "Hash Maps",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: Core CS & Low Level Design",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Object-oriented modeling, database concurrency locks, ACID properties, and microservice communication.",
        "keyTopics": [
          "OOP Modeling",
          "Concurrency Locks",
          "ACID Isolation",
          "REST APIs"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Cultural Alignment & Leadership",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on customer focus, agile execution, ownership, and integrity in financial products.",
        "keyTopics": [
          "Ownership",
          "Customer First",
          "Agile Mindset",
          "Integrity"
        ]
      }
    ]
  },
  {
    "id": "zerodha",
    "name": "Zerodha",
    "role": "Software Engineer",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "India's largest retail stockbroker and prominent FOSS (Free and Open Source Software) advocate. Engineering culture eschews corporate bureaucracy, valuing simple, minimalistic, reliable code in Go, Python, and PostgreSQL.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Linux Syscalls",
      "Socket I/O",
      "PostgreSQL Internals",
      "Autonomy",
      "TCP Flow Control",
      "Testing"
    ],
    "interviewPattern": [
      "Code Review / Open Source Assessment",
      "Pair Programming: Systems & Data Structures",
      "Database Internals & Networking"
    ],
    "logoBg": "from-blue-600/20 to-indigo-600/20 border-blue-500/40 text-blue-400",
    "logoLetter": "Z",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b915 - 22 LPA",
    "compensation": {
      "total_ctc": "\u20b915 - 22 LPA",
      "fixed_salary": "\u20b912 - 18 LPA",
      "variable_bonus": "\u20b92 - 4 LPA",
      "stock_esops": "None (Bootstrapped, profit-sharing model)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Engineer (FOSS & Systems)",
        "compensation": "\u20b915 - 22 LPA",
        "focus": "Clean Architecture, Go/Python, PostgreSQL, FOSS Contributions, Take-home Code"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.15,
      "coding": 0.5,
      "interview": 0.35
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Code Review / Open Source Assessment",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Evaluation of candidate\u2019s GitHub repositories, open-source pull requests, or a concise take-home project.",
        "keyTopics": [
          "Clean Code",
          "Git Workflows",
          "Unix Philosophy",
          "Testing"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Pair Programming: Systems & Data Structures",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live pair programming with Zerodha engineers solving real-world backend plumbing problems.",
        "keyTopics": [
          "Go / Python Concurrency",
          "Data Pipelines",
          "Socket I/O",
          "Memory Layout"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Database Internals & Networking",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Deep dive into PostgreSQL indexing, connection pooling, TCP/UDP sockets, and operating system calls.",
        "keyTopics": [
          "PostgreSQL Internals",
          "Connection Pooling",
          "TCP Flow Control",
          "Linux Syscalls"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Culture Fit & Engineering Philosophy",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on minimalistic software development, avoiding framework bloat, and long-term sustainability.",
        "keyTopics": [
          "FOSS Values",
          "Simplicity in Design",
          "Autonomy",
          "Pragmatism"
        ]
      }
    ]
  },
  {
    "id": "postman",
    "name": "Postman",
    "role": "Software Engineer",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "World's leading API collaboration platform used by over 30 million developers. Engineering assesses API architecture, JavaScript/Node.js/Go internals, networking protocols, and clean problem solving.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Developer Empathy",
      "Authentication",
      "Ownership",
      "Recursion",
      "Hash Tables",
      "Binary Trees"
    ],
    "interviewPattern": [
      "Online Assessment (HackerEarth)",
      "Technical Round 1: DSA & Problem Solving",
      "Technical Round 2: API Architecture & Systems"
    ],
    "logoBg": "from-orange-500/20 to-red-500/20 border-orange-500/40 text-orange-400",
    "logoLetter": "P",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b924 - 32 LPA",
    "compensation": {
      "total_ctc": "\u20b924 - 32 LPA",
      "fixed_salary": "\u20b916 - 20 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b96 - 10 LPA (ESOPs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Engineer (Early Career)",
        "compensation": "\u20b924 - 32 LPA",
        "focus": "API Design, JavaScript/Go, DSA, HTTP Protocols"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.2,
      "coding": 0.5,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (HackerEarth)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "API design scenario + 2 algorithmic coding problems focusing on string parsing, trees, and hash tables.",
        "keyTopics": [
          "API Conventions",
          "Binary Trees",
          "Hash Tables",
          "String Parsing"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Round 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Live algorithmic coding on trees, recursion, sliding windows, and space-time optimization.",
        "keyTopics": [
          "Binary Trees",
          "Recursion",
          "Sliding Window",
          "Complexity Analysis"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Round 2: API Architecture & Systems",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Designing clean REST/GraphQL APIs, HTTP protocol status codes, authentication (OAuth2/JWT), and Node.js event loop.",
        "keyTopics": [
          "REST API Design",
          "HTTP/2 & WebSocket",
          "Node.js Event Loop",
          "Authentication"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Culture & Values Round",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Evaluation of Postman core values: User first, Openness, Curiosity, and Ownership.",
        "keyTopics": [
          "Developer Empathy",
          "Curiosity",
          "Collaboration",
          "Ownership"
        ]
      }
    ]
  },
  {
    "id": "oracle",
    "name": "Oracle",
    "role": "Member of Technical Staff (MTS)",
    "tier": "TIER_2",
    "company_type": "Product",
    "blueprint_confidence": "Medium",
    "research_status": "Partially researched",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Enterprise cloud infrastructure, database management systems, and enterprise applications giant. India hiring features dual profiles: high-bar OCI / Server Technologies (MTS) vs mass recruitment under Oracle Financial Services (OFSS).",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Virtual Memory",
      "Project Deep Dive",
      "Transactions & ACID",
      "Linked Lists",
      "Binary Trees",
      "Time Complexity"
    ],
    "interviewPattern": [
      "Online Assessment (Mettle / HackerRank)",
      "Technical Interview 1: DSA & Problem Solving",
      "Technical Interview 2: Database & Core Systems"
    ],
    "logoBg": "from-red-700/20 to-rose-600/20 border-red-500/40 text-red-400",
    "logoLetter": "O",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b918 - 32 LPA",
    "compensation": {
      "total_ctc": "\u20b918 - 32 LPA",
      "fixed_salary": "\u20b914 - 18 LPA",
      "variable_bonus": "\u20b92 - 4 LPA",
      "stock_esops": "\u20b96 - 12 LPA (RSUs)",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": "Dual hiring track in India: Oracle Cloud Infrastructure (OCI) / Server Tech conducts premier hiring (\u20b918-35 LPA with advanced DSA, systems, and OS), whereas OFSS conducts fresher campus drives (\u20b96-9 LPA with basic aptitude and SQL).",
    "hiring_tracks": [
      {
        "track_name": "OCI & Server Technologies Track (MTS-1)",
        "compensation": "\u20b918 - 32 LPA",
        "focus": "Advanced DSA, OS Memory Models, C++/Java, System Internals"
      },
      {
        "track_name": "Oracle Financial Services (OFSS Track)",
        "compensation": "\u20b96 - 9 LPA",
        "focus": "Aptitude, SQL Queries, Core Java Basics"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.25,
      "coding": 0.45,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (Mettle / HackerRank)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "2 Coding questions + MCQs on CS fundamentals (OS, DBMS, OOP, Computer Networks).",
        "keyTopics": [
          "Binary Trees",
          "Dynamic Programming",
          "SQL Queries",
          "OS Scheduling"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "Algorithmic problem solving on trees, linked lists, graphs, and dynamic programming.",
        "keyTopics": [
          "Binary Trees",
          "Linked Lists",
          "Graph Traversal",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: Database & Core Systems",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "In-depth database internals (B-Trees, indexing, transactions), operating system memory management, and project walkthrough.",
        "keyTopics": [
          "B-Trees & Indexing",
          "Transactions & ACID",
          "Virtual Memory",
          "OOP"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Director & HR Interview",
        "type": "Behavioral",
        "durationMinutes": 45,
        "description": "Discussion on past engineering projects, career objectives, collaboration, and learning agility.",
        "keyTopics": [
          "Project Deep Dive",
          "Career Goals",
          "Team Dynamics",
          "Problem Solving"
        ]
      }
    ]
  },
  {
    "id": "jpmorgan",
    "name": "JPMorgan Chase & Co.",
    "role": "Software Engineer Program (SEP) Analyst",
    "tier": "TIER_2",
    "company_type": "GCC / Finance",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Leading global financial services firm. The Software Engineer Program (SEP) in Bengaluru, Hyderabad, and Mumbai develops critical banking, transaction routing, and asset management platforms.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "SQL Joins & Indexing",
      "Arrays",
      "Project Walkthrough",
      "Agile & CI/CD",
      "String Processing",
      "Leadership"
    ],
    "interviewPattern": [
      "Online Coding Assessment (HackerRank)",
      "Technical Interview 1: DSA & Core Programming",
      "Technical Interview 2: OOP, DBMS & Agile"
    ],
    "logoBg": "from-amber-700/20 to-stone-800/20 border-amber-500/40 text-amber-300",
    "logoLetter": "J",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b916 - 22 LPA",
    "compensation": {
      "total_ctc": "\u20b916 - 22 LPA",
      "fixed_salary": "\u20b913 - 16 LPA",
      "variable_bonus": "\u20b92 - 4 LPA",
      "stock_esops": "\u20b91 - 2 LPA",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Software Engineer Program (SEP Campus)",
        "compensation": "\u20b916 - 22 LPA",
        "focus": "HackerRank OA, HireVue Video Interview, Code for Good Hackathon / 2 Tech Rounds"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.25,
      "coding": 0.45,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Coding Assessment (HackerRank)",
        "type": "OA",
        "durationMinutes": 90,
        "description": "2 algorithmic coding problems + HireVue video response section covering behavioral situational questions.",
        "keyTopics": [
          "Arrays",
          "Dynamic Programming",
          "String Processing",
          "HireVue"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Core Programming",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Live algorithmic problem solving on CoderPad. Focus on binary trees, hash maps, linked lists, and code readability.",
        "keyTopics": [
          "Binary Trees",
          "Hash Tables",
          "Linked Lists",
          "Complexity Analysis"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: OOP, DBMS & Agile",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Object-oriented programming principles, SQL joins and indexing, software development lifecycle, and project discussion.",
        "keyTopics": [
          "OOP Principles",
          "SQL Joins & Indexing",
          "Agile & CI/CD",
          "Project Walkthrough"
        ]
      },
      {
        "roundNumber": 4,
        "name": "HR & Behavioral Interview",
        "type": "Behavioral",
        "durationMinutes": 30,
        "description": "Discussion on teamwork, adaptability, communication, and JPMorgan Chase leadership values.",
        "keyTopics": [
          "Leadership",
          "Adaptability",
          "Integrity",
          "Communication"
        ]
      }
    ]
  },
  {
    "id": "wells_fargo",
    "name": "Wells Fargo",
    "role": "Program Associate (Software Engineering)",
    "tier": "TIER_2",
    "company_type": "GCC / Finance",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-20",
    "difficulty": "Medium",
    "about": "Leading American multinational financial services provider. India tech centers in Hyderabad and Bengaluru build enterprise banking, regulatory compliance, risk modeling, and core payment systems.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Logical Reasoning",
      "Communication",
      "Adaptability",
      "Recursion",
      "OS Concepts",
      "Hash Tables"
    ],
    "interviewPattern": [
      "Online Assessment (AMCAT / HackerRank)",
      "Technical Interview 1: DSA & Problem Solving",
      "Technical Interview 2: Core CS & Databases"
    ],
    "logoBg": "from-red-700/20 to-yellow-600/20 border-red-500/40 text-yellow-400",
    "logoLetter": "W",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b915 - 20 LPA",
    "compensation": {
      "total_ctc": "\u20b915 - 20 LPA",
      "fixed_salary": "\u20b912 - 15 LPA",
      "variable_bonus": "\u20b92 - 3 LPA",
      "stock_esops": "\u20b91 - 2 LPA",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Program Associate (Campus Hire)",
        "compensation": "\u20b915 - 20 LPA",
        "focus": "Online Test (Aptitude + Coding), 2 Technical Rounds, Core CS & Java/Python"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.3,
      "coding": 0.4,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (AMCAT / HackerRank)",
        "type": "OA",
        "durationMinutes": 100,
        "description": "Aptitude (Verbal, Logical, Quant) + CS Fundamentals MCQs + 2 Coding problems.",
        "keyTopics": [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "Data Structures",
          "SQL Queries"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview 1: DSA & Problem Solving",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Coding on arrays, strings, binary trees, recursion, and basic dynamic programming.",
        "keyTopics": [
          "Binary Trees",
          "Hash Tables",
          "Recursion",
          "Time Complexity"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview 2: Core CS & Databases",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Evaluation of OOP concepts, DBMS normalization, SQL joins, transaction isolation, and project discussion.",
        "keyTopics": [
          "OOP Principles",
          "SQL Queries",
          "DBMS Normalization",
          "OS Concepts"
        ]
      },
      {
        "roundNumber": 4,
        "name": "HR & Behavioral Interview",
        "type": "Behavioral",
        "durationMinutes": 30,
        "description": "Discussion on teamwork, learning agility, communication, and alignment with Wells Fargo values.",
        "keyTopics": [
          "Collaboration",
          "Integrity",
          "Communication",
          "Adaptability"
        ]
      }
    ]
  },
  {
    "id": "tcs",
    "name": "TCS (Tata Consultancy Services)",
    "role": "Software Developer (Ninja / Digital / Prime)",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "India's largest IT services, consulting and business solutions organization. Hiring is structured around the nationwide TCS NQT (National Qualifier Test) dividing candidates into Ninja, Digital, and Prime bands.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Logical Reasoning",
      "Advanced Coding (Arrays, Strings, Dynamic Programming)",
      "DBMS & SQL Joins",
      "English Verbal Ability",
      "OOP Concepts in Java/C++",
      "Academic Projects"
    ],
    "interviewPattern": [
      "TCS NQT: Foundation Section",
      "TCS NQT: Advanced Section",
      "Technical Interview"
    ],
    "logoBg": "from-blue-600/20 to-indigo-600/20 border-blue-500/40 text-blue-400",
    "logoLetter": "T",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b93.36 - 11.5 LPA",
    "compensation": {
      "total_ctc": "\u20b93.36 - 11.5 LPA",
      "fixed_salary": "\u20b93.36 - 9.0 LPA",
      "variable_bonus": "Performance allowance & quarterly incentive",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "TCS Ninja Track",
        "compensation": "\u20b93.36 LPA",
        "focus": "Foundational Cognitive, Numerical, Verbal, Basic Coding"
      },
      {
        "track_name": "TCS Digital Track",
        "compensation": "\u20b97.0 LPA",
        "focus": "Advanced Quantitative, Advanced Reasoning, Complex Coding (DP/Graphs)"
      },
      {
        "track_name": "TCS Prime Track",
        "compensation": "\u20b99.0 - 11.5 LPA",
        "focus": "Elite Systems Engineering, AI/Cloud Architectures, Advanced Algorithms"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.45,
      "coding": 0.3,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "TCS NQT: Foundation Section",
        "type": "OA",
        "durationMinutes": 75,
        "description": "Mandatory foundational section covering Numerical Ability (20 Qs, 25 mins), Verbal Ability (25 Qs, 25 mins), and Reasoning Ability (20 Qs, 25 mins).",
        "keyTopics": [
          "Quantitative Aptitude (Percentages, Ratios)",
          "Logical Reasoning",
          "English Verbal Ability"
        ]
      },
      {
        "roundNumber": 2,
        "name": "TCS NQT: Advanced Section",
        "type": "OA",
        "durationMinutes": 90,
        "description": "Advanced Quantitative (15 Qs, 20 mins), Advanced Reasoning (15 Qs, 20 mins), and 2 Hands-on Coding questions (50 mins). Scores determine Digital vs Prime upgrades.",
        "keyTopics": [
          "Advanced Quant (Permutations, P&C, Probability)",
          "Advanced Coding (Arrays, Strings, Dynamic Programming)"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview",
        "type": "Technical",
        "durationMinutes": 30,
        "description": "Evaluation of core CS concepts: OOPs, DBMS normalization, SQL joins, Data Structures, and final year capstone project.",
        "keyTopics": [
          "OOP Concepts in Java/C++",
          "DBMS & SQL Joins",
          "Basic Data Structures",
          "Academic Projects"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Managerial & HR Interview",
        "type": "Technical",
        "durationMinutes": 20,
        "description": "Verification of academic credentials, relocation flexibility, willingness to work in rotational night shifts, and situational questions.",
        "keyTopics": [
          "Relocation Readiness",
          "Shift Flexibility",
          "Strengths & Weaknesses",
          "Career Goals"
        ]
      }
    ]
  },
  {
    "id": "infosys",
    "name": "Infosys",
    "role": "Systems Engineer (SE) / Specialist Programmer (SP)",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Global leader in next-generation digital services and consulting. Evaluates candidates through campus drives and HackWithInfy for Systems Engineer (SE), Digital Specialist Engineer (DSE), and Specialist Programmer (SP) roles.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Graph Traversals",
      "Core Java / Python",
      "Verbal Ability",
      "Mathematical Thinking",
      "Reasoning Ability",
      "Numerical Puzzles"
    ],
    "interviewPattern": [
      "Online Assessment (5 Sections)",
      "Hands-on Coding (DSE & SP Upgrade)",
      "Technical Interview"
    ],
    "logoBg": "from-blue-500/20 to-sky-400/20 border-blue-400/40 text-blue-400",
    "logoLetter": "I",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b93.6 - 9.5 LPA",
    "compensation": {
      "total_ctc": "\u20b93.6 - 9.5 LPA",
      "fixed_salary": "\u20b93.6 - 8.0 LPA",
      "variable_bonus": "Performance bonus",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "System Engineer (SE)",
        "compensation": "\u20b93.6 LPA",
        "focus": "Reasoning Ability, Mathematical Ability, Verbal, Pseudocode & 2 Basic Coding Problems"
      },
      {
        "track_name": "Digital Specialist Engineer (DSE)",
        "compensation": "\u20b96.25 LPA",
        "focus": "InfyTQ Certification, HackWithInfy, Dynamic Programming & Graph Algorithms"
      },
      {
        "track_name": "Specialist Programmer (SP)",
        "compensation": "\u20b99.5 LPA",
        "focus": "Competitive Programming, Advanced Algorithms, Data Structures Mastery"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.45,
      "coding": 0.3,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Assessment (5 Sections)",
        "type": "OA",
        "durationMinutes": 100,
        "description": "Comprehensive test: Reasoning Ability (15 Qs, 25 mins), Technical Ability/Mathematical Thinking (10 Qs, 35 mins), Verbal Ability (20 Qs, 20 mins), Pseudocode (5 Qs, 10 mins), and Numerical Puzzle (4 Qs, 10 mins).",
        "keyTopics": [
          "Mathematical Thinking",
          "Reasoning Ability",
          "Verbal Ability",
          "Pseudocode"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Hands-on Coding (DSE & SP Upgrade)",
        "type": "OA",
        "durationMinutes": 180,
        "description": "3 algorithmic challenges for high-tier package upgrades (DSE and Specialist Programmer tracks) involving greedy logic and dynamic programming.",
        "keyTopics": [
          "Dynamic Programming",
          "Greedy Algorithms",
          "Graph Traversals"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview",
        "type": "Technical",
        "durationMinutes": 35,
        "description": "Evaluation of core Java/Python concepts, OOP inheritance, database normalization, and project code execution.",
        "keyTopics": [
          "Core Java / Python",
          "OOP Concepts",
          "SQL Joins",
          "Academic Project"
        ]
      },
      {
        "roundNumber": 4,
        "name": "HR Interview",
        "type": "Technical",
        "durationMinutes": 20,
        "description": "Verification of documents, training readiness at Mysuru campus, and communication clarity.",
        "keyTopics": [
          "Mysuru Training Readiness",
          "Relocation",
          "Communication"
        ]
      }
    ]
  },
  {
    "id": "wipro",
    "name": "Wipro",
    "role": "Project Engineer / Turbo Engineer",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Leading technology services and consulting company focused on building innovative solutions addressing clients' complex digital transformation needs through Elite National Talent Hunt (NTH) and Turbo programs.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Logical Reasoning",
      "Grammar & Vocabulary",
      "Arrays",
      "Verbal Ability",
      "Recursion",
      "Basic SQL"
    ],
    "interviewPattern": [
      "Elite NTH: Aptitude Test",
      "Written Communication Test (WET)",
      "Online Programming Test"
    ],
    "logoBg": "from-emerald-600/20 to-teal-500/20 border-emerald-500/40 text-emerald-400",
    "logoLetter": "W",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b93.5 - 6.5 LPA",
    "compensation": {
      "total_ctc": "\u20b93.5 - 6.5 LPA",
      "fixed_salary": "\u20b93.5 - 5.5 LPA",
      "variable_bonus": "Standard performance incentive",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Project Engineer (Elite NTH)",
        "compensation": "\u20b93.5 LPA",
        "focus": "Aptitude Test (Logical, Quant, English), Essay Writing, 2 Coding Questions"
      },
      {
        "track_name": "Wipro Turbo / Velocity Track",
        "compensation": "\u20b95.5 - 6.5 LPA",
        "focus": "Specialist Coding, Cloud/Full-Stack Skills, Advanced Interview"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.45,
      "coding": 0.3,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Elite NTH: Aptitude Test",
        "type": "OA",
        "durationMinutes": 48,
        "description": "Covers Quantitative Ability, Logical Reasoning, and Verbal Ability across 48 minutes.",
        "keyTopics": [
          "Quantitative Ability",
          "Logical Reasoning",
          "Verbal Ability"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Written Communication Test (WET)",
        "type": "Technical",
        "durationMinutes": 20,
        "description": "20-minute essay writing on a contemporary technological or social topic evaluated on grammar, vocabulary, sentence structure, and coherence.",
        "keyTopics": [
          "Essay Writing",
          "Grammar & Vocabulary",
          "Clarity of Thought"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Online Programming Test",
        "type": "OA",
        "durationMinutes": 60,
        "description": "2 coding problems to be solved in candidate's preferred language (C, C++, Java, Python) testing basic and intermediate algorithmic logic.",
        "keyTopics": [
          "Arrays",
          "Strings",
          "Number Theory",
          "Recursion"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Technical & HR Interview",
        "type": "Technical",
        "durationMinutes": 30,
        "description": "Combined panel evaluating academic projects, OOP fundamentals, basic SQL queries, and employment agreement terms.",
        "keyTopics": [
          "Academic Projects",
          "OOP Concepts",
          "Basic SQL",
          "Willingness to Relocate"
        ]
      }
    ]
  },
  {
    "id": "cognizant",
    "name": "Cognizant",
    "role": "Programmer Analyst / GenC Elevate Engineer",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Leading global professional services company modernizing client technology and operations. Provides multi-tier GenC hiring tracks: GenC, GenC Elevate, GenC Next, and GenC Pro.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Grammar & Vocabulary",
      "Listening Comprehension",
      "Code Debugging",
      "Final Year Project",
      "Spoken Interaction",
      "Logical Deduction"
    ],
    "interviewPattern": [
      "Communication Assessment",
      "Aptitude & Technical MCQ",
      "Automata Fix & Coding Assessment"
    ],
    "logoBg": "from-blue-700/20 to-indigo-600/20 border-blue-500/40 text-blue-400",
    "logoLetter": "C",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b94.0 - 9.0 LPA",
    "compensation": {
      "total_ctc": "\u20b94.0 - 9.0 LPA",
      "fixed_salary": "\u20b94.0 - 8.0 LPA",
      "variable_bonus": "Performance incentive",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "GenC Track",
        "compensation": "\u20b94.0 LPA",
        "focus": "Communication, Quantitative Aptitude, Logical Reasoning, Basic Coding"
      },
      {
        "track_name": "GenC Elevate Track",
        "compensation": "\u20b94.25 - 5.5 LPA",
        "focus": "Intermediate Coding, Web Foundations / Database Skills"
      },
      {
        "track_name": "GenC Next / Pro Track",
        "compensation": "\u20b96.75 - 9.0 LPA",
        "focus": "Advanced Algorithmic Coding, Full Stack / Cloud Architecture"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.4,
      "coding": 0.35,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Communication Assessment",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Audio-based AI assessment testing English grammar, active listening, comprehension, and spoken response construction.",
        "keyTopics": [
          "Grammar & Vocabulary",
          "Listening Comprehension",
          "Reading Fluency",
          "Spoken Interaction"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Aptitude & Technical MCQ",
        "type": "OA",
        "durationMinutes": 60,
        "description": "Adaptive assessment covering Quantitative Aptitude, Logical Reasoning, and Computer Science fundamentals.",
        "keyTopics": [
          "Quantitative Ability",
          "Logical Deduction",
          "Data Sufficiency",
          "CS Fundamentals"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Automata Fix & Coding Assessment",
        "type": "OA",
        "durationMinutes": 60,
        "description": "Automata Fix (debugging logic errors in given code snippets) + 2 coding questions testing arrays, strings, and recursion.",
        "keyTopics": [
          "Code Debugging",
          "Array Sorting",
          "String Parsing",
          "Dynamic Memory"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Technical & HR Interview",
        "type": "Technical",
        "durationMinutes": 35,
        "description": "Evaluation of OOP principles, SQL queries, DBMS ACID properties, final year project explanation, and behavioral fit.",
        "keyTopics": [
          "OOP Concepts",
          "SQL Joins",
          "Final Year Project",
          "Willingness to Relocate"
        ]
      }
    ]
  },
  {
    "id": "accenture",
    "name": "Accenture",
    "role": "Advanced Application Engineering Analyst (AAEA)",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Global professional services company with leading capabilities in digital, cloud, and security. Hiring process uses sequential milestone eliminations across cognitive, technical, and communication rounds.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Pseudocode Tracing",
      "Network Security",
      "Academic Projects",
      "Reading Sentences",
      "Adaptability to Shifts",
      "Optimization"
    ],
    "interviewPattern": [
      "Cognitive Assessment",
      "Technical Assessment (MCQ)",
      "Coding Assessment"
    ],
    "logoBg": "from-purple-600/20 to-pink-500/20 border-purple-500/40 text-purple-400",
    "logoLetter": "A",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b94.5 - 11.0 LPA",
    "compensation": {
      "total_ctc": "\u20b94.5 - 11.0 LPA",
      "fixed_salary": "\u20b94.5 - 9.0 LPA",
      "variable_bonus": "Joining & performance bonus",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Associate Software Engineer (ASE)",
        "compensation": "\u20b94.5 LPA",
        "focus": "Cognitive & Technical Assessment, Coding Assessment, Automated Communication Test"
      },
      {
        "track_name": "Advanced Associate Software Engineer (AASE / FSE)",
        "compensation": "\u20b96.5 - 11.0 LPA",
        "focus": "Advanced Coding, Cloud/Full Stack architecture, Deep Technical Interview"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.4,
      "coding": 0.35,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Cognitive Assessment",
        "type": "Technical",
        "durationMinutes": 50,
        "description": "50 questions testing English ability, critical thinking, and abstract reasoning. Eliminatory gateway to technical assessment.",
        "keyTopics": [
          "Critical Thinking",
          "Abstract Reasoning",
          "English Ability",
          "Data Interpretation"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Assessment (MCQ)",
        "type": "OA",
        "durationMinutes": 40,
        "description": "40 questions testing pseudocode tracing, common applications & MS Office, and cloud/network security basics.",
        "keyTopics": [
          "Pseudocode Tracing",
          "Cloud Fundamentals",
          "Network Security",
          "MS Office Basics"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Coding Assessment",
        "type": "OA",
        "durationMinutes": 45,
        "description": "2 hands-on coding questions to be solved in candidate's choice of language (C, C++, Java, Python, .NET).",
        "keyTopics": [
          "Array Manipulation",
          "String Parsing",
          "Mathematical Logic",
          "Optimization"
        ]
      },
      {
        "roundNumber": 4,
        "name": "Communication Assessment",
        "type": "Technical",
        "durationMinutes": 20,
        "description": "Automated voice assessment via headset evaluating pronunciation, reading fluency, vocabulary, and impromptu storytelling.",
        "keyTopics": [
          "Reading Sentences",
          "Repeat Sentences",
          "Story Retelling",
          "Open Questions"
        ]
      },
      {
        "roundNumber": 5,
        "name": "Learning & Culture Interview",
        "type": "Technical",
        "durationMinutes": 30,
        "description": "Conversational interview reviewing project contributions, Agile methodologies, situational decision-making, and adaptability.",
        "keyTopics": [
          "Academic Projects",
          "Agile & Teamwork",
          "Adaptability to Shifts",
          "Conflict Handling"
        ]
      }
    ]
  },
  {
    "id": "capgemini",
    "name": "Capgemini",
    "role": "Analyst / Senior Analyst",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Global leader in consulting, digital transformation, technology and engineering services. Features the Capgemini Recruitment Test (CRT) with pseudocode and game-based aptitude.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Communication",
      "Work Ethics",
      "Verbal Ability",
      "Pseudocode Tracing",
      "Stress Tolerance",
      "Array Operations"
    ],
    "interviewPattern": [
      "Capgemini Recruitment Test (CRT)",
      "Behavioral Competency Profiler",
      "Technical Interview"
    ],
    "logoBg": "from-sky-600/20 to-blue-600/20 border-sky-500/40 text-sky-400",
    "logoLetter": "C",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b94.0 - 7.5 LPA",
    "compensation": {
      "total_ctc": "\u20b94.0 - 7.5 LPA",
      "fixed_salary": "\u20b94.0 - 6.5 LPA",
      "variable_bonus": "Annual incentive",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Analyst / Software Engineer (Exceller)",
        "compensation": "\u20b94.0 LPA",
        "focus": "Pseudocode, Game-based Aptitude, English Communication, 1-2 Coding Questions"
      },
      {
        "track_name": "Senior Analyst / Differential Track",
        "compensation": "\u20b95.5 - 7.5 LPA",
        "focus": "Advanced Coding Assessment, Core Technology Specialization"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.4,
      "coding": 0.35,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Capgemini Recruitment Test (CRT)",
        "type": "OA",
        "durationMinutes": 100,
        "description": "Technical MCQ test evaluating Pseudocode Tracing (30 Qs), English Verbal Ability (30 Qs), and Game-Based Aptitude.",
        "keyTopics": [
          "Pseudocode Tracing",
          "Verbal Ability",
          "Game-Based Cognitive Reasoning"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Behavioral Competency Profiler",
        "type": "Behavioral",
        "durationMinutes": 25,
        "description": "Personality questionnaire assessing workplace ethics, team spirit, and adaptability (non-eliminatory diagnostic profile).",
        "keyTopics": [
          "Team Collaboration",
          "Stress Tolerance",
          "Work Ethics"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical Interview",
        "type": "Technical",
        "durationMinutes": 30,
        "description": "1:1 technical interview on OOP principles, database normalization, basic data structures, and academic project architecture.",
        "keyTopics": [
          "OOP in Java/Python",
          "DBMS Normalization",
          "Array Operations",
          "Academic Project"
        ]
      },
      {
        "roundNumber": 4,
        "name": "HR Interview",
        "type": "Technical",
        "durationMinutes": 20,
        "description": "Conversational interview on relocation flexibility, shift willingness, and career aspirations.",
        "keyTopics": [
          "Communication",
          "Relocation Readiness",
          "Company Knowledge"
        ]
      }
    ]
  },
  {
    "id": "hcl",
    "name": "HCLTech",
    "role": "Graduate Engineer Trainee (GET)",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Global technology company helping enterprises reimagine their businesses for the digital age across 60 countries. Campus hiring emphasizes programming fundamentals, networking, and logical problem solving.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Logical Reasoning",
      "Communication",
      "OSI Model",
      "Final Year Project",
      "Relocation",
      "C/Java Syntax"
    ],
    "interviewPattern": [
      "HCL Online Assessment",
      "Technical Interview",
      "HR Interview"
    ],
    "logoBg": "from-blue-600/20 to-indigo-700/20 border-blue-500/40 text-blue-400",
    "logoLetter": "H",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b93.65 - 4.5 LPA",
    "compensation": {
      "total_ctc": "\u20b93.65 - 4.5 LPA",
      "fixed_salary": "\u20b93.65 - 4.25 LPA",
      "variable_bonus": "Performance incentive",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Graduate Engineer Trainee (GET)",
        "compensation": "\u20b93.65 - 4.5 LPA",
        "focus": "Aptitude, Core CS Fundamentals, Basic Programming, Technical Interview"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.45,
      "coding": 0.3,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "HCL Online Assessment",
        "type": "OA",
        "durationMinutes": 75,
        "description": "Section 1: Quantitative Aptitude (15 Qs), Section 2: Logical Reasoning (15 Qs), Section 3: English (15 Qs), Section 4: Technical MCQs (15 Qs).",
        "keyTopics": [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "English Verbal",
          "Technical CS MCQ"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Interview",
        "type": "Technical",
        "durationMinutes": 30,
        "description": "Evaluation of C/Java programming basics, computer networking (OSI model, TCP/IP), and SQL joins.",
        "keyTopics": [
          "C/Java Syntax",
          "OSI Model",
          "SQL Queries",
          "Final Year Project"
        ]
      },
      {
        "roundNumber": 3,
        "name": "HR Interview",
        "type": "Technical",
        "durationMinutes": 20,
        "description": "Verification of academic documents, shift flexibility, and communication skills.",
        "keyTopics": [
          "Relocation",
          "Shift Readiness",
          "Communication"
        ]
      }
    ]
  },
  {
    "id": "tech_mahindra",
    "name": "Tech Mahindra",
    "role": "Associate Software Engineer",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Provider of digital transformation, consulting and business re-engineering services and solutions. Campus hiring evaluates aptitude, essay writing, and programming logic.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Communication",
      "Array Logic",
      "Projects",
      "Networking",
      "Logical Deduction",
      "Essay Writing"
    ],
    "interviewPattern": [
      "AMCAT Aptitude & Essay Round",
      "Technical Competency & Coding",
      "Technical & HR Panel Interview"
    ],
    "logoBg": "from-red-600/20 to-slate-700/20 border-red-500/40 text-red-400",
    "logoLetter": "T",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b93.25 - 7.0 LPA",
    "compensation": {
      "total_ctc": "\u20b93.25 - 7.0 LPA",
      "fixed_salary": "\u20b93.25 - 5.5 LPA",
      "variable_bonus": "Performance incentive",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Associate Software Engineer (Standard)",
        "compensation": "\u20b93.25 - 4.0 LPA",
        "focus": "English Test, General Aptitude, Psychometric, Coding Basics"
      },
      {
        "track_name": "SuperCoder Track",
        "compensation": "\u20b95.5 - 7.0 LPA",
        "focus": "Advanced Coding, Algorithms, Data Structures"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.45,
      "coding": 0.3,
      "interview": 0.25
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "AMCAT Aptitude & Essay Round",
        "type": "OA",
        "durationMinutes": 75,
        "description": "Aptitude section (Quant, Logical, English) followed by an automated AI-evaluated essay writing test.",
        "keyTopics": [
          "Quantitative Ability",
          "Logical Deduction",
          "Essay Writing"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Competency & Coding",
        "type": "OA",
        "durationMinutes": 60,
        "description": "Technical MCQs on OOP, Linux, Networking, and 2 basic programming logic problems.",
        "keyTopics": [
          "Linux Commands",
          "Networking",
          "Array Logic"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Technical & HR Panel Interview",
        "type": "Technical",
        "durationMinutes": 30,
        "description": "Review of academic projects, technical basics, communication clarity, and work location adaptability.",
        "keyTopics": [
          "Projects",
          "Communication",
          "Relocation Readiness"
        ]
      }
    ]
  },
  {
    "id": "deloitte",
    "name": "Deloitte",
    "role": "Analyst - Technology Consulting",
    "tier": "TIER_3",
    "company_type": "Service",
    "blueprint_confidence": "High",
    "research_status": "Verified",
    "research_date": "2026-10-15",
    "difficulty": "Moderate",
    "about": "Leading global provider of audit and assurance, consulting, financial advisory, risk advisory, and tax services. Testing combines business communication, quant reasoning, and technology case studies.",
    "readiness": 0,
    "aptitude": 0,
    "coding": 0,
    "interview": 0,
    "resume": 0,
    "commonTopics": [
      "Business English",
      "Client Empathy",
      "Coding Fundamentals",
      "Problem Solving",
      "Logical Deduction",
      "Data Modeling"
    ],
    "interviewPattern": [
      "Online Aptitude & Verbal Assessment",
      "Technical Assessment & Case Study",
      "Partner / Senior Manager Interview"
    ],
    "logoBg": "from-emerald-700/20 to-teal-800/20 border-emerald-500/40 text-emerald-400",
    "logoLetter": "D",
    "hiringSeason": "Campus & Off-Campus (2026-2027 cycle)",
    "avgPackage": "\u20b94.5 - 7.6 LPA",
    "compensation": {
      "total_ctc": "\u20b94.5 - 7.6 LPA",
      "fixed_salary": "\u20b94.5 - 6.5 LPA",
      "variable_bonus": "Annual performance bonus",
      "stock_esops": "None",
      "currency": "INR",
      "is_disclosed": true
    },
    "unresolved_conflicts": null,
    "hiring_tracks": [
      {
        "track_name": "Associate Analyst (Campus)",
        "compensation": "\u20b94.5 - 7.6 LPA",
        "focus": "Versant Communication, Numerical Ability, Logical Reasoning, Business Case/Tech Interview"
      }
    ],
    "evaluation_weights": {
      "aptitude": 0.4,
      "coding": 0.3,
      "interview": 0.3
    },
    "rounds": [
      {
        "roundNumber": 1,
        "name": "Online Aptitude & Verbal Assessment",
        "type": "OA",
        "durationMinutes": 75,
        "description": "Comprehensive test on Quantitative Ability, Logical Reasoning, and Verbal Communication.",
        "keyTopics": [
          "Quantitative Ability",
          "Logical Deduction",
          "Business English"
        ]
      },
      {
        "roundNumber": 2,
        "name": "Technical Assessment & Case Study",
        "type": "Technical",
        "durationMinutes": 60,
        "description": "2 coding problems + technology case scenario solving real business data workflows.",
        "keyTopics": [
          "SQL Queries",
          "Coding Fundamentals",
          "Data Modeling"
        ]
      },
      {
        "roundNumber": 3,
        "name": "Partner / Senior Manager Interview",
        "type": "Technical",
        "durationMinutes": 45,
        "description": "Senior leadership discussion focusing on client communication, technology curiosity, and leadership potential.",
        "keyTopics": [
          "Consulting Mindset",
          "Client Empathy",
          "Problem Solving"
        ]
      }
    ]
  }
];
