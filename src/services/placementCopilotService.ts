import api from './api';

export interface CopilotResponse {
  text: string;
  suggestedAction?: {
    label: string;
    route: string;
  };
  relatedTopics?: string[];
}

export type ApiKeyProvider = 'groq' | 'gemini' | 'openai' | 'custom' | 'none';

/**
 * PlacementOS Copilot Architecture:
 * - Default Mode: High-performance, zero-config built-in placement knowledge engine runs locally with zero external secrets.
 * - Optional BYOK Mode: Candidates can optionally supply their personal API key (Groq, Gemini, OpenAI).
 *   This key is stored strictly in the user's browser localStorage and used directly for browser-to-provider requests.
 * - Production secrets (e.g., GROQ_API_KEY, GEMINI_API_KEY) are never bundled into client-side code.
 */
export const DEFAULT_BOT_API_KEY = '';

export const getKeyProvider = (key: string): ApiKeyProvider => {
  const trimmed = key.trim();
  if (!trimmed) return 'none';
  if (trimmed.startsWith('gsk_')) return 'groq';
  if (trimmed.startsWith('AIza') || trimmed.startsWith('AQ.')) return 'gemini';
  if (trimmed.startsWith('sk-')) return 'openai';
  return 'custom';
};

export const getCustomApiKey = (): string => {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('placementos_custom_ai_key') || '';
};

export const setCustomApiKey = (key: string): void => {
  if (typeof window === 'undefined') return;
  if (!key.trim()) {
    localStorage.removeItem('placementos_custom_ai_key');
  } else {
    localStorage.setItem('placementos_custom_ai_key', key.trim());
  }
};

export const getApiKeyStatus = () => {
  const key = getCustomApiKey();
  if (!key) {
    return { hasCustomKey: false, provider: 'none' as ApiKeyProvider, maskedKey: '' };
  }
  const provider = getKeyProvider(key);
  const visibleCount = 4;
  const maskedKey = key.length > 8
    ? `${key.slice(0, 4)}••••••••${key.slice(-visibleCount)}`
    : '••••••••';
  return { hasCustomKey: true, provider, maskedKey };
};

