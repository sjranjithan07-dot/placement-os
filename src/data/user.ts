import { UserProfile } from '../types/user';

export const MOCK_USER: UserProfile = {
  id: 'usr_akilan_2026',
  name: 'Akilan',
  email: 'akilan.tech@placement.edu',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  college: 'PSG College of Technology',
  degree: 'B.Tech in Computer Science & Engineering',
  graduationYear: '2026',
  targetRole: 'Software Engineer',
  targetTier: 'Tier-1',
  targetCompanies: ['Google', 'Amazon', 'Microsoft', 'Adobe', 'Zoho'],
  scores: {
    readiness: 78,
    resumeScore: 86,
    codingScore: 74,
    interviewScore: 71,
    aptitudeScore: 88,
    softSkillsScore: 83,
  },
  skills: {
    technical: [
      'React 19',
      'TypeScript',
      'Next.js',
      'Node.js',
      'Go',
      'Python',
      'C++',
      'TailwindCSS',
    ],
    coreCS: [
      'Data Structures & Algorithms',
      'System Design',
      'Operating Systems',
      'DBMS / SQL',
      'Computer Networks',
    ],
    tools: [
      'Docker',
      'Kafka',
      'Redis',
      'Kubernetes',
      'AWS',
      'Git / GitHub',
      'Jest',
      'CI/CD',
    ],
  },
  experience: [
    {
      id: 'exp-1',
      role: 'Frontend Engineering Intern',
      company: 'CloudScale Systems',
      period: 'Jan 2025 – Jun 2025',
      description:
        'Architected real-time WebSocket dashboard for 12k enterprise clients, reducing TTFB by 38% and maintaining 99.4% unit test coverage.',
      highlights: ['WebSocket state sync', '38% TTFB optimization', 'React 19 & TypeScript'],
    },
    {
      id: 'exp-2',
      role: 'Open Source Fellow',
      company: 'React / Web Ecosystem',
      period: '2024 – Present',
      description:
        'Active contributor to component utilities and developer ergonomics libraries with over 45k monthly downloads.',
      highlights: ['45k monthly downloads', 'Zero runtime overhead utilities'],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Placement OS • High-Frequency Placement Platform',
      stack: ['React', 'TypeScript', 'TailwindCSS', 'Monaco Editor', 'WebSockets'],
      description:
        'AI-assisted coding and interview proctoring hub with real-time test case evaluation and vocal confidence telemetry.',
      metrics: 'Processes 5,000 simulated assessments/min',
      githubUrl: 'https://github.com/akilan/placement-os',
    },
    {
      id: 'proj-2',
      title: 'Distributed Distributed Cache & URL Engine',
      stack: ['Go', 'Redis', 'Snowflake IDs', 'Docker', 'PostgreSQL'],
      description:
        'Decoupled read/write shortener supporting 100k write QPS with sub-15ms p99 response times.',
      metrics: '100k write QPS, sub-15ms p99',
      githubUrl: 'https://github.com/akilan/distributed-cache',
    },
  ],
  education: [
    {
      institution: 'PSG College of Technology',
      degree: 'B.Tech in Computer Science & Engineering',
      period: '2022 – 2026',
      score: 'CGPA: 8.94 / 10.0',
      location: 'Coimbatore, India',
    },
    {
      institution: 'National Model Senior Secondary School',
      degree: 'Class XII (CBSE Science)',
      period: '2020 – 2022',
      score: '96.2%',
      location: 'Coimbatore, India',
    },
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'Smart India Hackathon (SIH) Finalist',
      organization: 'Govt. of India / AICTE',
      year: '2024',
      badge: 'National Top 10',
    },
    {
      id: 'ach-2',
      title: 'LeetCode Knight (2040+ Rating)',
      organization: 'LeetCode',
      year: '2025',
      badge: 'Top 3.2% Global',
    },
    {
      id: 'ach-3',
      title: '1st Place • Intra-Collegiate Algorithmic Battle',
      organization: 'PSG Tech Coding Club',
      year: '2024',
      badge: 'Gold Medal',
    },
  ],
  streakDays: 24,
  lastActive: 'Active Now',
};
