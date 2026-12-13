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
  },
  tcs: {
    id: 'tcs',
    name: 'TCS (Tata Consultancy Services)',
    tier: 'Tier-3 Mass Recruiter & Digital Track',
    tagline: 'TCS All India NQT evaluating Foundation Aptitude, Advanced Coding, and Technical/HR Interview for Ninja, Digital & Prime tracks.',
    official_careers_url: 'https://www.tcs.com/careers/india',
    roles: [
      {
        id: 'tcs_nqt',
        name: 'Software Developer (Ninja 3.36 LPA / Digital 7 LPA / Prime 9-11.5 LPA)',
        requirements: ['Numerical Ability', 'Logical Reasoning', 'Verbal Ability', 'Hands-on Coding in C/C++/Java/Python', 'DBMS & SQL', 'Academic Final Project']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Round 1: TCS NQT Foundation Section',
        type: 'aptitude',
        order: 1,
        duration_minutes: 75,
        topics: ['Quantitative Aptitude (Percentages, Work, Speed)', 'Logical Reasoning', 'Verbal Ability'],
        thresholds: { excellent: 85, pass: 70, partial: 55 },
        status: 'PASS',
        latest_attempt: { score: 82, outcome: 'CLEARED_PASS', created_at: '1 day ago' }
      },
      {
        id: 'round-2',
        name: 'Round 2: Advanced Quant & Hands-on Coding',
        type: 'coding',
        order: 2,
        duration_minutes: 90,
        topics: ['Advanced Quantitative (Probability, P&C)', 'Array Operations', 'String Parsing', 'Dynamic Programming'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Round 3: Technical, Managerial & HR AI Interview',
        type: 'interview',
        order: 3,
        duration_minutes: 45,
        topics: ['Core OOPs (Java/C++)', 'DBMS Normalization & SQL Joins', 'Project Architecture', 'Relocation & Shift Flexibility'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'TCS NQT Tier Bands',
        subtopic: 'Ninja vs Digital vs Prime cutoffs determined by Advanced Section coding score',
        source: 'TCS All India NQT Official Playbook',
        source_type: 'Campus Drive Guidelines',
        year: 2025,
        confidence: 'VERY_HIGH',
        last_verified: 'January 2025',
        notes: 'Candidates clearing the Advanced Coding section qualify directly for the 7–11.5 LPA Digital/Prime interview stream.'
      }
    ]
  },
  zoho: {
    id: 'zoho',
    name: 'Zoho',
    tier: 'Tier-2 Product SaaS Leader',
    tagline: 'Practical problem solving in C/Java with zero library helpers, followed by L2/L3 console application design.',
    official_careers_url: 'https://www.zoho.com/careers/',
    roles: [
      {
        id: 'zoho_sde',
        name: 'Software Developer (Tenkasi / Chennai Track)',
        requirements: ['C Programming', 'Pointers & Memory', 'Matrix Operations', 'Console Application Architecture (L2/L3)', 'Object Modeling']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Round 1: Aptitude & C/Java Output Tracing',
        type: 'aptitude',
        order: 1,
        duration_minutes: 90,
        topics: ['C Pointer Arithmetic', 'Precedence & Sequence Points', 'Logical Puzzles', 'Bitwise Operators'],
        thresholds: { excellent: 85, pass: 72, partial: 58 },
        status: 'PASS',
        latest_attempt: { score: 86, outcome: 'CLEARED_PASS', created_at: '2 days ago' }
      },
      {
        id: 'round-2',
        name: 'Round 2: Basic Programming (L1) & App Design (L2)',
        type: 'coding',
        order: 2,
        duration_minutes: 120,
        topics: ['Spiral Matrix', 'Pattern Printing', 'Railway Ticket Reservation System', 'Taxi Booking Engine'],
        thresholds: { excellent: 90, pass: 78, partial: 62 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Round 3: Technical Architecture & Culture Fit AI Interview',
        type: 'interview',
        order: 3,
        duration_minutes: 45,
        topics: ['Code Walkthrough of L2 App', 'Data Structure Justifications', 'Zero-Framework Mindset', 'Product Passion'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'L2 Console Application Expectation',
        subtopic: 'Zero built-in collections; clean modular separation of passenger/ticket queues',
        source: 'Zoho Campus Recruitment Panel Debriefs',
        source_type: 'Campus Drive Survey',
        year: 2025,
        confidence: 'VERY_HIGH',
        last_verified: 'February 2025',
        notes: 'Zoho interviewers review your code directly in the terminal; ensure state persistence and corner case validation.'
      }
    ]
  },
  infosys: {
    id: 'infosys',
    name: 'Infosys',
    tier: 'Tier-3 Global IT Consulting',
    tagline: 'Infosys Campus Drive & HackWithInfy evaluating mathematical thinking, pseudocode, and high-tier DSE/SP coding.',
    official_careers_url: 'https://career.infosys.com/',
    roles: [
      {
        id: 'infosys_se',
        name: 'Systems Engineer (SE) / Specialist Programmer (SP)',
        requirements: ['Mathematical Thinking', 'Reasoning Ability', 'Pseudocode Analysis', 'Hands-on Coding (Greedy, DP)', 'Core Java/Python']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Round 1: Online Assessment (5 Sections)',
        type: 'aptitude',
        order: 1,
        duration_minutes: 100,
        topics: ['Mathematical Thinking', 'Reasoning Ability', 'Verbal Ability', 'Pseudocode Tracing', 'Numerical Puzzles'],
        thresholds: { excellent: 85, pass: 70, partial: 55 },
        status: 'PASS',
        latest_attempt: { score: 80, outcome: 'CLEARED_PASS', created_at: '3 days ago' }
      },
      {
        id: 'round-2',
        name: 'Round 2: Hands-on Coding (DSE & SP Upgrade)',
        type: 'coding',
        order: 2,
        duration_minutes: 90,
        topics: ['Dynamic Programming', 'Greedy Algorithms', 'String Permutations', 'Graph Traversals'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Round 3: Technical & HR AI Interview',
        type: 'interview',
        order: 3,
        duration_minutes: 40,
        topics: ['Core Java / Python', 'OOP Principles', 'DBMS Normalization & SQL', 'Mysuru Training Readiness'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'Pseudocode & Sectional Cutoffs',
        subtopic: 'All 5 sections carry strict independent sectional cutoffs',
        source: 'Infosys Campus Recruitment Guidelines',
        source_type: 'Evaluator Rubric',
        year: 2025,
        confidence: 'HIGH',
        last_verified: 'January 2025',
        notes: 'Sectional time limits are strictly enforced; unused time in reasoning does not transfer to coding.'
      }
    ]
  },
  accenture: {
    id: 'accenture',
    name: 'Accenture',
    tier: 'Tier-2 Global Technology Consulting',
    tagline: 'Cognitive assessment, pseudocode analysis, and hands-on coding for Associate Software Engineer (ASE) and Full Stack Engineer (FSE).',
    official_careers_url: 'https://www.accenture.com/in-en/careers',
    roles: [
      {
        id: 'accenture_ase',
        name: 'Associate Software Engineer (ASE 4.5 LPA / FSE 6.5 LPA)',
        requirements: ['Critical Thinking', 'Abstract Reasoning', 'Pseudocode', 'Hands-on Coding in C/C++/Java/Python', 'Spoken English Fluency']
      }
    ],
    rounds: [
      {
        id: 'round-1',
        name: 'Round 1: Cognitive & Technical Assessment',
        type: 'aptitude',
        order: 1,
        duration_minutes: 90,
        topics: ['Critical Thinking', 'Abstract Reasoning', 'Pseudocode Tracing', 'Cloud & Security Basics'],
        thresholds: { excellent: 85, pass: 70, partial: 55 },
        status: 'PASS',
        latest_attempt: { score: 84, outcome: 'CLEARED_PASS', created_at: 'Last week' }
      },
      {
        id: 'round-2',
        name: 'Round 2: Hands-on Coding Assessment',
        type: 'coding',
        order: 2,
        duration_minutes: 45,
        topics: ['Array Transformations', 'String Searching', 'Bitwise Logic', 'Recursion'],
        thresholds: { excellent: 88, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      },
      {
        id: 'round-3',
        name: 'Round 3: Communication & Technical AI Interview',
        type: 'interview',
        order: 3,
        duration_minutes: 40,
        topics: ['Spoken English Fluency', 'Academic Project Deep-Dive', 'STAR Situational Questions', 'Team Collaboration'],
        thresholds: { excellent: 85, pass: 75, partial: 60 },
        status: 'UNLOCKED',
        latest_attempt: null
      }
    ],
    evidence: [
      {
        topic: 'Cognitive Eliminatory Cutoff',
        subtopic: 'Round 1 results are displayed within 5 minutes; passing unlocks Round 2 coding immediately',
        source: 'Accenture Discovery Stage Framework',
        source_type: 'Campus Drive Survey',
        year: 2025,
        confidence: 'HIGH',
        last_verified: 'January 2025',
        notes: 'Coding round requires passing both public and private test cases with zero runtime errors.'
      }
    ]
  }
};

export const getBlueprintForCompany = (companyId: string): Blueprint => {
  const normalized = companyId.toLowerCase();
  const known = MOCK_BLUEPRINTS[normalized];
  if (known) {
    return {
      ...known,
      rounds: known.rounds.map((r) => ({ ...r, status: r.status === 'PASS' ? 'UNLOCKED' : r.status, latest_attempt: null })),
    };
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
    { day: 1, focus: 'Recursion trees & Subproblem identification', activity: 'Solve 3 classic 1D DP problems', minutes: 45, completed: false },
    { day: 2, focus: '2D DP Grid traversals and Matrix states', activity: 'Master Unique Paths & Minimum Path Sum', minutes: 60, completed: false },
    { day: 3, focus: 'Graph representations & BFS queue handling', activity: 'Rotting Oranges & Shortest Path in Binary Matrix', minutes: 50, completed: false },
    { day: 4, focus: 'DFS cycle detection & Topological sort', activity: 'Course Schedule I & II review with cycle checks', minutes: 60, completed: false },
    { day: 5, focus: 'Space optimization & In-place state updates', activity: 'Convert O(N) auxiliary space to O(1) registers', minutes: 40, completed: false },
    { day: 6, focus: 'Timed mock diagnostic assessment', activity: 'Simulate 60-min round under interview constraints', minutes: 60, completed: false },
    { day: 7, focus: 'Edge cases, dry running & Retake readiness', activity: 'Final walkthrough of solution proof and corner cases', minutes: 30, completed: false }
  ]
};
