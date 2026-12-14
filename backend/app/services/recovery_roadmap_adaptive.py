"""Enhanced Recovery Roadmap Service generating round-specific, AI-powered 7-day recovery plans.
Supported round failures:
 - Round 1: Aptitude, Logical Reasoning, Verbal Ability, Problem-Solving
 - Round 2: Programming Fundamentals, Data Structures, Coding Problems, Technical Concepts
 - Round 3: Communication Skills, Technical Interview Prep, HR Questions, Confidence
Each day includes Learning Materials, Practice Questions, Mini-Assessments, and Coding Tasks.
"""
from datetime import UTC, datetime, timedelta
from uuid import uuid4
from typing import Optional, Dict, Any, List

def generate_round_specific_7day_roadmap(
    company: str,
    failed_round_number: int,
    previous_score: float,
    topic_scores: Optional[Dict[str, float]] = None,
    failure_reason: Optional[str] = None
) -> dict:
    comp_clean = (company or 'TCS').strip()
    round_num = max(1, min(3, failed_round_number))

    now = datetime.now(UTC)
    start_date = now.date().isoformat()
    assessment_date = (now.date() + timedelta(days=7)).isoformat()
    reminder_date = (now.date() + timedelta(days=6)).isoformat()

    if round_num == 1:
        failed_round_title = 'Round 1 (Online Aptitude & Cognitive Test)'
        focus_desc = 'Quantitative Aptitude, Logical Reasoning, Verbal Ability, and Timed Problem-Solving'
        days = _build_round1_days(comp_clean)
        weak_topics = ['Quantitative Aptitude', 'Logical Reasoning', 'Speed Math', 'Verbal Comprehension']
    elif round_num == 2:
        failed_round_title = 'Round 2 (Technical Coding & Fundamentals)'
        focus_desc = 'Programming Fundamentals, Data Structures, Algorithms, DBMS, and Code Debugging'
        days = _build_round2_days(comp_clean)
        weak_topics = ['Data Structures', 'Array & String Algorithms', 'SQL & DBMS', 'Time Complexity']
    else:
        failed_round_title = 'Round 3 (Technical & HR Interview)'
        focus_desc = 'Project Architecture Defense, Core CS Concepts, STAR Behavioral Scenarios, and Confidence'
        days = _build_round3_days(comp_clean)
        weak_topics = ['Technical Communication', 'System & Project Walkthrough', 'Behavioral Leadership', 'HR Fluency']

    # Analyzed topic scores list
    analyzed_topics = []
    if topic_scores and isinstance(topic_scores, dict):
        for t, sc in topic_scores.items():
            st = 'Weak Area' if sc < 50 else ('Needs Improvement' if sc < 70 else 'Strong')
            analyzed_topics.append({'topic': t, 'score': round(sc), 'status': st})
    else:
        analyzed_topics = [
            {'topic': weak_topics[0], 'score': int(previous_score * 0.8), 'status': 'Weak Area'},
            {'topic': weak_topics[1], 'score': int(previous_score * 0.9), 'status': 'Weak Area'},
            {'topic': weak_topics[2], 'score': int(previous_score * 1.05), 'status': 'Needs Improvement'},
            {'topic': weak_topics[3], 'score': int(previous_score * 1.15), 'status': 'Moderate'}
        ]

    plan_id = str(uuid4())

    return {
        'id': plan_id,
        'tagline': 'Fail. Learn. Improve. Prepare. Attempt Again.',
        'status': 'ACTIVE',
        'failed_company': comp_clean,
        'failed_round_number': round_num,
        'failed_round': failed_round_title,
        'focus_summary': focus_desc,
        'failure_reason': failure_reason or f'Score of {round(previous_score)}% did not clear the {comp_clean} {failed_round_title} qualification threshold.',
        'previous_assessment_score': round(previous_score, 1),
        'previous_topic_scores': analyzed_topics,
        'weak_topics': weak_topics,
        'selected_companies': [comp_clean],
        'target_role': f'{comp_clean} Technical Candidate',
        'start_date': start_date,
        'assessment_date': assessment_date,
        'reminder_date': reminder_date,
        'completed_tasks_count': 0,
        'total_tasks_count': 35,
        'progress_percent': 0,
        'days': days,
        'part_a_common': {
            'title': f'Part A: Common {failed_round_title} Recovery Foundation',
            'description': f'Core diagnostic remediation addressing the specific failure points identified in your {comp_clean} attempt.',
            'modules': [
                {'id': 'mod-1', 'title': 'Root-Cause Error Log Analysis', 'concepts': ['Identifying recurring mistakes', 'Time management traps', 'Option elimination tricks'], 'practice_questions': 15},
                {'id': 'mod-2', 'title': 'Targeted Concept Stabilization', 'concepts': ['Key formulas & theory review', 'Speed shortcuts', 'Edge-case awareness'], 'practice_questions': 25}
            ]
        },
        'part_b_company': {
            'title': f'Part B: {comp_clean}-Specific Hiring Pattern Alignment',
            'description': f'Exact hiring pattern blueprints, cutoff criteria, and past question types tested by {comp_clean}.',
            'companies': [{
                'company_id': comp_clean.lower(),
                'company_name': comp_clean,
                'tier': 'Tier 1' if comp_clean.lower() in ('google', 'microsoft', 'amazon', 'adobe', 'oracle') else 'Tier 2',
                'title': f'{comp_clean} {failed_round_title} Practice Sprint',
                'focus': focus_desc,
                'pattern': f'{comp_clean} Standard Hiring Pattern',
                'topics': weak_topics,
                'practice_route': f'/app/roadmap?company={comp_clean.lower()}'
            }]
        },
        'part_c_weak_areas': {
            'title': 'Part C: Weak-Area Recovery Remedies',
            'description': 'Targeted drills scheduled throughout the 7 days to eliminate topic-level failure risks.',
            'remedies': [
                {'topic': t, 'target': f'Achieve 80%+ accuracy in {t}', 'remedy': f'Revise fundamental concepts, practice 15 targeted questions, and review AI error explanations.', 'daily_allocation': f'Day {i+1} (45 mins)'}
                for i, t in enumerate(weak_topics)
            ]
        },
        'part_d_next_assessment': {
            'title': 'Part D: Retest Qualification Milestone',
            'description': f'Day 7 assessment simulation tailored to {comp_clean} {failed_round_title} benchmark.',
            'scheduled_assessment_date': assessment_date,
            'reminder_date': reminder_date,
            'readiness_target_score': 75
        }
    }


