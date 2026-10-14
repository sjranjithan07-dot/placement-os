# AI INTERVIEW PREPARATION SYSTEM
## Complete Project Documentation & Academic Report Specification
**Easwari Engineering College, Chennai**  
*Department of Computer Science and Engineering*

---

## 1. Project Title
**AI Interview Preparation System with Resume Intelligence, Adaptive Mock Interviews, Face Mesh Analysis, and Personalized Learning.**

---

## 2. Project Objective
The main objective of this project is to develop an AI-powered web application that helps students prepare for technical and HR interviews. The system analyzes resumes, generates personalized interview questions, conducts AI-based mock interviews, evaluates answers, and provides detailed feedback to improve interview performance.

The system also includes optional Face Mesh analysis, speech analysis, coding assessments, aptitude tests, and personalized learning roadmaps.

---

## 3. Problem Statement
Students often struggle to prepare for placement interviews because they lack personalized guidance, realistic interview practice, and detailed feedback. Existing platforms may provide generic questions and practice tests but do not always combine resume analysis, adaptive interviews, project-based questions, coding practice, speech feedback, and personalized learning in one platform.

Therefore, this project aims to build an integrated AI-powered interview preparation platform that helps students identify their strengths and knowledge gaps and improve through structured practice.

---

## 4. Proposed System
The proposed system is a responsive web application that uses Artificial Intelligence to provide personalized interview preparation.

The system allows users to:
1. Create an account and manage their profile.
2. Upload and analyze resumes in PDF format.
3. Match resume skills with target job descriptions.
4. Explore company-specific interview preparation materials.
5. Generate personalized technical and HR questions.
6. Participate in AI-powered mock interviews.
7. Receive instantaneous rubric feedback on their answers.
8. Practice coding problems and aptitude questions with isolated test execution.
9. Analyze speech using optional real-time microphone speech-to-text access.
10. Use optional Face Mesh technology for camera-positioning and face-visibility feedback.
11. Track preparation progress through an interactive readiness dashboard.
12. Receive personalized learning recommendations and practice roadmaps.
13. Review previous interview sessions, transcripts, and downloadable PDF reports.

---

## 5. Technology Stack

### 5.1 Frontend Technologies
- **Core Framework:** React 19, Vite, JavaScript (TypeScript)
- **Styling & Design System:** Tailwind CSS, PostCSS, Lucide React icons
- **State Management & Routing:** React Router v6, Zustand (Store)
- **Animation & Physics:** Framer Motion
- **Data Visualization & Charts:** Recharts (Radar, Bar, Line)
- **HTTP Client & Forms:** Axios, React Hook Form
- **Document Export:** jsPDF, html2canvas

### 5.2 Main Backend Technologies
- **Runtime & Framework:** Node.js, Express.js
- **Database ORM:** Prisma ORM / SQLAlchemy
- **Database Engine:** PostgreSQL (Neon / Supabase / Local)
- **Authentication & Security:** JWT (JSON Web Tokens), bcrypt
- **Validation:** Zod schemas
- **File Uploads:** Multer (multipart/form-data)
- **API Documentation:** Swagger / OpenAPI

### 5.3 AI Backend Technologies
- **AI Processing Engine:** Python 3.12+, FastAPI, Uvicorn
- **Data Modeling:** Pydantic v2
- **LLM Reasoning & Orchestration:** Groq API (Llama-3-70B-Versatile / Mixtral-8x7B)

### 5.4 Resume Intelligence Technologies
- **PDF Extraction:** PyMuPDF (`fitz`), pdfplumber
- **NLP & Named Entity Recognition:** spaCy (`en_core_web_sm`)
- **Fuzzy Skill Matching:** RapidFuzz

### 5.5 Face Mesh and Computer Vision
- **Vision Pipeline:** MediaPipe Face Mesh, OpenCV (`cv2`), NumPy
- **Telemetry:** Landmark tracking, eye-level framing, head posture estimation

### 5.6 Speech Analysis
- **Speech-to-Text Transcription:** OpenAI Whisper / Browser Web Speech API
- **Acoustic Profiling:** librosa, soundfile (WPM velocity, pause analysis, filler clusters)

### 5.7 Development and Deployment Tools
- **Version Control:** Git, GitHub
- **API Testing:** Postman, Swagger UI
- **Containerization:** Docker, Docker Compose
- **Cloud Deployment:** Vercel (Frontend), Render / Railway (Backend & AI Service), Neon / Supabase (PostgreSQL)

---

