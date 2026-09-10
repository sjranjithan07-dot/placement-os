import {
  InterviewQuestion,
  SoftSkillRadarItem,
  SoftSkillDetail,
} from '../types/interview';

export const MOCK_INTERVIEW_QUESTIONS_BANK: InterviewQuestion[] = [
  {
    id: 1,
    category: 'HR',
    difficulty: 'Easy',
    company: 'Google',
    question:
      'Tell me about yourself and walk me through a major engineering challenge you solved.',
    durationSeconds: 120,
    keyPoints: [
      'Elevator pitch under 60 seconds focusing on systems passion',
      'Highlight 1 high-impact project with metrics',
      'Explain why Google specifically excites you',
    ],
    sampleAnswer:
      'I am a full-stack engineer passionate about scalable cloud systems. At my previous internship, I re-architected our transaction processing engine using Kafka and Go, reducing p99 latency from 450ms to 65ms under 3x traffic. I am excited about Google because of your leadership in planetary-scale distributed infrastructure.',
  },
  {
    id: 2,
    category: 'Technical',
    difficulty: 'Hard',
    company: 'Google',
    question:
      'How would you architect a globally distributed URL shortener (goo.gl) handling 100k writes/sec and 1M reads/sec?',
    durationSeconds: 240,
    keyPoints: [
      'Token range ID generator (Snowflake/ZooKeeper) with Base62 encoding',
      '10:1 read/write ratio addressed with Redis clusters and CDN edge caching',
      'Database sharding based on hash partition of the shortened key',
    ],
    sampleAnswer:
      'To support 100k write and 1M read QPS, I would decouple reads and writes. For ID generation, I would employ a distributed token range allocator like Twitter Snowflake generating 64-bit IDs encoded into 7-character Base62 keys. Caching would use geo-distributed Redis clusters with LRU eviction to serve 95% of reads sub-10ms.',
  },
  {
    id: 3,
    category: 'Behavioral',
    difficulty: 'Medium',
    company: 'Amazon',
    question:
      'Describe a situation where you had a major disagreement with a senior engineer. How did you resolve it?',
    durationSeconds: 180,
    keyPoints: [
      'STAR Framework: Situation, Task, Action, Result',
      'Amazon LP: Have Backbone; Disagree and Commit / Earn Trust',
      'Rely on objective data/benchmarks rather than emotional arguments',
    ],
    sampleAnswer:
      'Our tech lead preferred in-memory local caching, whereas I advocated for Redis to prevent stale data spikes during deployments. Rather than arguing in meetings, I built a benchmark harness with 50,000 requests that demonstrated a 14% inconsistency rate on pods. We aligned on a hybrid two-tier cache that eliminated production stale reads.',
  },
  {
    id: 4,
    category: 'Managerial',
    difficulty: 'Medium',
    company: 'Microsoft',
    question:
      'How do you prioritize competing deadlines when product requirements shift mid-sprint?',
    durationSeconds: 150,
    keyPoints: [
      'Impact vs Effort matrix triage',
      'Transparent stakeholder communication and renegotiating scope',
      'Protecting engineering health without sacrificing critical customer value',
    ],
    sampleAnswer:
      'When priority shifts happen, I quickly perform an Impact vs Effort triage. I bring the updated estimates to the product owner, highlighting tradeoffs between shipping an MVP on time versus incurring technical debt. We agree on what gets descheduled to the backlog transparently.',
  },
  {
    id: 5,
    category: 'Technical',
    difficulty: 'Hard',
    company: 'Adobe',
    question:
      'Explain how virtual memory and paging work at the OS level, and how cache misses degrade performance.',
    durationSeconds: 200,
    keyPoints: [
      'Virtual vs Physical address translation via MMU and Page Tables',
      'TLB (Translation Lookaside Buffer) hits and misses',
      'L1/L2/L3 CPU cache lines and spatial/temporal locality',
    ],
    sampleAnswer:
      'Virtual memory abstracts physical RAM into contiguous pages. The MMU translates virtual addresses to physical frames using page tables, cached by the TLB. When a page is not present in RAM, a page fault triggers an expensive disk swap. Optimizing algorithms for spatial and temporal locality prevents TLB and CPU cache trashing.',
  },
  {
    id: 6,
    category: 'HR',
    difficulty: 'Easy',
    company: 'Zoho',
    question:
      'Why do you want to join Zoho, and how do you align with our build-from-scratch engineering culture?',
    durationSeconds: 120,
    keyPoints: [
      'Knowledge of Zoho’s indigenous software philosophy',
      'Passion for foundational engineering and deep coding ownership',
      'Long-term craft mindset versus short-term hype hopping',
    ],
    sampleAnswer:
      'Zoho is unique in the tech landscape for building its own tech stack from hardware up without relying on external frameworks blindly. As someone who enjoys understanding the lower layers and writing clean, native code, I want to build sustainable enterprise software that empowers millions worldwide.',
  },
  {
    id: 7,
    category: 'Technical',
    difficulty: 'Medium',
    company: 'TCS',
    question:
      'Explain ACID properties in relational databases and how indexing speeds up complex SQL queries.',
    durationSeconds: 150,
    keyPoints: [
      'Atomicity, Consistency, Isolation, Durability definitions',
      'B-Tree and B+ Tree indexing mechanics',
      'When indexing hurts performance (heavy writes/updates)',
    ],
    sampleAnswer:
      'ACID guarantees transactional integrity. Atomicity ensures all-or-nothing execution, Consistency enforces invariants, Isolation prevents dirty reads using MVCC/locks, and Durability ensures committed data survives crashes via write-ahead logging (WAL). B+ Tree indexes reduce search time from O(N) full-table scans to O(log N).',
  },
  {
    id: 8,
    category: 'Behavioral',
    difficulty: 'Medium',
    company: 'Freshworks',
    question:
      'Tell me about a time you took complete ownership of a critical bug right before a major release.',
    durationSeconds: 180,
    keyPoints: [
      'Ownership mindset and staying calm under pressure',
      'Rapid root-cause analysis with telemetry logs',
      'Post-mortem and automated regression prevention',
    ],
    sampleAnswer:
      'Hours before our beta release, our telemetry flagged a memory leak in the WebSocket connection pool. I immediately volunteered to investigate, profiled heap snapshots using Chrome DevTools, and located an uncleaned listener closure. I patched it, added a regression test, and successfully deployed within our SLA.',
  },
];

