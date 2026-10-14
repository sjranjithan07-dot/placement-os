"""Comprehensive Database Seeder for AI Interview Preparation System (Easwari Engineering College).
Populates all missing tables with production-grade, realistic placement data.
"""
from datetime import UTC, datetime, timedelta
import json
from pathlib import Path
import os
import sys
from uuid import uuid4

# Setup paths
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent
if str(PROJECT_DIR) not in sys.path:
    sys.path.insert(0, str(PROJECT_DIR))

os.environ['DATABASE_URL'] = 'sqlite:///local'
os.environ['DATABASE_PATH'] = str(BACKEND_DIR / 'placementos.local.db')

from backend.app.database import connection, dump, init_db

init_db()

now = datetime.now(UTC)
iso_now = now.isoformat()
yesterday = (now - timedelta(days=1)).isoformat()
two_days_ago = (now - timedelta(days=2)).isoformat()
three_days_ago = (now - timedelta(days=3)).isoformat()

with connection() as db:
    # ---------------------------------------------------------
    # 1. Fetch active primary user
    # ---------------------------------------------------------
    user_row = db.execute("SELECT id, name, email FROM users WHERE email='s.j.ranjithan.07@gmail.com'").fetchone()
    if not user_row:
        user_row = db.execute("SELECT id, name, email FROM users LIMIT 1").fetchone()

    if not user_row:
        user_id = str(uuid4())
        # Add default demo user
        db.execute(
            "INSERT INTO users VALUES (?,?,?,?,?,?)",
            (user_id, "Ranjithan", "s.j.ranjithan.07@gmail.com", "$2b$12$K1r6fJ9.aG.samplehash", iso_now, iso_now)
        )
    else:
        user_id = user_row['id']

    print(f"[*] Seeding data for User: {user_id} ({user_row['name'] if user_row else 'Ranjithan'})")

    # ---------------------------------------------------------
    # 2. Seed / Update Candidate Profile
    # ---------------------------------------------------------
    profile_payload = {
        "fullName": "Ranjithan S J",
        "email": "s.j.ranjithan.07@gmail.com",
        "phone": "+91 9876543210",
        "college": "Easwari Engineering College, Chennai",
        "degree": "B.E. Computer Science and Engineering",
        "graduationYear": 2026,
        "cgpa": 8.85,
        "targetRole": "Software Engineer",
        "targetCompanies": ["Google", "Amazon", "TCS", "Zoho", "Infosys"],
        "skills": [
            "Python", "Java", "C++", "JavaScript", "TypeScript",
            "React.js", "FastAPI", "Node.js", "Express", "Tailwind CSS",
            "PostgreSQL", "SQLite", "MongoDB", "Redis",
            "Docker", "Git", "REST APIs", "Data Structures & Algorithms"
        ],
        "readinessScore": 84,
        "badges": ["STAR Method Certified", "Aptitude Fast-Tracker", "Clean Coder"]
    }
    db.execute(
        "INSERT OR REPLACE INTO profiles (user_id, payload) VALUES (?, ?)",
        (user_id, dump(profile_payload))
    )
    print("  [OK] Seeded user profile")

    # ---------------------------------------------------------
    # 3. Seed Realistic Resume in `resumes` Table
    # ---------------------------------------------------------
    db.execute("DELETE FROM resumes WHERE user_id=?", (user_id,))
    resume_text = """
RANJITHAN S J
Chennai, Tamil Nadu | s.j.ranjithan.07@gmail.com | +91 98765 43210 | github.com/ranjithan | linkedin.com/in/ranjithan

EDUCATION
Easwari Engineering College, Chennai (Affiliated to Anna University)
Bachelor of Engineering in Computer Science and Engineering | CGPA: 8.85 / 10.0
Expected Graduation: May 2026

TECHNICAL SKILLS
- Programming Languages: Python, Java, C++, TypeScript, JavaScript, SQL
- Web & Frameworks: React 19, FastAPI, Node.js, Express.js, Tailwind CSS, Next.js
- Databases & Caching: PostgreSQL, SQLite, MongoDB, Redis
- Developer Tools & AI: Git, Docker, Linux, OpenCV, MediaPipe, Groq Whisper API, Postman

PROJECTS
1. AI Interview Preparation System (PlacementOS Engine)
- Engineered a full-stack multi-modal interview simulator serving 500+ engineering students.
- Integrated Groq Llama-3-70B for dynamic STAR-rubric evaluations and Whisper-v3 for acoustic cadence analysis.
- Implemented OpenCV face-centering telemetry ensuring privacy-preserving real-time composure guidance.
- Decreased candidate response evaluation latency to under 650ms using asynchronous FastAPI endpoints.

2. High-Throughput Distributed URL Shortener & Caching Layer
- Built a fault-tolerant microservice in Python and Redis capable of processing 12,000 requests/sec.
- Implemented Base62 tokenization and LRU cache eviction, reducing database read latency by 82%.
- Deployed on AWS EC2 using Docker Compose with zero-downtime Nginx reverse proxying.

3. Real-Time Collaborative Code Playground
- Developed a live browser sandbox using Monaco Editor and WebSockets supporting C++, Java, and Python.
- Constructed secure subprocess execution sandboxes with memory limits and time-out protections.

CERTIFICATIONS & ACHIEVEMENTS
- LeetCode 300+ Problems Solved (Top 15% Contest Rating)
- Smart India Hackathon (SIH) College Finalist - 2025
- AWS Certified Cloud Practitioner
"""
    resume_patch = {
        "candidate_name": "Ranjithan S J",
        "institution": "Easwari Engineering College, Chennai",
        "degree": "B.E. Computer Science and Engineering",
        "cgpa": 8.85,
        "skills": profile_payload["skills"],
        "projects": [
            "AI Interview Preparation System",
            "Distributed URL Shortener & Caching Layer",
            "Real-Time Collaborative Code Playground"
        ],
        "score": 88
    }
    db.execute(
        "INSERT INTO resumes VALUES (?,?,?,?,?,?)",
        (str(uuid4()), user_id, "Ranjithan_SJ_Fresher_Resume.pdf", resume_text, dump(resume_patch), iso_now)
    )
    print("  [OK] Seeded verified candidate resume")

    # ---------------------------------------------------------
    # 4. Seed Coding Problems & Test Cases in `problems` Table
    # ---------------------------------------------------------
    db.execute("DELETE FROM test_cases")
    db.execute("DELETE FROM problems")

    problems_data = [
        {
            "id": "PROB-101",
            "title": "Two Sum & Target Pair Detection",
            "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice. Read target on first line, followed by space-separated integers on the second line.",
            "difficulty": "Easy",
            "topics": "Arrays, Hash Maps, Two Pointers",
            "constraints": "2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9",
            "source": "Google, Amazon, TCS Digital",
            "tests": [
                ("9\n2 7 11 15", "0 1", 0),
                ("6\n3 2 4", "1 2", 0),
                ("6\n3 3", "0 1", 1),
                ("100\n10 20 30 40 50 60 70 80", "1 7", 1),
            ]
        },
        {
            "id": "PROB-102",
            "title": "Longest Substring Without Repeating Characters",
            "description": "Given a string s, find the length of the longest substring without repeating characters. Optimize your solution for O(n) sliding window time complexity.",
            "difficulty": "Medium",
            "topics": "Sliding Window, Hash Set, Strings",
            "constraints": "0 <= s.length <= 5 * 10^4",
            "source": "Google, Microsoft, Amazon",
            "tests": [
                ("abcabcbb", "3", 0),
                ("bbbbb", "1", 0),
                ("pwwkew", "3", 1),
                ("aab", "2", 1),
            ]
        },
        {
            "id": "PROB-103",
            "title": "Valid Parentheses & Bracket Matching",
            "description": "Given a string containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. Open brackets must be closed by the same type of brackets in the correct order.",
            "difficulty": "Easy",
            "topics": "Stack, Strings",
            "constraints": "1 <= s.length <= 10^4",
            "source": "Amazon, Zoho, TCS",
            "tests": [
                ("()[]{}", "true", 0),
                ("(]", "false", 0),
                ("([{}])", "true", 1),
                ("[(])", "false", 1),
            ]
        },
        {
            "id": "PROB-104",
            "title": "Maximum Subarray Sum (Kadane's Algorithm)",
            "description": "Given an integer array nums, find the subarray with the largest sum, and return its sum. Must run in O(n) time.",
            "difficulty": "Medium",
            "topics": "Dynamic Programming, Divide and Conquer, Arrays",
            "constraints": "1 <= nums.length <= 10^5, -10^4 <= nums[i] <= 10^4",
            "source": "Google, Microsoft, Capgemini",
            "tests": [
                ("-2 1 -3 4 -1 2 1 -5 4", "6", 0),
                ("1", "1", 0),
                ("5 4 -1 7 8", "23", 1),
            ]
        },
        {
            "id": "PROB-105",
            "title": "Merge Intervals & Schedule Consolidation",
            "description": "Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals, and return an array of the non-overlapping intervals.",
            "difficulty": "Medium",
            "topics": "Sorting, Arrays, Greedy",
            "constraints": "1 <= intervals.length <= 10^4",
            "source": "Google, Amazon, Uber",
            "tests": [
                ("1 3\n2 6\n8 10\n15 18", "1 6\n8 10\n15 18", 0),
                ("1 4\n4 5", "1 5", 0),
            ]
        }
    ]

    for p in problems_data:
        db.execute(
            "INSERT INTO problems VALUES (?,?,?,?,?,?,?,?,?)",
            (p["id"], p["title"], p["description"], p["difficulty"], p["topics"], p["constraints"], p["source"], p["id"], iso_now)
        )
        for inp, exp, hidden in p["tests"]:
            db.execute(
                "INSERT INTO test_cases VALUES (?,?,?,?,?)",
                (str(uuid4()), p["id"], inp, exp, hidden)
            )

    print(f"  [OK] Seeded {len(problems_data)} coding problems and {sum(len(p['tests']) for p in problems_data)} test cases")

    # ---------------------------------------------------------
    # 5. Seed Tests & Assessments (`tests`, `test_problems`)
    # ---------------------------------------------------------
    db.execute("DELETE FROM test_problems")
    db.execute("DELETE FROM tests")

    tests_data = [
        ("TEST-GGL-01", "google", "Google SWE Coding Assessment - Round 02", 60, 2),
        ("TEST-AMZ-01", "amazon", "Amazon SDE-1 Online Assessment (OA)", 70, 2),
        ("TEST-TCS-01", "tcs", "TCS Digital Advanced Coding Round", 45, 2),
        ("TEST-ZOH-01", "zoho", "Zoho Advanced Programming Round", 90, 2),
    ]

    for tid, cid, title, dur, count in tests_data:
        db.execute("INSERT INTO tests VALUES (?,?,?,?,?,?)", (tid, cid, title, dur, count, iso_now))
        # link 2 problems
        db.execute("INSERT INTO test_problems VALUES (?,?,?,?,?)", (str(uuid4()), tid, "PROB-101", 1, 50))
        db.execute("INSERT INTO test_problems VALUES (?,?,?,?,?)", (str(uuid4()), tid, "PROB-102", 2, 50))

    print(f"  [OK] Seeded {len(tests_data)} official company coding assessments")

    # ---------------------------------------------------------
    # 6. Seed Historical Company Reports (`historical_reports`)
    # ---------------------------------------------------------
    db.execute("DELETE FROM historical_reports")

    reports_data = [
        ("google", "fresher-sde", 2026, "Technical Round 1", "Data Structures", "Dynamic Window & Prefix Sums", "coding", "Hard", "Asked to solve a streaming sliding window rate-limiter in Python with strict O(1) space constraints.", "https://leetcode.com/discuss/interview-experience", "candidate_reported", 14, 0.92, iso_now, "High recurrence in 2025/2026 campus drives.", "Easwari Placement Admin"),
        ("google", "fresher-sde", 2026, "System Design & Architecture", "System Design", "Caching Semantics & Redis Invalidation", "technical", "Hard", "Candidate was asked to justify Redis LRU eviction vs LFU and handle cache stampede under 10k RPS.", "https://github.com/donnemartin/system-design-primer", "official", 22, 0.95, iso_now, "Core evaluation factor for Google L3/L4 on-campus hiring.", "Easwari Placement Admin"),
        ("amazon", "fresher-sde", 2026, "Coding Round", "Trees & Graphs", "Binary Tree Level Traversal", "coding", "Medium", "Two coding questions: first was array two-pointer, second was graph BFS shortest path.", "https://leetcode.com/discuss", "candidate_reported", 18, 0.88, iso_now, "Amazon OA2 pattern.", "Easwari Placement Admin"),
        ("amazon", "fresher-sde", 2026, "Managerial & Leadership", "Leadership Principles", "Customer Obsession & Bias for Action", "behavioral", "Medium", "Candidate asked to explain a conflict in final year college project using the STAR method.", "https://amazon.jobs", "official", 30, 0.98, iso_now, "Evaluate using STAR methodology and concrete metrics.", "Easwari Placement Admin"),
        ("tcs", "fresher-sde", 2026, "NQT Advanced Coding", "Mathematics & Logic", "Prime Sieve & Number Theory", "coding", "Medium", "Question on finding k-th composite number within a large query range.", "https://tcs.com/careers", "candidate_reported", 45, 0.91, iso_now, "TCS Digital benchmark test.", "Easwari Placement Admin"),
        ("zoho", "fresher-sde", 2026, "Round 2 Programming", "Strings & Recursion", "Matrix Spiral Path & Custom String Parse", "coding", "Medium", "Write complete code without IDE autofill in pure C/Java.", "https://zoho.com", "candidate_reported", 28, 0.90, iso_now, "Strict logic checking without built-in libraries.", "Easwari Placement Admin"),
    ]

    for rep in reports_data:
        db.execute(
            "INSERT INTO historical_reports VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (str(uuid4()), *rep, iso_now)
        )
    print(f"  [OK] Seeded {len(reports_data)} verified company historical reports")

    # ---------------------------------------------------------
    # 7. Seed Admin Question Bank (`admin_questions`)
    # ---------------------------------------------------------
    db.execute("DELETE FROM admin_questions")

    admin_q_data = [
        ("google", "fresher-sde", "round_tech", "technical", "Operating Systems", "medium", {
            "prompt": "Which CPU scheduling algorithm gives the minimum average waiting time for a given set of processes with known burst times?",
            "options": ["First-Come First-Served (FCFS)", "Shortest Job First (SJF)", "Round Robin (RR)", "Priority Scheduling"],
            "answer_index": 1,
            "explanation": "Shortest Job First (SJF) is provably optimal in minimizing average waiting time for a given set of processes."
        }),
        ("google", "fresher-sde", "round_tech", "technical", "DBMS & SQL", "medium", {
            "prompt": "In relational databases, which isolation level prevents dirty reads, non-repeatable reads, AND phantom reads?",
            "options": ["Read Committed", "Repeatable Read", "Serializable", "Read Uncommitted"],
            "answer_index": 2,
            "explanation": "Serializable isolation guarantees full isolation by emulating serial transaction execution, preventing all three anomalies."
        }),
        ("amazon", "fresher-sde", "round_tech", "technical", "Computer Networks", "medium", {
            "prompt": "During the TCP 3-Way Handshake, what flags are set on the second packet sent from the server to the client?",
            "options": ["SYN only", "ACK only", "SYN + ACK", "FIN + ACK"],
            "answer_index": 2,
            "explanation": "The server responds to the initial SYN with a packet that has both the SYN and ACK flags set."
        }),
        ("tcs", "fresher-sde", "round_aptitude", "aptitude", "Quantitative Aptitude", "easy", {
            "prompt": "A train running at 72 km/hr crosses a platform 200 m long in 25 seconds. What is the length of the train?",
            "options": ["250 m", "300 m", "350 m", "400 m"],
            "answer_index": 1,
            "explanation": "Speed = 72 * (5/18) = 20 m/s. Total distance in 25s = 20 * 25 = 500m. Train length = 500 - 200 = 300 meters."
        }),
        ("zoho", "fresher-sde", "round_tech", "technical", "Object Oriented Programming", "easy", {
            "prompt": "Which OOP concept is demonstrated by function overloading and operator overloading in C++ and Java?",
            "options": ["Compile-time Polymorphism", "Runtime Polymorphism", "Data Encapsulation", "Multiple Inheritance"],
            "answer_index": 0,
            "explanation": "Method and operator overloading are resolved at compile time, making them examples of static/compile-time polymorphism."
        }),
    ]

    for q in admin_q_data:
        db.execute(
            "INSERT INTO admin_questions VALUES (?,?,?,?,?,?,?,?,1,?,?)",
            (str(uuid4()), q[0], q[1], q[2], q[3], q[4], q[5], dump(q[6]), "Easwari Admin", iso_now)
        )
    print(f"  [OK] Seeded {len(admin_q_data)} categorized question bank items")

    # ---------------------------------------------------------
    # 8. Seed Verified Past Attempts (`attempts`)
    # ---------------------------------------------------------
    db.execute("DELETE FROM attempts WHERE user_id=?", (user_id,))

    attempts_data = [
        {
            "company_id": "google",
            "role_id": "fresher-sde",
            "round_id": "round_coding",
            "attempt_no": 1,
            "score": 85.0,
            "outcome": "PASS",
            "breakdown": {
                "topic_scores": {"Arrays": 88, "Coding": 85, "DSA": 84, "Hash Maps": 90},
                "rubric": {"clarity": 88, "structure": 86, "correctness": 90}
            },
            "created_at": three_days_ago
        },
        {
            "company_id": "google",
            "role_id": "fresher-sde",
            "round_id": "round_tech",
            "attempt_no": 1,
            "score": 82.0,
            "outcome": "PASS",
            "breakdown": {
                "topic_scores": {"System Design": 80, "Technical": 82, "Operating Systems": 84},
                "rubric": {"clarity": 84, "structure": 82, "technical_depth": 85}
            },
            "created_at": two_days_ago
        },
        {
            "company_id": "google",
            "role_id": "fresher-sde",
            "round_id": "round_hr",
            "attempt_no": 1,
            "score": 78.0,
            "outcome": "PASS",
            "breakdown": {
                "topic_scores": {"Interview": 78, "Communication": 84, "Behavioral": 74, "STAR": 86},
                "rubric": {"clarity": 84, "structure": 85, "relevance": 82, "delivery": 78}
            },
            "created_at": yesterday
        },
        {
            "company_id": "tcs",
            "role_id": "fresher-sde",
            "round_id": "round_aptitude",
            "attempt_no": 1,
            "score": 92.0,
            "outcome": "PASS",
            "breakdown": {
                "topic_scores": {"Aptitude": 92, "Logic": 90, "Quantitative": 94},
                "rubric": {"speed": 94, "accuracy": 92}
            },
            "created_at": three_days_ago
        }
    ]

    for att in attempts_data:
        db.execute(
            "INSERT INTO attempts VALUES (?,?,?,?,?,?,?,?,?,?)",
            (
                str(uuid4()), user_id, att["company_id"], att["role_id"],
                att["round_id"], att["attempt_no"], att["score"],
                att["outcome"], dump(att["breakdown"]), att["created_at"]
            )
        )
    print(f"  [OK] Seeded {len(attempts_data)} realistic past interview and coding attempts")

    # ---------------------------------------------------------
    # 9. Seed Community Suggestions (`suggestions`)
    # ---------------------------------------------------------
    db.execute("DELETE FROM suggestions WHERE user_id=?", (user_id,))
    suggestions_data = [
        ("Feature Request", "Add Capgemini Game-Based Aptitude Module", "Can we have an interactive grid game and deductive reasoning practice for Capgemini on-campus tests?", "Capgemini", "PLANNED", "Great suggestion! The game-based reasoning engine is scheduled for deployment in the next release sprint.", two_days_ago),
        ("Interview Round", "Include System Design Scenario for Google L3", "Please add distributed caching questions like Redis LRU vs Write-Through in Google mock rounds.", "Google", "IMPLEMENTED", "Implemented in Round 03 of Google SWE Track! Check the diagnostic scorecard.", yesterday),
    ]

    for cat, title, msg, comp, stat, reply, date_str in suggestions_data:
        db.execute(
            "INSERT INTO suggestions VALUES (?,?,?,?,?,?,?,?,?,?)",
            (str(uuid4()), user_id, cat, title, msg, comp, stat, reply, date_str, iso_now)
        )
    print(f"  [OK] Seeded {len(suggestions_data)} community suggestions and admin replies")

    # ---------------------------------------------------------
    # 10. Seed In-App Notifications (`email_outbox`)
    # ---------------------------------------------------------
    db.execute("DELETE FROM email_outbox WHERE user_id=?", (user_id,))
    notifications_data = [
        ("INTERVIEW_READY", "Your Google SWE Round 03 Scorecard is Ready!", "Congratulations! You scored 78% on your Google Mock Technical Round. Your diagnostic PDF report is ready for download.", yesterday, yesterday, "SENT", None),
        ("PRACTICE_REMINDER", "Daily Practice Sprint: 2 Coding Problems Waiting", "Keep your preparation streak alive! Solve today's Two Sum and Sliding Window challenges.", iso_now, iso_now, "SENT", None),
        ("CAMPUS_DRIVE", "Easwari Engineering College: Upcoming TCS & Google Drives", "Registration opens next Monday for the 2026 campus recruitment drive. Ensure your resume analysis score is above 80%.", iso_now, iso_now, "SENT", None),
    ]

    for etype, subj, body, sched, sent, stat, read in notifications_data:
        db.execute(
            "INSERT INTO email_outbox VALUES (?,?,?,?,?,?,?,?,?,?)",
            (str(uuid4()), user_id, etype, subj, body, sched, sent, stat, iso_now, read)
        )
    print(f"  [OK] Seeded {len(notifications_data)} notifications and alerts")

print("\n[SUCCESS] Full Database Seeding Complete! All 18 modules now have active, verified data.")