## 6. System Architecture

The application follows a decoupled multi-tier architecture with a specialized AI processing service.

```
                      +---------------------------------------+
                      |       React 19 Frontend (Vite)        |
                      |  - Dark & Bright Dual Mode UI         |
                      |  - Framer Motion Micro-Animations     |
                      |  - Web Speech API + Canvas Telemetry  |
                      +---------------------------------------+
                                          |
                      +-------------------+-------------------+
                      |                                       |
                      v                                       v
         +-------------------------+             +-------------------------+
         |  Node.js / Express API  |             |   Python / FastAPI AI   |
         |  - Auth & Profile Mgmt  |             |  - Resume Intelligence  |
         |  - Session Coordinator  |             |  - Computer Vision / CV |
         |  - Database Migrations  |             |  - Groq LLM Generation |
         +-------------------------+             +-------------------------+
                      |                                       |
                      v                                       v
         +-------------------------+             +-------------------------+
         |   PostgreSQL Database   |             |   Groq API Cloud LLM    |
         |   - 23 Relational Tables|             |   (Llama-3 / Mixtral)   |
         +-------------------------+             +-------------------------+
```

### System Architecture Flow:
1. **Frontend Layer:** React provides the UI for authentication, resume analysis, mock interview room, coding terminal, and analytics reports.
2. **Main Backend Layer:** Express.js manages authentication, user profiles, session states, and CRUD operations.
3. **AI Processing Layer:** FastAPI handles resume parsing, STAR evaluation rubrics, OpenCV face framing, and speech cadence.
4. **AI Model Layer:** Groq API generates adaptive technical and behavioral questions based on student resumes and job descriptions.
5. **Database Layer:** PostgreSQL stores persistent user records, attempts, test cases, and diagnostic reports.

---

## 7. Core Modules

### 7.1 User Authentication and Profile Management
- Secure user registration and login with bcrypt password hashing.
- JWT-based session token authorization with expiration and refresh handling.
- Profile management: college name (Easwari Engineering College), register number, CGPA, target role, and preferred companies.
- Account deletion and data export features.

### 7.2 AI-Powered Resume Analysis
- Multi-engine PDF text and table extraction using PyMuPDF and pdfplumber.
- Named Entity Recognition (NER) for automated extraction of technical skills, frameworks, certifications, and work experience.
- Extraction of project descriptions and database architectures.
- Instant generation of resume improvement recommendations and missing skill alerts.

### 7.3 Resume and Job Description Matching (Module 04)
- Direct comparison between candidate resume competencies and employer job descriptions (Google, Amazon, TCS, etc.).
- Calculation of JD Match Index (%) and identification of underrepresented keywords.
- Generation of tailored interview questions focused on skill gaps.
- Transparent disclaimer: skill alignment is an automated preparation guideline.

### 7.4 Company-Specific Interview Preparation
- Dedicated preparation modules for Tier-1 and Day-1 employers (Google, Amazon, TCS Digital, Zoho, Microsoft, Infosys).
- Comprehensive breakdown of interview patterns: Online Assessment (OA), Technical Rounds (L4/L5), and HR Culture Fit.
- Historical company interview reports and hiring rubrics.

### 7.5 AI Question Bank
- Categorized question banks covering Core CS topics:
  - Java & Object-Oriented Programming (OOP)
  - Data Structures & Algorithms (DSA)
  - Database Management Systems (DBMS & SQL)
  - Operating Systems & Distributed Systems
  - Computer Networks & System Design
  - Quantitative Aptitude, Logical Reasoning & Verbal Ability
  - STAR Behavioral & HR Cultural Alignment
- Topic-wise and difficulty-wise filtering with AI-generated hints and sample answers.

### 7.6 AI Mock Interview Room
- Adaptive simulated interview room featuring real-time prompts and timer countdowns.
- Support for multiple tracks: Technical & System Design, Behavioral (STAR), Managerial, HR, and Full Google Loop.
- Multi-modal input: STAR text editor and real-time speech-to-text recording.
- Instant rubric critique with depth score, STAR score, and clarity score.

### 7.7 AI Interview Memory
- Persistent memory tracking across interview practice sessions.
- Identifies recurring technical misconceptions and gaps across attempts.
- Recommends adaptive reinforcement questions while preventing duplicate prompts.

### 7.8 Project Deep-Dive Interview (Module 09)
- Senior Tech Lead simulation focused on academic capstone and personal GitHub projects.
- In-depth interrogation on system architecture, database normalization, indexing, Redis caching, API bottlenecks, and scalability tradeoffs.
- File and README parsing to generate context-specific architecture questions.

