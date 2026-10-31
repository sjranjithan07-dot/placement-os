"""Script to compile and validate the complete canonical company_blueprints_seed.json."""
import json
import os
import sys

# Ensure import path works
sys.path.insert(0, os.path.abspath('.'))
from backend.app.services.company_intelligence import VERIFIED_COMPANIES_SEED

# Build dictionary of existing companies
existing_map = {c['id']: c for c in VERIFIED_COMPANIES_SEED}

def create_full_blueprints():
    companies = []

    # =========================================================================
    # TIER 1: Elite Global Product & Technology Companies
    # =========================================================================

    # 1. Google
    google = existing_map['google'].copy()
    google.update({
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹35 - 52 LPA',
            'fixed_salary': '₹22 - 26 LPA',
            'variable_bonus': '₹3 - 5 LPA',
            'stock_esops': '₹15 - 25 LPA (4-year vest)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'University Graduate SWE (L3)', 'compensation': '₹35 - 52 LPA', 'focus': 'Algorithms, DP, Graphs, Googleyness'},
            {'track_name': 'Early Career SWE', 'compensation': '₹40 - 60 LPA', 'focus': 'Large-scale systems, Distributed algorithms'}
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    })
    companies.append(google)

    # 2. Microsoft
    ms = existing_map['microsoft'].copy()
    ms.update({
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹40 - 48 LPA',
            'fixed_salary': '₹16 - 18 LPA',
            'variable_bonus': '₹3 - 5 LPA',
            'stock_esops': '₹20 - 25 LPA (4-year vest)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'IDC Campus Track (L59/L60)', 'compensation': '₹40 - 48 LPA', 'focus': 'Codility OA, Trees, OS & Memory Internals'}
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    })
    companies.append(ms)

    # 3. Amazon
    amzn = existing_map['amazon'].copy()
    amzn.update({
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹32 - 45 LPA',
            'fixed_salary': '₹16 - 20 LPA',
            'variable_bonus': '₹6 - 10 LPA (Sign-on Yr 1 & 2)',
            'stock_esops': '₹15 - 20 LPA (5/15/40/40 vesting)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'SDE-1 University Hire', 'compensation': '₹32 - 45 LPA', 'focus': '16 Leadership Principles, Bar Raiser, Trees/Graphs/OOP'}
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    })
    companies.append(amzn)

    # 4. Adobe
    adobe = existing_map['adobe'].copy()
    adobe.update({
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-15',
        'unresolved_conflicts': 'Difference between on-campus Member of Technical Staff 1 (MTS-1) drive vs Adobe SheCodes off-campus diversity track. Campus drives mandate 3 technical rounds with heavy multithreading focus, while hackathon entries skip the preliminary OA.',
        'compensation': {
            'total_ctc': '₹25 - 40 LPA',
            'fixed_salary': '₹14 - 18 LPA',
            'variable_bonus': '₹2 - 4 LPA',
            'stock_esops': '₹10 - 18 LPA',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'MTS-1 Campus Track', 'compensation': '₹25 - 40 LPA', 'focus': 'HackerRank OA, C++/Java Internals, Operating Systems, Trees'},
            {'track_name': 'Adobe SheCodes / Diversity', 'compensation': '₹25 - 38 LPA', 'focus': 'Project Deep Dive, Algorithmic Coding'}
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    })
    companies.append(adobe)

    # 5. Atlassian
    atlassian = existing_map['atlassian'].copy()
    atlassian.update({
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹45 - 60 LPA',
            'fixed_salary': '₹18 - 22 LPA',
            'variable_bonus': '₹3 - 5 LPA',
            'stock_esops': '₹25 - 35 LPA (4-year vest)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Associate Software Engineer (Grad)', 'compensation': '₹45 - 60 LPA', 'focus': 'Pair Programming, System Architecture Basics, Values Interview'}
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.50, 'interview': 0.35}
    })
    companies.append(atlassian)

    # 6. Flipkart
    flipkart = {
        'id': 'flipkart',
        'name': 'Flipkart',
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.flipkartcareers.com/',
        'source_url': 'https://www.flipkartcareers.com/early-careers',
        'description': "India's homegrown e-commerce pioneer (Walmart group). Famous for rigorous Machine Coding rounds emphasizing clean object-oriented architecture and fast algorithmic problem solving.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Candidate-reported interview experiences and verified GRiD hackathon tracks. Candidate must implement working, testable code in machine coding.',
        'unresolved_conflicts': 'Hiring process differs between campus placement drives (Mandatory 90-min Machine Coding round) and Flipkart GRiD national hackathon (fast-tracked technical interview).',
        'compensation': {
            'total_ctc': '₹26 - 34 LPA',
            'fixed_salary': '₹18 - 22 LPA',
            'variable_bonus': '₹2 - 4 LPA',
            'stock_esops': '₹6 - 10 LPA (4-year vest)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'SDE-1 Campus / GRiD Track', 'compensation': '₹26 - 34 LPA', 'focus': 'Machine Coding (LLD), Graph Algorithms, DP, Concurrency'}
        ],
        'roles': [
            {
                'id': 'flipkart_sde1',
                'role_name': 'Software Development Engineer I (SDE-1)',
                'hiring_program': 'Flipkart Early Careers & GRiD',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Object Oriented Design', 'Data Structures & Algorithms', 'Machine Coding', 'Java / Python / C++', 'DBMS & Concurrency'],
                'eligibility': 'B.Tech/B.E in CS/IT/Circuital, CGPA 7.5+, clean problem-solving records.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (OA)',
                'round_type': 'coding',
                'round_description': '3 algorithmic questions on HackerEarth/Mettle. High benchmark on optimal time & space complexity.',
                'topics': ['Dynamic Programming', 'Graph Shortest Path', 'Bit Manipulation'],
                'duration_minutes': 90,
                'source_url': 'https://www.flipkartcareers.com/',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Campus & Off-campus SDE-1'
            },
            {
                'round_order': 2,
                'round_name': 'Machine Coding Round (Low Level Design)',
                'round_type': 'technical_interview',
                'round_description': 'Implement a fully working, modular console application (e.g. Splitwise, Ride Sharing, In-memory Key-Value store) in 90 minutes. Must follow SOLID principles and handle edge cases.',
                'topics': ['Low Level Design', 'Design Patterns', 'OOP', 'Code Extensibility', 'Exception Handling'],
                'duration_minutes': 90,
                'source_url': 'https://www.flipkartcareers.com/',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1 Campus Drive'
            },
            {
                'round_order': 3,
                'round_name': 'Problem Solving & Data Structures',
                'round_type': 'technical_interview',
                'round_description': 'Live algorithmic coding on trees, graphs, dynamic programming, and data structure trade-offs.',
                'topics': ['Binary Trees & BST', 'Graph BFS/DFS', 'Priority Queues', 'Time Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://www.flipkartcareers.com/',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 4,
                'round_name': 'Hiring Manager & Culture Fit',
                'round_type': 'behavioral',
                'round_description': 'Deep discussion on past projects, technical failures, customer-first ownership, and adaptability in high-pressure e-commerce cycles.',
                'topics': ['Customer First', 'Bias for Action', 'Project Deep Dive', 'Ownership'],
                'duration_minutes': 45,
                'source_url': 'https://www.flipkartcareers.com/',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Flipkart Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Machine Coding',
                'question': 'Design and code an in-memory Ride-Sharing system where drivers can register, riders can book rides based on closest distance, and rides can be ended with fare calculation.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Modular architecture with Rider, Driver, Ride, and MatchingStrategy interfaces with unit tests.',
                'explanation': 'Evaluates clean separation of concerns, SOLID principles, and extensibility without external databases.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    }
    companies.append(flipkart)

    # 7. Uber
    uber = {
        'id': 'uber',
        'name': 'Uber',
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.uber.com/in/en/careers/',
        'source_url': 'https://www.uber.com/global/en/careers/university/',
        'description': 'Global mobility and logistics technology platform. Engineering culture emphasizes extreme concurrency, distributed systems, clean code, and algorithmic mastery.',
        'last_verified_at': '2026-10-20',
        'data_notice': 'Early-career hiring process based on university recruitment and candidate experiences across Hyderabad and Bangalore tech centers.',
        'unresolved_conflicts': 'Uber She++ diversity program uses an accelerated 2-round interview process, whereas general off-campus hiring requires CodeSignal OA score >= 820 before technical screens.',
        'compensation': {
            'total_ctc': '₹45 - 62 LPA',
            'fixed_salary': '₹20 - 25 LPA',
            'variable_bonus': '₹3 - 5 LPA',
            'stock_esops': '₹22 - 32 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer I (Campus)', 'compensation': '₹45 - 62 LPA', 'focus': 'CodeSignal OA, Advanced Algorithms, Concurrency & Low Level Architecture'}
        ],
        'roles': [
            {
                'id': 'uber_swe1',
                'role_name': 'Software Engineer I',
                'hiring_program': 'Uber University Hiring',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Data Structures & Algorithms', 'Concurrency & Multithreading', 'Go / Java / Python / C++', 'Systems Architecture'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 8.0+ CGPA.',
                'location': 'Hyderabad, Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (OA)',
                'round_type': 'coding',
                'round_description': 'CodeSignal General Coding Assessment / HackerRank: 3-4 problems on matrix operations, arrays, dynamic programming, and greedy algorithms.',
                'topics': ['Dynamic Programming', 'Matrix Algorithms', 'Hash Maps', 'Time Complexity'],
                'duration_minutes': 70,
                'source_url': 'https://www.uber.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SWE'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Coding 1: Algorithms & Data Structures',
                'round_type': 'technical_interview',
                'round_description': 'Hard algorithmic problem-solving with Uber engineers on CoderPad. Focuses on graph traversal, recursion, and mathematical logic.',
                'topics': ['Graphs & Trees', 'Dijkstra / Shortest Path', 'Recursion & Backtracking'],
                'duration_minutes': 60,
                'source_url': 'https://www.uber.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SWE'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Coding 2: Systems & Concurrency',
                'round_type': 'technical_interview',
                'round_description': 'Evaluation of multithreading, concurrency locks, memory models, and data structure trade-offs.',
                'topics': ['Concurrency Locks', 'Producer-Consumer', 'LRU Cache', 'Memory Models'],
                'duration_minutes': 60,
                'source_url': 'https://www.uber.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SWE'
            },
            {
                'round_order': 4,
                'round_name': 'Bar Raiser & Cultural Values',
                'round_type': 'behavioral',
                'round_description': 'Culture fit assessment evaluating Uber values: Go get it, Trip obsessed, Build with heart, See the forest and the trees.',
                'topics': ['Uber Values', 'Dealing with Conflict', 'Ownership', 'Ambiguity'],
                'duration_minutes': 45,
                'source_url': 'https://www.uber.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Concurrency & Systems',
                'question': 'Design a thread-safe Rate Limiter in Java or C++ supporting sliding window counters with high throughput.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Token bucket or sliding window log using AtomicLong or ReadWriteLock.',
                'explanation': 'Requires minimal locking contention and lock-free concurrency primitives.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    }
    companies.append(uber)

    # 8. Salesforce
    salesforce = {
        'id': 'salesforce',
        'name': 'Salesforce',
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://salesforce.com/company/careers/',
        'source_url': 'https://www.salesforce.com/company/careers/university-recruiting/',
        'description': 'Global cloud enterprise CRM titan. Hiring for Associate Member of Technical Staff (AMTS) focuses on OOP, clean code, relational database internals, and solid algorithmic foundations.',
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified university hiring roadmap for AMTS across Hyderabad and Bengaluru engineering centers.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹32 - 42 LPA',
            'fixed_salary': '₹18 - 22 LPA',
            'variable_bonus': '₹2 - 4 LPA',
            'stock_esops': '₹12 - 16 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'AMTS (Associate Member Technical Staff)', 'compensation': '₹32 - 42 LPA', 'focus': 'HackerRank OA, Trees/Graphs, OOP & Design, Core CS'}
        ],
        'roles': [
            {
                'id': 'salesforce_amts',
                'role_name': 'Associate Member of Technical Staff (AMTS)',
                'hiring_program': 'Salesforce Futureforce University Recruiting',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Data Structures & Algorithms', 'Java / Python / C++', 'Object Oriented Programming', 'DBMS & SQL', 'Operating Systems'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.5+ CGPA, no backlogs.',
                'location': 'Hyderabad, Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerRank)',
                'round_type': 'coding',
                'round_description': '3 Coding problems on HackerRank covering arrays, strings, dynamic programming, and graph BFS.',
                'topics': ['Dynamic Programming', 'Graph Traversal', 'Hash Maps'],
                'duration_minutes': 90,
                'source_url': 'https://salesforce.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'AMTS Campus'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'In-depth coding on Binary Trees, Hashmaps, Recursion, and edge case proofs.',
                'topics': ['Binary Trees', 'Heaps', 'Recursion', 'Time Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://salesforce.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'AMTS'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: OOP & Core Systems',
                'round_type': 'technical_interview',
                'round_description': 'Focus on Object Oriented Design principles, DBMS transactions, indexing, and OS process synchronization.',
                'topics': ['OOP Principles', 'DBMS Indexing', 'ACID Properties', 'Operating Systems'],
                'duration_minutes': 60,
                'source_url': 'https://salesforce.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'AMTS'
            },
            {
                'round_order': 4,
                'round_name': 'Managerial & Ohana Culture',
                'round_type': 'behavioral',
                'round_description': 'Discussion on Salesforce Ohana values: Trust, Customer Success, Innovation, and Equality.',
                'topics': ['Ohana Values', 'Teamwork', 'Continuous Learning', 'Integrity'],
                'duration_minutes': 45,
                'source_url': 'https://salesforce.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Data Structures',
                'question': 'Given an array of strings, group anagrams together in O(N*K) time where K is max string length.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'Use character count tuple or sorted string as hashmap key.',
                'explanation': 'Grouping by character frequency counts provides O(N*K) optimal runtime without sorting.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(salesforce)

    # 9. Apple
    apple = {
        'id': 'apple',
        'name': 'Apple',
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.apple.com/careers/in/',
        'source_url': 'https://www.apple.com/careers/in/students.html',
        'description': 'World leader in consumer hardware, operating systems (iOS/macOS), and cloud services. Engineering hiring demands deep knowledge of system internals, low-level memory, and architectural elegance.',
        'last_verified_at': '2026-10-20',
        'data_notice': 'Candidate-reported interview experiences and verified university recruiting profiles across Hyderabad and Bengaluru offices.',
        'unresolved_conflicts': 'Apple conducts team-specific decentralized hiring. Hardware-adjacent teams (GPU/Silicon/Firmware) focus heavily on C, pointers, memory models, while Cloud/Apps teams focus on Swift, Java, and Distributed Systems.',
        'compensation': {
            'total_ctc': '₹45 - 65 LPA',
            'fixed_salary': '₹22 - 26 LPA',
            'variable_bonus': '₹3 - 5 LPA',
            'stock_esops': '₹20 - 34 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Development Engineer (Campus)', 'compensation': '₹45 - 65 LPA', 'focus': 'Pointers & Memory, DSA, Concurrency, Systems Architecture'}
        ],
        'roles': [
            {
                'id': 'apple_sde',
                'role_name': 'Software Development Engineer',
                'hiring_program': 'Apple Student & University Recruiting',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['C / C++ / Swift / Java', 'Memory Management & Pointers', 'Data Structures & Algorithms', 'Operating Systems Internals'],
                'eligibility': 'B.Tech/M.Tech in CS/ECE/EE, CGPA 8.0+, outstanding technical passion.',
                'location': 'Hyderabad, Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Technical Coding Screen',
                'round_type': 'coding',
                'round_description': 'Online coding assessment focusing on optimal algorithms, string processing, and memory-constrained data structures.',
                'topics': ['Binary Search', 'Dynamic Programming', 'Bit Manipulation'],
                'duration_minutes': 90,
                'source_url': 'https://www.apple.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SDE'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Deep Dive 1: DSA & Memory',
                'round_type': 'technical_interview',
                'round_description': 'Live coding on CoderPad. Strict inspection of pointer arithmetic, cache locality, memory leaks, and runtime complexities.',
                'topics': ['Pointers & References', 'Tree Traversal', 'LRU / Cache Lines', 'Memory Layout'],
                'duration_minutes': 60,
                'source_url': 'https://www.apple.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SDE'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Deep Dive 2: Systems & Design',
                'round_type': 'technical_interview',
                'round_description': 'Low-level component design, concurrency synchronization, and OS kernel interface fundamentals.',
                'topics': ['Deadlock Prevention', 'Virtual Memory & Paging', 'Socket Programming', 'OOP'],
                'duration_minutes': 60,
                'source_url': 'https://www.apple.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SDE'
            },
            {
                'round_order': 4,
                'round_name': 'Engineering Leadership & Culture Fit',
                'round_type': 'behavioral',
                'round_description': 'Assessment of attention to detail, passion for craft, user privacy ethics, and collaboration in cross-functional teams.',
                'topics': ['Attention to Detail', 'Apple Values', 'Craftsmanship', 'Conflict Resolution'],
                'duration_minutes': 45,
                'source_url': 'https://www.apple.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Apple Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Memory & Systems',
                'question': 'Explain the difference between stack and heap memory allocation, and implement an aligned memory allocator in C/C++.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Stack is CPU-managed LIFO; Heap requires manual dynamic allocation. Aligned allocator pads pointer to byte boundaries.',
                'explanation': 'Tests deep familiarity with hardware memory addressing, alignment requirements, and segmentation.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    }
    companies.append(apple)

    # 10. Walmart Global Tech
    walmart = {
        'id': 'walmart',
        'name': 'Walmart Global Tech',
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://careers.walmart.com/technology/global-tech',
        'source_url': 'https://tech.walmart.com/content/walmart-global-tech/en_in/careers.html',
        'description': "The technological powerhouse behind the world's largest retail enterprise. Engineers solve massive-scale supply chain, inventory prediction, checkout, and distributed transactional problems.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Information compiled from Walmart Spark campus recruitment drives, CodeHers national competition, and candidate reports.',
        'unresolved_conflicts': 'Hiring process differs between Walmart CodeHers (diversity track with 2 rounds of coding + tech interview) and general campus placement drives (which include low-level system design questions).',
        'compensation': {
            'total_ctc': '₹22 - 28 LPA',
            'fixed_salary': '₹15 - 18 LPA',
            'variable_bonus': '₹2.5 - 3.5 LPA',
            'stock_esops': '₹4.5 - 6.5 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'SDE-1 Campus Track', 'compensation': '₹22 - 28 LPA', 'focus': 'DSA, Java/Spring Boot or Python, Core CS, Low Level Design'},
            {'track_name': 'Walmart CodeHers Track', 'compensation': '₹22 - 28 LPA', 'focus': 'Competitive Programming, Algorithmic Speed, CS Fundamentals'}
        ],
        'roles': [
            {
                'id': 'walmart_sde1',
                'role_name': 'Software Development Engineer I (SDE-1)',
                'hiring_program': 'Walmart Spark & CodeHers Campus Track',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Data Structures & Algorithms', 'Java / Python / C++', 'DBMS & SQL', 'Operating Systems', 'Low Level Design'],
                'eligibility': 'B.Tech/M.Tech in CS/IT/Circuital, CGPA 7.0+, no backlogs.',
                'location': 'Bengaluru, Chennai'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerEarth)',
                'round_type': 'coding',
                'round_description': '2 Coding questions (Medium/Hard) + 15 MCQs on core CS fundamentals (DBMS, OS, OOP, CN).',
                'topics': ['Dynamic Programming', 'Graphs', 'DBMS Transactions', 'OS Scheduling'],
                'duration_minutes': 90,
                'source_url': 'https://tech.walmart.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1 Campus'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Live coding on HackerEarth / Teams. Problem solving with emphasis on time complexity, edge cases, and clean code.',
                'topics': ['Binary Trees', 'Priority Queues', 'Graph Shortest Path', 'Sliding Window'],
                'duration_minutes': 60,
                'source_url': 'https://tech.walmart.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: OOP & Low Level Design',
                'round_type': 'technical_interview',
                'round_description': 'Object-oriented modeling, database schema normalization, indexing, and mini-system design (e.g. Parking Lot, Elevator System).',
                'topics': ['Low Level Design', 'Design Patterns', 'Database Indexing', 'Concurrency'],
                'duration_minutes': 60,
                'source_url': 'https://tech.walmart.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 4,
                'round_name': 'Hiring Manager & Leadership Round',
                'round_type': 'behavioral',
                'round_description': 'Discussion on past projects, conflict handling, agile teamwork, and alignment with Walmart core values.',
                'topics': ['Service to the Customer', 'Respect for the Individual', 'Strive for Excellence', 'Act with Integrity'],
                'duration_minutes': 45,
                'source_url': 'https://tech.walmart.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Algorithms',
                'question': 'Given an array of meeting time intervals consisting of start and end times, find the minimum number of conference rooms required.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'Sort start and end times, or use min-heap to track active meetings.',
                'explanation': 'Sorting event points or min-heap achieves O(N log N) runtime with O(N) space.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(walmart)

    # Evaluated Tier 1 Additions: LinkedIn
    linkedin = {
        'id': 'linkedin',
        'name': 'LinkedIn',
        'tier': 'TIER_1',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://careers.linkedin.com/',
        'source_url': 'https://careers.linkedin.com/students',
        'description': "World's largest professional network (Microsoft group). Bengaluru engineering center builds critical distributed infrastructure, data pipelines, search, and feed ranking systems.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified university hiring roadmap for Early Career Software Engineer in Bengaluru.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹40 - 52 LPA',
            'fixed_salary': '₹20 - 24 LPA',
            'variable_bonus': '₹3 - 5 LPA',
            'stock_esops': '₹18 - 25 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer (University Graduate)', 'compensation': '₹40 - 52 LPA', 'focus': 'HackerRank OA, Advanced Algorithmic Coding, Systems Fundamentals, Host Matching'}
        ],
        'roles': [
            {
                'id': 'linkedin_swe',
                'role_name': 'Software Engineer (Early Career)',
                'hiring_program': 'LinkedIn University Recruiting',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Data Structures & Algorithms', 'Java / Python / C++', 'Distributed Systems Basics', 'OOP', 'DBMS'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 8.0+ CGPA, strong coding track record.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerRank)',
                'round_type': 'coding',
                'round_description': '3 challenging algorithmic questions focusing on graph traversal, dynamic programming, and string manipulation.',
                'topics': ['Graphs', 'Dynamic Programming', 'Tries', 'Complexity Analysis'],
                'duration_minutes': 90,
                'source_url': 'https://careers.linkedin.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SWE'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Coding 1: Data Structures',
                'round_type': 'technical_interview',
                'round_description': 'Live pair programming on CoderPad. Focuses on tree algorithms, heaps, and writing modular, production-ready code.',
                'topics': ['Binary Trees', 'Priority Queues', 'Hash Tables', 'Modular Code'],
                'duration_minutes': 60,
                'source_url': 'https://careers.linkedin.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SWE'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Coding 2: Systems & Algorithms',
                'round_type': 'technical_interview',
                'round_description': 'Advanced algorithmic problem solving and exploration of basic system architecture, caching, and database queries.',
                'topics': ['Graph Shortest Paths', 'Caching & Invalidation', 'SQL Optimization', 'Recursion'],
                'duration_minutes': 60,
                'source_url': 'https://careers.linkedin.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'University SWE'
            },
            {
                'round_order': 4,
                'round_name': 'Host Matching & Cultural Alignment',
                'round_type': 'behavioral',
                'round_description': 'Cultural conversation exploring LinkedIn values: Transformation, Integrity, Collaboration, Humor, and Results.',
                'topics': ['LinkedIn Culture', 'Collaboration', 'Humility', 'Curiosity'],
                'duration_minutes': 45,
                'source_url': 'https://careers.linkedin.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All LinkedIn Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Graph Algorithms',
                'question': 'Design an algorithm to find the degrees of separation between two LinkedIn members in a social graph with millions of nodes.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Bidirectional BFS traversal from both source and target nodes simultaneously.',
                'explanation': 'Bidirectional BFS cuts traversal time from O(b^d) to O(b^(d/2)), crucial for large social graphs.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    }
    companies.append(linkedin)

    # GCC / Finance Tier 1: Goldman Sachs
    gs = {
        'id': 'goldman_sachs',
        'name': 'Goldman Sachs',
        'tier': 'TIER_1',
        'company_type': 'GCC / Finance',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.goldmansachs.com/careers/',
        'source_url': 'https://www.goldmansachs.com/careers/students/programs/',
        'description': 'Premier global financial institution. The Bengaluru and Hyderabad engineering centers build high-frequency trading platforms, risk management engines, and financial cloud infrastructure.',
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified university hiring pipeline for Engineering Analyst roles across Indian campuses.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹24 - 32 LPA',
            'fixed_salary': '₹16 - 20 LPA',
            'variable_bonus': '₹4 - 7 LPA',
            'stock_esops': '₹3 - 5 LPA',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Engineering Campus Hiring Track (Analyst)', 'compensation': '₹24 - 32 LPA', 'focus': 'Aptitude & Advanced Math, DSA, OS/DBMS, Systems Architecture'}
        ],
        'roles': [
            {
                'id': 'gs_analyst',
                'role_name': 'Engineering Analyst (Campus)',
                'hiring_program': 'Goldman Sachs Engineering Campus Hiring',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Data Structures & Algorithms', 'Probability & Statistics', 'C++ / Java / Python', 'Operating Systems', 'DBMS & SQL'],
                'eligibility': 'B.Tech/M.Tech in CS/IT/ECE/EE/Maths, CGPA 7.5+, high quantitative aptitude.',
                'location': 'Bengaluru, Hyderabad'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Aptitude & Coding Assessment (HackerRank)',
                'round_type': 'aptitude',
                'round_description': 'Rigorous test with sections: Numerical Computation, Advanced Mathematics & Probability, CS MCQs, and 2 Coding problems.',
                'topics': ['Probability & Combinatorics', 'Quantitative Aptitude', 'Dynamic Programming', 'Graph Theory'],
                'duration_minutes': 135,
                'source_url': 'https://www.goldmansachs.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Engineering Analyst'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Algorithmic problem solving on CoderPad. Focus on binary trees, dynamic programming, priority queues, and time/space mathematical proofs.',
                'topics': ['Binary Trees', 'Priority Queues', 'DP on Subsets', 'Mathematical Proofs'],
                'duration_minutes': 60,
                'source_url': 'https://www.goldmansachs.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Engineering Analyst'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: Core CS & Systems',
                'round_type': 'technical_interview',
                'round_description': 'Operating systems internals (process vs thread, synchronization), database transaction isolation levels, and low-level object-oriented design.',
                'topics': ['Process Synchronization', 'DB Isolation Levels', 'OOP Design', 'Deadlocks'],
                'duration_minutes': 60,
                'source_url': 'https://www.goldmansachs.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Engineering Analyst'
            },
            {
                'round_order': 4,
                'round_name': 'Senior Leadership & Behavioral Fit',
                'round_type': 'behavioral',
                'round_description': 'Discussion with Managing Directors on past projects, high-stakes trade-offs, analytical problem solving, and Goldman Sachs core values.',
                'topics': ['Integrity', 'Client Service', 'Excellence', 'Partnership'],
                'duration_minutes': 45,
                'source_url': 'https://www.goldmansachs.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Analyst Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Probability & Algorithms',
                'question': 'Given an array representing stock prices over time, calculate the maximum profit from at most K transactions.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Dynamic programming with state DP[k][i] = max(DP[k][i-1], price[i] + max_diff).',
                'explanation': 'Optimized DP computes maximum profit in O(K*N) time and O(K) space.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.25, 'coding': 0.45, 'interview': 0.30}
    }
    companies.append(gs)


    # =========================================================================
    # TIER 2: Product Companies & Technology Businesses
    # =========================================================================

    # 1. Intuit
    intuit = {
        'id': 'intuit',
        'name': 'Intuit',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.intuit.com/careers/',
        'source_url': 'https://www.intuit.com/careers/university-recruiting/',
        'description': 'Global financial technology platform powering TurboTax, QuickBooks, and Credit Karma. Bangalore engineering center focuses on clean code craftsmanship, customer-driven innovation, and resilient microservices.',
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified university hiring pipeline for Software Engineer 1 campus track.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹28 - 36 LPA',
            'fixed_salary': '₹16 - 18 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹10 - 15 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer 1 (Campus)', 'compensation': '₹28 - 36 LPA', 'focus': 'Craft Demonstration, DSA, Clean Code, Customer Obsession'}
        ],
        'roles': [
            {
                'id': 'intuit_swe1',
                'role_name': 'Software Engineer 1',
                'hiring_program': 'Intuit Campus Recruiting',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Data Structures & Algorithms', 'Java / Python / JavaScript', 'OOP', 'REST APIs', 'Clean Architecture'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.5+ CGPA.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerRank)',
                'round_type': 'coding',
                'round_description': '3-4 algorithmic problems covering arrays, strings, hash tables, and dynamic programming.',
                'topics': ['Dynamic Programming', 'Hash Maps', 'Strings', 'Complexity Analysis'],
                'duration_minutes': 90,
                'source_url': 'https://www.intuit.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SWE-1 Campus'
            },
            {
                'round_order': 2,
                'round_name': 'Craft Demonstration & Project Presentation',
                'round_type': 'technical_interview',
                'round_description': 'Candidate presents a significant technical project, explaining architecture, design choices, unit testing, and trade-offs.',
                'topics': ['System Architecture', 'Design Patterns', 'Testing Strategies', 'Code Craftsmanship'],
                'duration_minutes': 45,
                'source_url': 'https://www.intuit.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SWE-1'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Coding & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Pair programming on Trees, Graphs, and Hashmaps with strict evaluation of clean code and readability.',
                'topics': ['Binary Trees', 'Graphs', 'Hash Tables', 'Refactoring'],
                'duration_minutes': 60,
                'source_url': 'https://www.intuit.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SWE-1'
            },
            {
                'round_order': 4,
                'round_name': 'Values & Assessor Interview',
                'round_type': 'behavioral',
                'round_description': 'Evaluation of Intuit values: Be passionate, Be bold, Be decisive, Learn fast, Win together.',
                'topics': ['Customer Empathy', 'Winning Together', 'Courage', 'Curiosity'],
                'duration_minutes': 45,
                'source_url': 'https://www.intuit.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Intuit Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Data Structures',
                'question': 'Design an LRU Cache data structure that supports get and put operations in O(1) time complexity.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'Combine a doubly linked list with a hash map of node pointers.',
                'explanation': 'Hash map allows O(1) access to nodes; doubly linked list allows O(1) removal and head-insertion.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(intuit)

    # 2. PhonePe
    phonepe = {
        'id': 'phonepe',
        'name': 'PhonePe',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.phonepe.com/careers/',
        'source_url': 'https://www.phonepe.com/careers/university/',
        'description': "India's market-leading UPI digital payments platform. Renowned for its challenging Machine Coding rounds testing Low Level Design, thread-safety, and clean OOP architecture.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified hiring workflow for early-career Software Engineers.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹28 - 35 LPA',
            'fixed_salary': '₹18 - 22 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹8 - 12 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer (Early Career)', 'compensation': '₹28 - 35 LPA', 'focus': 'Machine Coding (LLD), Advanced DSA, Multi-threading'}
        ],
        'roles': [
            {
                'id': 'phonepe_swe',
                'role_name': 'Software Engineer',
                'hiring_program': 'PhonePe Campus & Off-campus SDE Drive',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Object Oriented Design', 'Data Structures & Algorithms', 'Machine Coding', 'Java / Kotlin / Python', 'Concurrency'],
                'eligibility': 'B.Tech/B.E in CS/IT/Circuital, CGPA 7.5+.',
                'location': 'Bengaluru, Pune'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (OA)',
                'round_type': 'coding',
                'round_description': '3 Algorithmic problems on HackerEarth. High emphasis on binary search, dynamic programming, and graphs.',
                'topics': ['Dynamic Programming', 'Binary Search on Answer', 'Graph Traversal'],
                'duration_minutes': 90,
                'source_url': 'https://www.phonepe.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 2,
                'round_name': 'Machine Coding Round (LLD)',
                'round_type': 'technical_interview',
                'round_description': '2.5-hour live implementation challenge (e.g. In-memory Message Broker, Splitwise, Bowling Alley). Evaluated on working code, concurrency locks, and design patterns.',
                'topics': ['Low Level Design', 'SOLID Principles', 'Thread Safety', 'In-memory Storage', 'Extensibility'],
                'duration_minutes': 150,
                'source_url': 'https://www.phonepe.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 3,
                'round_name': 'Problem Solving & Core CS',
                'round_type': 'technical_interview',
                'round_description': 'In-depth DSA coding, time-space trade-offs, database indexing, and transaction ACID properties.',
                'topics': ['Trees & Graphs', 'DBMS Indexing', 'Transactions', 'Operating Systems'],
                'duration_minutes': 60,
                'source_url': 'https://www.phonepe.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 4,
                'round_name': 'Techno-Managerial & Culture Fit',
                'round_type': 'behavioral',
                'round_description': 'Evaluation of engineering excellence, ownership, problem decomposition, and culture alignment with PhonePe leadership.',
                'topics': ['Ownership', 'Bias for Action', 'Engineering Excellence', 'High-Scale Mindset'],
                'duration_minutes': 45,
                'source_url': 'https://www.phonepe.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All PhonePe Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Machine Coding',
                'question': 'Design an in-memory pub-sub message queue supporting multiple topics, concurrent consumer groups, and message offset tracking.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Clean decoupled Topic, ConsumerGroup, and MessageHandler with ReentrantLock or ConcurrentHashMap.',
                'explanation': 'Tests mastery of concurrent data structures, clean OOP encapsulation, and zero external dependency coding.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    }
    companies.append(phonepe)

    # 3. Razorpay
    razorpay = {
        'id': 'razorpay',
        'name': 'Razorpay',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://razorpay.com/jobs/',
        'source_url': 'https://razorpay.com/careers/university/',
        'description': "India's premier fintech payments and banking platform for businesses. Engineering evaluates clean code, reliable API design, idempotent payment flows, and data structures.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified hiring workflow for SDE-1 university graduates.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹22 - 30 LPA',
            'fixed_salary': '₹16 - 20 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹4 - 7 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Development Engineer I (SDE-1)', 'compensation': '₹22 - 30 LPA', 'focus': 'DSA, Clean OOP, REST API Design, Database Transactions'}
        ],
        'roles': [
            {
                'id': 'razorpay_sde1',
                'role_name': 'Software Development Engineer I',
                'hiring_program': 'Razorpay Early Career SDE Drive',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Data Structures & Algorithms', 'Node.js / Go / Java / Python', 'DBMS & SQL', 'API Design', 'OOP'],
                'eligibility': 'B.Tech in CS/IT/Circuital, 7.0+ CGPA.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerRank)',
                'round_type': 'coding',
                'round_description': '3 coding problems on arrays, hash maps, binary trees, and basic dynamic programming.',
                'topics': ['Arrays', 'Binary Trees', 'Hash Tables', 'Greedy Algorithms'],
                'duration_minutes': 90,
                'source_url': 'https://razorpay.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Round 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Algorithmic problem solving focusing on clean code, edge cases, and runtime efficiency.',
                'topics': ['Graphs', 'Heaps', 'Recursion', 'Time Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://razorpay.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Round 2: Architecture & Clean Code',
                'round_type': 'technical_interview',
                'round_description': 'Object-oriented design, database indexing, idempotency in transactional systems, and REST API conventions.',
                'topics': ['Idempotency', 'Database Transactions', 'OOP Design', 'REST APIs'],
                'duration_minutes': 60,
                'source_url': 'https://razorpay.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 4,
                'round_name': 'Culture Fit & Hiring Manager',
                'round_type': 'behavioral',
                'round_description': 'Discussion on Razorpay values: Transparency, Ownership, Speed with Quality, and Customer First.',
                'topics': ['Ownership', 'Customer Obsession', 'Speed of Execution', 'Integrity'],
                'duration_minutes': 45,
                'source_url': 'https://razorpay.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Razorpay Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Systems & DB',
                'question': 'How do you design an idempotent payment processing API to prevent duplicate charges when a user retries?',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'Use a unique client-generated Idempotency-Key stored with unique constraint in a transactional DB.',
                'explanation': 'Ensures duplicate HTTP requests return cached response without executing secondary debit actions.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(razorpay)

    # 4. Swiggy
    swiggy = {
        'id': 'swiggy',
        'name': 'Swiggy',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://careers.swiggy.com/',
        'source_url': 'https://careers.swiggy.com/campus',
        'description': "Leading on-demand convenience and food delivery platform. Renowned for practical Machine Coding, clean Low Level Design, and algorithmic efficiency.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified hiring process for SDE-1 campus and off-campus drives.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹24 - 32 LPA',
            'fixed_salary': '₹16 - 19 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹6 - 10 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'SDE-1 (Early Career)', 'compensation': '₹24 - 32 LPA', 'focus': 'Machine Coding (LLD), Algorithmic DSA, Multi-threading'}
        ],
        'roles': [
            {
                'id': 'swiggy_sde1',
                'role_name': 'Software Development Engineer I (SDE-1)',
                'hiring_program': 'Swiggy Campus & Early Careers',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Object Oriented Design', 'Data Structures & Algorithms', 'Machine Coding', 'Java / Go / Python', 'DBMS'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.5+ CGPA.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerRank)',
                'round_type': 'coding',
                'round_description': '3 algorithmic questions on dynamic programming, arrays, and graph traversal.',
                'topics': ['Dynamic Programming', 'Graph BFS/DFS', 'Binary Search'],
                'duration_minutes': 90,
                'source_url': 'https://careers.swiggy.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 2,
                'round_name': 'Machine Coding Round (LLD)',
                'round_type': 'technical_interview',
                'round_description': 'Design and code a working low-level system in 90 minutes (e.g. Food Delivery Routing, Coupon System, Snake & Ladder).',
                'topics': ['Low Level Design', 'Design Patterns', 'Code Extensibility', 'Error Handling'],
                'duration_minutes': 90,
                'source_url': 'https://careers.swiggy.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 3,
                'round_name': 'DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Deep algorithmic drill on binary trees, graph algorithms, and space-time optimization.',
                'topics': ['Binary Trees', 'Priority Queues', 'Graph Shortest Paths', 'Recursion'],
                'duration_minutes': 60,
                'source_url': 'https://careers.swiggy.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 4,
                'round_name': 'Hiring Manager & Values Round',
                'round_type': 'behavioral',
                'round_description': 'Discussion on Swiggy values: Consumer Comes First, Displaying Urgency, Always Be Curious, and Stand Out.',
                'topics': ['Customer Obsession', 'Ownership', 'Urgency', 'Team Dynamics'],
                'duration_minutes': 45,
                'source_url': 'https://careers.swiggy.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Swiggy Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Machine Coding',
                'question': 'Design and code an in-memory Coupon Evaluation service that applies flat or percentage discounts with max-cap rules.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Strategy pattern for DiscountStrategy with clean validation and unit tests.',
                'explanation': 'Evaluates Strategy and Factory design patterns without hardcoding business rules.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    }
    companies.append(swiggy)

    # 5. Zomato
    zomato = {
        'id': 'zomato',
        'name': 'Zomato',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.zomato.com/careers',
        'source_url': 'https://www.zomato.com/careers',
        'description': "Leading food delivery and quick-commerce (Blinkit) ecosystem. Fast-paced engineering culture emphasizing speed of execution, algorithmic problem solving, and backend architecture.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Candidate-reported interview experiences across campus and off-campus SDE tracks.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹20 - 28 LPA',
            'fixed_salary': '₹15 - 18 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹3 - 7 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Development Engineer (Campus)', 'compensation': '₹20 - 28 LPA', 'focus': 'Fast Algorithmic Coding, Backend Fundamentals, OOP, Database Optimization'}
        ],
        'roles': [
            {
                'id': 'zomato_sde',
                'role_name': 'Software Development Engineer',
                'hiring_program': 'Zomato Early Careers',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Data Structures & Algorithms', 'Python / Go / Node.js / Java', 'DBMS & SQL', 'REST APIs'],
                'eligibility': 'B.Tech in CS/IT, 7.0+ CGPA, strong coding speed.',
                'location': 'Gurugram'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Coding Assessment',
                'round_type': 'coding',
                'round_description': '3 competitive coding problems focusing on arrays, dynamic programming, and greedy algorithms.',
                'topics': ['Dynamic Programming', 'Hash Maps', 'Greedy Algorithms'],
                'duration_minutes': 90,
                'source_url': 'https://www.zomato.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Round 1: DSA & Speed Coding',
                'round_type': 'technical_interview',
                'round_description': 'Live pair programming with strong focus on code correctness, edge cases, and time complexity.',
                'topics': ['Trees', 'Graphs', 'String Algorithms', 'Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://www.zomato.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Round 2: Core CS & System Basics',
                'round_type': 'technical_interview',
                'round_description': 'Database indexing, caching with Redis, asynchronous queues, and OOP design.',
                'topics': ['Database Normalization', 'Caching Strategies', 'Message Queues', 'OOP'],
                'duration_minutes': 60,
                'source_url': 'https://www.zomato.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE'
            },
            {
                'round_order': 4,
                'round_name': 'Founder / Cultural Fit Round',
                'round_type': 'behavioral',
                'round_description': 'Discussion on mindset, hustle, ownership, and handling hyper-growth e-commerce delivery peaks.',
                'topics': ['Ownership', 'Hustle Mindset', 'Team Collaboration', 'Problem Solving'],
                'duration_minutes': 45,
                'source_url': 'https://www.zomato.com/careers',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Algorithms',
                'question': 'Given a stream of delivery rider locations (latitude, longitude), find the K closest drivers to a restaurant location in real time.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'Use a max-heap of size K or QuadTree/Geohash spatial index.',
                'explanation': 'Max-heap of size K maintains top K closest riders in O(N log K) time.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(zomato)

    # 6. Meesho
    meesho = {
        'id': 'meesho',
        'name': 'Meesho',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.meesho.io/careers',
        'source_url': 'https://www.meesho.io/careers',
        'description': "India's fastest-growing social commerce and e-commerce marketplace. Engineering focuses on scalable microservices, low cost-per-order architecture, and algorithmic optimization.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Candidate-reported hiring experiences for SDE-1 early career positions.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹22 - 30 LPA',
            'fixed_salary': '₹16 - 18 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹4 - 9 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'SDE-1 (Campus & Early Career)', 'compensation': '₹22 - 30 LPA', 'focus': 'Algorithmic DSA, Machine Coding basics, Clean Code, Core Systems'}
        ],
        'roles': [
            {
                'id': 'meesho_sde1',
                'role_name': 'Software Development Engineer I',
                'hiring_program': 'Meesho Early Career',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Data Structures & Algorithms', 'Java / Python / Go', 'OOP', 'DBMS', 'Operating Systems'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.0+ CGPA.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerEarth)',
                'round_type': 'coding',
                'round_description': '3 Coding questions on dynamic programming, arrays, and graph algorithms.',
                'topics': ['Dynamic Programming', 'Binary Search', 'Hash Tables'],
                'duration_minutes': 90,
                'source_url': 'https://www.meesho.io',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 2,
                'round_name': 'Problem Solving & DSA',
                'round_type': 'technical_interview',
                'round_description': 'Live algorithmic problem solving on CoderPad. Trees, recursion, dynamic programming, and heaps.',
                'topics': ['Binary Trees', 'Heaps', 'Sliding Window', 'Recursion'],
                'duration_minutes': 60,
                'source_url': 'https://www.meesho.io',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 3,
                'round_name': 'Machine Coding / Core Systems',
                'round_type': 'technical_interview',
                'round_description': 'Low-level design of mini services, thread safety, database schema design, and ACID transactions.',
                'topics': ['Low Level Design', 'DBMS Transactions', 'OS Threads', 'Clean Code'],
                'duration_minutes': 60,
                'source_url': 'https://www.meesho.io',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 4,
                'round_name': 'Cultural Values & Managerial',
                'round_type': 'behavioral',
                'round_description': 'Evaluation against Meesho cultural mantas: User first, Think 10X, Act with speed, and Take ownership.',
                'topics': ['User First', 'Speed over Perfection', 'Ownership', 'Problem Solving'],
                'duration_minutes': 45,
                'source_url': 'https://www.meesho.io',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Data Structures',
                'question': 'Given an array of integers representing item prices, find the contiguous subarray with the largest sum (Kadane’s algorithm) and return the indices.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'BEGINNER',
                'options': None,
                'correct_answer': 'Kadane algorithm tracks max_so_far and max_ending_here with start/end indices in O(N).',
                'explanation': 'Single linear pass achieves optimal O(N) runtime and O(1) space.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(meesho)

    # 7. CRED
    cred = {
        'id': 'cred',
        'name': 'CRED',
        'tier': 'TIER_2',
        'company_type': 'Startup',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://cred.club/careers',
        'source_url': 'https://cred.club/careers',
        'description': "Fintech platform rewarding creditworthy individuals. Famous for extremely high design standards, strict Machine Coding expectations, and clean modular code.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Candidate-reported interview experiences and verified recruitment patterns.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹30 - 40 LPA',
            'fixed_salary': '₹18 - 24 LPA',
            'variable_bonus': '₹3 - 4 LPA',
            'stock_esops': '₹9 - 14 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer (Backend / Frontend)', 'compensation': '₹30 - 40 LPA', 'focus': 'Strict Machine Coding, Low Level Architecture, Problem Solving, High Bar'}
        ],
        'roles': [
            {
                'id': 'cred_swe',
                'role_name': 'Software Engineer',
                'hiring_program': 'CRED Early Careers',
                'difficulty_level': 'ADVANCED',
                'required_skills': ['Clean Architecture', 'Data Structures & Algorithms', 'Machine Coding', 'Java / Kotlin / Go / React', 'Concurrency'],
                'eligibility': 'B.Tech in CS/IT, high problem solving bar.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerEarth)',
                'round_type': 'coding',
                'round_description': '3 Hard algorithmic problems with strict time constraints on dynamic programming and graph structures.',
                'topics': ['Dynamic Programming', 'Graph Theory', 'String Parsing'],
                'duration_minutes': 90,
                'source_url': 'https://cred.club',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 2,
                'round_name': 'Machine Coding Round (LLD)',
                'round_type': 'technical_interview',
                'round_description': '2-hour implementation challenge. Requires runnable code, modular interfaces, unit tests, and design patterns (e.g. Snake & Ladder, In-memory Cache, Payment Gateway router).',
                'topics': ['Low Level Design', 'Design Patterns', 'SOLID Principles', 'Unit Testing', 'Clean Architecture'],
                'duration_minutes': 120,
                'source_url': 'https://cred.club',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 3,
                'round_name': 'Data Structures & Algorithmic Drill',
                'round_type': 'technical_interview',
                'round_description': 'Advanced algorithmic problem solving, concurrency primitives, and memory efficiency.',
                'topics': ['Advanced Trees', 'Tries', 'Concurrency', 'Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://cred.club',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 4,
                'round_name': 'Culture & Leadership Round',
                'round_type': 'behavioral',
                'round_description': 'Deep discussion on high agency, aesthetic taste, self-drive, and ownership.',
                'topics': ['High Agency', 'Aesthetic Bar', 'Extreme Ownership', 'Truth Seeking'],
                'duration_minutes': 45,
                'source_url': 'https://cred.club',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Machine Coding',
                'question': 'Design and implement a Snake and Ladder game with customizable board size, multiple players, and custom dice rolling strategies.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'ADVANCED',
                'options': None,
                'correct_answer': 'Decoupled Board, Player, Dice, and GameEngine with state transition checks.',
                'explanation': 'Demonstrates clean object-oriented design, separation of concerns, and testable code.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.55, 'interview': 0.30}
    }
    companies.append(cred)

    # 8. Freshworks
    freshworks = {
        'id': 'freshworks',
        'name': 'Freshworks',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.freshworks.com/company/careers/',
        'source_url': 'https://www.freshworks.com/company/careers/students/',
        'description': "Global SaaS company building customer engagement and ITSM software. Engineering culture values craftsmanship, REST APIs, database indexing, and user-friendly product development.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified campus hiring pipeline for Product Engineer roles across Chennai and Bengaluru centers.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹14 - 18 LPA',
            'fixed_salary': '₹10 - 14 LPA',
            'variable_bonus': '₹1.5 - 2 LPA',
            'stock_esops': '₹2.5 - 4 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Product Engineer (Campus)', 'compensation': '₹14 - 18 LPA', 'focus': 'Aptitude & Coding OA, DSA, Web Tech & Databases, OOP'}
        ],
        'roles': [
            {
                'id': 'freshworks_pe',
                'role_name': 'Product Engineer',
                'hiring_program': 'Freshworks Campus Placement Drive',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Data Structures & Algorithms', 'Ruby / Java / Python / JavaScript', 'DBMS & SQL', 'Web Architecture', 'OOP'],
                'eligibility': 'B.Tech in CS/IT/Circuital, 7.0+ CGPA.',
                'location': 'Chennai, Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerEarth)',
                'round_type': 'coding',
                'round_description': '20 MCQs on CS fundamentals, Aptitude, plus 2 Coding questions on arrays, strings, and hash maps.',
                'topics': ['Quantitative Aptitude', 'Data Structures', 'DBMS Queries', 'OOP'],
                'duration_minutes': 90,
                'source_url': 'https://www.freshworks.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Product Engineer'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Coding',
                'round_type': 'technical_interview',
                'round_description': 'Pair programming on binary trees, arrays, recursion, and string manipulation.',
                'topics': ['Binary Trees', 'Hash Tables', 'Recursion', 'Time Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://www.freshworks.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Product Engineer'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: Web Tech & DBMS',
                'round_type': 'technical_interview',
                'round_description': 'Evaluation of database indexing, SQL joins, REST architecture, HTTP protocol, and mini-design.',
                'topics': ['SQL Joins & Indexing', 'RESTful APIs', 'OOP Design', 'Web Protocols'],
                'duration_minutes': 60,
                'source_url': 'https://www.freshworks.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Product Engineer'
            },
            {
                'round_order': 4,
                'round_name': 'HR & Cultural Alignment',
                'round_type': 'behavioral',
                'round_description': 'Discussion on Freshworks values (CHAT: Craftsmanship, Happy Work Environment, Agility, True Friend to Customer).',
                'topics': ['Craftsmanship', 'Happy Work Environment', 'Customer Empathy', 'Teamwork'],
                'duration_minutes': 45,
                'source_url': 'https://www.freshworks.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Database & SQL',
                'question': 'Explain the difference between clustered and non-clustered indexes in a relational database, and when each should be applied.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'BEGINNER',
                'options': None,
                'correct_answer': 'Clustered index defines physical order of data (one per table); non-clustered creates separate B-tree pointer table.',
                'explanation': 'Essential for evaluating understanding of database performance and disk I/O costs.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.25, 'coding': 0.45, 'interview': 0.30}
    }
    companies.append(freshworks)

    # 9. Zoho
    zoho = existing_map['zoho'].copy()
    zoho.update({
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹6 - 10 LPA',
            'fixed_salary': '₹6 - 8.5 LPA',
            'variable_bonus': '₹0.5 - 1.5 LPA',
            'stock_esops': 'None (Private bootstrapped company)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Developer (Campus / Off-campus)', 'compensation': '₹6 - 10 LPA', 'focus': 'C/Java Output MCQs, Pattern/Basic Programming, Advanced Loops/Recursion, Mini Design'}
        ],
        'evaluation_weights': {'aptitude': 0.25, 'coding': 0.50, 'interview': 0.25}
    })
    companies.append(zoho)

    # 10. Groww
    groww = {
        'id': 'groww',
        'name': 'Groww',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://groww.in/careers',
        'source_url': 'https://groww.in/careers',
        'description': "India's leading financial investment and stockbroking platform. Engineering culture is focused on high-throughput microservices, transaction reliability, and algorithmic problem solving.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Candidate-reported interview experiences across SDE-1 recruitment cycles.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹20 - 26 LPA',
            'fixed_salary': '₹15 - 18 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹3 - 6 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'SDE-1 (Campus)', 'compensation': '₹20 - 26 LPA', 'focus': 'DSA, Java / Go / Spring Boot, Database Transactions, OOP'}
        ],
        'roles': [
            {
                'id': 'groww_sde1',
                'role_name': 'Software Development Engineer I',
                'hiring_program': 'Groww Early Careers',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Data Structures & Algorithms', 'Java / Spring Boot / Go', 'DBMS & SQL', 'Concurrency', 'REST APIs'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.5+ CGPA.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerEarth)',
                'round_type': 'coding',
                'round_description': '3 Coding problems on arrays, dynamic programming, and trees.',
                'topics': ['Dynamic Programming', 'Binary Trees', 'Hash Tables'],
                'duration_minutes': 90,
                'source_url': 'https://groww.in',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Pair programming on binary trees, graph traversals, and hash map design.',
                'topics': ['Binary Trees', 'Graph Traversal', 'Hash Maps', 'Time Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://groww.in',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: Core CS & Low Level Design',
                'round_type': 'technical_interview',
                'round_description': 'Object-oriented modeling, database concurrency locks, ACID properties, and microservice communication.',
                'topics': ['OOP Modeling', 'Concurrency Locks', 'ACID Isolation', 'REST APIs'],
                'duration_minutes': 60,
                'source_url': 'https://groww.in',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SDE-1'
            },
            {
                'round_order': 4,
                'round_name': 'Cultural Alignment & Leadership',
                'round_type': 'behavioral',
                'round_description': 'Discussion on customer focus, agile execution, ownership, and integrity in financial products.',
                'topics': ['Ownership', 'Customer First', 'Agile Mindset', 'Integrity'],
                'duration_minutes': 45,
                'source_url': 'https://groww.in',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Concurrency',
                'question': 'How do you handle race conditions when two users attempt to purchase the same limited-inventory bond or stock concurrently?',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'Use optimistic locking with version column or pessimistic SELECT FOR UPDATE in DB transaction.',
                'explanation': 'Guarantees serializable consistency and avoids negative inventory or double spending.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(groww)

    # 11. Zerodha
    zerodha = {
        'id': 'zerodha',
        'name': 'Zerodha',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://zerodha.com/careers',
        'source_url': 'https://zerodha.tech/',
        'description': "India's largest retail stockbroker and prominent FOSS (Free and Open Source Software) advocate. Engineering culture eschews corporate bureaucracy, valuing simple, minimalistic, reliable code in Go, Python, and PostgreSQL.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Candidate reports and published Zerodha Tech blog guidelines. Heavy emphasis on open-source contributions.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹15 - 22 LPA',
            'fixed_salary': '₹12 - 18 LPA',
            'variable_bonus': '₹2 - 4 LPA',
            'stock_esops': 'None (Bootstrapped, profit-sharing model)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer (FOSS & Systems)', 'compensation': '₹15 - 22 LPA', 'focus': 'Clean Architecture, Go/Python, PostgreSQL, FOSS Contributions, Take-home Code'}
        ],
        'roles': [
            {
                'id': 'zerodha_swe',
                'role_name': 'Software Engineer',
                'hiring_program': 'Zerodha Engineering Hiring',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Python / Go / C', 'PostgreSQL & SQL', 'Unix Systems & CLI', 'Network Protocols', 'FOSS Contributions'],
                'eligibility': 'Deep hands-on coding proficiency, strong open-source presence.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Code Review / Open Source Assessment',
                'round_type': 'technical_interview',
                'round_description': 'Evaluation of candidate’s GitHub repositories, open-source pull requests, or a concise take-home project.',
                'topics': ['Clean Code', 'Git Workflows', 'Unix Philosophy', 'Testing'],
                'duration_minutes': 60,
                'source_url': 'https://zerodha.tech',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 2,
                'round_name': 'Pair Programming: Systems & Data Structures',
                'round_type': 'technical_interview',
                'round_description': 'Live pair programming with Zerodha engineers solving real-world backend plumbing problems.',
                'topics': ['Go / Python Concurrency', 'Data Pipelines', 'Socket I/O', 'Memory Layout'],
                'duration_minutes': 60,
                'source_url': 'https://zerodha.tech',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 3,
                'round_name': 'Database Internals & Networking',
                'round_type': 'technical_interview',
                'round_description': 'Deep dive into PostgreSQL indexing, connection pooling, TCP/UDP sockets, and operating system calls.',
                'topics': ['PostgreSQL Internals', 'Connection Pooling', 'TCP Flow Control', 'Linux Syscalls'],
                'duration_minutes': 60,
                'source_url': 'https://zerodha.tech',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 4,
                'round_name': 'Culture Fit & Engineering Philosophy',
                'round_type': 'behavioral',
                'round_description': 'Discussion on minimalistic software development, avoiding framework bloat, and long-term sustainability.',
                'topics': ['FOSS Values', 'Simplicity in Design', 'Autonomy', 'Pragmatism'],
                'duration_minutes': 45,
                'source_url': 'https://zerodha.tech',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Systems & DB',
                'question': 'How does PostgreSQL implement Multi-Version Concurrency Control (MVCC), and what is the role of VACUUM?',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'MVCC keeps row versions using xmin/xmax transaction IDs; VACUUM reclaims dead tuples.',
                'explanation': 'Core concept for high-throughput transactional database management at Zerodha.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.15, 'coding': 0.50, 'interview': 0.35}
    }
    companies.append(zerodha)

    # 12. Postman
    postman = {
        'id': 'postman',
        'name': 'Postman',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.postman.com/careers/',
        'source_url': 'https://www.postman.com/careers/university/',
        'description': "World's leading API collaboration platform used by over 30 million developers. Engineering assesses API architecture, JavaScript/Node.js/Go internals, networking protocols, and clean problem solving.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified university hiring pipeline for Software Engineer roles.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹24 - 32 LPA',
            'fixed_salary': '₹16 - 20 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹6 - 10 LPA (ESOPs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer (Early Career)', 'compensation': '₹24 - 32 LPA', 'focus': 'API Design, JavaScript/Go, DSA, HTTP Protocols'}
        ],
        'roles': [
            {
                'id': 'postman_swe',
                'role_name': 'Software Engineer',
                'hiring_program': 'Postman Early Careers',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['JavaScript / TypeScript / Go', 'API Design & Protocols', 'Data Structures & Algorithms', 'Web Architecture', 'OOP'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.5+ CGPA.',
                'location': 'Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (HackerEarth)',
                'round_type': 'coding',
                'round_description': 'API design scenario + 2 algorithmic coding problems focusing on string parsing, trees, and hash tables.',
                'topics': ['API Conventions', 'Binary Trees', 'Hash Tables', 'String Parsing'],
                'duration_minutes': 90,
                'source_url': 'https://www.postman.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Round 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Live algorithmic coding on trees, recursion, sliding windows, and space-time optimization.',
                'topics': ['Binary Trees', 'Recursion', 'Sliding Window', 'Complexity Analysis'],
                'duration_minutes': 60,
                'source_url': 'https://www.postman.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Round 2: API Architecture & Systems',
                'round_type': 'technical_interview',
                'round_description': 'Designing clean REST/GraphQL APIs, HTTP protocol status codes, authentication (OAuth2/JWT), and Node.js event loop.',
                'topics': ['REST API Design', 'HTTP/2 & WebSocket', 'Node.js Event Loop', 'Authentication'],
                'duration_minutes': 60,
                'source_url': 'https://www.postman.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Software Engineer'
            },
            {
                'round_order': 4,
                'round_name': 'Culture & Values Round',
                'round_type': 'behavioral',
                'round_description': 'Evaluation of Postman core values: User first, Openness, Curiosity, and Ownership.',
                'topics': ['Developer Empathy', 'Curiosity', 'Collaboration', 'Ownership'],
                'duration_minutes': 45,
                'source_url': 'https://www.postman.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Postman Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Networking & APIs',
                'question': 'Design a paginated REST API endpoint for retrieving high-volume collections, explaining trade-offs between offset-based vs cursor-based pagination.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'Cursor-based pagination (using index-backed pointer) provides consistent O(1) page access without offset drift.',
                'explanation': 'Cursor pagination avoids full table scans on large offsets and prevents duplicate/missing items during concurrent insertions.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.20, 'coding': 0.50, 'interview': 0.30}
    }
    companies.append(postman)

    # Evaluated Tier 2 Additions: Oracle, JPMorgan Chase, Wells Fargo
    # Oracle (Dual-track research)
    oracle = {
        'id': 'oracle',
        'name': 'Oracle',
        'tier': 'TIER_2',
        'company_type': 'Product',
        'blueprint_confidence': 'Medium',
        'research_status': 'Partially researched',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.oracle.com/in/corporate/careers/',
        'source_url': 'https://www.oracle.com/corporate/careers/students-grads/',
        'description': "Enterprise cloud infrastructure, database management systems, and enterprise applications giant. India hiring features dual profiles: high-bar OCI / Server Technologies (MTS) vs mass recruitment under Oracle Financial Services (OFSS).",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Early-career hiring profiles evaluated across India centers. Blueprint maps to the Oracle Server Technologies & OCI early-career engineering track.',
        'unresolved_conflicts': 'Dual hiring track in India: Oracle Cloud Infrastructure (OCI) / Server Tech conducts premier hiring (₹18-35 LPA with advanced DSA, systems, and OS), whereas OFSS conducts fresher campus drives (₹6-9 LPA with basic aptitude and SQL).',
        'compensation': {
            'total_ctc': '₹18 - 32 LPA',
            'fixed_salary': '₹14 - 18 LPA',
            'variable_bonus': '₹2 - 4 LPA',
            'stock_esops': '₹6 - 12 LPA (RSUs)',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'OCI & Server Technologies Track (MTS-1)', 'compensation': '₹18 - 32 LPA', 'focus': 'Advanced DSA, OS Memory Models, C++/Java, System Internals'},
            {'track_name': 'Oracle Financial Services (OFSS Track)', 'compensation': '₹6 - 9 LPA', 'focus': 'Aptitude, SQL Queries, Core Java Basics'}
        ],
        'roles': [
            {
                'id': 'oracle_mts',
                'role_name': 'Member of Technical Staff (MTS)',
                'hiring_program': 'Oracle University Campus Recruitment',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['C++ / Java / Python', 'Data Structures & Algorithms', 'Database Internals & SQL', 'Operating Systems', 'OOP'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.0+ CGPA, no active backlogs.',
                'location': 'Bengaluru, Hyderabad, Pune, Noida'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (Mettle / HackerRank)',
                'round_type': 'coding',
                'round_description': '2 Coding questions + MCQs on CS fundamentals (OS, DBMS, OOP, Computer Networks).',
                'topics': ['Binary Trees', 'Dynamic Programming', 'SQL Queries', 'OS Scheduling'],
                'duration_minutes': 90,
                'source_url': 'https://www.oracle.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'MTS Campus'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Algorithmic problem solving on trees, linked lists, graphs, and dynamic programming.',
                'topics': ['Binary Trees', 'Linked Lists', 'Graph Traversal', 'Time Complexity'],
                'duration_minutes': 60,
                'source_url': 'https://www.oracle.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'MTS'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: Database & Core Systems',
                'round_type': 'technical_interview',
                'round_description': 'In-depth database internals (B-Trees, indexing, transactions), operating system memory management, and project walkthrough.',
                'topics': ['B-Trees & Indexing', 'Transactions & ACID', 'Virtual Memory', 'OOP'],
                'duration_minutes': 60,
                'source_url': 'https://www.oracle.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'MTS'
            },
            {
                'round_order': 4,
                'round_name': 'Director & HR Interview',
                'round_type': 'behavioral',
                'round_description': 'Discussion on past engineering projects, career objectives, collaboration, and learning agility.',
                'topics': ['Project Deep Dive', 'Career Goals', 'Team Dynamics', 'Problem Solving'],
                'duration_minutes': 45,
                'source_url': 'https://www.oracle.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Oracle Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Database Internals',
                'question': 'How does a B+ Tree index differ from a B-Tree index, and why are B+ Trees preferred for disk-based relational databases?',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'INTERMEDIATE',
                'options': None,
                'correct_answer': 'B+ Trees store records only in leaf nodes connected by a linked list, maximizing branching factor and range query performance.',
                'explanation': 'Minimizes disk I/O seeks for range queries while keeping intermediate nodes small for memory caching.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.25, 'coding': 0.45, 'interview': 0.30}
    }
    companies.append(oracle)

    # JPMorgan Chase (GCC / Finance Tier 2)
    jpmorgan = {
        'id': 'jpmorgan',
        'name': 'JPMorgan Chase & Co.',
        'tier': 'TIER_2',
        'company_type': 'GCC / Finance',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://careers.jpmorgan.com/',
        'source_url': 'https://careers.jpmorgan.com/global/en/students/programs/software-engineer-program',
        'description': "Leading global financial services firm. The Software Engineer Program (SEP) in Bengaluru, Hyderabad, and Mumbai develops critical banking, transaction routing, and asset management platforms.",
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified university hiring pipeline for Software Engineer Program (SEP) campus track.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹16 - 22 LPA',
            'fixed_salary': '₹13 - 16 LPA',
            'variable_bonus': '₹2 - 4 LPA',
            'stock_esops': '₹1 - 2 LPA',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Software Engineer Program (SEP Campus)', 'compensation': '₹16 - 22 LPA', 'focus': 'HackerRank OA, HireVue Video Interview, Code for Good Hackathon / 2 Tech Rounds'}
        ],
        'roles': [
            {
                'id': 'jpmc_sep',
                'role_name': 'Software Engineer Program (SEP) Analyst',
                'hiring_program': 'JPMorgan Chase SEP Campus Hiring',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Java / Python / C++', 'Data Structures & Algorithms', 'OOP', 'DBMS & SQL', 'Agile Methodologies'],
                'eligibility': 'B.Tech/M.Tech in CS/IT/Circuital, 7.0+ CGPA.',
                'location': 'Bengaluru, Hyderabad, Mumbai'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Coding Assessment (HackerRank)',
                'round_type': 'coding',
                'round_description': '2 algorithmic coding problems + HireVue video response section covering behavioral situational questions.',
                'topics': ['Arrays', 'Dynamic Programming', 'String Processing', 'HireVue'],
                'duration_minutes': 90,
                'source_url': 'https://careers.jpmorgan.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SEP Campus'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Core Programming',
                'round_type': 'technical_interview',
                'round_description': 'Live algorithmic problem solving on CoderPad. Focus on binary trees, hash maps, linked lists, and code readability.',
                'topics': ['Binary Trees', 'Hash Tables', 'Linked Lists', 'Complexity Analysis'],
                'duration_minutes': 45,
                'source_url': 'https://careers.jpmorgan.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SEP'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: OOP, DBMS & Agile',
                'round_type': 'technical_interview',
                'round_description': 'Object-oriented programming principles, SQL joins and indexing, software development lifecycle, and project discussion.',
                'topics': ['OOP Principles', 'SQL Joins & Indexing', 'Agile & CI/CD', 'Project Walkthrough'],
                'duration_minutes': 45,
                'source_url': 'https://careers.jpmorgan.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'SEP'
            },
            {
                'round_order': 4,
                'round_name': 'HR & Behavioral Interview',
                'round_type': 'behavioral',
                'round_description': 'Discussion on teamwork, adaptability, communication, and JPMorgan Chase leadership values.',
                'topics': ['Leadership', 'Adaptability', 'Integrity', 'Communication'],
                'duration_minutes': 30,
                'source_url': 'https://careers.jpmorgan.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All SEP Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Data Structures',
                'question': 'Given a singly linked list, determine if it has a cycle in it using O(1) memory.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'BEGINNER',
                'options': None,
                'correct_answer': 'Floyd’s Cycle Finding Algorithm (Slow and Fast pointer approach).',
                'explanation': 'Slow pointer advances by 1, fast pointer advances by 2. If a cycle exists, they will collide in O(N) time.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.25, 'coding': 0.45, 'interview': 0.30}
    }
    companies.append(jpmorgan)

    # Wells Fargo (GCC / Finance Tier 2)
    wells_fargo = {
        'id': 'wells_fargo',
        'name': 'Wells Fargo',
        'tier': 'TIER_2',
        'company_type': 'GCC / Finance',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-20',
        'official_career_url': 'https://www.wellsfargojobs.com/',
        'source_url': 'https://www.wellsfargojobs.com/en/university-recruiting/',
        'description': 'Leading American multinational financial services provider. India tech centers in Hyderabad and Bengaluru build enterprise banking, regulatory compliance, risk modeling, and core payment systems.',
        'last_verified_at': '2026-10-20',
        'data_notice': 'Verified campus hiring pipeline for Program Associate / Software Engineer roles.',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹15 - 20 LPA',
            'fixed_salary': '₹12 - 15 LPA',
            'variable_bonus': '₹2 - 3 LPA',
            'stock_esops': '₹1 - 2 LPA',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Program Associate (Campus Hire)', 'compensation': '₹15 - 20 LPA', 'focus': 'Online Test (Aptitude + Coding), 2 Technical Rounds, Core CS & Java/Python'}
        ],
        'roles': [
            {
                'id': 'wf_associate',
                'role_name': 'Program Associate (Software Engineering)',
                'hiring_program': 'Wells Fargo Campus Early Careers',
                'difficulty_level': 'INTERMEDIATE',
                'required_skills': ['Java / Python / C++', 'Data Structures & Algorithms', 'DBMS & SQL Queries', 'Operating Systems', 'OOP'],
                'eligibility': 'B.Tech/M.Tech in CS/IT, 7.0+ CGPA, no active backlogs.',
                'location': 'Hyderabad, Bengaluru'
            }
        ],
        'hiring_process': [
            {
                'round_order': 1,
                'round_name': 'Online Assessment (AMCAT / HackerRank)',
                'round_type': 'aptitude',
                'round_description': 'Aptitude (Verbal, Logical, Quant) + CS Fundamentals MCQs + 2 Coding problems.',
                'topics': ['Quantitative Aptitude', 'Logical Reasoning', 'Data Structures', 'SQL Queries'],
                'duration_minutes': 100,
                'source_url': 'https://www.wellsfargojobs.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Program Associate'
            },
            {
                'round_order': 2,
                'round_name': 'Technical Interview 1: DSA & Problem Solving',
                'round_type': 'technical_interview',
                'round_description': 'Coding on arrays, strings, binary trees, recursion, and basic dynamic programming.',
                'topics': ['Binary Trees', 'Hash Tables', 'Recursion', 'Time Complexity'],
                'duration_minutes': 45,
                'source_url': 'https://www.wellsfargojobs.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Program Associate'
            },
            {
                'round_order': 3,
                'round_name': 'Technical Interview 2: Core CS & Databases',
                'round_type': 'technical_interview',
                'round_description': 'Evaluation of OOP concepts, DBMS normalization, SQL joins, transaction isolation, and project discussion.',
                'topics': ['OOP Principles', 'SQL Queries', 'DBMS Normalization', 'OS Concepts'],
                'duration_minutes': 45,
                'source_url': 'https://www.wellsfargojobs.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'Program Associate'
            },
            {
                'round_order': 4,
                'round_name': 'HR & Behavioral Interview',
                'round_type': 'behavioral',
                'round_description': 'Discussion on teamwork, learning agility, communication, and alignment with Wells Fargo values.',
                'topics': ['Collaboration', 'Integrity', 'Communication', 'Adaptability'],
                'duration_minutes': 30,
                'source_url': 'https://www.wellsfargojobs.com',
                'last_verified_at': '2026-10-20',
                'applicable_hiring_program': 'All Associate Roles'
            }
        ],
        'sample_questions': [
            {
                'topic': 'Database & SQL',
                'question': 'Write an SQL query to find the second highest salary of an employee from an Employee table.',
                'question_source': 'HISTORICAL_CANDIDATE_REPORT',
                'difficulty': 'BEGINNER',
                'options': None,
                'correct_answer': 'SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
                'explanation': 'Subquery finds max below overall maximum, working cleanly even with duplicates.'
            }
        ],
        'evaluation_weights': {'aptitude': 0.30, 'coding': 0.40, 'interview': 0.30}
    }
    companies.append(wells_fargo)


    # =========================================================================
    # TIER 3: IT Services & Mainstream Fresher Hiring
    # =========================================================================

    # 1. TCS
    tcs = existing_map['tcs'].copy()
    tcs.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹3.36 - 11.5 LPA',
            'fixed_salary': '₹3.36 - 9.0 LPA',
            'variable_bonus': 'Performance allowance & quarterly incentive',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'TCS Ninja Track', 'compensation': '₹3.36 LPA', 'focus': 'Foundational Cognitive, Numerical, Verbal, Basic Coding'},
            {'track_name': 'TCS Digital Track', 'compensation': '₹7.0 LPA', 'focus': 'Advanced Quantitative, Advanced Reasoning, Complex Coding (DP/Graphs)'},
            {'track_name': 'TCS Prime Track', 'compensation': '₹9.0 - 11.5 LPA', 'focus': 'Elite Systems Engineering, AI/Cloud Architectures, Advanced Algorithms'}
        ],
        'evaluation_weights': {'aptitude': 0.45, 'coding': 0.30, 'interview': 0.25}
    })
    companies.append(tcs)

    # 2. Infosys
    infosys = existing_map['infosys'].copy()
    infosys.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹3.6 - 9.5 LPA',
            'fixed_salary': '₹3.6 - 8.0 LPA',
            'variable_bonus': 'Performance bonus',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'System Engineer (SE)', 'compensation': '₹3.6 LPA', 'focus': 'Reasoning Ability, Mathematical Ability, Verbal, Pseudocode & 2 Basic Coding Problems'},
            {'track_name': 'Digital Specialist Engineer (DSE)', 'compensation': '₹6.25 LPA', 'focus': 'InfyTQ Certification, HackWithInfy, Dynamic Programming & Graph Algorithms'},
            {'track_name': 'Specialist Programmer (SP)', 'compensation': '₹9.5 LPA', 'focus': 'Competitive Programming, Advanced Algorithms, Data Structures Mastery'}
        ],
        'evaluation_weights': {'aptitude': 0.45, 'coding': 0.30, 'interview': 0.25}
    })
    companies.append(infosys)

    # 3. Wipro
    wipro = existing_map['wipro'].copy()
    wipro.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹3.5 - 6.5 LPA',
            'fixed_salary': '₹3.5 - 5.5 LPA',
            'variable_bonus': 'Standard performance incentive',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Project Engineer (Elite NTH)', 'compensation': '₹3.5 LPA', 'focus': 'Aptitude Test (Logical, Quant, English), Essay Writing, 2 Coding Questions'},
            {'track_name': 'Wipro Turbo / Velocity Track', 'compensation': '₹5.5 - 6.5 LPA', 'focus': 'Specialist Coding, Cloud/Full-Stack Skills, Advanced Interview'}
        ],
        'evaluation_weights': {'aptitude': 0.45, 'coding': 0.30, 'interview': 0.25}
    })
    companies.append(wipro)

    # 4. Cognizant (Moved from Tier 2 to Tier 3 Service)
    cognizant = existing_map['cognizant'].copy()
    cognizant.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹4.0 - 9.0 LPA',
            'fixed_salary': '₹4.0 - 8.0 LPA',
            'variable_bonus': 'Performance incentive',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'GenC Track', 'compensation': '₹4.0 LPA', 'focus': 'Communication, Quantitative Aptitude, Logical Reasoning, Basic Coding'},
            {'track_name': 'GenC Elevate Track', 'compensation': '₹4.25 - 5.5 LPA', 'focus': 'Intermediate Coding, Web Foundations / Database Skills'},
            {'track_name': 'GenC Next / Pro Track', 'compensation': '₹6.75 - 9.0 LPA', 'focus': 'Advanced Algorithmic Coding, Full Stack / Cloud Architecture'}
        ],
        'evaluation_weights': {'aptitude': 0.40, 'coding': 0.35, 'interview': 0.25}
    })
    companies.append(cognizant)

    # 5. Accenture (Moved from Tier 2 to Tier 3 Service)
    accenture = existing_map['accenture'].copy()
    accenture.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹4.5 - 11.0 LPA',
            'fixed_salary': '₹4.5 - 9.0 LPA',
            'variable_bonus': 'Joining & performance bonus',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Associate Software Engineer (ASE)', 'compensation': '₹4.5 LPA', 'focus': 'Cognitive & Technical Assessment, Coding Assessment, Automated Communication Test'},
            {'track_name': 'Advanced Associate Software Engineer (AASE / FSE)', 'compensation': '₹6.5 - 11.0 LPA', 'focus': 'Advanced Coding, Cloud/Full Stack architecture, Deep Technical Interview'}
        ],
        'evaluation_weights': {'aptitude': 0.40, 'coding': 0.35, 'interview': 0.25}
    })
    companies.append(accenture)

    # 6. Capgemini (Moved from Tier 2 to Tier 3 Service)
    capgemini = existing_map['capgemini'].copy()
    capgemini.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹4.0 - 7.5 LPA',
            'fixed_salary': '₹4.0 - 6.5 LPA',
            'variable_bonus': 'Annual incentive',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Analyst / Software Engineer (Exceller)', 'compensation': '₹4.0 LPA', 'focus': 'Pseudocode, Game-based Aptitude, English Communication, 1-2 Coding Questions'},
            {'track_name': 'Senior Analyst / Differential Track', 'compensation': '₹5.5 - 7.5 LPA', 'focus': 'Advanced Coding Assessment, Core Technology Specialization'}
        ],
        'evaluation_weights': {'aptitude': 0.40, 'coding': 0.35, 'interview': 0.25}
    })
    companies.append(capgemini)

    # 7. HCLTech
    hcl = existing_map['hcl'].copy()
    hcl.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹3.65 - 4.5 LPA',
            'fixed_salary': '₹3.65 - 4.25 LPA',
            'variable_bonus': 'Performance incentive',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Graduate Engineer Trainee (GET)', 'compensation': '₹3.65 - 4.5 LPA', 'focus': 'Aptitude, Core CS Fundamentals, Basic Programming, Technical Interview'}
        ],
        'evaluation_weights': {'aptitude': 0.45, 'coding': 0.30, 'interview': 0.25}
    })
    companies.append(hcl)

    # 8. Tech Mahindra
    tech_m = existing_map['tech_mahindra'].copy()
    tech_m.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹3.25 - 7.0 LPA',
            'fixed_salary': '₹3.25 - 5.5 LPA',
            'variable_bonus': 'Performance incentive',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Associate Software Engineer (Standard)', 'compensation': '₹3.25 - 4.0 LPA', 'focus': 'English Test, General Aptitude, Psychometric, Coding Basics'},
            {'track_name': 'SuperCoder Track', 'compensation': '₹5.5 - 7.0 LPA', 'focus': 'Advanced Coding, Algorithms, Data Structures'}
        ],
        'evaluation_weights': {'aptitude': 0.45, 'coding': 0.30, 'interview': 0.25}
    })
    companies.append(tech_m)

    # 9. Deloitte (Preserved as Service / Consulting)
    deloitte = existing_map['deloitte'].copy()
    deloitte.update({
        'tier': 'TIER_3',
        'company_type': 'Service',
        'blueprint_confidence': 'High',
        'research_status': 'Verified',
        'research_date': '2026-10-15',
        'unresolved_conflicts': None,
        'compensation': {
            'total_ctc': '₹4.5 - 7.6 LPA',
            'fixed_salary': '₹4.5 - 6.5 LPA',
            'variable_bonus': 'Annual performance bonus',
            'stock_esops': 'None',
            'currency': 'INR',
            'is_disclosed': True
        },
        'hiring_tracks': [
            {'track_name': 'Associate Analyst (Campus)', 'compensation': '₹4.5 - 7.6 LPA', 'focus': 'Versant Communication, Numerical Ability, Logical Reasoning, Business Case/Tech Interview'}
        ],
        'evaluation_weights': {'aptitude': 0.40, 'coding': 0.30, 'interview': 0.30}
    })
    companies.append(deloitte)

    return companies

if __name__ == '__main__':
    all_companies = create_full_blueprints()
    print(f"Total Companies Compiled: {len(all_companies)}")
    
    # Validation checks
    ids = set()
    names = set()
    tier_counts = {'TIER_1': 0, 'TIER_2': 0, 'TIER_3': 0}
    type_counts = {}
    
    for c in all_companies:
        # Check duplicate IDs
        assert c['id'] not in ids, f"Duplicate ID: {c['id']}"
        ids.add(c['id'])
        
        # Check duplicate names
        assert c['name'] not in names, f"Duplicate Name: {c['name']}"
        names.add(c['name'])
        
        # Check tier
        assert c['tier'] in ['TIER_1', 'TIER_2', 'TIER_3'], f"Invalid Tier: {c['tier']}"
        tier_counts[c['tier']] += 1
        
        # Check company_type
        assert c['company_type'] in ['Product', 'Service', 'GCC / Finance', 'Startup', 'Other'], f"Invalid Type: {c['company_type']}"
        type_counts[c['company_type']] = type_counts.get(c['company_type'], 0) + 1
        
        # Check confidence
        assert c['blueprint_confidence'] in ['High', 'Medium', 'Low'], f"Invalid confidence: {c['blueprint_confidence']}"
        
        # Check research_status
        assert c['research_status'] in ['Verified', 'Partially researched', 'Needs verification'], f"Invalid status: {c['research_status']}"
        
        # Check evaluation weights sum to 1.0
        w = c.get('evaluation_weights', {})
        total_w = sum(w.values())
        assert abs(total_w - 1.0) < 0.001, f"Company {c['id']} weights don't sum to 1.0: {w} (sum={total_w})"
    
    print("\nTier Summary:")
    for t, cnt in tier_counts.items():
        print(f"  {t}: {cnt}")
        
    print("\nCompany Type Summary:")
    for ct, cnt in type_counts.items():
        print(f"  {ct}: {cnt}")

    # Output to canonical JSON file in workspace root
    out_path = 'company_blueprints_seed.json'
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(all_companies, f, indent=2, ensure_ascii=False)
    print(f"\nSuccessfully wrote {len(all_companies)} companies to {out_path} ({os.path.getsize(out_path)} bytes)")
