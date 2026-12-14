"""Enhanced Recovery Roadmap Service supporting round-specific 7-day adaptive plans,
rich daily learning materials, mini-assessments, company switching delta calculation,
and immutable roadmap history.
"""
from datetime import UTC, datetime, timedelta
import json
from uuid import uuid4
from typing import Optional
from ..database import connection, dump, load

TIER_1_COMPANIES = ['Google', 'Microsoft', 'Amazon', 'Adobe', 'Oracle']
TIER_2_COMPANIES = ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Cognizant', 'Capgemini']

COMPANY_ROADMAP_SPECS = {
    'google': {
        'name': 'Google',
        'tier': 'Tier 1',
        'role': 'Software Engineer / Associate Cloud Engineer',
        'eligibility': {
            'cgpa': '65% or 6.5+ CGPA in B.Tech/BE/MCA',
            'backlogs': 'No active backlogs at time of joining',
            'gaps': 'Maximum 1 year education gap between 12th and graduation',
            'branches': 'CS, IT, ECE, EEE, Math & Computing or related'
        },
        'required_skills': ['Advanced DSA (Graphs, DP, Trees)', 'Time & Space Complexity Optimization', 'C++ / Java / Python / Go', 'System Design Basics', 'Clean Code'],
        'aptitude': 'Analytical thinking, probability, combinatorics, discrete math concepts',
        'logical_reasoning': 'Advanced algorithmic puzzles, graph-based deduction, edge-case analysis',
        'programming_fundamentals': 'Memory management, concurrency, recursion, pointer mechanics, thread safety',
        'coding_practice': 'LeetCode Medium to Hard, Google Online Challenge (GOC), Codeforces Div 2',
        'technical_interview': '2-3 rounds of live whiteboarding, deep problem solving, algorithmic trade-offs',
        'hr_interview': 'Googliness round, culture fit, collaboration, navigating ambiguity, ethical problem solving'
    },
    'microsoft': {
        'name': 'Microsoft',
        'tier': 'Tier 1',
        'role': 'Software Engineer (SDE-1)',
        'eligibility': {
            'cgpa': '7.0+ CGPA (60%+ in 10th and 12th)',
            'backlogs': 'Zero active backlogs',
            'gaps': 'Up to 1 year gap permitted',
            'branches': 'All Engineering Branches (B.Tech / M.Tech / MCA)'
        },
        'required_skills': ['Data Structures (Trees, Heaps, HashMaps)', 'OOP & SOLID Principles', 'C# / Java / C++', 'OS & Memory Internals', 'System Design'],
        'aptitude': 'General quantitative aptitude, pattern detection, mathematical logic',
        'logical_reasoning': 'Data sufficiency, conditional logic, sequence tracing',
        'programming_fundamentals': 'Object-oriented programming, class design, memory allocation, exception architecture',
        'coding_practice': 'LeetCode Medium (Trees, Arrays, DP, Strings), Microsoft Codility tests',
        'technical_interview': 'Live problem solving, code optimization, design discussions on resume projects',
        'hr_interview': 'Growth mindset, passion for technology, customer obsession, behavioral STAR scenarios'
    },
    'amazon': {
        'name': 'Amazon',
        'tier': 'Tier 1',
        'role': 'Software Development Engineer (SDE-1)',
        'eligibility': {
            'cgpa': '6.5+ CGPA or 65% aggregate',
            'backlogs': 'No standing arrears/backlogs',
            'gaps': 'Allowed with valid academic reasoning',
            'branches': 'Computer Science, IT, Circuit Branches'
        },
        'required_skills': ['DSA (Sliding Window, Heaps, Two-Pointers)', 'System Architecture', 'Java / Python / C++', '16 Amazon Leadership Principles', 'REST APIs'],
        'aptitude': 'Amazon Online Assessment (OA) debugging, work simulation, quantitative ability',
        'logical_reasoning': 'Workstyles survey, critical decision-making under constraints, diagrammatic logic',
        'programming_fundamentals': 'Data types, collections framework, inheritance, abstract classes, thread pools',
        'coding_practice': 'Amazon OA past challenges (Automata, HackerRank, LeetCode Amazon Tagged)',
        'technical_interview': '2 technical rounds: live code writing, boundary test cases, complexity analysis',
        'hr_interview': 'Deep dive into 16 Leadership Principles (Customer Obsession, Ownership, Bias for Action)'
    },
    'adobe': {
        'name': 'Adobe',
        'tier': 'Tier 1',
        'role': 'Product Development Engineer / Member of Technical Staff',
        'eligibility': {
            'cgpa': '7.0+ CGPA with no history of backlogs preferred',
            'backlogs': '0 backlogs',
            'gaps': 'Maximum 1 year gap',
            'branches': 'CSE, IT, Mathematics & Computing'
        },
        'required_skills': ['Advanced C++ / Modern Java', 'Computer Graphics / Image Basics', 'Data Structures (Tries, Segment Trees)', 'System Performance', 'OOP'],
        'aptitude': 'High-difficulty speed math, permutation-combination, probability',
        'logical_reasoning': 'Analytical deduction, matrix arrangements, syllogisms',
        'programming_fundamentals': 'Low-level design, pointer manipulation, STL containers, virtual functions',
        'coding_practice': 'Adobe HackerEarth challenge sets, dynamic programming, strings and geometry',
        'technical_interview': 'Rigorous technical rounds probing core C++/Java knowledge and DSA',
        'hr_interview': 'Creativity, passion for digital experience, design thinking, behavioral fit'
    },
    'oracle': {
        'name': 'Oracle',
        'tier': 'Tier 1',
        'role': 'Associate Software Engineer / Server Technologies',
        'eligibility': {
            'cgpa': '7.0+ CGPA or 70% in graduation',
            'backlogs': 'No current backlogs',
            'gaps': 'Up to 1 year gap',
            'branches': 'CS, IT, ECE'
        },
        'required_skills': ['Database Internals & SQL', 'Core Java & Multithreading', 'Operating Systems & Concurrency', 'Data Structures & Algorithms', 'Networks'],
        'aptitude': 'Quant, Logical deduction, Flowchart reasoning, Computer science fundamentals test',
        'logical_reasoning': 'Flowchart tracing, conditional logic, seating arrangements',
        'programming_fundamentals': 'Java memory model, garbage collection, SQL normalization, indexing, transactions',
        'coding_practice': 'LeetCode medium, SQL query crafting, tree traversals, string parsing',
        'technical_interview': 'Deep dive into OS, DBMS (B-Trees, Locks), Core Java, and live coding',
        'hr_interview': 'Cultural alignment, communication, career longevity, team adaptability'
    },
    'tcs': {
        'name': 'TCS',
        'tier': 'Tier 2',
        'role': 'Ninja / Digital / Prime Software Engineer',
        'eligibility': {
            'cgpa': '60% or 6.0 CGPA throughout 10th, 12th, and Degree',
            'backlogs': 'Maximum 1 active backlog permitted during test; 0 at joining',
            'gaps': 'Maximum 2 years academic gap',
            'branches': 'All Engineering Branches'
        },
        'required_skills': ['Numerical & Verbal Aptitude', 'Basic C / Java / Python Coding', 'OOP Fundamentals', 'SQL Basics', 'Problem Solving'],
        'aptitude': 'TCS NQT Numerical Ability (Profit-Loss, Averages, Time-Speed-Distance, Percentages)',
        'logical_reasoning': 'TCS NQT Reasoning (Series, Syllogisms, Blood Relations, Data Arrangements)',
        'programming_fundamentals': 'Variables, loops, arrays, string manipulation, functions, basic OOP concepts',
        'coding_practice': 'TCS NQT Hands-on Coding (Array sums, matrix operations, string reversing, pattern printing)',
        'technical_interview': 'Resume project explanation, basic technical questions (OOP, SQL, preferred language)',
        'hr_interview': 'Willingness to relocate, night shifts, communication, TCS core values and integrity'
    },
    'infosys': {
        'name': 'Infosys',
        'tier': 'Tier 2',
        'role': 'Systems Engineer / Specialist Programmer (SP / DSE)',
        'eligibility': {
            'cgpa': '60%+ in 10th, 12th, and B.Tech',
            'backlogs': 'No active backlogs allowed',
            'gaps': 'Up to 2 years education gap',
            'branches': 'BE / B.Tech / ME / M.Tech / MCA / M.Sc'
        },
        'required_skills': ['Mathematical Ability', 'Pseudocode Tracing', 'Core Java / Python', 'DBMS / SQL', 'Clean Code'],
        'aptitude': 'Reasoning Ability, Mathematical Thinking, Verbal Ability',
        'logical_reasoning': 'Cryptarithmetic, visual reasoning, data interpretation, syllogisms',
        'programming_fundamentals': 'Pseudocode analysis, loop tracing, conditionals, recursion fundamentals',
        'coding_practice': 'HackWithInfy / InfyTQ challenges (Greedy, Arrays, Strings, Hash tables)',
        'technical_interview': 'Project architecture review, database joins, OOP concepts, coding puzzle',
        'hr_interview': 'Situational judgement, adaptability to training at Infosys Mysore, teamwork'
    },
    'wipro': {
        'name': 'Wipro',
        'tier': 'Tier 2',
        'role': 'Project Engineer (Elite National Talent Hunt)',
        'eligibility': {
            'cgpa': '60% or 6.0 CGPA across 10th, 12th, and Graduation',
            'backlogs': '1 active backlog allowed at time of assessment',
            'gaps': 'Max 3 years gap allowed',
            'branches': 'All streams allowed (B.E. / B.Tech / 5-Year Integrated-M.Tech)'
        },
        'required_skills': ['Verbal & Analytical Aptitude', 'C / C++ / Java Fundamentals', 'Essay Writing (Written Communication)', 'Basic Data Structures'],
        'aptitude': 'Quantitative Aptitude, Logical Reasoning, Verbal Ability',
        'logical_reasoning': 'Deductive reasoning, coding-decoding, analogies, statements & conclusions',
        'programming_fundamentals': 'Basic control structures, recursion, array searches, string reversals',
        'coding_practice': 'Automata coding test (2 problems: 1 basic array/math, 1 string/pattern)',
        'technical_interview': 'Discussion on final year project, basic C/Java syntax, SQL queries',
        'hr_interview': 'Why Wipro, relocation flexibility, strengths & weaknesses, communication clarity'
    },
    'accenture': {
        'name': 'Accenture',
        'tier': 'Tier 2',
        'role': 'Associate Software Engineer (ASE) / Advanced ASE (AASE)',
        'eligibility': {
            'cgpa': '6.5+ CGPA or 65% aggregate with no standing backlogs',
            'backlogs': '0 active backlogs at time of recruitment',
            'gaps': 'Maximum 1 year education gap',
            'branches': 'All B.E. / B.Tech / MCA branches'
        },
        'required_skills': ['Cognitive Aptitude', 'Cloud & Security Basics', 'Pseudo-code', 'Automata Fix Coding', 'Effective Communication'],
        'aptitude': 'English Ability, Critical Thinking, Abstract Reasoning',
        'logical_reasoning': 'Abstract patterns, flowcharts, situational analysis',
        'programming_fundamentals': 'Common pseudo-code tracing, bitwise operations, basic loops, cloud fundamentals',
        'coding_practice': 'Accenture Coding Assessment (2 coding challenges in C/C++/Java/Python)',
        'technical_interview': 'Technical + HR combined round focusing on project role, technology interest, and problem solving',
        'hr_interview': 'Behavioral questions, collaboration, handling feedback, continuous learning'
    },
    'cognizant': {
        'name': 'Cognizant',
        'tier': 'Tier 2',
        'role': 'GenC / GenC Elevate / GenC Next Programmer Analyst',
        'eligibility': {
            'cgpa': '60% or 6.0 CGPA in 10th, 12th, UG/PG',
            'backlogs': 'No standing arrears',
            'gaps': 'Maximum 1 year gap',
            'branches': 'B.E. / B.Tech / M.E. / M.Tech / MCA'
        },
        'required_skills': ['AMCAT Quantitative Tricks', 'Logical Deduction', 'Java / Python / SQL', 'Web Technologies Basics', 'Debugging'],
        'aptitude': 'AMCAT Quantitative Aptitude, English Comprehension',
        'logical_reasoning': 'Logical sequence, direction sense, blood relations, data sufficiency',
        'programming_fundamentals': 'Automata Fix (finding and correcting syntax and logical bugs in code)',
        'coding_practice': 'GenC Next Advanced Coding (DSA, Trees, Matrix, HashMaps)',
        'technical_interview': 'Resume questions, database queries, OOP concepts, mini project explanation',
        'hr_interview': 'Willingness to learn new frameworks, adaptability to client projects, communication'
    },
    'capgemini': {
        'name': 'Capgemini',
        'tier': 'Tier 2',
        'role': 'Analyst / Senior Analyst',
        'eligibility': {
            'cgpa': '60%+ in 10th, 12th, and Diploma/Graduation',
            'backlogs': 'No active backlogs allowed',
            'gaps': 'Maximum 1-2 years gap',
            'branches': 'B.Tech / B.E. in CS, IT, Circuit branches'
        },
        'required_skills': ['Game-Based Cognitive Aptitude', 'Pseudocode Tracing', 'English Communication', 'Technical Fundamentals', 'Behavioral Competencies'],
        'aptitude': 'Capgemini Game-Based Aptitude (Deductive-inductive games, grid challenges)',
        'logical_reasoning': 'Grid challenge, motion challenge, switch challenge, digit challenge',
        'programming_fundamentals': 'Pseudocode syntax tracing, recursion, loop conditions, data types',
        'coding_practice': 'Coding round (1-2 basic to medium problems on arrays and strings)',
        'technical_interview': 'Core technical questions on Java/Python, database queries, project role',
        'hr_interview': 'Cultural alignment, relocation flexibility, team collaboration, career goals'
    }
}

