"""AI-Powered 7-Day Placement Recovery & Multi-Company Preparation Roadmap Service.
Tagline: Fail. Learn. Improve. Prepare. Attempt Again.
"""
from datetime import UTC, datetime, timedelta
import json
from uuid import uuid4
from ..database import connection, dump, load
from ..services.email_outbox import queue_email

DEFAULT_COMPANIES = [
    {'id': 'tcs', 'name': 'TCS', 'tier': 'Tier-3', 'role': 'Software Engineer'},
    {'id': 'infosys', 'name': 'Infosys', 'tier': 'Tier-3', 'role': 'Software Developer'},
    {'id': 'accenture', 'name': 'Accenture', 'tier': 'Tier-3', 'role': 'Application Developer'},
    {'id': 'cognizant', 'name': 'Cognizant', 'tier': 'Tier-3', 'role': 'Programmer Analyst'},
    {'id': 'wipro', 'name': 'Wipro', 'tier': 'Tier-3', 'role': 'Project Engineer'},
    {'id': 'capgemini', 'name': 'Capgemini', 'tier': 'Tier-3', 'role': 'Analyst / Senior Analyst'},
    {'id': 'zoho', 'name': 'Zoho', 'tier': 'Tier-2', 'role': 'Software Developer'},
    {'id': 'hcl', 'name': 'HCLTech', 'tier': 'Tier-3', 'role': 'Software Engineer'},
    {'id': 'amazon', 'name': 'Amazon', 'tier': 'Tier-1', 'role': 'SDE-1'},
]

COMPANY_PRACTICE_SPECS = {
    'tcs': {
        'title': 'TCS NQT Specialized Practice Set',
        'focus': 'Numerical Ability, Advanced Quantitative Logic, and Core C/Java/Python Automata',
        'pattern': 'TCS NQT Cognitive + Technical Foundation',
        'topics': ['Numerical Speed Math', 'Data Interpretation', 'Basic Coding Drill'],
    },
    'infosys': {
        'title': 'Infosys Specialist Programmer & DSE Set',
        'focus': 'Pseudocode Tracing, Greedy Algorithms, and Core OOP Architecture',
        'pattern': 'HackWithInfy & On-Campus Online Test',
        'topics': ['Pseudocode Interpretation', 'Greedy Techniques', 'Core Java OOP'],
    },
    'accenture': {
        'title': 'Accenture Cognitive & Automata Practice Set',
        'focus': 'Abstract Reasoning, Critical Thinking, Cloud Concepts, and Automata Fix',
        'pattern': 'Accenture Cognitive Assessment',
        'topics': ['Abstract Reasoning', 'Cloud & Networking Basics', 'Code Debugging'],
    },
    'cognizant': {
        'title': 'Cognizant GenC Elevate Practice Set',
        'focus': 'AMCAT Quantitative Aptitude, Logical Deduction, and Basic SQL',
        'pattern': 'GenC AMCAT Diagnostic Format',
        'topics': ['AMCAT Quant Tricks', 'Logical Deduction', 'SQL Joins & Queries'],
    },
    'wipro': {
        'title': 'Wipro NLTH Placement Practice Set',
        'focus': 'Verbal Ability, Logical Reasoning, and Fundamentals of Programming',
        'pattern': 'Wipro Elite National Talent Hunt',
        'topics': ['Verbal Comprehension', 'Sentence Correction', 'Array Coding'],
    },
    'capgemini': {
        'title': 'Capgemini CRT Assessment Practice Set',
        'focus': 'Game-based Aptitude, Pseudocode Analysis, and Behavioral Competency',
        'pattern': 'Capgemini CRT Pattern',
        'topics': ['Game-based Logic', 'Pseudocode Tracing', 'Behavioral Alignment'],
    },
    'zoho': {
        'title': 'Zoho Problem Solving & Coding Set',
        'focus': 'No built-in library coding, Matrix manipulation, String algorithms',
        'pattern': 'Zoho Round 1 & 2 Coding Loop',
        'topics': ['Pointers & Recursion', 'Matrix Operations', 'String Parsing'],
    },
    'hcl': {
        'title': 'HCLTech TechBee Technical Practice Set',
        'focus': 'Quantitative Maths, Networking Basics, and Database Queries',
        'pattern': 'HCL Technical Assessment',
        'topics': ['Networking Protocols', 'OS Concepts', 'Arithmetic Shortcuts'],
    },
    'amazon': {
        'title': 'Amazon SDE-1 Assessment Practice Set',
        'focus': 'Hash Maps, Priority Queues, Two Pointers, and 16 Leadership Principles',
        'pattern': 'Amazon Online Assessment (OA)',
        'topics': ['Hash Maps', 'Sliding Window', 'Customer Obsession STAR Scenarios'],
    },
}