def _build_round1_days(comp: str) -> List[Dict[str, Any]]:
    """Builds the 7-day plan when Round 1 (Aptitude & Cognitive) fails."""
    return [
        {
            'dayNumber': 1,
            'title': 'Day 1 — Quantitative Aptitude: Percentages, Ratios & Speed Math',
            'goal': 'Master fraction-to-percentage conversions, ratio distribution, and speed math techniques.',
            'category': 'Quantitative Aptitude',
            'durationMinutes': 60,
            'status': 'active',
            'tasks': [
                {'id': 'r1-d1-t1', 'title': f'Review error log from your failed {comp} Round 1 test and record question traps', 'completed': False},
                {'id': 'r1-d1-t2', 'title': 'Memorize reciprocal fraction conversions (1/2 through 1/16) for lightning calculations', 'completed': False},
                {'id': 'r1-d1-t3', 'title': 'Solve 10 timed questions on Profit, Loss & Discount', 'completed': False},
                {'id': 'r1-d1-t4', 'title': 'Practice 10 questions on Ratios, Proportions & Partnership', 'completed': False},
                {'id': 'r1-d1-t5', 'title': 'Complete the Day 1 Quantitative Mini-Assessment (3 questions)', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Speed Math & Percentage Shortcuts',
                'summary': 'In aptitude tests, never calculate 17.5% manually. Use 10% + 5% + 2.5%, or convert to fraction 7/40. Ratios can be simplified instantly by setting common multipliers k.',
                'key_formulas': ['Profit % = (SP - CP) / CP * 100', 'Discount = Marked Price - Selling Price', 'Compound Ratios: (a/b) * (c/d)']
            },
            'practice_questions': [
                {'id': 'pq-1', 'q': 'If the price of sugar increases by 25%, by what percent must a household reduce consumption to keep expenditure constant?', 'options': ['15%', '20%', '25%', '30%'], 'correct': 1, 'explanation': 'Let original price = 100. New price = 125. Reduction = 25 / 125 = 1/5 = 20%.'},
                {'id': 'pq-2', 'q': 'A sum of money doubles itself in 5 years at simple interest. In how many years will it become 4 times?', 'options': ['10 years', '15 years', '20 years', '25 years'], 'correct': 1, 'explanation': 'Doubling means interest I = P in 5 years. For 4 times, interest needed = 3P. Time = 3 * 5 = 15 years.'}
            ],
            'mini_assessment': [
                {'id': 'ma-1', 'q': 'Two numbers are in the ratio 3 : 5. If 9 is subtracted from each, the ratio becomes 12 : 23. The smaller number is:', 'options': ['27', '33', '49', '55'], 'correct': 1},
                {'id': 'ma-2', 'q': 'A vendor bought toffees at 6 for a rupee. How many for a rupee must he sell to gain 20%?', 'options': ['3', '4', '5', '6'], 'correct': 2},
                {'id': 'ma-3', 'q': 'A man can row 18 kmph in still water. It takes him thrice as long to row up as to row down. The rate of the stream is:', 'options': ['6 kmph', '9 kmph', '12 kmph', '15 kmph'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 2,
            'title': 'Day 2 — Logical Reasoning: Deductions, Series & Syllogisms',
            'goal': 'Master Venn diagram representations for syllogisms and fast circular seating deductions.',
            'category': 'Logical Reasoning',
            'durationMinutes': 60,
            'status': 'locked',
            'tasks': [
                {'id': 'r1-d2-t1', 'title': 'Study rules of universal and particular syllogism statements (All, Some, None)', 'completed': False},
                {'id': 'r1-d2-t2', 'title': 'Practice drawing minimal Venn diagrams to avoid common logical fallacies', 'completed': False},
                {'id': 'r1-d2-t3', 'title': 'Solve 10 questions on Number and Alpha-Numeric series patterns', 'completed': False},
                {'id': 'r1-d2-t4', 'title': 'Practice 2 complex Seating Arrangement puzzles (Linear & Circular)', 'completed': False},
                {'id': 'r1-d2-t5', 'title': 'Take the Day 2 Logical Deduction Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Syllogism Venn Diagram Techniques',
                'summary': 'Always verify both the positive and negative conclusion possibilities. If a conclusion is false in even one valid diagram, it does NOT follow universally.',
                'key_formulas': ['Some A are B != All A are B', 'No A is B = Disjoint sets', 'Only A are B = All B are A']
            },
            'practice_questions': [
                {'id': 'pq-3', 'q': 'Statements: All mangoes are golden. No golden thing is cheap. Conclusion: Mangoes are not cheap.', 'options': ['Follows', 'Does not follow', 'Either or', 'Neither'], 'correct': 0, 'explanation': 'Mangoes are subset of golden things. Since no golden thing is cheap, mangoes cannot be cheap. Follows.'}
            ],
            'mini_assessment': [
                {'id': 'ma-4', 'q': 'Complete the series: 2, 6, 12, 20, 30, ?', 'options': ['40', '42', '44', '46'], 'correct': 1},
                {'id': 'ma-5', 'q': 'Pointing to a photograph, a man said: "I have no brother or sister, but that man\'s father is my father\'s son." Whose photograph was it?', 'options': ['His own', 'His son', 'His father', 'His nephew'], 'correct': 1},
                {'id': 'ma-6', 'q': 'In a row of 40 students, Rita is 11th from the right end. What is her rank from the left end?', 'options': ['29th', '30th', '31st', '32nd'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 3,
            'title': 'Day 3 — Verbal Ability: Sentence Correction & Error Spotting',
            'goal': 'Eliminate grammatical traps in Subject-Verb agreement, modifiers, and parallelism.',
            'category': 'Verbal Ability',
            'durationMinutes': 50,
            'status': 'locked',
            'tasks': [
                {'id': 'r1-d3-t1', 'title': 'Review the top 10 Subject-Verb Agreement rules tested in campus exams', 'completed': False},
                {'id': 'r1-d3-t2', 'title': 'Practice spotting Dangling Modifiers and Parallel Construction errors', 'completed': False},
                {'id': 'r1-d3-t3', 'title': 'Solve 15 Error Spotting and Sentence Improvement questions', 'completed': False},
                {'id': 'r1-d3-t4', 'title': 'Practice 2 Reading Comprehension passages with timed skimming technique', 'completed': False},
                {'id': 'r1-d3-t5', 'title': 'Take the Day 3 Verbal Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Mastering Subject-Verb Agreement',
                'summary': 'Phrases between subject and verb (like "together with", "as well as", "along with") do not alter the number of the subject. Singular subject takes singular verb.',
                'key_formulas': ['Neither/Nor: verb agrees with closest subject', 'Collective nouns (team/jury) usually take singular verb']
            },
            'practice_questions': [
                {'id': 'pq-4', 'q': 'Neither the captain nor the players (was / were) present at the ground.', 'options': ['was', 'were'], 'correct': 1, 'explanation': 'With neither/nor, the verb matches the nearer subject "players", which is plural.'}
            ],
            'mini_assessment': [
                {'id': 'ma-7', 'q': 'Identify the correct sentence:', 'options': ['The quality of these mangoes are not good.', 'The quality of these mangoes is not good.', 'The quality of these mangoes were not good.', 'The qualities of these mango is not good.'], 'correct': 1},
                {'id': 'ma-8', 'q': 'Synonym of CANDID:', 'options': ['Secretive', 'Frank', 'Dishonest', 'Arrogant'], 'correct': 1},
                {'id': 'ma-9', 'q': 'Antonym of MITIGATE:', 'options': ['Aggravate', 'Relieve', 'Diminish', 'Soothe'], 'correct': 0}
            ]
        },
        {
            'dayNumber': 4,
            'title': 'Day 4 — Analytical & Data Interpretation Speed Drills',
            'goal': 'Analyze pie charts, bar charts, and data sufficiency questions within 90 seconds per set.',
            'category': 'Data Interpretation',
            'durationMinutes': 60,
            'status': 'locked',
            'tasks': [
                {'id': 'r1-d4-t1', 'title': 'Learn approximation and option elimination tricks for large table calculations', 'completed': False},
                {'id': 'r1-d4-t2', 'title': 'Solve 2 complete Pie-Chart Data Interpretation problem sets', 'completed': False},
                {'id': 'r1-d4-t3', 'title': 'Solve 2 Bar Graph and Missing Data Table sets', 'completed': False},
                {'id': 'r1-d4-t4', 'title': 'Practice 10 Data Sufficiency logic questions', 'completed': False},
                {'id': 'r1-d4-t5', 'title': 'Complete the Day 4 DI Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Data Interpretation Approximation Strategy',
                'summary': 'Round off values like 14,289 to 14,300 before calculating percentages. Look at the spread of the options first. If options are far apart, coarse approximation saves 40 seconds.',
                'key_formulas': ['Growth % = (Current - Base) / Base * 100', 'Degree to %: 360° = 100% => 3.6° = 1%']
            },
            'practice_questions': [
                {'id': 'pq-5', 'q': 'In a pie chart, an angle of 72 degrees represents what percentage of the total?', 'options': ['15%', '18%', '20%', '25%'], 'correct': 2, 'explanation': '72 / 360 = 1/5 = 20%.'}
            ],
            'mini_assessment': [
                {'id': 'ma-10', 'q': 'If total revenue is 4.5 Crores and Marketing is 24%, what is the marketing expenditure?', 'options': ['1.08 Cr', '1.12 Cr', '0.98 Cr', '1.24 Cr'], 'correct': 0},
                {'id': 'ma-11', 'q': 'Is X divisible by 6? Statement 1: X is divisible by 2. Statement 2: X is divisible by 3.', 'options': ['1 alone sufficient', '2 alone sufficient', 'Both together sufficient', 'Neither sufficient'], 'correct': 2},
                {'id': 'ma-12', 'q': 'What is the ratio of 45 minutes to 2.5 hours?', 'options': ['3 : 10', '9 : 25', '3 : 5', '1 : 3'], 'correct': 0}
            ]
        },
        {
            'dayNumber': 5,
            'title': f'Day 5 — {comp} Cognitive Test Pattern Masterclass',
            'goal': f'Execute high-frequency question types and test patterns specific to {comp}.',
            'category': 'Company Pattern Drill',
            'durationMinutes': 75,
            'status': 'locked',
            'tasks': [
                {'id': 'r1-d5-t1', 'title': f'Review the specific sectional time limits and marking scheme of {comp}', 'completed': False},
                {'id': 'r1-d5-t2', 'title': f'Practice 15 high-frequency Quantitative questions from previous {comp} drives', 'completed': False},
                {'id': 'r1-d5-t3', 'title': f'Solve 15 Logical Reasoning puzzles frequently tested at {comp}', 'completed': False},
                {'id': 'r1-d5-t4', 'title': 'Practice 10 Verbal Comprehension questions under strict 12-minute timer', 'completed': False},
                {'id': 'r1-d5-t5', 'title': 'Complete the Day 5 Company-Specific Checkpoint Quiz', 'completed': False},
            ],
            'learning_materials': {
                'title': f'{comp} Cognitive Strategy & Sectional Management',
                'summary': f'{comp} assessments place high weight on accuracy over pure attempt volume. Never get stuck on a single puzzle for more than 2 minutes. Flag and move forward.',
                'key_formulas': ['Speed Formula: Target 1.2 minutes per Quant question', 'Target Accuracy: >= 80% to clear cutoff']
            },
            'practice_questions': [
                {'id': 'pq-6', 'q': f'A train 240 m long passes a pole in 24 seconds. How long will it take to pass a platform 650 m long?', 'options': ['65s', '89s', '100s', '120s'], 'correct': 1, 'explanation': 'Speed = 240/24 = 10 m/s. Total distance = 240 + 650 = 890 m. Time = 890 / 10 = 89 seconds.'}
            ],
            'mini_assessment': [
                {'id': 'ma-13', 'q': 'In how many ways can the letters of the word LEADER be arranged?', 'options': ['72', '120', '360', '720'], 'correct': 2},
                {'id': 'ma-14', 'q': 'From a pack of 52 cards, two cards are drawn together at random. What is the probability that both are kings?', 'options': ['1/221', '2/221', '1/13', '4/13'], 'correct': 0},
                {'id': 'ma-15', 'q': 'If a clock shows 4:20, what is the angle between the hour and minute hands?', 'options': ['0 degrees', '10 degrees', '15 degrees', '20 degrees'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 6,
            'title': 'Day 6 — Full Cognitive Speed Simulation & Error Audit',
            'goal': 'Simulate the exact pressure, timing, and endurance required for Round 1 clearance.',
            'category': 'Timed Simulation',
            'durationMinutes': 90,
            'status': 'locked',
            'tasks': [
                {'id': 'r1-d6-t1', 'title': 'Revise all formula sheets, shortcut tables, and syllogism diagrams from Days 1-5', 'completed': False},
                {'id': 'r1-d6-t2', 'title': 'Review your personal mistake log to avoid repeated errors', 'completed': False},
                {'id': 'r1-d6-t3', 'title': f'Attempt the 45-minute Full-Length {comp} Cognitive Mock Simulation', 'completed': False},
                {'id': 'r1-d6-t4', 'title': 'Analyze score breakdown, time spent per section, and unattempted questions', 'completed': False},
                {'id': 'r1-d6-t5', 'title': 'Sign off on your Pre-Assessment Readiness Checklist', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Exam-Day Composure & Time Allocation Protocol',
                'summary': 'Divide your time into 3 passes: Pass 1 (first 20 mins) — solve easy questions only. Pass 2 (next 15 mins) — solve medium calculations. Pass 3 (final 10 mins) — attempt remaining feasible questions.',
                'key_formulas': ['3-Pass Strategy ensures 100% of easy marks are secured']
            },
            'practice_questions': [
                {'id': 'pq-7', 'q': 'Which is larger: 4^30 or 3^40?', 'options': ['4^30', '3^40', 'Both are equal', 'Cannot be determined'], 'correct': 1, 'explanation': '4^30 = (4^3)^10 = 64^10. 3^40 = (3^4)^10 = 81^10. Since 81 > 64, 3^40 is larger.'}
            ],
            'mini_assessment': [
                {'id': 'ma-16', 'q': 'Pipe A can fill a tank in 20 mins, Pipe B in 30 mins. If both open together, how long to fill?', 'options': ['10 mins', '12 mins', '15 mins', '25 mins'], 'correct': 1},
                {'id': 'ma-17', 'q': 'Find the odd one out: 3, 5, 7, 12, 17, 19', 'options': ['19', '17', '12', '3'], 'correct': 2},
                {'id': 'ma-18', 'q': 'If ROAD is coded as URDG, how is SWAN coded?', 'options': ['VXDQ', 'VZDQ', 'UXDQ', 'VZEP'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 7,
            'title': f'Day 7 — Comprehensive {comp} Round 1 Retest Assessment',
            'goal': f'Prove recovery readiness by scoring >= 75% in the full qualifying simulation for {comp}.',
            'category': 'Qualifying Retest',
            'durationMinutes': 60,
            'status': 'locked',
            'is_assessment_day': True,
            'tasks': [
                {'id': 'r1-d7-t1', 'title': 'Complete 10-minute mental warm-up with speed calculation drills', 'completed': False},
                {'id': 'r1-d7-t2', 'title': f'Launch and complete the 45-Minute {comp} Round 1 Retest Assessment', 'completed': False},
                {'id': 'r1-d7-t3', 'title': 'Submit performance telemetry to verify qualification score', 'completed': False},
                {'id': 'r1-d7-t4', 'title': 'Unlock Round 2 (Technical & Coding) Preparation Track upon passing', 'completed': False},
            ],
            'learning_materials': {
                'title': f'{comp} Retest Clearance Benchmarks',
                'summary': f'Scoring 75%+ unlocks Round 2 preparation for {comp}. Stay calm, pace yourself through all sections, and review marked answers before final submission.',
                'key_formulas': ['Benchmark Goal: >= 75% Overall Score']
            },
            'practice_questions': [
                {'id': 'pq-8', 'q': 'Retest Readiness Check: Are all formulas and timing strategies in place?', 'options': ['Yes, ready to clear', 'Need quick review'], 'correct': 0, 'explanation': 'Confidence and clear execution drive Round 1 success.'}
            ],
            'mini_assessment': [
                {'id': 'ma-19', 'q': 'Final Check: 25% of 400 + 40% of 250 = ?', 'options': ['150', '200', '250', '300'], 'correct': 1},
                {'id': 'ma-20', 'q': 'Final Check: If south-east becomes north, north-east becomes west, what does west become?', 'options': ['North-East', 'South-East', 'South-West', 'North-West'], 'correct': 1},
                {'id': 'ma-21', 'q': 'Final Check: The antonym of ENIGMATIC is:', 'options': ['Mysterious', 'Clear', 'Obscure', 'Cryptic'], 'correct': 1}
            ]
        }
    ]


def _build_round2_days(comp: str) -> List[Dict[str, Any]]:
    """Builds the 7-day plan when Round 2 (Technical Coding & Fundamentals) fails."""
    return [
        {
            'dayNumber': 1,
            'title': 'Day 1 — Programming Fundamentals: Pointers, Memory & Clean Syntax',
            'goal': 'Eliminate segmentation faults, memory leaks, and pointer confusion in core languages.',
            'category': 'Programming Fundamentals',
            'durationMinutes': 70,
            'status': 'active',
            'tasks': [
                {'id': 'r2-d1-t1', 'title': f'Audit code submission failures from your {comp} Round 2 technical test', 'completed': False},
                {'id': 'r2-d1-t2', 'title': 'Revise Stack vs Heap memory allocation, reference passing, and garbage collection', 'completed': False},
                {'id': 'r2-d1-t3', 'title': 'Solve 5 pointer and reference tracing problems', 'completed': False},
                {'id': 'r2-d1-t4', 'title': 'Implement custom memory-safe string copy and concatenation without built-in libraries', 'completed': False},
                {'id': 'r2-d1-t5', 'title': 'Take the Day 1 Fundamentals & Tracing Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Memory Model & Reference Tracing',
                'summary': 'In Java and Python, primitives are passed by value, and object references are passed by value. Mutating an object inside a method alters the caller object, while reassigning the reference does not.',
                'key_formulas': ['Stack = Call frames & local primitives', 'Heap = Dynamically allocated objects', 'Time Complexity O(1) memory lookup']
            },
            'practice_questions': [
                {'id': 'pq-r2-1', 'q': 'What happens if you modify a List inside a Java method passed as a parameter?', 'options': ['Original list is modified', 'New list is created', 'Throws compile error', 'No effect on original'], 'correct': 0, 'explanation': 'Object references point to the same heap memory location.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r2-1', 'q': 'Which data structure is used internally by the Java Virtual Machine for method call execution?', 'options': ['Queue', 'Stack', 'Tree', 'Graph'], 'correct': 1},
                {'id': 'ma-r2-2', 'q': 'What is the time complexity of searching in an unsorted array of N elements?', 'options': ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'], 'correct': 2},
                {'id': 'ma-r2-3', 'q': 'Which keyword prevents a Java class from being subclassed?', 'options': ['static', 'final', 'abstract', 'volatile'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 2,
            'title': 'Day 2 — Linear Data Structures: Two-Pointers & Sliding Window',
            'goal': 'Master O(N) array traversals, frequency hash maps, and sliding window boundaries.',
            'category': 'Data Structures',
            'durationMinutes': 75,
            'status': 'locked',
            'tasks': [
                {'id': 'r2-d2-t1', 'title': 'Master Two-Pointer technique (Opposite-ends and Fast-Slow pointers)', 'completed': False},
                {'id': 'r2-d2-t2', 'title': 'Solve Two Sum & 3-Sum array target problems', 'completed': False},
                {'id': 'r2-d2-t3', 'title': 'Implement Sliding Window to find Maximum Sum Subarray of size K', 'completed': False},
                {'id': 'r2-d2-t4', 'title': 'Solve Longest Substring Without Repeating Characters in O(N)', 'completed': False},
                {'id': 'r2-d2-t5', 'title': 'Complete the Day 2 Data Structures Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Two-Pointer & Sliding Window Master Pattern',
                'summary': 'Whenever asked for subarrays, contiguous sequences, or pair sums on sorted arrays, avoid O(N^2) brute force. Sliding window expands right pointer until condition is broken, then shrinks left pointer.',
                'key_formulas': ['Window Length = right - left + 1', 'HashMap Lookup = O(1) amortized']
            },
            'practice_questions': [
                {'id': 'pq-r2-2', 'q': 'What is the optimal time complexity to find if a sorted array has two numbers that sum to target?', 'options': ['O(N^2)', 'O(N log N)', 'O(N)', 'O(log N)'], 'correct': 2, 'explanation': 'Using two pointers at start and end takes O(N) linear time and O(1) space.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r2-4', 'q': 'In a circular array of size N, what formula moves pointer i forward by 1 step safely?', 'options': ['(i + 1)', '(i + 1) % N', '(i % N) + 1', 'i + N % 2'], 'correct': 1},
                {'id': 'ma-r2-5', 'q': 'What is the average time complexity of inserting into a HashMap?', 'options': ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'], 'correct': 0},
                {'id': 'ma-r2-6', 'q': 'Which algorithm finds the middle of a Singly Linked List in a single pass?', 'options': ['Binary Search', 'Floyd Fast & Slow Pointers', 'Dijkstra', 'Kruskal'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 3,
            'title': 'Day 3 — Non-Linear DSA: Trees, Binary Search & Priority Queues',
            'goal': 'Implement BFS/DFS tree traversals, tree depth calculations, and min-heap operations.',
            'category': 'Trees & Heaps',
            'durationMinutes': 80,
            'status': 'locked',
            'tasks': [
                {'id': 'r2-d3-t1', 'title': 'Implement Pre-order, In-order, Post-order and Level-order (BFS) traversals', 'completed': False},
                {'id': 'r2-d3-t2', 'title': 'Solve Maximum Depth of Binary Tree & Invert Binary Tree', 'completed': False},
                {'id': 'r2-d3-t3', 'title': 'Understand Binary Search Tree (BST) search, insertion, and validation properties', 'completed': False},
                {'id': 'r2-d3-t4', 'title': 'Use PriorityQueue (Heap) to solve Kth Largest Element in O(N log K)', 'completed': False},
                {'id': 'r2-d3-t5', 'title': 'Complete the Day 3 Tree & Heap Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Tree Recursion & Heap Mechanics',
                'summary': 'In-order traversal of a valid BST always yields elements in strictly sorted ascending order. A Min-Heap of size K efficiently tracks the K largest elements across large streams.',
                'key_formulas': ['Tree Depth = 1 + max(leftDepth, rightDepth)', 'Heap Insertion / Removal = O(log K)']
            },
            'practice_questions': [
                {'id': 'pq-r2-3', 'q': 'What traversal of a BST produces elements in sorted ascending order?', 'options': ['Pre-order', 'In-order', 'Post-order', 'Level-order'], 'correct': 1, 'explanation': 'In-order traversal visits Left -> Root -> Right, yielding sorted order in BST.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r2-7', 'q': 'What is the maximum number of nodes in a binary tree of depth D (where root has depth 1)?', 'options': ['2^D', '2^D - 1', '2^(D-1)', '2*D'], 'correct': 1},
                {'id': 'ma-r2-8', 'q': 'In a min-heap, where is the smallest element located?', 'options': ['At the root (index 0)', 'At the last leaf', 'Anywhere in first level', 'At index N/2'], 'correct': 0},
                {'id': 'ma-r2-9', 'q': 'What is the worst-case search time complexity in an unbalanced BST?', 'options': ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'], 'correct': 2}
            ]
        },
        {
            'dayNumber': 4,
            'title': 'Day 4 — Database Engineering & SQL Mastery',
            'goal': 'Write error-free SQL queries with JOINs, GROUP BY, HAVING, and subqueries.',
            'category': 'Database Systems',
            'durationMinutes': 65,
            'status': 'locked',
            'tasks': [
                {'id': 'r2-d4-t1', 'title': 'Revise SQL execution order (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY)', 'completed': False},
                {'id': 'r2-d4-t2', 'title': 'Practice INNER, LEFT, RIGHT, and FULL OUTER JOINs with real schemas', 'completed': False},
                {'id': 'r2-d4-t3', 'title': 'Write queries to find Nth highest salary using DENSE_RANK() and subqueries', 'completed': False},
                {'id': 'r2-d4-t4', 'title': 'Understand ACID transactions, indexing (B-Trees), and Database Normalization (1NF to 3NF)', 'completed': False},
                {'id': 'r2-d4-t5', 'title': 'Take the Day 4 SQL & DBMS Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'SQL Query Execution Lifecycle',
                'summary': 'WHERE filters rows BEFORE grouping occurs. HAVING filters groups AFTER aggregation. You cannot use aggregate functions like COUNT() or AVG() directly inside a WHERE clause.',
                'key_formulas': ['DENSE_RANK() OVER (ORDER BY salary DESC)', 'Primary Key = UNIQUE + NOT NULL']
            },
            'practice_questions': [
                {'id': 'pq-r2-4', 'q': 'Which clause is used to filter aggregated groups in SQL?', 'options': ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'], 'correct': 2, 'explanation': 'HAVING is evaluated after GROUP BY to filter aggregate results.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r2-10', 'q': 'Which normal form eliminates transitive dependencies?', 'options': ['1NF', '2NF', '3NF', 'BCNF'], 'correct': 2},
                {'id': 'ma-r2-11', 'q': 'In ACID properties, what does "I" stand for?', 'options': ['Integrity', 'Isolation', 'Indexing', 'Iteration'], 'correct': 1},
                {'id': 'ma-r2-12', 'q': 'What type of index speeds up range queries (BETWEEN x AND y)?', 'options': ['Hash Index', 'B-Tree Index', 'Bitmap Index', 'Full-Text Index'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 5,
            'title': f'Day 5 — {comp} Technical Coding Challenge Sprint',
            'goal': f'Solve company-exact past coding problems tested in {comp} Round 2 drives.',
            'category': 'Company Coding Drill',
            'durationMinutes': 85,
            'status': 'locked',
            'tasks': [
                {'id': 'r2-d5-t1', 'title': f'Review {comp} coding test platform format, compiler versions, and constraints', 'completed': False},
                {'id': 'r2-d5-t2', 'title': f'Solve Problem 1: Frequent {comp} Array / String manipulation challenge', 'completed': False},
                {'id': 'r2-d5-t3', 'title': f'Solve Problem 2: {comp} Core Algorithmic logic / Matrix traversal problem', 'completed': False},
                {'id': 'r2-d5-t4', 'title': 'Implement optimal time & space complexity, checking for integer overflow traps', 'completed': False},
                {'id': 'r2-d5-t5', 'title': 'Complete the Day 5 Technical Coding Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': f'{comp} Coding Assessment Survival Guide',
                'summary': f'{comp} automated test suites evaluate hidden edge cases (N=0, N=1, extreme negative numbers, duplicates, and timeouts). Always test boundaries before submitting.',
                'key_formulas': ['Array bounds check: 0 <= i < length', 'Use long instead of int to prevent overflow']
            },
            'practice_questions': [
                {'id': 'pq-r2-5', 'q': 'If input size N is 10^5, what is the maximum acceptable time complexity to avoid Time Limit Exceeded (TLE)?', 'options': ['O(N^2)', 'O(N log N) or O(N)', 'O(2^N)', 'O(N^3)'], 'correct': 1, 'explanation': 'Competitive platforms run ~10^8 operations per second. O(N log N) ~ 1.7 * 10^6, easily passing within 1s.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r2-13', 'q': 'What is the space complexity of an in-place array reversal?', 'options': ['O(1)', 'O(N)', 'O(log N)', 'O(N^2)'], 'correct': 0},
                {'id': 'ma-r2-14', 'q': 'Which data structure is ideal for checking balanced parentheses in a code string?', 'options': ['Queue', 'Stack', 'Tree', 'Graph'], 'correct': 1},
                {'id': 'ma-r2-15', 'q': 'In Java, strings are:', 'options': ['Mutable', 'Immutable', 'Primitive type', 'Stored on stack'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 6,
            'title': 'Day 6 — Edge-Case Debugging & Code Optimization Drill',
            'goal': 'Debug buggy implementations and eliminate runtime exceptions under time pressure.',
            'category': 'Debugging & Optimization',
            'durationMinutes': 75,
            'status': 'locked',
            'tasks': [
                {'id': 'r2-d6-t1', 'title': 'Trace and fix 3 common off-by-one errors and null pointer exceptions', 'completed': False},
                {'id': 'r2-d6-t2', 'title': 'Optimize an O(N^2) nested loop solution into an O(N) Hash Set lookup', 'completed': False},
                {'id': 'r2-d6-t3', 'title': 'Practice handling empty arrays, single elements, and large inputs (10^6 elements)', 'completed': False},
                {'id': 'r2-d6-t4', 'title': 'Conduct a 40-minute timed coding drill with 2 problems', 'completed': False},
                {'id': 'r2-d6-t5', 'title': 'Sign off on your Technical Code Readiness Checklist', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Systematic Code Debugging Playbook',
                'summary': 'Before coding, dry-run your algorithm on small sample inputs. Check: 1) Empty input, 2) Single item, 3) All identical elements, 4) Extremely large values.',
                'key_formulas': ['Dry run on test case [1, 2, 3] and [] before clicking Submit']
            },
            'practice_questions': [
                {'id': 'pq-r2-6', 'q': 'What is the result of binary search if the target is not in the array and left crosses right?', 'options': ['Returns -1', 'Throws error', 'Infinite loop', 'Returns null'], 'correct': 0, 'explanation': 'Standard binary search terminates when left > right and returns -1 to indicate absent target.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r2-16', 'q': 'What causes a StackOverflowError in recursive programming?', 'options': ['Missing or unreachable base case', 'Out of heap memory', 'Infinite while loop', 'Division by zero'], 'correct': 0},
                {'id': 'ma-r2-17', 'q': 'What is the time complexity of building a heap from an array of N elements?', 'options': ['O(N log N)', 'O(N)', 'O(log N)', 'O(N^2)'], 'correct': 1},
                {'id': 'ma-r2-18', 'q': 'Which sorting algorithm has guaranteed O(N log N) worst-case time complexity?', 'options': ['Quick Sort', 'Merge Sort', 'Bubble Sort', 'Insertion Sort'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 7,
            'title': f'Day 7 — Comprehensive {comp} Round 2 Coding Simulation',
            'goal': f'Pass the full 60-minute technical coding simulation to qualify for {comp} Technical Interviews.',
            'category': 'Qualifying Retest',
            'durationMinutes': 60,
            'status': 'locked',
            'is_assessment_day': True,
            'tasks': [
                {'id': 'r2-d7-t1', 'title': 'Complete 5-minute code editor setup and syntax verification', 'completed': False},
                {'id': 'r2-d7-t2', 'title': f'Solve Problem 1 (Arrays / Strings / Logic) within 25 minutes', 'completed': False},
                {'id': 'r2-d7-t3', 'title': f'Solve Problem 2 (Data Structures / Algorithms) within 35 minutes', 'completed': False},
                {'id': 'r2-d7-t4', 'title': 'Submit code telemetry and verify pass on all public and hidden test cases', 'completed': False},
            ],
            'learning_materials': {
                'title': f'{comp} Round 2 Qualification Standard',
                'summary': f'Scoring 75%+ across both coding problems qualifies you for {comp} Final Technical & HR Interviews. Write clean, modular functions with meaningful variable names.',
                'key_formulas': ['Benchmark Goal: >= 75% Test Case Clearance']
            },
            'practice_questions': [
                {'id': 'pq-r2-7', 'q': 'Ready to write, execute and submit error-free code?', 'options': ['Yes, ready to pass', 'Need quick syntax check'], 'correct': 0, 'explanation': 'Clear thinking and structured algorithms unlock Round 2 success.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r2-19', 'q': 'Final Check: Which data structure implements LIFO order?', 'options': ['Queue', 'Stack', 'Deque', 'Array'], 'correct': 1},
                {'id': 'ma-r2-20', 'q': 'Final Check: What is the worst-case search time in a Hash Table with collisions?', 'options': ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'], 'correct': 2},
                {'id': 'ma-r2-21', 'q': 'Final Check: Can an interface in Java have a method body?', 'options': ['No, never', 'Yes, using default or static keywords', 'Only if private', 'Only in C++'], 'correct': 1}
            ]
        }
    ]


def _build_round3_days(comp: str) -> List[Dict[str, Any]]:
    """Builds the 7-day plan when Round 3 (Technical & HR Interview) fails."""
    return [
        {
            'dayNumber': 1,
            'title': 'Day 1 — Project Architecture Defense & Code Walkthrough',
            'goal': 'Structure compelling, technical 2-minute elevator pitches for your top resume projects.',
            'category': 'Project Defense',
            'durationMinutes': 60,
            'status': 'active',
            'tasks': [
                {'id': 'r3-d1-t1', 'title': f'Review interviewer feedback or weaknesses from your {comp} technical interview', 'completed': False},
                {'id': 'r3-d1-t2', 'title': 'Structure your main project using the Context -> Challenge -> Action -> Result framework', 'completed': False},
                {'id': 'r3-d1-t3', 'title': 'Draw the architecture diagram of your project (Client, API Server, Database, Cache)', 'completed': False},
                {'id': 'r3-d1-t4', 'title': 'Prepare answers for: "What was the most challenging technical bug you faced and solved?"', 'completed': False},
                {'id': 'r3-d1-t5', 'title': 'Take the Day 1 Project Articulation Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Explaining Projects with Technical Authority',
                'summary': 'Never say "I built a website." Say: "I architected a full-stack platform using React, FastAPI, and PostgreSQL, handling user authentication and reducing query latency by 35% through indexing."',
                'key_formulas': ['Architecture Pitch: Problem -> Tech Stack -> Architecture -> Metrics']
            },
            'practice_questions': [
                {'id': 'pq-r3-1', 'q': 'When asked "Why did you choose PostgreSQL over MongoDB for your project?", what is the strongest answer?', 'options': ['Because my teacher told me', 'Because relational integrity, ACID compliance, and foreign key relations were critical for our data model', 'MongoDB is too hard', 'No specific reason'], 'correct': 1, 'explanation': 'Ground your tech stack choices in engineering trade-offs (ACID, data consistency, relational constraints).'}
            ],
            'mini_assessment': [
                {'id': 'ma-r3-1', 'q': 'What does ACID stand for in database architecture?', 'options': ['Atomicity, Consistency, Isolation, Durability', 'Accuracy, Clarity, Integrity, Durability', 'Atomicity, Concurrency, Indexing, Data', 'Access, Control, Isolation, Distribution'], 'correct': 0},
                {'id': 'ma-r3-2', 'q': 'What HTTP status code represents successful resource creation via POST?', 'options': ['200 OK', '201 Created', '204 No Content', '301 Redirect'], 'correct': 1},
                {'id': 'ma-r3-3', 'q': 'What is the primary benefit of Database Indexing?', 'options': ['Saves disk space', 'Accelerates SELECT query search time', 'Encrypts user passwords', 'Prevents SQL injection'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 2,
            'title': 'Day 2 — Core CS Technical Q&A: OOP, DBMS & OS Fundamentals',
            'goal': 'Answer technical theory questions fluently without hesitation or confusion.',
            'category': 'Core CS Q&A',
            'durationMinutes': 70,
            'status': 'locked',
            'tasks': [
                {'id': 'r3-d2-t1', 'title': 'Practice articulating the 4 Pillars of OOP with real-world software examples', 'completed': False},
                {'id': 'r3-d2-t2', 'title': 'Explain Method Overloading vs Overriding and Dynamic Method Dispatch', 'completed': False},
                {'id': 'r3-d2-t3', 'title': 'Review OS concepts: Process vs Thread, Deadlock 4 Coffman conditions, and Mutex vs Semaphore', 'completed': False},
                {'id': 'r3-d2-t4', 'title': 'Answer top 10 most common campus interview questions out loud', 'completed': False},
                {'id': 'r3-d2-t5', 'title': 'Complete the Day 2 Core Technical Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Answering Technical Questions Out Loud',
                'summary': 'Structure every technical answer: 1) One-sentence formal definition, 2) Key purpose/benefit, 3) Real-world software code example. Keep it under 60 seconds.',
                'key_formulas': ['Definition -> Mechanism -> Real-world Code Example']
            },
            'practice_questions': [
                {'id': 'pq-r3-2', 'q': 'Can you call an abstract method from a constructor in Java?', 'options': ['Yes, but dangerous due to partially initialized state', 'No, syntax error', 'Only in static methods', 'Only if final'], 'correct': 0, 'explanation': 'Syntactically permitted, but dangerous because the subclass implementation runs before the subclass constructor executes.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r3-4', 'q': 'What are the 4 conditions required for Deadlock to occur?', 'options': ['Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait', 'Priority Inversion, Starvation, Aging, Livelock', 'Paging, Segmentation, Fragmentation, Swapping', 'None of these'], 'correct': 0},
                {'id': 'ma-r3-5', 'q': 'What is the difference between abstract class and interface in modern Java (Java 8+)?', 'options': ['Abstract class can have state (instance variables), interface cannot', 'Interface has constructors, abstract class does not', 'Abstract class cannot have methods', 'No difference'], 'correct': 0},
                {'id': 'ma-r3-6', 'q': 'What is a Foreign Key constraint in relational databases?', 'options': ['Enforces referential integrity between two tables', 'Encrypts external requests', 'Speeds up full table scans', 'Generates auto-increment IDs'], 'correct': 0}
            ]
        },
        {
            'dayNumber': 3,
            'title': 'Day 3 — Live Whiteboard Thinking & Algorithm Articulation',
            'goal': 'Learn to "think out loud" while designing algorithms under interviewer observation.',
            'category': 'Live Problem Solving',
            'durationMinutes': 75,
            'status': 'locked',
            'tasks': [
                {'id': 'r3-d3-t1', 'title': 'Practice clarifying ambiguous problem statements before writing a single line of code', 'completed': False},
                {'id': 'r3-d3-t2', 'title': 'Learn how to state the Brute-Force approach first, analyze its complexity, then optimize', 'completed': False},
                {'id': 'r3-d3-t3', 'title': 'Conduct a 20-minute verbal walkthrough solving Two Sum and Valid Palindrome out loud', 'completed': False},
                {'id': 'r3-d3-t4', 'title': 'Practice handling interviewer hints constructively without getting defensive', 'completed': False},
                {'id': 'r3-d3-t5', 'title': 'Take the Day 3 Articulation Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Thinking Out Loud in Live Interviews',
                'summary': 'Silent coders fail technical interviews even with correct code. Interviewers want to see how you think. Speak your thoughts: "I am considering a HashMap here because we need O(1) lookup time..."',
                'key_formulas': ['Clarify -> Brute Force -> Optimize -> Walkthrough Test -> Code']
            },
            'practice_questions': [
                {'id': 'pq-r3-3', 'q': 'If an interviewer offers a hint during a live coding session, what is the best response?', 'options': ['Ignore it and keep doing your way', 'Acknowledge the hint, repeat what it implies, and explore how it optimizes the solution', 'Apologize profusely for being stuck', 'Ask them to give the answer'], 'correct': 1, 'explanation': 'Acknowledge the hint enthusiastically. Interviewers test your coachability and collaboration.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r3-7', 'q': 'What should you ALWAYS ask before starting to code an algorithmic question?', 'options': ['Can I use Google?', 'What are the input constraints and can the input be empty/negative?', 'Will this be on the final score?', 'How many lines of code do you expect?'], 'correct': 1},
                {'id': 'ma-r3-8', 'q': 'What is the optimal way to dry-run your solution before telling the interviewer you are done?', 'options': ['Assume it works', 'Walk through line-by-line with a sample test case and record variable values', 'Run the compiler 10 times', 'Ask the interviewer if it looks right'], 'correct': 1},
                {'id': 'ma-r3-9', 'q': 'What is Space Complexity for an in-place algorithm?', 'options': ['O(N)', 'O(N^2)', 'O(1) auxiliary space', 'O(log N)'], 'correct': 2}
            ]
        },
        {
            'dayNumber': 4,
            'title': 'Day 4 — STAR Behavioral Method & Company Leadership Principles',
            'goal': f'Craft structured, high-impact behavioral answers aligned with {comp} core values.',
            'category': 'Behavioral Competency',
            'durationMinutes': 60,
            'status': 'locked',
            'tasks': [
                {'id': 'r3-d4-t1', 'title': f'Study the core values and mission statement of {comp}', 'completed': False},
                {'id': 'r3-d4-t2', 'title': 'Draft Story 1 (STAR): A time you overcame a major technical obstacle or tight deadline', 'completed': False},
                {'id': 'r3-d4-t3', 'title': 'Draft Story 2 (STAR): A time you worked through a conflict or disagreement in a team', 'completed': False},
                {'id': 'r3-d4-t4', 'title': 'Draft Story 3 (STAR): A mistake or failure you made and how you took accountability', 'completed': False},
                {'id': 'r3-d4-t5', 'title': 'Take the Day 4 Behavioral Alignment Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'The STAR Behavioral Storytelling Framework',
                'summary': 'Situation (15%): Set the context. Task (15%): What was your specific responsibility? Action (50%): What actions did YOU take? Result (20%): Measurable outcome and what you learned.',
                'key_formulas': ['S (15%) -> T (15%) -> A (50% - "I did...") -> R (20% - Metric)']
            },
            'practice_questions': [
                {'id': 'pq-r3-4', 'q': 'In a behavioral answer, which section should take the majority of your speaking time?', 'options': ['Situation (background)', 'Task', 'Action (what you specifically did)', 'Result'], 'correct': 2, 'explanation': 'The Action section showcases your competencies, problem-solving, and personal contribution.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r3-10', 'q': 'When asked about a failure or mistake, what is the interviewer looking for?', 'options': ['An excuse blaming team members', 'Accountability, corrective action, and lessons learned', 'A fake failure that is actually a strength', 'Denying you ever made a mistake'], 'correct': 1},
                {'id': 'ma-r3-11', 'q': 'Which pronoun should be prioritized when explaining your project contributions in interviews?', 'options': ['"We"', '"I" (for your specific tasks)', '"They"', '"Someone"'], 'correct': 1},
                {'id': 'ma-r3-12', 'q': 'What does the R in STAR represent?', 'options': ['Reasoning', 'Result', 'Review', 'Relevance'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 5,
            'title': f'Day 5 — Tough HR Questions & {comp} Cultural Fit',
            'goal': f'Deliver authentic, polished responses to standard and tricky HR questions at {comp}.',
            'category': 'HR Interview Mastery',
            'durationMinutes': 55,
            'status': 'locked',
            'tasks': [
                {'id': 'r3-d5-t1', 'title': f'Prepare answer for "Tell me about yourself" tailored to {comp} culture (under 90s)', 'completed': False},
                {'id': 'r3-d5-t2', 'title': f'Prepare authentic answers for "Why do you want to join {comp} specifically?"', 'completed': False},
                {'id': 'r3-d5-t3', 'title': 'Prepare answers for: "Where do you see yourself in 3-5 years?" and "What is your greatest weakness?"', 'completed': False},
                {'id': 'r3-d5-t4', 'title': 'Prepare 3 smart questions to ask the interviewer at the end of the round', 'completed': False},
                {'id': 'r3-d5-t5', 'title': 'Take the Day 5 HR Readiness Mini-Assessment', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Answering "Why This Company?" with Impact',
                'summary': 'Never say "Because you are a big MNC." Mention specific initiatives, engineering blogs, client impact, or technologies the company is pioneering. Show you did real homework.',
                'key_formulas': ['Candidate Story -> Company Synergy -> Long-Term Growth']
            },
            'practice_questions': [
                {'id': 'pq-r3-5', 'q': 'When the interviewer asks "Do you have any questions for me?", what is the best strategy?', 'options': ['Say "No, everything was clear"', 'Ask about salary and holidays immediately', 'Ask about team engineering culture, current tech challenges, or mentorship', 'Ask how you did in the interview'], 'correct': 2, 'explanation': 'Asking insightful engineering questions demonstrates curiosity, professionalism, and genuine interest.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r3-13', 'q': 'How should you answer "What is your greatest weakness?"', 'options': ['"I am a perfectionist who works too hard"', 'Name a genuine non-critical technical area, and explain the concrete steps you are taking to improve it', '"I have no weaknesses"', '"I am always late to meetings"'], 'correct': 1},
                {'id': 'ma-r3-14', 'q': 'If asked if you are open to relocating, what is the best response?', 'options': ['"Only if in my hometown"', '"Yes, I am flexible and excited to relocate for the right opportunity"', '"I have not thought about it"', '"No"'], 'correct': 1},
                {'id': 'ma-r3-15', 'q': 'What should you never do in an HR interview?', 'options': ['Speak ill of former professors, teammates, or college administration', 'Ask about the training program', 'Explain your hobbies', 'Smile'], 'correct': 0}
            ]
        },
        {
            'dayNumber': 6,
            'title': 'Day 6 — AI Audio/Video Mock Interview & Composure Telemetry',
            'goal': 'Practice eye contact, vocal clarity, pacing, and confident posture with AI feedback.',
            'category': 'Interview Composure',
            'durationMinutes': 60,
            'status': 'locked',
            'tasks': [
                {'id': 'r3-d6-t1', 'title': 'Set up your webcam, lighting, background, and microphone for optimal acoustics', 'completed': False},
                {'id': 'r3-d6-t2', 'title': 'Practice looking directly at the camera lens rather than looking down at the screen', 'completed': False},
                {'id': 'r3-d6-t3', 'title': 'Complete a 15-minute simulated AI Technical & HR Mock Interview session', 'completed': False},
                {'id': 'r3-d6-t4', 'title': 'Review your speaking pace (target: 120-140 words per minute) and filler word count', 'completed': False},
                {'id': 'r3-d6-t5', 'title': 'Sign off on your Pre-Interview Confidence Checklist', 'completed': False},
            ],
            'learning_materials': {
                'title': 'Body Language & Vocal Telemetry for Virtual Interviews',
                'summary': 'Elevate your laptop so the camera is at eye level. Sit upright. Maintain a pleasant, engaged facial expression. Pause 1 second before answering instead of using filler words like "um" or "like".',
                'key_formulas': ['Eye level camera + 1s pause before speaking = High Composure Score']
            },
            'practice_questions': [
                {'id': 'pq-r3-6', 'q': 'What is the ideal response if an interviewer asks a technical question you genuinely do not know?', 'options': ['Make up a confident false answer', 'Say "I am not familiar with X, but based on my knowledge of Y, I deduce it might work like..."', 'Remain completely silent', 'Say that the topic was never taught in college'], 'correct': 1, 'explanation': 'Honesty combined with structured logical reasoning demonstrates humility, intellect, and coachability.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r3-16', 'q': 'What is the ideal speaking pace for technical interview clarity?', 'options': ['80 wpm (very slow)', '120-140 wpm (composed & clear)', '220 wpm (rapid speed)', '300 wpm'], 'correct': 1},
                {'id': 'ma-r3-17', 'q': 'How long should an answer to "Tell me about yourself" last in a campus interview?', 'options': ['30 seconds', '60 to 90 seconds', '5 minutes', '10 minutes'], 'correct': 1},
                {'id': 'ma-r3-18', 'q': 'What does pausing for 2 seconds before speaking convey to the interviewer?', 'options': ['Unpreparedness', 'Thoughtfulness and composure under pressure', 'Lack of English fluency', 'Forgetfulness'], 'correct': 1}
            ]
        },
        {
            'dayNumber': 7,
            'title': f'Day 7 — Comprehensive {comp} Round 3 Interview Simulation',
            'goal': f'Conduct the final full Technical + HR Interview simulation to earn your {comp} Placement Readiness Certificate.',
            'category': 'Final Qualifying Interview',
            'durationMinutes': 60,
            'status': 'locked',
            'is_assessment_day': True,
            'tasks': [
                {'id': 'r3-d7-t1', 'title': 'Review your STAR story notes and 2-minute project architecture pitch', 'completed': False},
                {'id': 'r3-d7-t2', 'title': f'Complete the 30-Minute {comp} Final Technical & Behavioral Simulation', 'completed': False},
                {'id': 'r3-d7-t3', 'title': 'Review your comprehensive interview diagnostic report and rubric scores', 'completed': False},
                {'id': 'r3-d7-t4', 'title': f'Download your Verified Placement Readiness Certificate for {comp}', 'completed': False},
            ],
            'learning_materials': {
                'title': f'{comp} Final Interview Mindset',
                'summary': f'You have completed 7 days of rigorous interview remediation. You have the technical depth, project understanding, and behavioral presence to secure the offer at {comp}.',
                'key_formulas': ['Final Goal: >= 75% Interview Performance Rubric Score']
            },
            'practice_questions': [
                {'id': 'pq-r3-7', 'q': 'Ready to articulate your technical projects and values with authority?', 'options': ['Yes, ready to earn the offer', 'Need 1 minute composure check'], 'correct': 0, 'explanation': 'Confidence and structured storytelling secure campus placement offers.'}
            ],
            'mini_assessment': [
                {'id': 'ma-r3-19', 'q': 'Final Check: What creates the strongest first impression in the first 30 seconds?', 'options': ['A warm greeting, clear smile, and confident self-introduction', 'Asking about package', 'Reading directly from resume notes', 'Apologizing for lighting'], 'correct': 0},
                {'id': 'ma-r3-20', 'q': 'Final Check: How should you conclude the interview?', 'options': ['Thank the interviewer sincerely, reiterate enthusiasm for the role, and wish them a great day', 'Hang up immediately', 'Ask if you passed', 'Ask for HR email'], 'correct': 0},
                {'id': 'ma-r3-21', 'q': 'Final Check: Placement readiness achieved?', 'options': ['Verified and Ready', 'In Progress'], 'correct': 0}
            ]
        }
    ]

