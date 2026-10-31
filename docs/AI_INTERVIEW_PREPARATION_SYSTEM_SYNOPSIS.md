# AI INTERVIEW PREPARATION SYSTEM
## Official Project Synopsis & Architectural Specification

---

### 1. College Details
* **College Name:** Easwari Engineering College, Chennai (Autonomous, Affiliated to Anna University)
* **Department:** Department of Computer Science and Engineering / Information Technology
* **Subject Name and Code:** Project Work / Capstone Project – [Subject Code]
* **Project Title:** AI Interview Preparation System (PlacementOS Engine)
* **Member Name(s):** [Your Name / Team Member Names]
* **Register Number(s):** [Your Register Number / Team Register Numbers]
* **Academic Year:** 2026 – 2027

---

### 2. Objective
The primary objective of this project is to develop an institutional-grade, evidence-aware **AI-Based Interview Preparation System** that accelerates collegiate placement readiness and eliminates subjective evaluation bottlenecks. Specifically, the system aims to:
1. **Automate Resume Intelligence:** Ingest candidate resumes, extract tech stacks and project competencies using AST/NLP parsing, and identify target company skill gaps.
2. **Dynamic Company-Specific Question Seeding:** Maintain an evidence-grounded blueprint question bank tailored to Tier-1, Tier-2, and Tier-3 recruiters (e.g., Google, Amazon, Cisco, Zoho, TCS, Infosys).
3. **Execute Multi-Modal AI Mock Interviews:** Conduct interactive, multi-turn technical and HR interview rounds powered by high-speed generative AI models (Google Gemini 2.5 Flash / Groq Llama 3.1) with real-time speech-to-text (Whisper) and privacy-first OpenCV face centering.
4. **Automated Objective Answer Evaluation:** Evaluate candidate responses using the **STAR** (Situation, Task, Action, Result) methodology, assessing technical accuracy, communication cadence, and filler-word density.
5. **Generate Vector Diagnostic Scorecards:** Synthesize comprehensive candidate performance reports with radar skill graphs, mistake timelines, and actionable 7-day remediation roadmaps exported as vector-rendered PDFs.
6. **Provide Institutional Telemetry:** Enable college placement officers and department coordinators to benchmark cohort readiness, verify placement offers, and generate official NIRF/AICTE statistical audit reports.

---

### 3. Scope and Motivation

#### Scope
* **End-to-End Candidate Pipeline:** Covers resume parsing, target company benchmarking, aptitude testing (Quant, Logical, Verbal), Core CS drills (DBMS, OS, Networks, OOP), code execution in an isolated sandbox, multi-turn AI voice/text interviews, and downloadable diagnostic scorecards.
* **Dual-Architecture Enterprise Backend:** Utilizes a **Spring Boot 3 (Java 21)** enterprise service for institution, cohort, drive, offer management, and NIRF statistical compliance, coupled with an asynchronous **Python FastAPI (Python 3.13)** microservice for low-latency AI orchestration, vision telemetry, and sandbox code execution.
* **Institutional Governance:** Provides placement officers and faculty coordinators with granular batch readiness metrics, student directory management, and verified placement offer auditing.

#### Motivation
* **Elimination of Preparation Fragmentation:** Engineering students currently prepare across disparate platforms (coding sites for DSA, random YouTube videos for HR questions, and PDF guides for aptitude) without any unified tracking.
* **Absence of Real-Time Diagnostic Feedback:** Candidates often fail technical screenings due to subtle delivery issues—excessive filler words (`um`, `basically`), uneven speech cadence (<120 WPM or >170 WPM), or lack of structured STAR framing—which static question banks cannot diagnose.
* **Scalability for Engineering Institutions:** Human-led mock interviews are resource-intensive and impossible to scale across 600+ students per batch. This platform democratizes 24/7 personal interview coaching for every student.

---

### 4. Problem Statement / Problem Definition
Collegiate interview preparation is largely unstructured, generic, and disconnected from corporate evaluation standards. Candidates predominantly rely on static textbooks, uncurated interview blogs, and passive video tutorials. These legacy approaches exhibit critical deficiencies:
1. **Zero Resume Contextualization:** Questions practiced are generic and fail to probe the candidate’s actual project claims, architecture decisions, or technology versions.
2. **Static & Uncalibrated Question Banks:** Practice questions do not reflect company-specific round structures, difficulty curves, or recent recruiter patterns.
3. **Delayed and Subjective Feedback:** Traditional peer reviews lack technical depth and objective scoring rubrics, while professional coaching is expensive and unscalable.
4. **No Multi-Modal Acoustic or Vision Insights:** Candidates receive zero feedback on speech velocity, hesitation clusters, or video composure.
5. **No Institutional Tracking:** Placement cells and Head of Departments (HODs) have no automated visibility into batch preparedness prior to company arrival.