def get_company_meta(cid: str) -> dict:
    cid_clean = cid.lower().replace(' ', '_').replace('-', '_')
    for c in DEFAULT_COMPANIES:
        if c['id'] == cid_clean or c['name'].lower() == cid.lower():
            return c
    return {'id': cid_clean, 'name': cid.title(), 'tier': 'Tier-2', 'role': 'Software Developer'}

def generate_multi_company_recovery_plan(
    user_id: str,
    user_name: str,
    user_email: str,
    selected_companies: list[str],
    target_role: str,
    assessment_score: float,
    topic_scores: dict[str, float]
) -> dict:
    """Generate the complete 4-part multi-company 7-day recovery roadmap.
    Part A: Common Placement Preparation
    Part B: Company-Specific Preparation
    Part C: Weak-Area Recovery
    Part D: Next Assessment Preparation
    """
    now = datetime.now(UTC)
    start_date = now.date().isoformat()
    assessment_date = (now.date() + timedelta(days=7)).isoformat()
    reminder_date = (now.date() + timedelta(days=6)).isoformat()

    # Normalize companies (minimum fallback to TCS, Infosys, Accenture, Cognizant if none provided)
    clean_companies = [c.strip() for c in selected_companies if c.strip()]
    if not clean_companies:
        clean_companies = ['tcs', 'infosys', 'accenture', 'cognizant']

    # Classify topics into weak (< 60%), moderate (60-74%), strong (>= 75%)
    analyzed_topics = []
    weak_topics = []
    for topic, score in topic_scores.items():
        if score < 50:
            status = 'Weak Area'
            weak_topics.append(topic)
        elif score < 65:
            status = 'Needs Improvement'
            weak_topics.append(topic)
        elif score < 75:
            status = 'Moderate'
        else:
            status = 'Strong'
        analyzed_topics.append({
            'topic': topic,
            'score': round(score),
            'status': status,
        })

    if not weak_topics:
        weak_topics = ['Java Programming', 'Quantitative Aptitude', 'Logical Reasoning']

    # ─────────────────────────────────────────────────────────────
    # PART A: COMMON PLACEMENT PREPARATION (Shared core syllabus)
    # ─────────────────────────────────────────────────────────────
    part_a_common = {
        'title': 'Part A: Common Placement Preparation',
        'description': 'Universal core competencies shared across all your selected companies. Prepare once without repeating across companies.',
        'modules': [
            {
                'id': 'common-prog',
                'title': 'Programming Fundamentals & OOP',
                'concepts': ['Variables, Scope & Memory', 'OOP Principles (Encapsulation, Inheritance, Polymorphism)', 'Exception Handling'],
                'practice_questions': 25,
            },
            {
                'id': 'common-dsa',
                'title': 'Data Structures & Algorithms Basics',
                'concepts': ['Arrays & Strings', 'Hash Maps & Lookups', 'Two-Pointer Sliding Window', 'Basic Recursion'],
                'practice_questions': 20,
            },
            {
                'id': 'common-apt',
                'title': 'Quantitative Aptitude & Speed Math',
                'concepts': ['Percentages & Profit-Loss', 'Ratios & Proportions', 'Time, Speed & Distance', 'Averages & Mixtures'],
                'practice_questions': 30,
            },
            {
                'id': 'common-logic',
                'title': 'Logical Reasoning & Deduction',
                'concepts': ['Number & Letter Series', 'Syllogisms & Venn Diagrams', 'Blood Relations & Direction Sense', 'Data Sufficiency'],
                'practice_questions': 25,
            },
            {
                'id': 'common-cs',
                'title': 'Core Computer Science Essentials',
                'concepts': ['DBMS Fundamentals & SQL Joins', 'ACID Properties', 'OS Process & Memory Basics', 'Networking OSI Layers'],
                'practice_questions': 20,
            },
        ],
    }

    # ─────────────────────────────────────────────────────────────
    # PART B: COMPANY-SPECIFIC PREPARATION (Unique modules per company)
    # ─────────────────────────────────────────────────────────────
    company_modules = []
    for cid in clean_companies:
        cmeta = get_company_meta(cid)
        spec = COMPANY_PRACTICE_SPECS.get(cmeta['id'], {
            'title': f"{cmeta['name']} Targeted Practice Set",
            'focus': f"Specific assessment formats and test patterns for {cmeta['name']}",
            'pattern': f"{cmeta['name']} Hiring Assessment Loop",
            'topics': ['Role-specific Aptitude', 'Core Coding', 'Technical Concepts'],
        })
        company_modules.append({
            'company_id': cmeta['id'],
            'company_name': cmeta['name'],
            'tier': cmeta['tier'],
            'title': spec['title'],
            'focus': spec['focus'],
            'pattern': spec['pattern'],
            'topics': spec['topics'],
            'practice_route': f"/app/journey?company={cmeta['id']}",
        })

    part_b_company = {
        'title': 'Part B: Company-Specific Preparation',
        'description': f'Tailored practice modules for your {len(clean_companies)} selected companies based on verified recruitment patterns.',
        'companies': company_modules,
    }

    # ─────────────────────────────────────────────────────────────
    # PART C: WEAK-AREA RECOVERY (Direct remedies from test failure)
    # ─────────────────────────────────────────────────────────────
    weak_remedies = []
    for wt in weak_topics:
        if 'java' in wt.lower() or 'program' in wt.lower():
            weak_remedies.append({
                'topic': wt,
                'target': 'Master Core Syntax & OOP Mechanics',
                'remedy': 'Review variables, data types, loops, class hierarchy, method overriding, and solve 10 targeted drill problems.',
                'daily_allocation': 'Day 1 & Day 2 (60 mins/day)',
            })
        elif 'quant' in wt.lower() or 'aptitude' in wt.lower():
            weak_remedies.append({
                'topic': wt,
                'target': 'Formula Fluency & Calculation Speed',
                'remedy': 'Memorize shortcut techniques for percentages, ratios, and averages. Practice timed 1-minute questions.',
                'daily_allocation': 'Day 1 & Day 3 (45 mins/day)',
            })
        elif 'logic' in wt.lower() or 'reason' in wt.lower():
            weak_remedies.append({
                'topic': wt,
                'target': 'Pattern Identification & Fast Deduction',
                'remedy': 'Solve 15 sequence problems and conditional logic puzzles. Review incorrect reasoning steps.',
                'daily_allocation': 'Day 3 (45 mins/day)',
            })
        else:
            weak_remedies.append({
                'topic': wt,
                'target': f'Solidify {wt} Fundamentals',
                'remedy': f'Revise fundamental theory, complete 10 topic drills, and review step-by-step AI solution breakdowns.',
                'daily_allocation': 'Day 4 (45 mins/day)',
            })

    part_c_weak_areas = {
        'title': 'Part C: Weak-Area Recovery',
        'description': 'Targeted correction for the topics where you scored below qualifying benchmarks in your first-round assessment.',
        'remedies': weak_remedies,
    }

    # ─────────────────────────────────────────────────────────────
    # PART D: NEXT ASSESSMENT PREPARATION (Day 6 & Day 7 Sprint)
    # ─────────────────────────────────────────────────────────────
    part_d_next_assessment = {
        'title': 'Part D: Next Assessment Preparation',
        'description': 'Timed revision, checklist sign-off, automated email reminders, and final recovery mock test.',
        'scheduled_assessment_date': assessment_date,
        'reminder_date': reminder_date,
        'readiness_target_score': 75,
    }

    # ─────────────────────────────────────────────────────────────
    # 7-DAY DAILY PREPARATION TIMELINE
    # ─────────────────────────────────────────────────────────────
    days = [
        {
            'dayNumber': 1,
            'title': 'Day 1 — Identify & Fix Fundamentals',
            'goal': 'Understand the mistakes from the first assessment and stabilize baseline fundamentals.',
            'category': 'Fundamentals Recovery',
            'durationMinutes': 60,
            'status': 'active',
            'tasks': [
                {'id': 'd1-t1', 'title': 'Review the first-round assessment diagnostic report and error log', 'completed': False},
                {'id': 'd1-t2', 'title': 'Revise Java variables, data types, operators, loops, and conditional branching', 'completed': False},
                {'id': 'd1-t3', 'title': 'Solve 10 basic Java fundamentals programming questions', 'completed': False},
                {'id': 'd1-t4', 'title': 'Practice 10 Quantitative Aptitude questions (Percentages & Ratios)', 'completed': False},
                {'id': 'd1-t5', 'title': 'Review all incorrect answers with step-by-step AI explanations', 'completed': False},
            ],
            'checkpoint': 'Complete assigned tasks and take a 5-question fundamentals checkpoint quiz.',
            'checkpoint_completed': False,
        },
        {
            'dayNumber': 2,
            'title': 'Day 2 — Programming Fundamentals & OOP',
            'goal': 'Master Object-Oriented Programming concepts and basic algorithmic implementation.',
            'category': 'Programming',
            'durationMinutes': 75,
            'status': 'locked',
            'tasks': [
                {'id': 'd2-t1', 'title': 'Revise Core OOP concepts: Encapsulation, Classes, and Objects', 'completed': False},
                {'id': 'd2-t2', 'title': 'Practice Inheritance, Polymorphism (Overloading vs Overriding), and Abstract Classes', 'completed': False},
                {'id': 'd2-t3', 'title': 'Solve 10 programming syntax & logic debugging questions', 'completed': False},
                {'id': 'd2-t4', 'title': 'Practice 2 hands-on coding problems on array manipulation', 'completed': False},
                {'id': 'd2-t5', 'title': 'Complete the Day 2 Programming Knowledge Quiz', 'completed': False},
            ],
            'checkpoint': 'OOP concept mastery and error-free code execution checkpoint.',
            'checkpoint_completed': False,
        },
        {
            'dayNumber': 3,
            'title': 'Day 3 — Aptitude & Logical Reasoning',
            'goal': 'Improve calculation speed, analytical deduction, and timed test-taking ability.',
            'category': 'Aptitude & Logic',
            'durationMinutes': 60,
            'status': 'locked',
            'tasks': [
                {'id': 'd3-t1', 'title': 'Practice speed shortcuts for Percentages, Profit & Loss, and Ratios', 'completed': False},
                {'id': 'd3-t2', 'title': 'Solve 15 Number Series, Letter Series, and Coding-Decoding puzzles', 'completed': False},
                {'id': 'd3-t3', 'title': 'Practice Syllogisms, Blood Relations, and Direction Sense questions', 'completed': False},
                {'id': 'd3-t4', 'title': 'Attempt a 20-minute timed Aptitude & Reasoning drill', 'completed': False},
                {'id': 'd3-t5', 'title': 'Review incorrect answers and record recurring pattern shortcuts', 'completed': False},
            ],
            'checkpoint': 'Timed aptitude score >= 70% threshold.',
            'checkpoint_completed': False,
        },
        {
            'dayNumber': 4,
            'title': 'Day 4 — Technical Interview Preparation',
            'goal': 'Strengthen technical fundamentals and database concepts for your target role.',
            'category': 'Technical & CS Core',
            'durationMinutes': 70,
            'status': 'locked',
            'tasks': [
                {'id': 'd4-t1', 'title': 'Revise DBMS concepts: Joins, Normalization, Primary/Foreign Keys, and ACID properties', 'completed': False},
                {'id': 'd4-t2', 'title': 'Write and test 5 core SQL queries (INNER JOIN, GROUP BY, HAVING, Subqueries)', 'completed': False},
                {'id': 'd4-t3', 'title': 'Practice basic Data Structures & Algorithms: Strings, Hash Tables, and Two-Pointers', 'completed': False},
                {'id': 'd4-t4', 'title': 'Solve 2 coding questions based on anagrams and string frequency', 'completed': False},
                {'id': 'd4-t5', 'title': f'Practice top technical interview questions for {target_role} roles', 'completed': False},
            ],
            'checkpoint': 'SQL and DSA string coding validation.',
            'checkpoint_completed': False,
        },
        {
            'dayNumber': 5,
            'title': 'Day 5 — Company-Specific Practice',
            'goal': f'Prepare for your selected companies ({", ".join(c.upper() for c in clean_companies)}) without duplicate questions.',
            'category': 'Company Practice',
            'durationMinutes': 90,
            'status': 'locked',
            'tasks': [
                {'id': f'd5-t-{cid}', 'title': f'Complete the {get_company_meta(cid)["name"]}-specific practice set ({COMPANY_PRACTICE_SPECS.get(cid, {}).get("pattern", "Company Pattern")})', 'completed': False}
                for cid in clean_companies
            ] + [
                {'id': 'd5-t-synth', 'title': 'Identify repeated core patterns across the company practice sets', 'completed': False},
                {'id': 'd5-t-diff', 'title': 'Review specific company interview differences and marking schemes', 'completed': False},
            ],
            'checkpoint': 'Complete multi-company practice modules.',
            'checkpoint_completed': False,
        },
        {
            'dayNumber': 6,
            'title': 'Day 6 — Full Revision & Final Mock Assessment',
            'goal': 'Conduct full-scope revision, review mistakes, and check practice-readiness before the assessment.',
            'category': 'Revision & Checklist',
            'durationMinutes': 90,
            'status': 'locked',
            'tasks': [
                {'id': 'd6-t1', 'title': 'Revise all identified weak topics (Java, Quant, Logical)', 'completed': False},
                {'id': 'd6-t2', 'title': 'Review mistake journal and error traps from Days 1-5', 'completed': False},
                {'id': 'd6-t3', 'title': 'Attempt the full-length 45-minute practice diagnostic test', 'completed': False},
                {'id': 'd6-t4', 'title': 'Analyze the latest performance breakdown and accuracy rate', 'completed': False},
                {'id': 'd6-t5', 'title': 'Generate and sign off on your Final Revision Checklist', 'completed': False},
            ],
            'day6_result': {
                'status': 'Ready for scheduled practice assessment',
                'guidance': 'You have completed six days of structured placement preparation. Review your checklist and rest well before tomorrow’s assessment.',
            },
            'checkpoint': 'Final checklist completed and email notification delivered.',
            'checkpoint_completed': False,
        },
        {
            'dayNumber': 7,
            'title': 'Day 7 — Next Assessment Day (Recovery Mock Test)',
            'goal': 'Take your scheduled recovery assessment, compare before/after scores, and unlock next steps.',
            'category': 'Assessment & Evaluation',
            'durationMinutes': 60,
            'status': 'locked',
            'is_assessment_day': True,
            'tasks': [
                {'id': 'd7-t1', 'title': 'Start the Day 7 Recovery Mock Assessment', 'completed': False},
                {'id': 'd7-t2', 'title': 'Complete the Quantitative & Technical questions under timed conditions', 'completed': False},
                {'id': 'd7-t3', 'title': 'Evaluate new performance vs previous assessment scores', 'completed': False},
                {'id': 'd7-t4', 'title': 'Review adaptive recommendations for the next preparation phase', 'completed': False},
            ],
            'checkpoint': 'Submit assessment to generate new comparative score report.',
            'checkpoint_completed': False,
        },
    ]

    roadmap_id = str(uuid4())
    roadmap_data = {
        'id': roadmap_id,
        'user_id': user_id,
        'user_name': user_name,
        'user_email': user_email,
        'tagline': 'Fail. Learn. Improve. Prepare. Attempt Again.',
        'status': 'IN_PROGRESS',
        'target_role': target_role,
        'selected_companies': [get_company_meta(c)['name'] for c in clean_companies],
        'selected_company_ids': clean_companies,
        'previous_assessment_score': assessment_score,
        'previous_topic_scores': analyzed_topics,
        'weak_topics': weak_topics,
        'start_date': start_date,
        'assessment_date': assessment_date,
        'reminder_date': reminder_date,
        'completed_tasks_count': 0,
        'total_tasks_count': sum(len(d['tasks']) for d in days),
        'days': days,
        'part_a_common': part_a_common,
        'part_b_company': part_b_company,
        'part_c_weak_areas': part_c_weak_areas,
        'part_d_next_assessment': part_d_next_assessment,
        'day7_comparison': None,
        'adaptive_recommendation': None,
        'created_at': now.isoformat(),
        'updated_at': now.isoformat(),
    }

    # Automated Email Notifications for Candidate (Roadmap Activation & Retest Reminder)
    try:
        from ..services.email_outbox import deliver_due
        c_names_str = ', '.join([get_company_meta(c)['name'] for c in clean_companies])
        weak_str = ', '.join(weak_topics) if weak_topics else 'Quantitative & Technical Foundations'
        
        # 1. Immediate Notification: Roadmap Activated with Scheduled Retest Date
        assigned_body = f"""Hi {user_name},

🎉 Your 7-Day Placement Recovery Roadmap is now ACTIVE!
Tagline: Fail. Learn. Improve. Prepare. Attempt Again.

🎯 Target Companies: {c_names_str}
📌 Role: {target_role}
⚠️ Priority Weak Areas Identified: {weak_str}
📅 Scheduled Final Retest Date: {assessment_date}

Daily Structured Plan:
• Day 1-2: Core Common Quantitative & Algorithmic Foundations
• Day 3-4: Multi-Company Pattern Drills ({c_names_str})
• Day 5: High-Impact Targeted Weak Topic Surgery
• Day 6: Practice Mock Diagnostic & Error Checklist
• Day 7: Final Retest Mock Assessment (Verification Benchmark >= 75%)

Access your interactive roadmap now:
http://localhost:5173/app/roadmap?mode=recovery

Best regards,
Team PlacementOS"""

        # Dispatch via Spring Boot Institutional Notification Service
        try:
            import urllib.request
            spring_payload = json.dumps({
                'userId': user_id,
                'userName': user_name,
                'userEmail': user_email,
                'targetCompany': c_names_str,
                'targetRole': target_role,
                'retestDate': str(assessment_date),
                'weakTopics': weak_topics,
                'score': float(assessment_score)
            }).encode('utf-8')
            req = urllib.request.Request(
                'http://127.0.0.1:8081/api/institutional/notifications/exam-recovery-email',
                data=spring_payload,
                headers={'Content-Type': 'application/json'}
            )
            urllib.request.urlopen(req, timeout=3)
        except Exception:
            pass

        queue_email(
            user_id=user_id,
            email_type='RECOVERY_ROADMAP_ASSIGNED',
            subject=f"PlacementOS: 7-Day Precision Recovery Roadmap Activated — Scheduled Retest: {assessment_date}",
            body=assigned_body,
            scheduled_for=now.isoformat()
        )

        # 2. Scheduled Retest Reminder Notification: Sent on Day 6
        reminder_body = f"""Hi {user_name},

⏰ PlacementOS Final Retest Reminder!
Your Day 7 Final Recovery Assessment is scheduled for TOMORROW ({assessment_date}).

You have progressed through 6 days of structured recovery drills for {c_names_str}.
Please complete your Day 6 Revision Checklist today and ensure you are rested for tomorrow's timed retest benchmark.

Retest Portal:
http://localhost:5173/app/roadmap?mode=recovery

Good luck!
Team PlacementOS"""

        queue_email(
            user_id=user_id,
            email_type='RECOVERY_RETEST_REMINDER',
            subject=f"PlacementOS Retest Reminder: Your Final Assessment is Scheduled for Tomorrow ({assessment_date})",
            body=reminder_body,
            scheduled_for=reminder_date
        )

        deliver_due()
    except Exception as exc:
        pass

    return roadmap_data