export const MOCK_SOFT_SKILLS_RADAR: SoftSkillRadarItem[] = [
  { subject: 'Communication', score: 78, fullMark: 100, baseline: 58 },
  { subject: 'Leadership', score: 72, fullMark: 100, baseline: 50 },
  { subject: 'Confidence', score: 84, fullMark: 100, baseline: 64 },
  { subject: 'Teamwork', score: 88, fullMark: 100, baseline: 70 },
  { subject: 'Professionalism', score: 92, fullMark: 100, baseline: 76 },
];

export const MOCK_SOFT_SKILL_DETAILS: SoftSkillDetail[] = [
  {
    name: 'Communication',
    score: 78,
    level: 'Advanced',
    color: '#6366F1',
    description: 'Structure, active listening, articulation clarity, and avoidance of fillers.',
    strength: 'Concise answers with clear STAR structuring.',
    opportunity: 'Slight hesitation during unpredictable follow-up counter-questions.',
    exercise: '2-minute Impromptu Technical Pitch Drill',
  },
  {
    name: 'Leadership',
    score: 72,
    level: 'Proficient',
    color: '#8B5CF6',
    description: 'Decision ownership, mentoring junior peers, and driving consensus under ambiguity.',
    strength: 'Strong empathy and data-backed trade-off resolution.',
    opportunity: 'Take stronger stance on architectural conviction without over-hedging.',
    exercise: 'System Outage Post-Mortem Defense Drill',
  },
  {
    name: 'Confidence',
    score: 84,
    level: 'Advanced',
    color: '#10B981',
    description: 'Vocal projection, posture stability, calm demeanor when challenged.',
    strength: 'Stable vocal pitch, minimal stutter even during hard system design probes.',
    opportunity: 'Maintain consistent eye-contact when searching for thoughts.',
    exercise: 'Webcam Gaze & Posture Drill',
  },
  {
    name: 'Teamwork',
    score: 88,
    level: 'Exceptional',
    color: '#06B6D4',
    description: 'Cross-functional alignment, peer code review etiquette, and constructive feedback.',
    strength: 'Recognizes teammates contributions and embraces collaborative problem-solving.',
    opportunity: 'Documenting agreements into synchronous tickets faster.',
    exercise: 'Peer Code Review Critique Simulation',
  },
  {
    name: 'Professionalism',
    score: 92,
    level: 'Exceptional',
    color: '#EC4899',
    description: 'Punctuality, interview etiquette, attire, and respectful corporate conduct.',
    strength: 'Flawless meeting etiquette and thoughtful questions for interviewers.',
    opportunity: 'Ready for senior executive rounds.',
    exercise: 'Partner-Level Executive Closing Drill',
  },
];
