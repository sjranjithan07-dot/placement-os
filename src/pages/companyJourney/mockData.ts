export type Round = {
  id: string;
  name: string;
  type: string;
  order: number;
  duration_minutes: number;
  topics: string[];
  thresholds: { excellent: number; pass: number; partial: number };
  status?: 'UNLOCKED' | 'LOCKED' | 'RESUME_REQUIRED' | 'PASS' | 'EXCELLENT' | 'PARTIAL' | 'FAIL';
  target_url?: string;
  latest_attempt?: { score: number; outcome: string; created_at: string } | null;
};

export type Role = {
  id: string;
  name: string;
  requirements: string[];
};

export type EvidenceItem = {
  topic: string;
  subtopic: string;
  source: string;
  source_type: string;
  year: number;
  confidence: string;
  last_verified: string;
  notes: string;
};

export type Blueprint = {
  id: string;
  name: string;
  tier: string;
  tagline: string;
  official_careers_url?: string;
  roles: Role[];
  rounds: Round[];
  evidence: EvidenceItem[];
};

export const MOCK_BLUEPRINTS: Record<string, Blueprint> = {
  google: {
    id: 'google',
    name: 'Google',
    tier: 'Tier-1 FAANG / Tech Giant',
    tagline: 'High emphasis on algorithmic rigor, edge-case coverage, and clean modular code.',
    official_careers_url: 'https://careers.google.com/jobs/results/?q=software%20engineer',
    roles: [
      {
        id: 'sde',
        name: 'SDE-1 / L3 Software Engineer (Campus Drive)',
        requirements: ['Graphs & Dynamic Programming', 'System Concurrency', 'Edge-case handling', 'Time & Space Complexity', 'Googliness & Leadership']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Online Aptitude & CS Fundamentals (OA)',
        type: 'aptitude',
        order: 1,
        duration_minutes: 45,
        topics: ['Data Structures', 'Operating Systems', 'Networking', 'Discrete Math', 'Bit Manipulation'],
        thresholds: { excellent: 90, pass: 75, partial: 60 },
        status: 'PASS',
        latest_attempt: { score: 88, outcome: 'CLEARED_EXCELLENT', created_at: '2 days ago' }
      },
      {
        id: 'round-2',
        name: 'Data Structures & Algorithms Technical Screen',
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Graph Traversal (BFS/DFS)', 'Shortest Paths', 'Dynamic Programming', 'Tries & HashMaps'],
        thresholds: { excellent: 92, pass: 80, partial: 65 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'System Architecture & Concurrency Deep Dive',
        type: 'coding',
        order: 3,
        duration_minutes: 60,
        topics: ['Multithreading', 'Memory Hierarchy', 'Object-Oriented Design', 'Fault Tolerance'],
        thresholds: { excellent: 90, pass: 78, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-4',
        name: 'Googliness & Behavioral AI Interview',
        type: 'interview',
        order: 4,
        duration_minutes: 45,
        topics: ['Collaborative Problem Solving', 'Navigating Ambiguity', 'Ethics & Bias', 'Growth Mindset'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'Graph Algorithms & Trees',
        subtopic: 'Topological sort, Dijkstra, Union-Find',
        source: 'Google 2024-2025 University Campus Recruitment debriefs',
        source_type: 'Verified Campus Candidate Debriefs',
        year: 2025,
        confidence: 'HIGH',
        last_verified: 'January 2025',
        notes: 'Interviewers consistently reject brute force; candidate must discuss Big-O trade-offs upfront before coding.'
      },
      {
        topic: 'Code Cleanliness & Modular Design',
        subtopic: 'Pure functions, descriptive variable names, zero global variables',
        source: 'Engineering Hiring Committee standards',
        source_type: 'Industry Review Guidelines',
        year: 2024,
        confidence: 'HIGH',
        last_verified: 'December 2024',
        notes: 'Candidates are evaluated on clean naming conventions and proactive edge case validation (nulls, empty inputs, integer overflow).'
      }
    ]
  },
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    tier: 'Tier-1 FAANG / E-Commerce Cloud',
    tagline: 'Deep evaluation of 16 Leadership Principles coupled with tree/graph coding speed.',
    official_careers_url: 'https://amazon.jobs',
    roles: [
      {
        id: 'sde',
        name: 'SDE-1 Graduate Engineer Track',
        requirements: ['Amazon 16 Leadership Principles', 'Trees & Priority Queues', 'HashMaps & Arrays', 'Object Oriented Design']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Online Assessment (OA1 Debugging & OA2 Coding)',
        type: 'aptitude',
        order: 1,
        duration_minutes: 70,
        topics: ['Array Manipulation', 'Two Pointers', 'Code Debugging', 'Work Style Assessment'],
        thresholds: { excellent: 90, pass: 75, partial: 60 },
        status: 'PASS',
        latest_attempt: { score: 94, outcome: 'CLEARED_EXCELLENT', created_at: 'Yesterday' }
      },
      {
        id: 'round-2',
        name: 'Data Structures & Problem Solving On-Site',
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Binary Trees', 'PriorityQueues (Heaps)', 'Sliding Window', 'Dynamic Programming'],
        thresholds: { excellent: 88, pass: 78, partial: 65 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Object-Oriented Design & Machine Coding',
        type: 'coding',
        order: 3,
        duration_minutes: 60,
        topics: ['Locker Management System', 'Parking Lot', 'Elevator Dispatcher', 'Design Patterns'],
        thresholds: { excellent: 90, pass: 80, partial: 65 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-4',
        name: 'Bar Raiser & Leadership Principles AI Interview',
        type: 'interview',
        order: 4,
        duration_minutes: 60,
        topics: ['Customer Obsession', 'Ownership', 'Bias for Action', 'Deliver Results', 'STAR Method'],
        thresholds: { excellent: 92, pass: 82, partial: 70 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: '16 Leadership Principles',
        subtopic: 'Every technical question begins with 15 minutes of LP probing',
        source: 'Amazon SDE Bar Raiser Framework',
        source_type: 'Hiring Playbook Analysis',
        year: 2025,
        confidence: 'VERY_HIGH',
        last_verified: 'February 2025',
        notes: 'Amazon candidates must present answers using the STAR method with exact quantifiable business results.'
      }
    ]
  },
  microsoft: {
    id: 'microsoft',
    name: 'Microsoft',
    tier: 'Tier-1 FAANG / Enterprise Tech',
    tagline: 'Balance between robust data structure implementation and software engineering hygiene.',
    official_careers_url: 'https://careers.microsoft.com',
    roles: [
      {
        id: 'sde',
        name: 'SDE-1 IDC (India Development Center)',
        requirements: ['Binary Trees & Linked Lists', 'Operating Systems', 'Low-Level Design', 'Clean Code Quality']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Online Technical Assessment (Codility)',
        type: 'aptitude',
        order: 1,
        duration_minutes: 60,
        topics: ['String Parsing', 'Array Math', 'Time Complexity Analysis', 'Bitwise Logic'],
        thresholds: { excellent: 90, pass: 75, partial: 60 },
        status: 'PASS',
        latest_attempt: { score: 91, outcome: 'CLEARED_PASS', created_at: '3 days ago' }
      },
      {
        id: 'round-2',
        name: 'Data Structures & Algorithms Round',
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Binary Search Trees', 'Trie / Prefix Trees', 'Recursion & Backtracking', 'Interval Scheduling'],
        thresholds: { excellent: 88, pass: 78, partial: 65 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'CS Core: Operating Systems & System Design',
        type: 'coding',
        order: 3,
        duration_minutes: 60,
        topics: ['Virtual Memory', 'Thread Synchronization', 'Paging', 'Deadlocks', 'Database Normalization'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-4',
        name: 'Partner Director / Cultural Fit Interview',
        type: 'interview',
        order: 4,
        duration_minutes: 45,
        topics: ['Resume Deep Dive', 'Growth Mindset', 'Team Conflict Resolution', 'Future Vision'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'OS & Memory Fundamentals',
        subtopic: 'Virtual memory paging, thread synchronization, deadlocks',
        source: 'Microsoft University Hiring Debriefs',
        source_type: 'Campus Drive Surveys',
        year: 2024,
        confidence: 'HIGH',
        last_verified: 'November 2024',
        notes: 'Microsoft SDE-1 interviews heavily inspect pointers, memory addresses, and synchronization primitives.'
      }
    ]
  },
  meta: {
    id: 'meta',
    name: 'Meta',
    tier: 'Tier-1 FAANG / Social Systems',
    tagline: 'Rapid problem solving speed, binary tree serialization, and large-scale product intuition.',
    official_careers_url: 'https://metacareers.com',
    roles: [
      {
        id: 'sde',
        name: 'Software Engineer E3 (Campus & New Grad)',
        requirements: ['High Speed Coding (2 problems in 45m)', 'Graph BFS/DFS', 'Product Architecture', 'Communication']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Initial Screen: Fast Problem Solving (CodeSignal)',
        type: 'aptitude',
        order: 1,
        duration_minutes: 70,
        topics: ['Matrix Traversals', 'String Manipulation', 'HashMaps', 'Sorting'],
        thresholds: { excellent: 92, pass: 80, partial: 65 },
        status: 'PASS',
        latest_attempt: { score: 86, outcome: 'CLEARED_PASS', created_at: '4 days ago' }
      },
      {
        id: 'round-2',
        name: 'Algorithms Deep Dive (Round 1 & 2)',
        type: 'coding',
        order: 2,
        duration_minutes: 45,
        topics: ['Binary Tree Paths', 'Subarray Sum Equals K', 'Word Break', 'LRU Cache'],
        thresholds: { excellent: 90, pass: 80, partial: 65 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Product Architecture & High Performance',
        type: 'coding',
        order: 3,
        duration_minutes: 45,
        topics: ['Feed Caching', 'Messenger Real-time Sync', 'Notification System', 'Database Sharding'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-4',
        name: 'Behavioral & Meta Core Values Interview',
        type: 'interview',
        order: 4,
        duration_minutes: 45,
        topics: ['Move Fast', 'Focus on Long-Term Impact', 'Be Bold', 'Build Awesome Things'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'Speed & Working Code',
        subtopic: 'Expectation to solve 2 Medium LeetCode-style questions in 45 minutes',
        source: 'Meta Engineering Recruitment Handbook',
        source_type: 'Interview Strategy Reports',
        year: 2025,
        confidence: 'VERY_HIGH',
        last_verified: 'January 2025',
        notes: 'Meta evaluates bug-free execution on the first dry run without compiler errors.'
      }
    ]
  },
  flipkart: {
    id: 'flipkart',
    name: 'Flipkart',
    tier: 'Product Unicorn / E-Commerce',
    tagline: 'Renowned for rigorous 90-minute Machine Coding rounds and extensible OOP design.',
    official_careers_url: 'https://www.flipkartcareers.com',
    roles: [
      {
        id: 'sde',
        name: 'SDE-1 Campus & Fast-Track Drive',
        requirements: ['Machine Coding Round (SOLID Principles)', 'Design Patterns', 'DSA Graphs & DP', 'Hiring Manager']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Online Aptitude & Coding Assessment (HackerEarth)',
        type: 'aptitude',
        order: 1,
        duration_minutes: 90,
        topics: ['Advanced Math', 'Data Structures', 'Greedy Algorithms', 'Dynamic Programming'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'PASS',
        latest_attempt: { score: 89, outcome: 'CLEARED_PASS', created_at: 'Last week' }
      },
      {
        id: 'round-2',
        name: 'Machine Coding Round (90-min Live Project)',
        type: 'coding',
        order: 2,
        duration_minutes: 90,
        topics: ['Ride-Sharing App Design', 'Splitwise Expense Sharing', 'E-Commerce Cart', 'SOLID Principles'],
        thresholds: { excellent: 90, pass: 80, partial: 65 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Problem Solving & Advanced DSA',
        type: 'coding',
        order: 3,
        duration_minutes: 60,
        topics: ['Graphs & Shortest Paths', 'Trie & String Matching', 'Interval Trees', 'DP on Trees'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-4',
        name: 'Hiring Manager & Engineering Culture Fit',
        type: 'interview',
        order: 4,
        duration_minutes: 45,
        topics: ['System Scale Handling', 'Flipkart DNA', 'Conflict Resolution', 'Project Deep-Dive'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'Machine Coding Evaluation Criteria',
        subtopic: 'Modularity, Extensibility, Design Patterns (Factory, Strategy, Observer)',
        source: 'Flipkart Campus Drive Guidelines',
        source_type: 'Evaluator Rubric',
        year: 2024,
        confidence: 'HIGH',
        last_verified: 'October 2024',
        notes: 'Clean abstraction and running executable test cases are required to pass the Machine Coding round.'
      }
    ]
  }
};

export const getBlueprintForCompany = (companyId: string): Blueprint => {
  const normalized = companyId.toLowerCase();
  if (MOCK_BLUEPRINTS[normalized]) {
    return MOCK_BLUEPRINTS[normalized];
  }
  // Generic fallback blueprint for any other company
  const formattedName = companyId.charAt(0).toUpperCase() + companyId.slice(1);
  return {
    id: normalized,
    name: formattedName,
    tier: 'Enterprise & Tech Track',
    tagline: `Curated standard recruitment sequence for ${formattedName}.`,
    official_careers_url: `https://www.google.com/search?q=${encodeURIComponent(formattedName + ' careers')}`,
    roles: [
      {
        id: 'sde',
        name: `${formattedName} Software Engineer Track`,
        requirements: ['Core Data Structures', 'Algorithms', 'System Design', 'Behavioral Preparation']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Online Aptitude & Fundamentals',
        type: 'aptitude',
        order: 1,
        duration_minutes: 45,
        topics: ['Quantitative Aptitude', 'Logical Reasoning', 'Core CS Fundamentals'],
        thresholds: { excellent: 85, pass: 70, partial: 55 },
        status: 'PASS',
        latest_attempt: { score: 85, outcome: 'CLEARED_PASS', created_at: 'Recent' }
      },
      {
        id: 'round-2',
        name: 'Technical Problem Solving (DSA)',
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Arrays & HashMaps', 'Trees & Graphs', 'Dynamic Programming'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Technical Architecture & Code Review',
        type: 'coding',
        order: 3,
        duration_minutes: 60,
        topics: ['Object-Oriented Design', 'Code Extensibility', 'Error Handling'],
        thresholds: { excellent: 85, pass: 70, partial: 55 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-4',
        name: 'Behavioral & Managerial AI Interview',
        type: 'interview',
        order: 4,
        duration_minutes: 45,
        topics: ['Past Experience', 'Company Culture Fit', 'Situational Responses'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'General Placement Process',
        subtopic: 'Aptitude followed by 2 technical rounds and 1 managerial round',
        source: 'Placement Cell Historical Data',
        source_type: 'Campus Drive Survey',
        year: 2024,
        confidence: 'MEDIUM',
        last_verified: 'December 2024',
        notes: 'Consistent pattern observed across recent campus drives.'
      }
    ]
  };
};

export const DEFAULT_RECOVERY_PLAN = {
  id: 'rec-plan-default',
  failed_round_id: 'round-2',
  retake_due: 'Scheduled for 7 days from now',
  weak_topics: ['Dynamic Programming with Memoization', 'Graph Cycle Detection', 'Time Complexity Bottlenecks'],
  days: [
    { day: 1, focus: 'Recursion trees & Subproblem identification', activity: 'Solve 3 classic 1D DP problems', minutes: 45, completed: true },
    { day: 2, focus: '2D DP Grid traversals and Matrix states', activity: 'Master Unique Paths & Minimum Path Sum', minutes: 60, completed: true },
    { day: 3, focus: 'Graph representations & BFS queue handling', activity: 'Rotting Oranges & Shortest Path in Binary Matrix', minutes: 50, completed: false },
    { day: 4, focus: 'DFS cycle detection & Topological sort', activity: 'Course Schedule I & II review with cycle checks', minutes: 60, completed: false },
    { day: 5, focus: 'Space optimization & In-place state updates', activity: 'Convert O(N) auxiliary space to O(1) registers', minutes: 40, completed: false },
    { day: 6, focus: 'Timed mock diagnostic assessment', activity: 'Simulate 60-min round under interview constraints', minutes: 60, completed: false },
    { day: 7, focus: 'Edge cases, dry running & Retake readiness', activity: 'Final walkthrough of solution proof and corner cases', minutes: 30, completed: false }
  ]
};