Therefore, an integrated, intelligent, multi-modal career operating system is required to bridge the gap between academic education and industry recruitment.

---

### 5. Existing System vs. Limitations

#### Existing System Overview
Currently, campus interview preparation is conducted through manual classroom aptitude sessions, paper-based mock tests, disparate competitive programming websites (LeetCode, HackerRank), and peer-to-peer mock interviews.

#### Critical Limitations of Existing System
* **Disjointed Workflow:** No single platform connects resume analysis to tailored coding challenges, mock interviews, and placement offer tracking.
* **Generic Questions:** Every candidate receives identical questions irrespective of their stated strengths or company preferences.
* **Subjective Assessment:** Evaluator biases lead to inconsistent feedback without standardized grading rubrics.
* **No Telemetry for Placement Cells:** Institutional administrators cannot quantify cohort readiness or forecast placement rates before on-campus drives begin.

---

### 6. Proposed System, Novelty, and Tools to Be Used

#### Proposed System
The proposed **AI Interview Preparation System** is an evidence-aware, multi-tier career intelligence platform. It ingests candidate resumes, extracts skill vectors, matches candidate readiness against curated company blueprints, runs live multi-modal mock interviews, executes algorithmic code inside isolated Docker containers, evaluates answers against STAR rubrics, and equips placement cells with NIRF-compliant audit telemetry.

#### Novelty
1. **Evidence-Grounded AI Interview Engine:** AI questions are constrained by verified historical company round patterns and candidate resume projects, eliminating hallucinated or generic interview turns.
2. **Real-Time Acoustic & Vision Analytics:** Live speech-to-text transcription via Whisper with real-time Words Per Minute (WPM) cadence monitoring and privacy-preserving face alignment checks without storing private video on disk.
3. **Fail-Closed Containerized Code Sandbox:** Algorithmic code executes in isolated Docker micro-containers (`--network none`, `--memory 128m`, read-only filesystem), preventing server exploits.
4. **Hybrid Microservices Architecture:** High-throughput Spring Boot 3 enterprise service handling administrative governance and transactional audits, paired with an asynchronous FastAPI engine handling compute-heavy AI tasks.
5. **Real Database Metrics (Zero Fake Data):** Live statistical aggregations for departmental intake, median salary calculation, and cohort readiness curves.

#### Tools & Technologies Used

```
┌────────────────────────────────────────────────────────────────────────┐
│                   CLIENT LAYER (React 19 + TypeScript + Vite)           │
│  Tailwind CSS  │  Framer Motion  │  Recharts  │  Monaco IDE  │  jsPDF  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTPS + Bearer JWT
         ┌──────────────────────────┴──────────────────────────┐
         ▼                                                     ▼
┌─────────────────────────────────┐   ┌─────────────────────────────────┐
│     ENTERPRISE SERVICE          │   │        AI MICROSERVICE          │
│   (Spring Boot 3 + Java 21)     │   │      (FastAPI + Python 3.13)    │
│  Spring Security & JWT Auth     │   │  Gemini 2.5 Flash / Groq LLMs   │
│  Lombok & Input Validation      │   │  Groq Whisper Audio STT         │
│  Swagger / OpenAPI 3 UI         │   │  OpenCV Computer Vision         │
│  NIRF & Institutional Auditing  │   │  Docker Code Sandbox Runner     │
└────────────────┬────────────────┘   └────────────────┬────────────────┘
                 │                                     │
                 └──────────────────┬──────────────────┘
                                    ▼
                 ┌────────────────────────────────────┐
                 │       POSTGRESQL DATABASE          │
                 │   institutional.*  │  public.*     │
                 └────────────────────────────────────┘
```