export const testCustomApiKey = async (key: string): Promise<{ success: boolean; message: string; provider: ApiKeyProvider }> => {
  const trimmed = key.trim();
  if (!trimmed) {
    return { success: false, message: 'API key cannot be empty.', provider: 'none' };
  }
  const provider = getKeyProvider(trimmed);

  try {
    if (provider === 'gemini') {
      const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest', 'gemini-2.5-flash'];
      for (const m of models) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${trimmed}`;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: 'Reply with "OK"' }] }],
            }),
          });
          if (res.ok) {
            return { success: true, message: `Connected to Google Gemini (${m})!`, provider: 'gemini' };
          }
        } catch {
          continue;
        }
      }
      return { success: false, message: 'Google Gemini error: Could not connect to Gemini models with this key.', provider: 'gemini' };
    }

    if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${trimmed}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: 'Say OK' }],
          max_tokens: 5,
        }),
      });
      if (res.ok) {
        return { success: true, message: 'Connected to OpenAI GPT-4o-mini!', provider: 'openai' };
      }
      return { success: false, message: `OpenAI error: HTTP ${res.status}`, provider: 'openai' };
    }

    // Default: Groq Cloud
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${trimmed}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: 'Say OK' }],
        max_tokens: 5,
      }),
    });
    if (res.ok) {
      return { success: true, message: 'Connected to Groq Llama-3.1-8b-instant!', provider: 'groq' };
    }
    return { success: false, message: `Groq error: HTTP ${res.status}`, provider: 'groq' };
  } catch (err: any) {
    return { success: false, message: `Connection failed: ${err.message || 'Network error'}`, provider };
  }
};

const SYSTEM_PROMPT = `You are the official PlacementOS AI Copilot & Placement Mentor for India's premier engineering placement preparation platform.
You know everything about the website:
- Public Landing Page (/): Enterprise features, curriculum, trust partners, hiring tracks.
- Diagnostic Assessment Hub (/app/assessment): Adaptive baseline test covering Quant Aptitude, Core CS, and Coding drills.
- Practice Hub (/app/practice): Real-time DSA coding compiler and audio AI interview speech simulator.
- Adaptive Roadmap (/app/roadmap): Dynamic 30/60/90-day sprint schedule updating with diagnostic scores.
- ATS Resume Analyzer (/app/resume): Radial ATS scoring gauge, keyword gap finder, Google XYZ bullet recommendations.
- Placement Journey (/app/journey): 6-stage structured milestone tracker from diagnostic to final offer letter.
- Skill Gaps (/app/skill-gaps): Benchmark comparisons against Tier-1 companies (Google, Amazon, Microsoft, TCS, Zoho).
- Target Companies (/app/companies): Online assessment (OA) patterns, cutoffs, syllabus breakdowns.
- AI Placement Copilot (Floating Assistant): 24/7 personalized audio & chat guidance available on every page.
Always be encouraging, precise, and actionable for engineering students. Mention relevant pages where applicable.`;

/**
 * Intelligent PlacementOS Knowledge Engine.
 * Answers any question about the website pages, public vs post-login,
 * diagnostic assessments, company roadmaps, resume ATS, coding drills, and interviews.
 */
export const queryPlacementCopilot = async (query: string): Promise<CopilotResponse> => {
  const customKey = getCustomApiKey();
  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  // 1. If user provided a custom key (Groq, Gemini, or OpenAI)
  if (customKey) {
    const provider = getKeyProvider(customKey);
    try {
      if (provider === 'gemini') {
        const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest', 'gemini-2.5-flash'];
        for (const m of models) {
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${customKey}`;
            const res = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    role: 'user',
                    parts: [{ text: `${SYSTEM_PROMPT}\n\nStudent question: ${trimmed}` }],
                  },
                ],
              }),
            });
            if (res.ok) {
              const data = await res.json();
              const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
              if (content) {
                return {
                  text: content,
                  suggestedAction: determineSuggestedAction(lower),
                };
              }
            }
          } catch {
            continue;
          }
        }
      } else {
        const url = provider === 'openai'
          ? 'https://api.openai.com/v1/chat/completions'
          : 'https://api.groq.com/openai/v1/chat/completions';
        const model = provider === 'openai' ? 'gpt-4o-mini' : 'llama-3.1-8b-instant';

        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${customKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { role: 'user', content: trimmed },
            ],
            temperature: 0.7,
            max_tokens: 600,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            return {
              text: content,
              suggestedAction: determineSuggestedAction(lower),
            };
          }
        }
      }
    } catch (err) {
      console.warn('Custom API call failed, falling back to local backend or built-in engine:', err);
    }
  }

  // 2. Try the backend local AI endpoint
  try {
    const res = await api.post<{ message?: string; provider?: string }>('/api/local-ai/chat', { message: trimmed });
    const text = res.data?.message || (res as any)?.message || (res as any)?.data?.data?.message;
    if (text) {
      return {
        text,
        suggestedAction: determineSuggestedAction(lower),
      };
    }
  } catch {
    // Backend offline, unauthorized, or error -> Use the rich Built-in PlacementOS Knowledge Engine
  }

  // 3. Rich Built-in Knowledge Engine (Works completely offline & instant with zero API key required)
  return getBuiltinKnowledgeResponse(lower, trimmed);
};

