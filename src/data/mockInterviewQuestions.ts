export interface InterviewQuestion {
  id: number;
  type: 'HR' | 'Technical' | 'Behavioral' | 'Managerial';
  category?: string;
  question: string;
  context: string;
  expectedKeyPoints: string[];
  evaluationCriteria?: string[];
  sampleGoodAnswer: string;
  durationSeconds: number;
}

export const MOCK_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 1,
    type: 'HR',
    question:
      'Can you introduce yourself and highlight a complex software engineering project that best represents your technical problem-solving abilities?',
    context: 'Initial ice-breaker focusing on technical ownership and communication clarity.',
    expectedKeyPoints: [
      'Concise career overview (under 90 seconds)',
      'High-impact engineering project highlight',
      'Specific technologies and architectural challenges',
      'Measurable outcomes and business impact',
    ],
    sampleGoodAnswer:
      'I am a software engineer focused on distributed systems and backend infrastructure. Recently, I spearheaded the migration of our transaction processing engine from a monolithic service to an event-driven architecture using Apache Kafka and Go. We reduced p99 latency from 450ms to 65ms while handling 3x higher peak transaction volume.',
    durationSeconds: 180,
  },
  {
    id: 2,
    type: 'Technical',
    question:
      'At Google scale, how would you architect a globally distributed URL shortening service (like goo.gl) handling 100,000 write QPS and 1,000,000 read QPS with sub-15ms latency?',
    context: 'System design question assessing data partitioning, caching, and hash collision handling.',
    expectedKeyPoints: [
      'Base62 encoding or token-range distributed ID generator (Snowflake)',
      'Read-heavy 10:1 ratio caching strategy with Redis clusters',
      'Geographical replication and CDN edge caching',
      'Database sharding based on hash key partition',
    ],
    sampleGoodAnswer:
      'To support 100k writes and 1M reads, I would separate read and write paths. For ID generation, we cannot use a single autoincrement DB; I would deploy a distributed token-range service like Twitter Snowflake or ZooKeeper-allocated 64-bit ID chunks with Base62 encoding to generate 7-character keys. Reads would be backed by geo-distributed Redis clusters with LRU eviction and edge caching.',
    durationSeconds: 300,
  },
  {
    id: 3,
    type: 'Behavioral',
    question:
      'Tell me about a time you had a strong technical disagreement with a senior engineer or tech lead. How did you handle it and what was the outcome?',
    context: 'Behavioral leadership question requiring strict adherence to the STAR framework.',
    expectedKeyPoints: [
      'Situation: Contextualize the conflicting architecture decision',
      'Task: Your role and technical perspective',
      'Action: Objective benchmarking, data-driven prototyping, respectful communication',
      'Result: Resolution, impact on team cohesion, and quantitative project outcome',
    ],
    sampleGoodAnswer:
      'During the redesign of our caching layer, our tech lead favored an in-memory local cache on each application pod to avoid external network hops, whereas I advocated for a centralized Redis cluster to eliminate memory fragmentation and stale data issues. Instead of debating theoretically, I built a benchmark harness simulating 50,000 concurrent requests across 8 pod replicas. The data showed that local caching led to a 14% cache inconsistency rate during deployments. We reviewed the numbers together, agreed on a hybrid 2-tier caching model, and maintained zero deployment cache invalidation spikes.',
    durationSeconds: 240,
  },
  {
    id: 4,
    type: 'Technical',
    question:
      'How do you identify and mitigate a memory leak in a high-concurrency Node.js or Go microservice running in a Kubernetes production cluster?',
    context: 'Operational reliability, profiling, and debugging under real production constraints.',
    expectedKeyPoints: [
      'Observability metrics (Prometheus memory usage slope, RSS vs Heap)',
      'Heap dump collection (V8 inspector / pprof)',
      'Differential heap analysis between time intervals',
      'Common culprits: unbounded caches, lingering event listeners, unclosed goroutines/sockets',
    ],
    sampleGoodAnswer:
      'First, I analyze Prometheus metrics: if container RSS continuously climbs linearly without plateauing after garbage collection cycles, a leak is confirmed. In Go, I attach pprof to capture heap profiles at 15-minute intervals and run go tool pprof -base to diff allocations. In 90% of cases, leaks stem from global maps retaining pointers or goroutines blocked on unbuffered channels without timeouts.',
    durationSeconds: 240,
  },
  {
    id: 5,
    type: 'Managerial',
    question:
      'Imagine your team is 2 weeks away from a critical Tier-1 launch, and a blocking security vulnerability is discovered that requires rewriting 30% of the API gateway. What do you do?',
    context: 'Crisis management, stakeholder alignment, triage, and delivery tradeoff analysis.',
    expectedKeyPoints: [
      'Immediate risk triage and stakeholder escalation',
      'Scope decoupling: can non-critical features be dropped or behind feature flags?',
      'Temporary mitigation (WAF rule, rate limiter) vs permanent rewrite',
      'Transparent communication with zero blame culture',
    ],
    sampleGoodAnswer:
      'Safety and security come first—shipping a known vulnerability compromises user trust. I would immediately convene an emergency standup with the security architect and product manager to triage severity. We would evaluate if an immediate WAF mitigation rule could temporarily neutralize the vector while we isolate the rewrite. If unavoidable, we would strip non-essential v1 features and communicate an adjusted phased release plan to stakeholders with daily transparent burndown updates.',
    durationSeconds: 240,
  },
];
