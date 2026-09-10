import { AptitudeQuestion, AptitudeTopicSummary } from '../types/assessment';

export const MOCK_APTITUDE_TOPICS: AptitudeTopicSummary[] = [
  {
    category: 'Quantitative',
    totalQuestions: 120,
    accuracy: 91.2,
    avgSpeedSeconds: 48,
    benchmarkScore: 89,
  },
  {
    category: 'Logical',
    totalQuestions: 95,
    accuracy: 88.5,
    avgSpeedSeconds: 52,
    benchmarkScore: 86,
  },
  {
    category: 'Verbal',
    totalQuestions: 80,
    accuracy: 85.0,
    avgSpeedSeconds: 38,
    benchmarkScore: 84,
  },
  {
    category: 'Core CS',
    totalQuestions: 110,
    accuracy: 94.1,
    avgSpeedSeconds: 35,
    benchmarkScore: 92,
  },
];

export const MOCK_APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  {
    id: 1,
    category: 'Quantitative',
    subtopic: 'Time and Work',
    question:
      'A can finish a project in 12 days, and B can finish it in 18 days. If they collaborate with C, they complete it together in 4 days. How many days would C take to finish the work alone?',
    options: [
      { id: 'opt-a', text: '9 days' },
      { id: 'opt-b', text: '10 days' },
      { id: 'opt-c', text: '8 days' },
      { id: 'opt-d', text: '12 days' },
    ],
    correctOptionId: 'opt-a',
    explanation:
      "1/C = 1/4 - (1/12 + 1/18) = 1/4 - 5/36 = (9 - 5)/36 = 4/36 = 1/9. Therefore, C takes 9 days alone.",
    difficulty: 'Medium',
    timeEstimateSeconds: 60,
    companyTags: ['TCS', 'Infosys', 'Accenture', 'Zoho'],
  },
  {
    id: 2,
    category: 'Quantitative',
    subtopic: 'Probability',
    question:
      'Two dice are rolled simultaneously. What is the probability that the sum of the numbers obtained is a prime number?',
    options: [
      { id: 'opt-a', text: '5/12' },
      { id: 'opt-b', text: '7/18' },
      { id: 'opt-c', text: '15/36' },
      { id: 'opt-d', text: '1/2' },
    ],
    correctOptionId: 'opt-a',
    explanation:
      'Prime sums possible from 2 to 12 are {2, 3, 5, 7, 11}. Sum=2: (1,1)[1]; Sum=3: (1,2),(2,1)[2]; Sum=5: (1,4),(2,3),(3,2),(4,1)[4]; Sum=7: 6 pairs; Sum=11: (5,6),(6,5)[2]. Total favourable = 1 + 2 + 4 + 6 + 2 = 15. Probability = 15/36 = 5/12.',
    difficulty: 'Easy',
    timeEstimateSeconds: 50,
    companyTags: ['Google', 'Amazon', 'Microsoft'],
  },
  {
    id: 3,
    category: 'Logical',
    subtopic: 'Syllogism',
    question:
      'Statements: (1) All microservices are distributed. (2) Some distributed systems are resilient. Conclusion: (I) Some microservices are resilient. (II) No microservice is resilient.',
    options: [
      { id: 'opt-a', text: 'Only I follows' },
      { id: 'opt-b', text: 'Only II follows' },
      { id: 'opt-c', text: 'Either I or II follows' },
      { id: 'opt-d', text: 'Neither follows' },
    ],
    correctOptionId: 'opt-c',
    explanation:
      'Since Conclusions I and II form a complementary pair (Some and No) with the same subject and predicate, either I or II must follow.',
    difficulty: 'Medium',
    timeEstimateSeconds: 45,
    companyTags: ['Zoho', 'Adobe', 'TCS'],
  },
  {
    id: 4,
    category: 'Core CS',
    subtopic: 'Operating Systems',
    question:
      'Which of the following scheduling algorithms is guaranteed to provide the minimum average waiting time for a given set of stationary processes?',
    options: [
      { id: 'opt-a', text: 'First Come First Served (FCFS)' },
      { id: 'opt-b', text: 'Shortest Job First (SJF)' },
      { id: 'opt-c', text: 'Round Robin (RR)' },
      { id: 'opt-d', text: 'Priority Scheduling' },
    ],
    correctOptionId: 'opt-b',
    explanation:
      'Shortest Job First (SJF) is provably optimal in terms of minimizing average waiting time because moving a short process before a long one decreases waiting time for the short process more than it increases waiting time for the long one.',
    difficulty: 'Easy',
    timeEstimateSeconds: 30,
    companyTags: ['Google', 'Microsoft', 'Adobe'],
  },
];