function determineSuggestedAction(query: string): { label: string; route: string } | undefined {
  if (query.includes('assess') || query.includes('test') || query.includes('diagnostic')) {
    return { label: 'Go to Assessment Hub', route: '/app/assessment' };
  }
  if (query.includes('code') || query.includes('coding') || query.includes('dsa') || query.includes('problem')) {
    return { label: 'Open Coding Practice', route: '/app/practice' };
  }
  if (query.includes('interview') || query.includes('mock') || query.includes('speech') || query.includes('voice')) {
    return { label: 'Start Interview Practice', route: '/app/practice/interview' };
  }
  if (query.includes('resume') || query.includes('ats') || query.includes('cv')) {
    return { label: 'Analyze Resume ATS', route: '/app/resume' };
  }
  if (query.includes('roadmap') || query.includes('sprint') || query.includes('plan')) {
    return { label: 'View Adaptive Roadmap', route: '/app/roadmap' };
  }
  if (query.includes('company') || query.includes('google') || query.includes('amazon') || query.includes('tcs')) {
    return { label: 'Explore Target Companies', route: '/app/companies' };
  }
  if (query.includes('journey') || query.includes('milestone') || query.includes('stage')) {
    return { label: 'Check Placement Journey', route: '/app/journey' };
  }
  if (query.includes('mentor') || query.includes('chat') || query.includes('ask') || query.includes('copilot')) {
    return { label: 'Explore Practice Hub', route: '/app/practice' };
  }
  return undefined;
}

