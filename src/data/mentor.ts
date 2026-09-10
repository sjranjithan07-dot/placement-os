import { MentorConfig, MentorQuickAction, MentorChatMessage } from '../types/mentor';

export const MOCK_MENTOR_INITIAL_MESSAGE: MentorChatMessage = {
  id: 'msg-greeting',
  sender: 'ai',
  text: "Hey Akilan — You're strongest in frontend development. Your biggest opportunity is interview communication.",
  timestamp: 'Just now',
};

export const MOCK_MENTOR_QUICK_ACTIONS: MentorQuickAction[] = [
  {
    id: 'qa-interview',
    label: 'Improve Interview Skills',
    query: 'How can I dramatically improve my technical and behavioral interview communication?',
    response:
      "To elevate your interview communication from good to offer-winning:\n\n1. **Adopt Google's STAR Framework**: Keep Situation (<20s) and Task (<10s) crisp. Spend 70% of your response explaining your specific architectural **Action** and quantitative **Result**.\n2. **Speak While Coding**: Treat coding rounds as a collaborative pair programming session. Vocalize your trade-offs before typing a single line of code.\n3. **Eliminate Fillers**: Your speech telemetry shows 1.8% filler words (great!), but pacing dips during unpredictable edge-case questions. Take a deliberate 3-second pause instead of saying 'like' or 'basically'.",
    action: { label: 'Practice Behavioral Questions', route: '/app/practice/interview' },
  },
  {
    id: 'qa-google',
    label: 'Prepare for Google',
    query: 'What is the highest-leverage strategy to prepare for Google Software Engineer rounds?',
    response:
      "Here is your customized Google SDE playbook based on your current 72% readiness:\n\n• **Core Focus**: Master Dynamic Programming and Graph traversals (BFS/DFS, Topological Sort). Google interviewers heavily evaluate edge condition handling.\n• **System Design / Scalability**: Expect questions like URL shortener or distributed rate-limiters. Emphasize token bucket algorithms and database sharding.\n• **Googleyness**: Demonstrate intellectual humility, bias for action, and passion for engineering excellence.",
    action: { label: 'Explore Google Prep Hub', route: '/app/companies' },
  },
  {
    id: 'qa-coding',
    label: 'Practice Coding',
    query: 'Which coding topics should I prioritize right now for campus placements?',
    response:
      "Based on your profile analytics, here is your prioritized drill sprint:\n\n1. **Arrays & Sliding Window** (High frequency in OA rounds — 82 problems available).\n2. **Binary Search on Answer Space** (Common in Tier-1 Google & Amazon technical screens).\n3. **Trees & DP** (Crucial for clearing final on-site loops).\n\nStart with 'Longest Substring Without Repeating Characters' and 'Trapping Rain Water'.",
    action: { label: 'Go to Coding Practice', route: '/app/practice/coding' },
  },
  {
    id: 'qa-resume',
    label: 'Improve Resume',
    query: 'What changes will boost my resume ATS score from 86 to 95+?',
    response:
      "Your current ATS score is **86/100**. To push past 95:\n\n1. **Inject Hard Metrics**: Instead of 'Built frontend forms', use 'Engineered validation pipelines with Zod & React, decreasing client-side drop-offs by 27% across 12k users'.\n2. **Add Missing Tier-1 Keywords**: Include `Redis Caching`, `Kubernetes`, and `GraphQL` in your project architecture descriptions.\n3. **Single-Column Hygiene**: Ensure no multi-column tables or non-standard icon fonts obscure ATS keyword parsers.",
    action: { label: 'Open Resume Optimizer', route: '/app/resume' },
  },
];

export const MOCK_MENTOR_CONFIG: MentorConfig = {
  greeting:
    "Hey Akilan — You're strongest in frontend development. Your biggest opportunity is interview communication.",
  persona: 'Principal FAANG Interviewer & Placement Strategist',
  quickActions: MOCK_MENTOR_QUICK_ACTIONS,
};