def get_company_spec(company_name: str) -> dict:
    key = company_name.lower().strip().split()[0]
    for k, v in COMPANY_ROADMAP_SPECS.items():
        if k in key or key in k:
            return v
    # Fallback default
    return {
        'name': company_name,
        'tier': 'Tier 2',
        'role': 'Software Developer',
        'eligibility': {'cgpa': '60%+ or 6.0 CGPA', 'backlogs': 'No active arrears', 'gaps': 'Up to 1 year gap', 'branches': 'All Engineering Branches'},
        'required_skills': ['Core DSA', 'OOP Fundamentals', 'SQL & Databases', 'Problem Solving', 'Communication'],
        'aptitude': 'Quantitative speed math, profit-loss, time-speed-distance, percentages',
        'logical_reasoning': 'Logical deduction, seating arrangement, coding-decoding puzzles',
        'programming_fundamentals': 'Variables, memory, functions, classes and objects, recursion',
        'coding_practice': 'Array manipulation, string parsing, sorting and searching',
        'technical_interview': 'Project explanation, database queries, core language syntax',
        'hr_interview': 'Professional communication, motivation, teamwork, adaptability'
    }

def compute_company_switching_delta(source_company: str, target_company: str, learned_skills: list[str] = None) -> dict:
    """Computes the skill delta when a student switches target companies.
    AI identifies already learned skills, compares with target company requirements,
    and returns only the missing skills needed.
    """
    source_spec = get_company_spec(source_company)
    target_spec = get_company_spec(target_company)
    
    # Target company required skills
    target_skills = target_spec['required_skills']
    
    # Learned skills: combine explicit learned_skills + source company baseline skills
    base_learned = set(s.lower() for s in (learned_skills or source_spec['required_skills'][:3]))
    
    retained_skills = []
    missing_skills = []
    
    for req in target_skills:
        req_clean = req.lower()
        if any(learned in req_clean or req_clean in learned for learned in base_learned):
            retained_skills.append(req)
        else:
            missing_skills.append(req)
            
    if not missing_skills:
        # If all matched, specify advanced depth
        missing_skills = [f"Advanced {target_spec['name']} Problem Patterns", f"{target_spec['name']} Interview Loop Optimization"]

    delta_roadmap = [
        {
            'step': 1,
            'title': f"Retain Existing Foundations from {source_spec['name']}",
            'desc': f"You already have verified competencies in: {', '.join(retained_skills) if retained_skills else 'Baseline programming & aptitude'}. No need to restart from scratch.",
            'skills': retained_skills
        },
        {
            'step': 2,
            'title': f"Bridge Missing Target Skills for {target_spec['name']}",
            'desc': f"Dedicated sprint focusing specifically on {len(missing_skills)} gap topics required by {target_spec['name']}.",
            'skills': missing_skills
        },
        {
            'step': 3,
            'title': f"Company-Specific Test Pattern Alignment",
            'desc': f"Transition from {source_spec['name']} assessment style to {target_spec['name']} ({target_spec['tier']}) hiring standard.",
            'focus': target_spec['coding_practice']
        }
    ]

    return {
        'source_company': source_spec['name'],
        'target_company': target_spec['name'],
        'target_tier': target_spec['tier'],
        'retained_skills': retained_skills,
        'missing_skills': missing_skills,
        'delta_roadmap': delta_roadmap,
        'summary': f"Successfully calculated transition from {source_spec['name']} to {target_spec['name']}. You retain {len(retained_skills)} mastered competencies and only need to bridge {len(missing_skills)} additional skills."
    }