* **Frontend:** React 19, TypeScript 5.6, Vite 8.2, Tailwind CSS 3.4, Framer Motion, Lucide React, Recharts, Monaco Editor, jsPDF, html2canvas.
* **Enterprise Backend:** Java 21 (LTS), Spring Boot 3.5, Spring Security, JWT (HMAC-SHA256), Spring Data JDBC, Lombok, Springdoc OpenAPI 3 / Swagger UI, Flyway DB Migrations.
* **AI Microservice:** Python 3.13, FastAPI 0.115, Uvicorn ASGI, Pydantic V2, Groq Cloud (Llama 3.1 8B Instant), Google Gemini 2.5 Flash (`gemini-flash-lite-latest`), Groq Whisper `large-v3-turbo`.
* **Computer Vision & NLP:** OpenCV Haar Cascades, MediaPipe, pypdf, regex tokenizers.
* **Code Sandbox:** Docker SDK, Ephemeral isolated containers (`--network none`, CPU/RAM constrained).
* **Database & Infrastructure:** PostgreSQL 16 (Flyway versioned schemas), Docker & Docker Compose, Nginx Reverse Proxy, Git & GitHub Actions CI/CD.

---

### 7. Module Description

#### Module 1: Foundation, Security & Candidate Profiling
* **Authentication & RBAC:** Secure stateless JWT authentication with BCrypt password hashing. Role-based access control segregating Students, Department Coordinators, Placement Officers, and Super Administrators.
* **Resume Ingestion & AST Extraction:** Client-side drag-and-drop PDF upload; backend parses resume text, categorizing technical competencies (Programming Languages, Databases, Frameworks, Core CS) into normalized profile vectors.
* **Onboarding & Company Targeting:** Allows candidates to select up to 3 target enterprises (e.g., Google, Cisco, TCS) with dynamic weight allocation across Aptitude, Coding, and Interview dimensions.

#### Module 2: Company Intelligence & Question Bank Engine
* **Curated Company Blueprints:** Tier-1 (FAANG/Product), Tier-2 (High-Growth), and Tier-3 (Mass Recruiter/Service) round tracks reflecting real hiring rounds.
* **Aptitude & Core CS Drills:** Interactive drills covering Quantitative Aptitude, Logical Reasoning, Verbal Ability, and Core CS Fundamentals (DBMS, OS, Computer Networks, OOP) with live accuracy and timer analytics.
* **Candidate Skill-Gap Radar:** Compares candidate confirmed skills against company blueprint requirements to calculate percentage gaps and recommended learning priorities.

#### Module 3: AI Interview Execution & Multi-Modal Diagnostics
* **Multi-Turn Adaptive AI Coach:** Contextual question generation using candidate resume projects, target company blueprints, and previous turn answers via Google Gemini 2.5 Flash and Groq Llama 3.1.
* **Acoustic Speech Analysis:** Speech-to-text transcription via Whisper `large-v3-turbo`; evaluates response cadence (optimal 130–160 WPM) and counts filler words (`um`, `uh`, `like`, `basically`).
* **Vision & Composure Helper:** Lightweight OpenCV face detection ensuring the candidate remains centered and maintains upright interview posture without saving camera frames to disk.
* **Embedded Coding Sandbox:** Monaco code editor supporting Python, Java, C++, and JavaScript with isolated Docker container execution against test cases.

#### Module 4: STAR Evaluation, Scoring & Diagnostic Reports
* **STAR Rubric Evaluation:** Answers are parsed for Situation, Task, Action, and Result framing alongside quantifiable metrics (e.g., percentage improvements, scale numbers).
* **Comprehensive Multi-Dimensional Scoring:** Combines Clarity (word count ratio), Structure (STAR compliance), Relevance (keyword alignment), and Delivery (filler penalty).
* **Vector Scorecard & PDF Export:** Generates downloadable, high-resolution diagnostic PDF scorecards with competency radar charts, question-by-question breakdown, and study remediation items.
* **7-Day Dynamic Recovery Roadmap:** Automatically synthesizes a 7-day retake roadmap with curated study topics and drills if a candidate fails an interview round.

#### Module 5: Institutional Administration, Placement Drives & NIRF Auditing
* **Placement Drives Portal:** Placement Officers publish company drives with job descriptions, minimum CGPA cutoffs, eligible branches, and registration deadlines.
* **Student Applications & Verified Offers:** Students apply to eligible drives; Placement Officers verify received job offers with CTC LPA packages and proof attachments.
* **NIRF / AICTE Placement Auditing:** Generates live NIRF statistical metrics (Graduating Intake, Total Verified Placed, Placement Percentage, Median CTC, Highest Package, Department-wise performance) calculated dynamically from real database records with 1-click CSV export.
* **DevOps & Containerized Deployment:** Production Docker Compose orchestration with automated health checks, graceful shutdown, and reverse proxy routing.
