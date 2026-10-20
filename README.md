# 🚀 PlacementOS (AI Interview Preparation System)

> **Evidence-aware, multi-modal career intelligence & campus placement operating system.**  
> Built for students, placement cells, and engineering institutions.

[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11%20%7C%203.12-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![Docker](https://img.shields.io/badge/Docker-Sandbox-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

## 💡 Executive Summary

**PlacementOS** solves the core friction in collegiate placements: **fragmented preparation and zero real-time diagnostic feedback**. 

Instead of candidates memorizing static question banks across scattered portals with no connection to their actual resumes, PlacementOS provides a unified, AI-orchestrated pipeline:
1. **Resume-Grounded Questions**: Extracts candidate tech stacks and projects via AST text parsing to generate contextual follow-ups instead of generic questions.
2. **Multi-Modal Diagnostic Feedback**: Delivers live speech analytics (Words Per Minute cadence, filler-word counters) and privacy-first OpenCV camera centering feedback during interviews.
3. **Fail-Closed Secure Code Execution**: Isolated Monaco coding workspace executing untrusted code strictly inside ephemeral, sandboxed Docker containers.
4. **Institutional Readiness Hub**: Gives Placement Officers, HODs, and faculty coordinators real-time cohort readiness telemetry, batch benchmarking, and NAAC/NBA audit trails.

---

## 🏛️ System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                   CLIENT LAYER (React 19 + TypeScript + Vite)           │
│  Zustand Store  │  Recharts Visualizations  │  Monaco Editor  │  jsPDF │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTPS + Bearer JWT
┌───────────────────────────────────▼────────────────────────────────────┐
│                    API GATEWAY (FastAPI / Uvicorn ASGI)                │
│  RBAC Security  │  Audit Logger  │  CORS / Rate Limiter  │ Pydantic V2 │
└──────┬────────────────────┬────────────────────┬─────────────────┬─────┘
       │                    │                    │                 │
┌──────▼──────┐      ┌──────▼──────┐      ┌──────▼──────┐   ┌──────▼──────┐
│  AI Engine  │      │  Audio/STT  │      │ Vision/CV   │   │ Docker Code │
│ Groq Llama3 │      │ Groq Whisper│      │ OpenCV /    │   │ Sandbox     │
│ Gemini 2.0  │      │ large-v3-t  │      │ MediaPipe   │   │ (--net=none)│
└─────────────┘      └─────────────┘      └─────────────┘   └─────────────┘
       │                    │                    │                 │
       └────────────────────┴──────────┬─────────┴─────────────────┘
                                       ▼
                       ┌────────────────────────────────┐
                       │  DATA LAYER (SQLAlchemy ORM)   │
                       │    PostgreSQL / SQLite Engine  │
                       └────────────────────────────────┘
```

---

## ⚡ Core Feature Matrix

| Domain | Key Capabilities | Underlying Tech |
| :--- | :--- | :--- |
| **Resume Intelligence** | PDF ingestion, AST skill extraction, target role skill-gap analysis, tailored question seeding | `pypdf`, Regex Tokenizer, Llama-3 |
| **AI Mock Interview** | Multi-round simulations (Technical, Managerial, HR) with adaptive follow-ups in voice or text | Groq Llama 3, Gemini 2.0 Flash |
| **Speech Analytics** | Real-time speech-to-text, cadence calculation (130–160 WPM), filler word clustering (`um`, `basically`) | Groq Whisper `large-v3-turbo` |
| **Vision & Composure** | Opt-in camera check, face detection & eye-level centering (100% transient, zero disk storage) | OpenCV Haar Cascades, MediaPipe |
| **Answer Evaluation** | Automated scoring on the **STAR** (Situation, Task, Action, Result) methodology and technical depth | Llama 3 Prompts, Rubric Scoring |
| **Coding Sandbox** | Embedded Monaco IDE (Python, Java, C++, JS) executing code in ephemeral Docker sandbox containers | Monaco Editor, Docker SDK |
| **Aptitude & Core CS** | Timed Quant, Logical, Verbal tests + OS, DBMS, Networks, OOP drills with speed-accuracy curves | Custom Question Engine |
| **Diagnostic Reports** | Downloadable, vector-rendered PDF reports with radar charts, mistake timelines, and study action items | `jsPDF`, `html2canvas`, Recharts |
| **Admin Hub** | Cohort readiness telemetry, student directory with mentorship messaging, question curation, audit logs | FastAPI RBAC, AdminLayout |

---

## 🔒 Security & Privacy Architecture

* **Zero-Trust RBAC**: All administrative endpoints (`/api/admin/*`) enforce cryptographic JWT verification; only verified institutional emails matching admin roles receive access.
* **Institutional Audit Trail**: Every privilege modification, question update, or student status change is immutably logged with admin ID, timestamp, and action description.
* **Fail-Closed Code Execution Sandbox**:
  * Runs inside ephemeral Docker containers (`--network none`, `--memory 128m`, `--cpus 0.5`, `--pids-limit 64`, `--read-only`, `--tmpfs /tmp`).
  * If Docker is unavailable, the runner **fails closed** (`SANDBOX_UNAVAILABLE`), preventing any untrusted code execution on the host system.
* **Transient Multi-Modal Privacy**: Webcam and microphone streams are evaluated exclusively in memory or client-side; zero audio or video is stored on disk or databases.
* **Backend Secret Isolation**: API keys (`GROQ_API_KEY`, `GEMINI_API_KEY`) remain strictly isolated on the backend server and are masked in all client responses.

---

## ⏱️ 5-Minute Evaluation / Demo Flow

1. **Resume Ingestion (`/app/resume`)**: Upload student PDF → view instant skill extraction and missing competencies for Cisco/Google.
2. **AI Mock Interview (`/app/interview`)**: 60-second voice response → observe real-time WPM pacing (130-160 WPM), filler-word counter, and STAR evaluation.
3. **Monaco Coding Workspace (`/app/coding`)**: Solve an algorithmic problem → execute in isolated Docker sandbox with stdout/test cases.
4. **PDF Scorecard (`/app/interview/results`)**: Generate branded diagnostic PDF with radar competency chart and remediation checklist.
5. **Admin Portal (`/app/admin`)**: View batch-level placement readiness index, student directory, and NAAC/NBA audit trail.

---

## 🛠️ Local Development & Quickstart

### Prerequisites
* **Node.js**: `20+` or `22+`
* **Python**: `3.11+` or `3.12+`
* **Docker**: Recommended for code sandbox execution

### 1. Installation
```bash
# Clone the repository
git clone https://github.com/sjranjithan07/placementos.git
cd placementos

# Install Frontend dependencies
npm install

# Install Backend dependencies
python -m pip install -r backend/requirements.txt
```

### 2. Environment Setup
Create a `.env` file in the root or `backend/` directory:
```env
APP_SECRET=your_super_secret_jwt_key
GROQ_API_KEY=gsk_your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
ADMIN_EMAILS=admin@easwari.ac.in,placement@institution.edu
```

### 3. Launching Services
```bash
# Terminal 1: Backend API (FastAPI @ http://127.0.0.1:8000)
npm run server:local

# Terminal 2: Frontend Web App (Vite @ http://127.0.0.1:5173)
npm run dev:local
```

---

## 🧪 Quality Assurance & CI Testing

PlacementOS enforces continuous integration and strict compilation checks:

```bash
# Type-check TypeScript codebase
npx tsc -b

# Fast linter pass
npm run lint

# Production bundle build
npm run build

# Backend unit & security regression tests
python -m unittest discover backend/tests
```

---

## 👥 Academic & Institutional Context

* **Institution**: **Easwari Engineering College, Chennai** (Autonomous, Affiliated to Anna University)
* **Academic Year**: 2026 – 2027
* **License**: MIT