### 7.9 Coding Practice Workspace
- Integrated code editor supporting Python, Java, C++, and JavaScript.
- Test runner executing code against public and hidden test cases in an isolated execution sandbox.
- Automated code reviews evaluating Big-O time and space complexity.

### 7.10 Aptitude and Reasoning Assessment
- Timed assessments covering Quantitative Aptitude, Logical Reasoning, and Verbal Ability.
- Instant automated scoring, negative marking calculation, and step-by-step mathematical explanations.

### 7.11 Face Mesh and Computer Vision
- Computer vision telemetry utilizing MediaPipe and OpenCV.
- Evaluates camera angle framing, head posture, eye contact presence, and face visibility.
- Ethical AI guarantee: provides camera-positioning guidance without claiming to assess honesty or employability.

### 7.12 Speech and Communication Analysis
- Audio NLP profiling analyzing words-per-minute (WPM) speaking velocity (optimal: 130–160 WPM).
- Filler-word clustering detection ("um", "like", "basically", "you know").
- Pause duration analysis distinguishing thoughtful silence from nervous hesitation.

### 7.13 AI Interview Evaluation Report
- Comprehensive multi-modal scorecard generated after each interview attempt.
- Includes speech analysis, body language metrics, communication competency breakdown, and AI mistake timeline.
- One-click downloadable PDF report export for academic submission.

### 7.14 Interview Readiness Dashboard
- Centralized readiness cockpit tracking mock interview scores, coding streaks, and topic proficiencies.
- Interactive visual analytics using Recharts (Radar, Bar, and Line charts).

### 7.15 Personalized Learning Roadmap
- Dynamic daily practice tasks and revision schedules tailored to candidate target roles.
- Milestone tracking guiding students toward placement readiness.

### 7.16 AI Interview Copilot
- Floating intelligent assistant providing code explanations, debugging tips, and revision flashcards.
- Clear separation between practice guidance mode and proctored assessment mode.

### 7.17 Resume Builder
- Interactive ATS-friendly resume creator with real-time preview and PDF generation.
- Automated suggestions aligned with target job postings.

### 7.18 Interview Session History and Replay
- Chronological archive of previous mock interview sessions, transcripts, and scores.
- Candidate privacy controls allowing users to view or permanently delete session data.

### 7.19 Peer Mock Interviews
- Collaborative room creation allowing students to interview each other using curated question sets.
- Peer feedback exchange and rubric scoring.

### 7.20 Gamification and Achievements
- Motivation engine with daily preparation streaks, milestones, and competency achievement badges.
- Privacy-conscious optional leaderboards.

### 7.21 College Placement Dashboard
- Institutional portal for Easwari Engineering College placement coordinators and faculty.
- Aggregate analytics on department readiness, mock participation rates, and recurring technical skill gaps.

### 7.22 Admin Dashboard
- Management interface for company profiles, test problems, question bank curation, and user role access.
- System health monitoring and execution telemetry.

### 7.23 Notifications and Reminders
- Email notifications and in-app alerts for scheduled interviews, daily practice reminders, and assessment scores.

---

## 8. Database Design

The system utilizes PostgreSQL with 23 relational tables:

| Table Name | Primary Purpose | Key Fields |
|---|---|---|
| `users` | User credentials & authentication | `id`, `email`, `hashed_password`, `role`, `created_at` |
| `user_profiles` | Academic & candidate information | `user_id`, `full_name`, `college_name`, `register_no`, `cgpa`, `target_role` |
| `resumes` | Resume file metadata | `id`, `user_id`, `filename`, `file_url`, `uploaded_at` |
| `resume_analysis` | Extracted resume entities | `id`, `resume_id`, `skills`, `experience_years`, `projects`, `education` |
| `companies` | Target hiring organizations | `id`, `name`, `industry`, `tier`, `hiring_pattern` |
| `job_roles` | Placement job designations | `id`, `company_id`, `title`, `required_skills`, `ctc_lpa` |
| `questions` | Question bank repository | `id`, `category`, `subtopic`, `difficulty`, `prompt`, `rubric` |
| `interview_sessions` | Mock interview room sessions | `id`, `user_id`, `track`, `target_company`, `started_at`, `status` |
| `interview_answers` | Spoken & typed candidate responses | `id`, `session_id`, `question_id`, `answer_text`, `audio_wpm`, `filler_count` |
| `evaluation_reports` | AI diagnostic scorecards | `id`, `session_id`, `overall_score`, `depth_score`, `star_score`, `pdf_url` |
| `problems` | Coding challenge problem statements | `id`, `title`, `difficulty`, `description`, `time_limit_ms` |
| `test_cases` | Unit test cases for code execution | `id`, `problem_id`, `input_data`, `expected_output`, `is_hidden` |
| `attempts` | Candidate assessment submissions | `id`, `user_id`, `problem_id`, `status`, `score`, `runtime_ms` |
| `learning_plans` | Personalized preparation roadmaps | `id`, `user_id`, `target_role`, `generated_at`, `completion_pct` |
| `learning_activities`| Individual roadmap tasks | `id`, `plan_id`, `title`, `category`, `is_completed` |
| `saved_questions` | Bookmarked practice items | `id`, `user_id`, `question_id`, `saved_at` |
| `notifications` | In-app reminders and notifications | `id`, `user_id`, `title`, `message`, `is_read`, `created_at` |
| `achievements` | Badges and preparation milestones | `id`, `user_id`, `badge_type`, `awarded_at` |