function getBuiltinKnowledgeResponse(lower: string, original: string): CopilotResponse {
  // Check if user is asking about API Key
  if (
    lower.includes('api key') ||
    lower.includes('apikey') ||
    lower.includes('key thevaiya') ||
    lower.includes('why api key') ||
    lower.includes('need key') ||
    lower.includes('key venuma')
  ) {
    return {
      text: `### 🚀 No API Key Required!
PlacementOS Copilot is **100% built-in and free**! You do not need to provide any API keys or make any setup.

I am your native platform mentor. I am always active right here to:
• Walk you through every feature and page of **PlacementOS**
• Guide you through **Diagnostic Assessments & Cutoffs**
• Help you improve your **Resume ATS Score**
• Provide company-specific prep for **Google, Amazon, TCS, Zoho, and more**

Just type your questions or tap the **microphone 🎙️** to start talking anytime!`,
      suggestedAction: { label: 'Explore Assessment Hub', route: '/app/assessment' },
      relatedTopics: ['Website Overview', 'Diagnostic Assessment', 'ATS Resume Tips'],
    };
  }

  // 0. Greetings & Friendly Small Talk
  if (
    lower === 'hi' ||
    lower === 'hello' ||
    lower === 'hey' ||
    lower.startsWith('hi ') ||
    lower.startsWith('hello ') ||
    lower.startsWith('hey ') ||
    lower === 'vanakkam' ||
    lower === 'bro' ||
    lower === 'machan' ||
    lower === 'yo' ||
    lower.includes('who are you') ||
    lower.includes('how are you') ||
    lower.includes('what can you do') ||
    lower.includes('help me')
  ) {
    return {
      text: `👋 **Hey there! I am your PlacementOS Copilot!**

I am built directly into this platform to guide you through every page, help you crack placement exams, and solve your preparation doubts.

**Here is what I can help you with right now:**
• 🧭 **Explore All Pages:** Ask *"What pages exist on this website?"*
• 🔓 **Features:** Ask *"What is the difference between public view and after login?"*
• 🎯 **Diagnostic Test:** Ask *"How does the baseline assessment work?"*
• 📄 **Resume ATS Score:** Ask *"How to get a 90+ ATS score?"*
• 🏢 **Company Patterns:** Ask about Google, Amazon, TCS, Zoho, Capgemini, or Infosys.
• 🎙️ **Mock Interviews & DSA:** Ask *"How do I practice speech interviews & code?"*

Feel free to ask me anything in English or Tanglish, or tap the **microphone 🎙️** to speak!`,
      suggestedAction: { label: 'Explore Assessment Hub', route: '/app/assessment' },
      relatedTopics: ['Website Overview', 'Public vs Login', 'Coding Practice', 'ATS Resume'],
    };
  }

  // Thanks & Polite Exit
  if (lower.includes('thank') || lower.includes('thanks') || lower.includes('super') || lower.includes('mass') || lower.includes('nandri') || lower.includes('bye')) {
    return {
      text: `Happy to help! 🚀 You've got this. Feel free to ask anytime whenever you have doubts or want to explore another part of PlacementOS!`,
      suggestedAction: { label: 'Go to Candidate Dashboard', route: '/app/dashboard' },
    };
  }

  // Page Directory & Website Architecture / Support about our website
  if (
    lower.includes('page') ||
    lower.includes('website') ||
    lower.includes('pages') ||
    lower.includes('enna page') ||
    lower.includes('features') ||
    lower.includes('navigation') ||
    lower.includes('modules') ||
    lower.includes('website pathi') ||
    lower.includes('site pathi') ||
    lower.includes('support') ||
    lower.includes('about') ||
    lower.includes('placementos') ||
    lower.includes('namaba') ||
    lower.includes('namma')
  ) {
    return {
      text: `### 🧭 Welcome to PlacementOS — Complete Platform Guide:

PlacementOS is an end-to-end AI placement prep and assessment ecosystem built specifically for engineering students to crack Tier-1, Tier-2, and product companies!

Here are all the key modules available on our website:

1. **🏠 Landing Page (\`/\`)**:
   - Company cutoffs calculator, curriculum syllabus, salary benchmarks, and interactive video tour.

2. **📊 Candidate Dashboard (\`/app/dashboard\`)**:
   - Your readiness score gauge, diagnostic status, and recommended daily sprints.

3. **🎯 Diagnostic Assessment Hub (\`/app/assessment\`)**:
   - Proctored 3-round baseline test: **Quant Aptitude**, **Core CS Fundamentals**, and **Hands-on DSA Coding**.

4. **💻 Coding Practice Hub (\`/app/practice\`)**:
   - Multi-language online compiler (Python, Java, C++, JS) with 100+ curated company interview challenges.

5. **🎙️ AI Interview Simulator (\`/app/practice/interview\`)**:
   - Speech-enabled mock interview system evaluating your verbal clarity, STAR framework, and confidence.

6. **🗺️ Adaptive Roadmap (\`/app/roadmap\`)**:
   - Dynamic 30/60/90-day personalized schedule that automatically prioritizes your weak areas based on test scores.

7. **📄 ATS Resume Analyzer (\`/app/resume\`)**:
   - 0-100 ATS score parser, Google XYZ bullet rewriting suggestions, and keyword matching.

8. **🏢 Target Companies (\`/app/companies\`)**:
   - Detailed hiring patterns, syllabus, and OA rounds for **Google, Amazon, TCS Digital, Zoho, Infosys, and Capgemini**.

Tell me what you'd like to prepare for, and I will guide you step-by-step!`,
      suggestedAction: { label: 'Explore Assessment Hub', route: '/app/assessment' },
      relatedTopics: ['How to Start', 'Diagnostic Test', 'ATS Resume Tips', 'Company Prep'],
    };
  }

  // How to Start / First Steps / Preparation Guide
  if (
    lower.includes('start') ||
    lower.includes('first step') ||
    lower.includes('begin') ||
    lower.includes('epdi start') ||
    lower.includes('how to prepare') ||
    lower.includes('enna pannanum') ||
    lower.includes('guide me') ||
    lower.includes('how to use')
  ) {
    return {
      text: `### 🚀 Where to Start on PlacementOS — 3-Step Success Strategy:

If you are just getting started, follow this proven roadmap:

1. **Step 1: Take the Diagnostic Assessment (\`/app/assessment\`)**
   - Take the 3-round test to calibrate your baseline across Aptitude, Core CS, and DSA Coding.
   - It identifies your exact strong and weak areas compared to real company cutoffs.

2. **Step 2: Follow Your Adaptive Roadmap (\`/app/roadmap\`)**
   - Based on your diagnostic scores, the system automatically builds a custom 30/60/90-day plan focusing on your weak topics first.

3. **Step 3: Sharpen Your Coding & Resume (\`/app/practice\` & \`/app/resume\`)**
   - Solve daily problems in our in-browser CodeLab compiler.
   - Check your resume ATS score and optimize it using Google's XYZ formula.

Want to jump right into the diagnostic test or start with coding practice?`,
      suggestedAction: { label: 'Start Diagnostic Assessment', route: '/app/assessment' },
      relatedTopics: ['Website Overview', 'Coding Practice', 'ATS Resume Tips'],
    };
  }

  // Public vs After Login Differences
  if (
    lower.includes('public') ||
    lower.includes('after login') ||
    lower.includes('login difference') ||
    lower.includes('difference') ||
    lower.includes('aft login') ||
    lower.includes('outside') ||
    lower.includes('diff')
  ) {
    return {
      text: `### 🔓 Public View vs. Post-Login Workspace — What’s Different?

Here is what visitors see outside vs what you unlock once logged in:

#### 🌐 Outside (Public View):
• **Platform Showcase**: Explore company hiring tiers (Tier-1 Tech, Specialist IT, Mass Recruitment) and cutoff calculators.
• **Curriculum & Syllabus**: View the topics covered for company OA and technical rounds.
• **Interactive Video Walkthrough**: Watch the platform demo video (\`promo.mp4\`) showcasing the diagnostic workflow.
• **AI Assistant**: You can talk to me directly right here to learn about placement strategies and features!

#### 🚀 After Login (\`/app/*\`):
• **Personalized Diagnostic Calibration**: Take proctored assessments with automated code judging.
• **AI Speech Evaluation**: Practice interview questions with speech cadence analysis and STAR framework scoring.
• **Live ATS Resume Scoring**: Upload your resume for real-time ATS keyword matching and Google XYZ formula rewrites.
• **Custom Adaptive Roadmap**: An interactive schedule that adapts dynamically as you complete practice drills.
• **Verified Hiring Telemetry**: Track your percentile rank against 12,000+ engineering candidates.`,
      suggestedAction: { label: 'Start Diagnostic Calibration', route: '/app/dashboard' },
      relatedTopics: ['How Assessment Works', 'Resume ATS Scorer', 'Target Companies'],
    };
  }

  // Diagnostic Test & Assessments
  if (
    lower.includes('assessment') ||
    lower.includes('diagnostic') ||
    lower.includes('test') ||
    lower.includes('aptitude') ||
    lower.includes('qn solve') ||
    lower.includes('solve pnnu')
  ) {
    return {
      text: `### 🎯 How to Solve Questions & Diagnostic Assessments:

1. **Round 1 — Quantitative & Logical Aptitude**:
   - 25 timed multiple-choice questions focusing on Speed Math, Number Systems, Data Interpretation, and Logical Deductions.
   - *Strategy:* Skip tricky questions and return later; prioritize high-accuracy topics first.

2. **Round 2 — Core CS Fundamentals**:
   - Covers Operating Systems, DBMS (SQL & Indexing), Computer Networks (TCP/IP, HTTP), and OOP Principles.
   - *Strategy:* Review ACID properties, process vs thread scheduling, and normal forms.

3. **Round 3 — Hands-on Coding (DSA)**:
   - 2-3 algorithmic problems evaluated for correctness, edge cases (empty inputs, bounds), and Big-O efficiency.
   - *Strategy:* Test your solution with sample test cases before submitting to prevent penalty points!

Once completed, your scores feed into the **Adaptive Roadmap** to personalize your daily tasks!`,
      suggestedAction: { label: 'Open Assessment Hub', route: '/app/assessment' },
      relatedTopics: ['Coding Practice', 'Company OA Patterns', 'Adaptive Roadmap'],
    };
  }

  // Resume ATS & Scoring
  if (lower.includes('resume') || lower.includes('ats') || lower.includes('cv') || lower.includes('score')) {
    return {
      text: `### 📄 Maximizing Your Resume ATS Score (Target 90%+):

1. **Google's XYZ Bullet Formula**:
   - Structure every experience bullet as: **"Accomplished [X], as measured by [Y], by doing [Z]"**.
   - *Example:* "Engineered a distributed cache with Redis and Go, reducing API response times by 42% across 50,000 daily requests."

2. **Tier-1 Keyword Injection**:
   - Make sure your resume includes modern industry keywords: \`Docker\`, \`Kubernetes\`, \`REST APIs\`, \`PostgreSQL\`, \`CI/CD\`, \`System Design\`.

3. **Formatting Best Practices**:
   - Use standard single-column layout. Avoid graphic bars or non-standard icon fonts which break automated ATS parsers.

Check out the **ATS Resume Scorer** module under \`/app/resume\` to get instant radial score analysis!`,
      suggestedAction: { label: 'Analyze Resume in ATS Hub', route: '/app/resume' },
      relatedTopics: ['Interview Preparation', 'Google Hiring Bar', 'All Pages'],
    };
  }

  // Coding & DSA Practice
  if (lower.includes('coding') || lower.includes('dsa') || lower.includes('code') || lower.includes('compiler') || lower.includes('python') || lower.includes('java')) {
    return {
      text: `### 💻 PlacementOS CodeLab & Practice Hub:

1. **Multi-Language In-Browser Compiler**:
   - Practice hands-on DSA problems in **Python 3, Java, C++, JavaScript, Go, and C#**.
   - Code runs against automated test cases with runtime and memory complexity analysis.

2. **Curated Problem Tracks**:
   - Arrays, Strings, Two Pointers, Sliding Window, Trees, Graphs, Dynamic Programming, and System Design.

3. **Instant Hint System**:
   - Stuck on a problem? You get algorithmic hints before checking the full optimal solution.`,
      suggestedAction: { label: 'Open Coding Practice Hub', route: '/app/practice' },
      relatedTopics: ['Assessment Hub', 'Google Hiring Bar', 'Interview Practice'],
    };
  }

  // Google / Amazon / FAANG / TCS / Zoho Interview
  if (
    lower.includes('google') ||
    lower.includes('amazon') ||
    lower.includes('faang') ||
    lower.includes('tcs') ||
    lower.includes('zoho') ||
    lower.includes('capgemini') ||
    lower.includes('infosys') ||
    lower.includes('interview')
  ) {
    return {
      text: `### 🏢 Cracking Company Technical & Behavioral Rounds:

1. **Google SDE-1 Standards**:
   - **Algorithmic Rigor:** Graphs, Dynamic Programming, and Topological Sort. State Time & Space Complexity upfront before writing code.
   - **Googliness:** Ask clarifying questions regarding edge conditions and input constraints.

2. **Amazon Leadership Principles & STAR Method**:
   - Prepare STAR stories (*Situation, Task, Action, Result*) for Customer Obsession, Ownership, and Bias for Action.

3. **TCS Digital & Infosys Specialist Programmer**:
   - Focus heavily on advanced reasoning, string manipulation, sorting, and DBMS joins.

4. **Zoho Advanced Coding**:
   - Heavy emphasis on recursion, matrix manipulation, pattern programming, and low-level system design.

5. **Audio Speech & Video Simulation**:
   - Use our built-in **AI Interview Simulator** (\`/app/practice/interview\`) to record spoken answers and receive instant feedback on speaking pace and filler words!`,
      suggestedAction: { label: 'Practice Mock Interview', route: '/app/practice/interview' },
      relatedTopics: ['STAR Framework', 'Coding Drills', 'Target Companies'],
    };
  }

  // Default Guidance
  return {
    text: `### 👋 Hi! I'm your PlacementOS AI Copilot & Placement Guide!

I am built directly into this platform to answer all your placement doubts, explain test patterns, and help you navigate **PlacementOS**!

**Here is what you can ask me anytime:**
• *"What pages exist on this website?"* — Complete sitemap walkthrough
• *"What is the difference between public view and after login?"*
• *"How does the Diagnostic Assessment work and how do I solve questions?"*
• *"How do I improve my Resume ATS score to 90+?"*
• *"What are the hiring patterns for Google, Amazon, TCS, and Zoho?"*
• *"How do I practice coding and speech mock interviews?"*

Type any question or tap the **microphone 🎙️** to speak with me!`,
    suggestedAction: { label: 'Take Diagnostic Assessment', route: '/app/assessment' },
    relatedTopics: ['Website Overview', 'Public vs Login', 'Coding Practice', 'ATS Resume'],
  };
}

export default queryPlacementCopilot;