---

## 9. Security and Privacy
1. **Password Protection:** Secure salted password hashing using bcrypt.
2. **Access Control:** Role-Based Access Control (RBAC) distinguishing Students, Placement Coordinators, and System Administrators.
3. **Input Sanitization:** Validation via Zod and Pydantic schemas protecting against SQL injection and XSS attacks.
4. **Isolated Code Execution:** Sandboxed code runner executing student programs within strict timeout and memory limits.
5. **Ethical AI & Privacy:** Audio and video processing performed with user consent; biometric data is never sold or used for automated hiring rejection.
6. **Data Deletion Rights:** Full user control to purge uploaded resumes, interview transcripts, and diagnostic history.

---

## 10. Development Phases

```
+--------------------------------------------------------------------------+
| PHASE 1: Minimum Viable Product (MVP)                                    |
| [X] User Auth & Profile Mgmt (Easwari College)                           |
| [X] AI Resume Analysis & PDF Parsing                                     |
| [X] Core Question Bank (DSA, Java, DBMS, HR)                             |
| [X] AI Mock Interview Session with Instant Rubric Feedback               |
| [X] PostgreSQL Relational Database Schema                                |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
| PHASE 2: Advanced AI Features                                            |
| [X] Resume & Job Description Matching Engine (Module 04)                 |
| [X] Project Deep-Dive Interview Track (Module 09)                        |
| [X] Integrated Coding Sandbox with Multi-Language Test Runner            |
| [X] Aptitude & Reasoning Assessment Engine                               |
| [X] AI Interview Memory & Weakness Tracking                              |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
| PHASE 3: Computer Vision & Acoustic Analysis                             |
| [X] OpenCV Camera Framing & Face Mesh Telemetry                          |
| [X] Web Speech API / Voice Input Recording                               |
| [X] WPM Velocity & Filler-Word Acoustic Profiling                        |
| [X] Exportable Multi-Modal PDF Diagnostic Report                         |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
| PHASE 4: Extended Platform Features                                      |
| [X] Light & Dark Dual Theme System with High-End SaaS Aesthetics         |
| [X] Framer Motion Micro-Animations & Fluid Physics                       |
| [X] Institutional Placement Coordinator Dashboard                        |
| [X] Automated In-App Notifications & Email Outbox                        |
+--------------------------------------------------------------------------+
```

---

## 11. Expected Outcomes
1. **Enhanced Placement Readiness:** Students gain realistic, company-calibrated interview practice for Google, Amazon, TCS, and Zoho.
2. **Identified Knowledge Gaps:** Clear visibility into technical deficiencies and STAR structuring errors prior to on-campus placement drives.
3. **Objective Communication Feedback:** Quantifiable metrics on speaking pace (WPM), eye contact framing, and filler word frequency.
4. **Institutional Visibility:** Placement officers can track batch-wide readiness and tailor training programs accordingly.

---

## 12. Conclusion
The AI Interview Preparation System combines web development, artificial intelligence, resume intelligence, coding practice, speech processing, and computer vision to create a unified interview preparation platform.

By combining personalized questions, adaptive mock interviews, structured evaluation reports, and learning recommendations, the system helps students at Easwari Engineering College prepare effectively for technical and HR interviews.

---

*Document prepared for Easwari Engineering College, Chennai.*  
*AI Interview Preparation System — PlacementOS.*
