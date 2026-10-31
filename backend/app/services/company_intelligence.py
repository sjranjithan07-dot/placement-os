import json
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from ..database import connection, dump, load

# Official Verified Data Directory
VERIFIED_COMPANIES_SEED = [
    # =========================================================================
    # TIER 1: Highly Competitive Companies
    # Goal: Advanced technical preparation, deep problem-solving, system design
    # =========================================================================
    {
        "id": "google",
        "name": "Google",
        "tier": "TIER_1",
        "official_career_url": "https://www.google.com/about/careers/applications/jobs/results/",
        "description": "Global technology leader in search, cloud, AI, and systems software. Hiring demands exceptional algorithmic problem solving, clean code, time complexity proofs, and Googleyness leadership culture.",
        "source_url": "https://careers.google.com/students/",
        "last_verified_at": "2026-10-15",
        "data_notice": "Officially verified early-career track. Interview rounds and coding environments are based on published Google Student Careers guides and candidate experiences.",
        "roles": [
            {
                "id": "google_swe_l3",
                "role_name": "Software Engineer (L3 Campus Track)",
                "hiring_program": "University Graduate & Early Career SWE",
                "difficulty_level": "ADVANCED",
                "required_skills": ["Data Structures & Algorithms", "Dynamic Programming", "Graph Theory", "Sliding Window", "System Design", "C++ / Java / Python"],
                "eligibility": "B.Tech/B.E/M.Tech in CS/IT/Circuital branches, CGPA 8.0+, strong open source or competitive programming record.",
                "location": "Bengaluru, Hyderabad, Pune"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Online Technical Assessment (OA)",
                "round_type": "coding",
                "round_description": "2 algorithmic challenges on Google's proprietary testing portal. Evaluates optimal time & space complexity, edge-case resilience, and large scale constraints.",
                "topics": ["Dynamic Programming", "Graph Traversal (BFS/DFS)", "Sliding Window", "Binary Search"],
                "duration_minutes": 90,
                "source_url": "https://careers.google.com/students/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "University Graduate SWE"
            },
            {
                "round_order": 2,
                "round_name": "Technical Screen 1: DSA & Problem Solving",
                "round_type": "technical_interview",
                "round_description": "1:1 live Google Meet coding session on Google Docs / CoderPad. Focuses on tree/graph traversals, mathematical induction proofs, and clean architecture.",
                "topics": ["Binary Trees", "Tries", "Topological Sort", "Complexity Analysis"],
                "duration_minutes": 45,
                "source_url": "https://careers.google.com/how-we-hire/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "University Graduate SWE"
            },
            {
                "round_order": 3,
                "round_name": "Technical Screen 2: Advanced Coding & Trade-offs",
                "round_type": "technical_interview",
                "round_description": "Deep algorithmic drill with changing requirement constraints. Evaluates adaptability, concurrency awareness, and API clarity.",
                "topics": ["Shortest Path Algorithms (Dijkstra)", "Priority Queues", "LRU Cache Design", "Memory Layout"],
                "duration_minutes": 45,
                "source_url": "https://careers.google.com/how-we-hire/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "University Graduate SWE"
            },
            {
                "round_order": 4,
                "round_name": "Googleyness & Behavioral Leadership",
                "round_type": "behavioral",
                "round_description": "Evaluates cultural fit: doing the right thing, thriving in ambiguity, proactive cross-functional collaboration, and intellectual humility.",
                "topics": ["Ambiguity Navigation", "Conflict Resolution", "Diversity & Inclusion", "Constructive Feedback"],
                "duration_minutes": 45,
                "source_url": "https://careers.google.com/how-we-hire/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All Google Roles"
            }
        ],
        "sample_questions": [
            {
                "topic": "Graph Algorithms",
                "question": "Given a directed acyclic graph (DAG) representing build dependencies of microservices, return the topological order. If circular dependency exists, detect and return cycle nodes.",
                "question_source": "HISTORICAL_CANDIDATE_REPORT",
                "difficulty": "ADVANCED",
                "options": None,
                "correct_answer": "Topological sorting via Kahn's BFS (in-degree count) or Tarjan's DFS with cycle coloring.",
                "explanation": "Kahn's algorithm detects cycles when the number of visited nodes in the topological ordering is less than total vertices |V|."
            },
            {
                "topic": "Dynamic Programming",
                "question": "Find the maximum sum of non-adjacent elements in a circular array of size N.",
                "question_source": "AI_GENERATED",
                "difficulty": "ADVANCED",
                "options": None,
                "correct_answer": "Run House Robber DP twice: once for nums[0..N-2] and once for nums[1..N-1], taking the maximum.",
                "explanation": "Circular constraint implies element 0 and element N-1 cannot both be chosen. Two linear DP runs solve it in O(N) time and O(1) space."
            }
        ]
    },
    {
        "id": "microsoft",
        "name": "Microsoft",
        "tier": "TIER_1",
        "official_career_url": "https://careers.microsoft.com/",
        "description": "Global leader in cloud computing (Azure), enterprise software, operating systems, and developer tools. Focuses on data structures, operating systems fundamentals, and growth mindset.",
        "source_url": "https://careers.microsoft.com/students/us/en",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified on Microsoft University Recruiting portal. Codility assessment format reflects verified IDC campus drive structures.",
        "roles": [
            {
                "id": "microsoft_swe",
                "role_name": "Software Engineer (IDC Track)",
                "hiring_program": "Microsoft University Campus Hiring",
                "difficulty_level": "ADVANCED",
                "required_skills": ["C++ / C# / Java", "Data Structures", "Operating Systems", "Memory Management", "Concurrency", "DBMS"],
                "eligibility": "B.Tech/M.Tech in CS/IT/ECE, 7.5+ CGPA, no active backlogs.",
                "location": "Hyderabad, Bengaluru, Noida"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Codility Online Assessment",
                "round_type": "coding",
                "round_description": "3 coding questions on Codility testing string manipulations, greedy algorithms, and memory allocation constraints.",
                "topics": ["Strings & Arrays", "Prefix Sums", "Bit Manipulation", "Greedy Techniques"],
                "duration_minutes": 90,
                "source_url": "https://careers.microsoft.com/students/us/en",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "IDC Campus Drive"
            },
            {
                "round_order": 2,
                "round_name": "Technical Interview: Data Structures & Algorithms",
                "round_type": "technical_interview",
                "round_description": "Live coding interview covering linked lists, trees, and edge cases with emphasis on writing testable, production-grade code.",
                "topics": ["Binary Search Trees", "Linked List Reversals", "Recursion", "Stack/Queue Design"],
                "duration_minutes": 45,
                "source_url": "https://careers.microsoft.com/students/us/en",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "IDC Campus Drive"
            },
            {
                "round_order": 3,
                "round_name": "CS Fundamentals & Low-Level Design",
                "round_type": "technical_interview",
                "round_description": "Deep probe into operating systems, thread safety, deadlocks, virtual memory, and SQL indexing.",
                "topics": ["Operating Systems (Paging, Semaphores)", "DBMS Normalization & B+ Trees", "Object-Oriented Design"],
                "duration_minutes": 45,
                "source_url": "https://careers.microsoft.com/students/us/en",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "IDC Campus Drive"
            },
            {
                "round_order": 4,
                "round_name": "As-Appropriate (AA) / Managerial Round",
                "round_type": "hr",
                "round_description": "Led by Partner Director or Principal Engineering Manager. Evaluates growth mindset, engineering passion, and customer-first focus.",
                "topics": ["Growth Mindset", "Failure Recovery", "Project Architecture", "Collaboration"],
                "duration_minutes": 45,
                "source_url": "https://careers.microsoft.com/students/us/en",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All Technical Roles"
            }
        ],
        "sample_questions": [
            {
                "topic": "Operating Systems",
                "question": "Explain how virtual memory paging works and how the TLB (Translation Lookaside Buffer) accelerates memory address translation.",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "INTERMEDIATE",
                "options": None,
                "correct_answer": "Virtual address is divided into page number and offset. TLB caches recent virtual-to-physical translations to bypass multi-level page table traversals in RAM.",
                "explanation": "A TLB miss triggers a page table walk. If the frame is not resident in physical RAM, a page fault occurs, loading the page from disk swap space."
            }
        ]
    },
    {
        "id": "amazon",
        "name": "Amazon",
        "tier": "TIER_1",
        "official_career_url": "https://www.amazon.jobs/",
        "description": "Pioneering e-commerce, cloud computing (AWS), and streaming enterprise. Demands mastery of 16 Amazon Leadership Principles alongside rapid algorithmic problem solving and low-level system design.",
        "source_url": "https://www.amazon.jobs/en/teams/internships-for-students",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Amazon Jobs Student Programs. The 2-part OA and Bar Raiser rounds are standard for SDE-1 university recruitment across India.",
        "roles": [
            {
                "id": "amazon_sde1",
                "role_name": "Software Development Engineer I (SDE-1)",
                "hiring_program": "Amazon University Campus & WOW Drive",
                "difficulty_level": "ADVANCED",
                "required_skills": ["Java / C++ / Python", "Data Structures", "Algorithms", "Object-Oriented Design", "Amazon Leadership Principles", "System Scalability"],
                "eligibility": "B.Tech/M.Tech in CS/IT/ECE, 6.5+ CGPA, solid coding foundation.",
                "location": "Bengaluru, Hyderabad, Chennai, Gurugram"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Online Assessment (OA1 + OA2)",
                "round_type": "coding",
                "round_description": "Part 1: 2 algorithmic coding problems. Part 2: Amazon Work Simulation Assessment and Leadership Principles survey.",
                "topics": ["Priority Queues", "HashMaps", "BST", "Leadership Principles Scenarios"],
                "duration_minutes": 105,
                "source_url": "https://www.amazon.jobs/en/landing_pages/software-development-topics",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Campus SDE-1"
            },
            {
                "round_order": 2,
                "round_name": "Technical Interview 1: Data Structures & Algorithms",
                "round_type": "technical_interview",
                "round_description": "Algorithmic coding with 2 Leadership Principles questions (Customer Obsession, Ownership).",
                "topics": ["Trees & Graphs", "Dynamic Programming", "Two Pointers", "Leadership Principles"],
                "duration_minutes": 60,
                "source_url": "https://www.amazon.jobs/en/principles",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Campus SDE-1"
            },
            {
                "round_order": 3,
                "round_name": "Technical Interview 2: Object-Oriented Design (OOD)",
                "round_type": "technical_interview",
                "round_description": "Low-level system design (e.g. Locker System, Parking Lot, Chess Game) evaluating SOLID principles and design patterns.",
                "topics": ["Factory Pattern", "Strategy Pattern", "Class Diagrams", "Earn Trust Principle"],
                "duration_minutes": 60,
                "source_url": "https://www.amazon.jobs/en/principles",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Campus SDE-1"
            },
            {
                "round_order": 4,
                "round_name": "Bar Raiser Interview",
                "round_type": "system_design",
                "round_description": "Conducted by an independent Amazon interviewer outside the hiring team to ensure candidate raises the bar of talent.",
                "topics": ["High-level Scalability", "Bias for Action", "Deliver Results", "Deep Dive into Past Projects"],
                "duration_minutes": 60,
                "source_url": "https://www.amazon.jobs/en/principles",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Campus SDE-1"
            }
        ],
        "sample_questions": [
            {
                "topic": "Amazon Leadership Principles",
                "question": "Tell me about a time when you had to make a technical decision without complete data. How did you handle the risk?",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "ADVANCED",
                "options": None,
                "correct_answer": "Use STAR method (Situation, Task, Action, Result) highlighting 'Bias for Action', calculated risk mitigation, and continuous telemetry.",
                "explanation": "Amazon values speed in two-way door decisions. Emphasize reversible decisions, metrics monitoring, and bias for action."
            }
        ]
    },
    {
        "id": "adobe",
        "name": "Adobe",
        "tier": "TIER_1",
        "official_career_url": "https://careers.adobe.com/",
        "description": "Global leader in digital media and digital marketing solutions. Preparation focuses on data structures, algorithmic efficiency, clean OOP, and low-level memory optimizations.",
        "source_url": "https://careers.adobe.com/us/en/university-programs",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Adobe University Programs India. Coding assessments are typically hosted on HackerRank.",
        "roles": [
            {
                "id": "adobe_swe",
                "role_name": "Software Engineer (Digital Experience)",
                "hiring_program": "Adobe College Campus Recruitment",
                "difficulty_level": "ADVANCED",
                "required_skills": ["C++ / Java", "DSA", "Design Patterns", "Computer Graphics Basics", "Operating Systems"],
                "eligibility": "B.Tech/M.Tech in CS/IT, 7.5+ CGPA.",
                "location": "Noida, Bengaluru"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "HackerRank Coding Assessment",
                "round_type": "coding",
                "round_description": "3 coding questions ranging from medium to hard difficulty covering dynamic programming and trees.",
                "topics": ["Dynamic Programming", "Binary Trees", "Array Manipulation"],
                "duration_minutes": 90,
                "source_url": "https://careers.adobe.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "College Campus Drive"
            },
            {
                "round_order": 2,
                "round_name": "Technical Interview 1: DSA & Logic",
                "round_type": "technical_interview",
                "round_description": "Complex tree traversals, graphs, and memory optimization.",
                "topics": ["Segment Trees", "Graphs", "Time-Space Trade-offs"],
                "duration_minutes": 60,
                "source_url": "https://careers.adobe.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "College Campus Drive"
            },
            {
                "round_order": 3,
                "round_name": "Technical Interview 2: OOP & System Design",
                "round_type": "technical_interview",
                "round_description": "Object-oriented design patterns, REST API architecture, and database indexing.",
                "topics": ["Design Patterns", "DBMS", "Operating Systems"],
                "duration_minutes": 60,
                "source_url": "https://careers.adobe.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "College Campus Drive"
            },
            {
                "round_order": 4,
                "round_name": "Hiring Manager & HR Round",
                "round_type": "hr",
                "round_description": "Culture alignment, project deep dive, and creativity assessment.",
                "topics": ["Creativity", "Team Collaboration", "Problem Formulation"],
                "duration_minutes": 45,
                "source_url": "https://careers.adobe.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "College Campus Drive"
            }
        ],
        "sample_questions": [
            {
                "topic": "Data Structures",
                "question": "Implement an LRU (Least Recently Used) cache with O(1) get and put operations.",
                "question_source": "ADMIN_VERIFIED",
                "difficulty": "ADVANCED",
                "options": None,
                "correct_answer": "Combine a Doubly Linked List with a HashMap. The HashMap stores keys mapping to DLL nodes for O(1) lookup.",
                "explanation": "Moving accessed node to DLL head handles eviction of least recently used node from tail in O(1) time."
            }
        ]
    },
    {
        "id": "atlassian",
        "name": "Atlassian",
        "tier": "TIER_1",
        "official_career_url": "https://www.atlassian.com/company/careers",
        "description": "Makers of Jira, Confluence, Trello, and Bitbucket. Emphasizes clean code craftsmanship, collaborative design, and strong adherence to Atlassian Values.",
        "source_url": "https://www.atlassian.com/company/careers/graduates",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Atlassian Graduate Program. Karat technical screening and Values interviews are key pillars of their hiring process.",
        "roles": [
            {
                "id": "atlassian_grad",
                "role_name": "Graduate Software Engineer",
                "hiring_program": "Atlassian Global Graduate Program",
                "difficulty_level": "ADVANCED",
                "required_skills": ["Java / Kotlin / TypeScript", "Data Structures", "Clean Code", "Design Patterns", "Atlassian Values"],
                "eligibility": "B.Tech/M.Tech graduating batch, solid problem-solving skills.",
                "location": "Bengaluru (Remote-First / Work from Anywhere)"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Karat Coding Interview",
                "round_type": "coding",
                "round_description": "60-minute interview with Karat platform: 10 mins CS theory questions followed by 2 algorithmic coding problems.",
                "topics": ["Strings", "HashMaps", "Matrix Traversal", "Recursion"],
                "duration_minutes": 60,
                "source_url": "https://www.atlassian.com/company/careers/graduates",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Graduate Program"
            },
            {
                "round_order": 2,
                "round_name": "Technical Coding & Craftsmanship",
                "round_type": "technical_interview",
                "round_description": "Coding with heavy focus on clean variable naming, modular functions, unit testing, and maintainability.",
                "topics": ["Data Structures", "Refactoring", "Edge Case Testing"],
                "duration_minutes": 60,
                "source_url": "https://www.atlassian.com/company/careers/graduates",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Graduate Program"
            },
            {
                "round_order": 3,
                "round_name": "System Architecture & Design",
                "round_type": "system_design",
                "round_description": "Designing extensible software modules (e.g. rate limiter, notification system, file sharing).",
                "topics": ["Object-Oriented Design", "APIs", "Concurrency"],
                "duration_minutes": 60,
                "source_url": "https://www.atlassian.com/company/careers/graduates",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Graduate Program"
            },
            {
                "round_order": 4,
                "round_name": "Atlassian Values Interview",
                "round_type": "behavioral",
                "round_description": "Assessment of cultural fit based on core values: 'Open company, no bullshit', 'Build with heart and balance', 'Play, as a team'.",
                "topics": ["Values Alignment", "Openness", "Customer Empathy"],
                "duration_minutes": 45,
                "source_url": "https://www.atlassian.com/company/careers/graduates",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Graduate Program"
            }
        ],
        "sample_questions": [
            {
                "topic": "Clean Code & Testing",
                "question": "How do you structure code to make it unit-testable and adhere to Single Responsibility Principle?",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "INTERMEDIATE",
                "options": None,
                "correct_answer": "Use Dependency Injection, isolate business logic from I/O and databases, and write pure functions where output depends purely on arguments.",
                "explanation": "Injecting interfaces instead of concrete classes allows mock testing in isolation without external database or network dependencies."
            }
        ]
    },

    # =========================================================================
    # TIER 2: Strong IT & Product / Service Companies
    # Goal: Strong programming fundamentals, technical interview readiness
    # =========================================================================
    {
        "id": "accenture",
        "name": "Accenture",
        "tier": "TIER_2",
        "official_career_url": "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture",
        "description": "Global professional services company with leading capabilities in digital, cloud, and security. Hiring process uses sequential milestone eliminations across cognitive, technical, and communication rounds.",
        "source_url": "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture",
        "last_verified_at": "2026-10-15",
        "data_notice": "Officially verified from Accenture's published 'Journey to Accenture' recruitment guide. Test stages are sequential eliminatory milestones.",
        "roles": [
            {
                "id": "accenture_aaea",
                "role_name": "Advanced Application Engineering Analyst (AAEA)",
                "hiring_program": "Accenture On-Campus & Off-Campus Hiring Journey",
                "difficulty_level": "INTERMEDIATE",
                "required_skills": ["Critical Thinking", "Abstract Reasoning", "Pseudocode Analysis", "Cloud Fundamentals", "Network Security", "Hands-on Coding", "Verbal Fluency"],
                "eligibility": "B.E/B.Tech in all branches, MCA, M.Sc (CS/IT), 65% or 6.5 CGPA throughout 10th, 12th, and graduation.",
                "location": "Bengaluru, Chennai, Hyderabad, Pune, Mumbai, Gurugram, Kolkata"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Cognitive Assessment",
                "round_type": "cognitive",
                "round_description": "50 questions testing English ability, critical thinking, and abstract reasoning. Eliminatory gateway to technical assessment.",
                "topics": ["Critical Thinking", "Abstract Reasoning", "English Ability", "Data Interpretation"],
                "duration_minutes": 50,
                "source_url": "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "AAEA / ASE Tracks"
            },
            {
                "round_order": 2,
                "round_name": "Technical Assessment (MCQ)",
                "round_type": "aptitude",
                "round_description": "40 questions testing pseudocode tracing, common applications & MS Office, and cloud/network security basics.",
                "topics": ["Pseudocode Tracing", "Cloud Fundamentals", "Network Security", "MS Office Basics"],
                "duration_minutes": 40,
                "source_url": "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "AAEA / ASE Tracks"
            },
            {
                "round_order": 3,
                "round_name": "Coding Assessment",
                "round_type": "coding",
                "round_description": "2 hands-on coding questions to be solved in candidate's choice of language (C, C++, Java, Python, .NET).",
                "topics": ["Array Manipulation", "String Parsing", "Mathematical Logic", "Optimization"],
                "duration_minutes": 45,
                "source_url": "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "AAEA / ASE Tracks"
            },
            {
                "round_order": 4,
                "round_name": "Communication Assessment",
                "round_type": "communication",
                "round_description": "Automated voice assessment via headset evaluating pronunciation, reading fluency, vocabulary, and impromptu storytelling.",
                "topics": ["Reading Sentences", "Repeat Sentences", "Story Retelling", "Open Questions"],
                "duration_minutes": 20,
                "source_url": "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "AAEA / ASE Tracks"
            },
            {
                "round_order": 5,
                "round_name": "Learning & Culture Interview",
                "round_type": "hr",
                "round_description": "Conversational interview reviewing project contributions, Agile methodologies, situational decision-making, and adaptability.",
                "topics": ["Academic Projects", "Agile & Teamwork", "Adaptability to Shifts", "Conflict Handling"],
                "duration_minutes": 30,
                "source_url": "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "AAEA / ASE Tracks"
            }
        ],
        "sample_questions": [
            {
                "topic": "Pseudocode",
                "question": "What is the output of the following pseudocode?\nInteger a = 5, b = 3, c = 2\nc = (a & b) + (a ^ c)\nPrint c",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "BEGINNER",
                "options": json.dumps(["6", "8", "7", "5"]),
                "correct_answer": "8",
                "explanation": "a = 5 (0101 in binary), b = 3 (0011), c = 2 (0010). a & b = 0001 (1). a ^ c = 0101 ^ 0010 = 0111 (7). 1 + 7 = 8."
            },
            {
                "topic": "Cloud Fundamentals",
                "question": "In the Cloud Shared Responsibility model, who is responsible for operating system patching in an IaaS (Infrastructure as a Service) deployment?",
                "question_source": "HISTORICAL_CANDIDATE_REPORT",
                "difficulty": "INTERMEDIATE",
                "options": json.dumps(["Cloud Service Provider", "The Customer", "Hardware Vendor", "Third-party Auditor"]),
                "correct_answer": "The Customer",
                "explanation": "In IaaS (like AWS EC2 or Azure VM), the cloud provider manages physical hardware, hypervisor, and facilities, while the customer manages guest OS, patches, runtime, and data."
            }
        ]
    },
    {
        "id": "cognizant",
        "name": "Cognizant",
        "tier": "TIER_2",
        "official_career_url": "https://careers.cognizant.com/india-en/pathways-to-cognizant/how-we-hire/",
        "description": "Leading global professional services company modernizing client technology and operations. Provides multi-tier GenC hiring tracks: GenC, GenC Elevate, GenC Next, and GenC Pro.",
        "source_url": "https://careers.cognizant.com/india-en/pathways-to-cognizant/genc-program/",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Cognizant 'Pathways to Cognizant' portal. Assessment tracks determine compensation package and engineering role assignment.",
        "roles": [
            {
                "id": "cognizant_genc_elevate",
                "role_name": "Programmer Analyst / GenC Elevate Engineer",
                "hiring_program": "Cognizant GenC Elevate Hiring",
                "difficulty_level": "INTERMEDIATE",
                "required_skills": ["Automata Fix Debugging", "Hands-on Coding", "SQL & Database Queries", "Core Java / Python", "Analytical Reasoning", "Communication Skills"],
                "eligibility": "B.Tech/B.E, MCA, M.Tech in all engineering disciplines, 60%+ in 10th, 12th, UG with max 1 active backlog at application.",
                "location": "Chennai, Coimbatore, Bengaluru, Hyderabad, Pune, Kolkata"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Communication Assessment",
                "round_type": "communication",
                "round_description": "Audio-based AI assessment testing English grammar, active listening, comprehension, and spoken response construction.",
                "topics": ["Grammar & Vocabulary", "Listening Comprehension", "Reading Fluency", "Spoken Interaction"],
                "duration_minutes": 45,
                "source_url": "https://careers.cognizant.com/india-en/pathways-to-cognizant/how-we-hire/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All GenC Tracks"
            },
            {
                "round_order": 2,
                "round_name": "Aptitude & Technical MCQ",
                "round_type": "aptitude",
                "round_description": "Adaptive assessment covering Quantitative Aptitude, Logical Reasoning, and Computer Science fundamentals.",
                "topics": ["Quantitative Ability", "Logical Deduction", "Data Sufficiency", "CS Fundamentals"],
                "duration_minutes": 60,
                "source_url": "https://careers.cognizant.com/india-en/pathways-to-cognizant/how-we-hire/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "GenC & GenC Elevate"
            },
            {
                "round_order": 3,
                "round_name": "Automata Fix & Coding Assessment",
                "round_type": "coding",
                "round_description": "Automata Fix (debugging logic errors in given code snippets) + 2 coding questions testing arrays, strings, and recursion.",
                "topics": ["Code Debugging", "Array Sorting", "String Parsing", "Dynamic Memory"],
                "duration_minutes": 60,
                "source_url": "https://careers.cognizant.com/india-en/pathways-to-cognizant/genc-program/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "GenC Elevate & GenC Next"
            },
            {
                "round_order": 4,
                "round_name": "Technical & HR Interview",
                "round_type": "technical_interview",
                "round_description": "Evaluation of OOP principles, SQL queries, DBMS ACID properties, final year project explanation, and behavioral fit.",
                "topics": ["OOP Concepts", "SQL Joins", "Final Year Project", "Willingness to Relocate"],
                "duration_minutes": 35,
                "source_url": "https://careers.cognizant.com/india-en/pathways-to-cognizant/how-we-hire/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "GenC Tracks"
            }
        ],
        "sample_questions": [
            {
                "topic": "SQL & DBMS",
                "question": "Write an SQL query to find the 2nd highest salary from an Employee table without using the LIMIT clause.",
                "question_source": "HISTORICAL_CANDIDATE_REPORT",
                "difficulty": "INTERMEDIATE",
                "options": None,
                "correct_answer": "SELECT MAX(Salary) FROM Employee WHERE Salary < (SELECT MAX(Salary) FROM Employee);",
                "explanation": "The subquery finds the maximum salary. The outer query finds the maximum salary strictly less than the top salary, giving the 2nd highest."
            }
        ]
    },
    {
        "id": "zoho",
        "name": "Zoho",
        "tier": "TIER_2",
        "official_career_url": "https://www.zoho.com/careers/",
        "description": "Global SaaS and enterprise cloud business software leader. Renowned for practical, raw problem solving without using built-in libraries, testing low-level C pointer mastery, and full terminal application design.",
        "source_url": "https://www.zoho.com/careers/",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Zoho recruitment drives in Chennai & Tenkasi. Rounds L2 and L3 test real-world console application design without ready-made framework abstractions.",
        "roles": [
            {
                "id": "zoho_sde",
                "role_name": "Software Developer",
                "hiring_program": "Zoho Campus & Off-Campus Recruitment",
                "difficulty_level": "INTERMEDIATE",
                "required_skills": ["C Programming", "Java", "Pointers & Memory", "Matrix Operations", "String Manipulation", "Console Application Design (L2/L3)", "Object-Oriented Modeling"],
                "eligibility": "Any degree / engineering graduate, no percentage barrier, purely skill-based evaluation.",
                "location": "Chennai, Tenkasi, Coimbatore, Tirunelveli, Madurai"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Round 1: Aptitude & C/Java Output Tracing",
                "round_type": "aptitude",
                "round_description": "Pen-and-paper or online test with mathematical puzzles and C output tracing questions involving pointer arithmetic, pre/post increment, and bitwise operations.",
                "topics": ["Pointers in C", "Increment/Decrement Operators", "Operator Precedence", "Mathematical Puzzles"],
                "duration_minutes": 90,
                "source_url": "https://www.zoho.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Zoho SDE Drive"
            },
            {
                "round_order": 2,
                "round_name": "Round 2: Basic Programming (L1)",
                "round_type": "coding",
                "round_description": "5 coding problems focusing on patterns, nested loops, matrix transformations, and string formatting without using built-in helper functions.",
                "topics": ["Spiral Matrix", "Pattern Printing", "String Permutations", "Number Systems"],
                "duration_minutes": 90,
                "source_url": "https://www.zoho.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Zoho SDE Drive"
            },
            {
                "round_order": 3,
                "round_name": "Round 3: Advanced Programming / Application Design (L2/L3)",
                "round_type": "technical_interview",
                "round_description": "Design and build a fully functional console/terminal application (e.g. Railway Reservation, Lift Management, Splitwise, Taxi Booking System) with state persistence and corner cases.",
                "topics": ["Object Modeling", "Console Input Handling", "State Management", "Exception Handling"],
                "duration_minutes": 150,
                "source_url": "https://www.zoho.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Zoho SDE Drive"
            },
            {
                "round_order": 4,
                "round_name": "Round 4: Technical HR & General HR",
                "round_type": "hr",
                "round_description": "Code review of the L2 application with the senior architect, time complexity optimization, and evaluation of product engineering passion.",
                "topics": ["Code Walkthrough", "Data Structure Justification", "Passion for SaaS", "Work Culture Fit"],
                "duration_minutes": 45,
                "source_url": "https://www.zoho.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Zoho SDE Drive"
            }
        ],
        "sample_questions": [
            {
                "topic": "C Pointer Arithmetic",
                "question": "What is the output of the following C code snippet?\nint a[] = {10, 20, 30, 40, 50};\nint *p = a;\nprintf(\"%d %d\", *p++, (*p)++);",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "INTERMEDIATE",
                "options": None,
                "correct_answer": "Depends on evaluation order (undefined behavior in C standards prior to C11/C23, typically evaluated right-to-left in GCC yielding 20 20).",
                "explanation": "Zoho specifically tests sequence points and unsequenced modifications in expressions to check deep language specification knowledge."
            },
            {
                "topic": "Application Design (L2)",
                "question": "Design a Railway Ticket Reservation System in Java supporting: Available berths (Upper, Middle, Lower), RAC list, Waiting list, ticket cancellation with automatic RAC-to-confirmed promotion.",
                "question_source": "HISTORICAL_CANDIDATE_REPORT",
                "difficulty": "ADVANCED",
                "options": None,
                "correct_answer": "Model with Ticket, Passenger, and Berth entities. Manage confirmed list, Queue<Passenger> for RAC, and Queue<Passenger> for Waiting list.",
                "explanation": "When confirmed passenger cancels, remove from list, poll head of RAC queue to confirmed berth, and poll head of Waiting list into RAC queue."
            }
        ]
    },
    {
        "id": "capgemini",
        "name": "Capgemini",
        "tier": "TIER_2",
        "official_career_url": "https://www.capgemini.com/careers/",
        "description": "Global leader in consulting, digital transformation, technology and engineering services. Features the Capgemini Recruitment Test (CRT) with pseudocode and game-based aptitude.",
        "source_url": "https://www.capgemini.com/careers/join-capgemini/",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Capgemini Exceller Campus Recruitment program. Pseudocode tracing and behavioral competency profile are hallmark sections.",
        "roles": [
            {
                "id": "capgemini_analyst",
                "role_name": "Analyst / Senior Analyst",
                "hiring_program": "Capgemini Exceller Campus Drive",
                "difficulty_level": "INTERMEDIATE",
                "required_skills": ["Pseudocode Analysis", "Quantitative Aptitude", "Logical Reasoning", "English Verbal", "Behavioral Competency", "Basic Coding in Java/C++"],
                "eligibility": "B.E/B.Tech (all streams), MCA, 60%+ in 10th, 12th, and graduation.",
                "location": "Bengaluru, Mumbai, Pune, Chennai, Hyderabad, Kolkata"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Capgemini Recruitment Test (CRT)",
                "round_type": "aptitude",
                "round_description": "Technical MCQ test evaluating Pseudocode Tracing (30 Qs), English Verbal Ability (30 Qs), and Game-Based Aptitude.",
                "topics": ["Pseudocode Tracing", "Verbal Ability", "Game-Based Cognitive Reasoning"],
                "duration_minutes": 100,
                "source_url": "https://www.capgemini.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Capgemini Exceller"
            },
            {
                "round_order": 2,
                "round_name": "Behavioral Competency Profiler",
                "round_type": "behavioral",
                "round_description": "Personality questionnaire assessing workplace ethics, team spirit, and adaptability (non-eliminatory diagnostic profile).",
                "topics": ["Team Collaboration", "Stress Tolerance", "Work Ethics"],
                "duration_minutes": 25,
                "source_url": "https://www.capgemini.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Capgemini Exceller"
            },
            {
                "round_order": 3,
                "round_name": "Technical Interview",
                "round_type": "technical_interview",
                "round_description": "1:1 technical interview on OOP principles, database normalization, basic data structures, and academic project architecture.",
                "topics": ["OOP in Java/Python", "DBMS Normalization", "Array Operations", "Academic Project"],
                "duration_minutes": 30,
                "source_url": "https://www.capgemini.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Capgemini Exceller"
            },
            {
                "round_order": 4,
                "round_name": "HR Interview",
                "round_type": "hr",
                "round_description": "Conversational interview on relocation flexibility, shift willingness, and career aspirations.",
                "topics": ["Communication", "Relocation Readiness", "Company Knowledge"],
                "duration_minutes": 20,
                "source_url": "https://www.capgemini.com/careers/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Capgemini Exceller"
            }
        ],
        "sample_questions": [
            {
                "topic": "Pseudocode",
                "question": "What will be the output of the following pseudocode?\nInteger a, b, c\nSet a = 2, b = 6, c = 4\nif((a + b) > c && (b - a) < c)\n  a = a + 1\nelse\n  b = b - 1\nPrint a + b + c",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "BEGINNER",
                "options": json.dumps(["12", "13", "11", "10"]),
                "correct_answer": "11",
                "explanation": "(2+6)=8 > 4 (True). But (6-2)=4 < 4 is False. Since it is logical AND (&&), condition fails. 'else' executes: b = 6 - 1 = 5. Output = 2 + 5 + 4 = 11."
            }
        ]
    },
    {
        "id": "deloitte",
        "name": "Deloitte",
        "tier": "TIER_2",
        "official_career_url": "https://www2.deloitte.com/in/en/careers.html",
        "description": "Leading global provider of audit and assurance, consulting, financial advisory, risk advisory, and tax services. Testing combines business communication, quant reasoning, and technology case studies.",
        "source_url": "https://www2.deloitte.com/in/en/pages/careers/articles/students-graduates.html",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Deloitte USI India Campus Graduate Program. Emphasizes business problem solving alongside coding fundamentals.",
        "roles": [
            {
                "id": "deloitte_analyst",
                "role_name": "Analyst - Technology Consulting",
                "hiring_program": "Deloitte Campus Graduate Recruitment",
                "difficulty_level": "INTERMEDIATE",
                "required_skills": ["Quantitative Analysis", "Logical Reasoning", "Business English", "SQL", "Python / Java", "Analytical Problem Solving"],
                "eligibility": "B.Tech/B.E (CS/IT/Circuit branches), 60%+ throughout academics.",
                "location": "Hyderabad, Bengaluru, Gurugram, Mumbai"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Online Aptitude & Verbal Assessment",
                "round_type": "aptitude",
                "round_description": "Comprehensive test on Quantitative Ability, Logical Reasoning, and Verbal Communication.",
                "topics": ["Quantitative Ability", "Logical Deduction", "Business English"],
                "duration_minutes": 75,
                "source_url": "https://www2.deloitte.com/in/en/careers.html",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Analyst Campus Hiring"
            },
            {
                "round_order": 2,
                "round_name": "Technical Assessment & Case Study",
                "round_type": "technical_interview",
                "round_description": "2 coding problems + technology case scenario solving real business data workflows.",
                "topics": ["SQL Queries", "Coding Fundamentals", "Data Modeling"],
                "duration_minutes": 60,
                "source_url": "https://www2.deloitte.com/in/en/careers.html",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Analyst Campus Hiring"
            },
            {
                "round_order": 3,
                "round_name": "Partner / Senior Manager Interview",
                "round_type": "hr",
                "round_description": "Senior leadership discussion focusing on client communication, technology curiosity, and leadership potential.",
                "topics": ["Consulting Mindset", "Client Empathy", "Problem Solving"],
                "duration_minutes": 45,
                "source_url": "https://www2.deloitte.com/in/en/careers.html",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Analyst Campus Hiring"
            }
        ],
        "sample_questions": [
            {
                "topic": "SQL Optimization",
                "question": "What is the difference between WHERE and HAVING clause in SQL, and when must HAVING be used?",
                "question_source": "HISTORICAL_CANDIDATE_REPORT",
                "difficulty": "BEGINNER",
                "options": None,
                "correct_answer": "WHERE filters rows before aggregation (GROUP BY), while HAVING filters aggregated metric groups after GROUP BY.",
                "explanation": "Aggregate functions like COUNT(), SUM(), AVG() cannot appear in WHERE clauses; they must be evaluated in HAVING."
            }
        ]
    },

    # =========================================================================
    # TIER 3: Entry-Level and Foundation-Focused Opportunities
    # Goal: Build fundamentals and prepare for high-volume entry-level hiring
    # =========================================================================
    {
        "id": "tcs",
        "name": "TCS (Tata Consultancy Services)",
        "tier": "TIER_3",
        "official_career_url": "https://www.tcs.com/careers/india",
        "description": "India's largest IT services, consulting and business solutions organization. Hiring is structured around the nationwide TCS NQT (National Qualifier Test) dividing candidates into Ninja, Digital, and Prime bands.",
        "source_url": "https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from TCS All India NQT Hiring official portal. Foundation Section and Advanced Section scores determine candidate placement into Ninja, Digital, or Prime tracks.",
        "roles": [
            {
                "id": "tcs_nqt_all",
                "role_name": "Software Developer (Ninja / Digital / Prime)",
                "hiring_program": "TCS All India NQT Hiring Drive",
                "difficulty_level": "BEGINNER_TO_INTERMEDIATE",
                "required_skills": ["Numerical Ability", "Reasoning Ability", "Verbal Ability", "Advanced Quantitative", "Advanced Coding", "C/C++/Java/Python", "DBMS & SQL"],
                "eligibility": "B.E/B.Tech/M.E/M.Tech/MCA/M.Sc, 60% or 6.0 CGPA throughout 10th, 12th, Diploma, and Graduation, max 1 active backlog at exam time.",
                "location": "Pan-India across all TCS delivery centers"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "TCS NQT: Foundation Section",
                "round_type": "aptitude",
                "round_description": "Mandatory foundational section covering Numerical Ability (20 Qs, 25 mins), Verbal Ability (25 Qs, 25 mins), and Reasoning Ability (20 Qs, 25 mins).",
                "topics": ["Quantitative Aptitude (Percentages, Ratios)", "Logical Reasoning", "English Verbal Ability"],
                "duration_minutes": 75,
                "source_url": "https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All NQT Candidates"
            },
            {
                "round_order": 2,
                "round_name": "TCS NQT: Advanced Section",
                "round_type": "coding",
                "round_description": "Advanced Quantitative (15 Qs, 20 mins), Advanced Reasoning (15 Qs, 20 mins), and 2 Hands-on Coding questions (50 mins). Scores determine Digital vs Prime upgrades.",
                "topics": ["Advanced Quant (Permutations, P&C, Probability)", "Advanced Coding (Arrays, Strings, Dynamic Programming)"],
                "duration_minutes": 90,
                "source_url": "https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Digital & Prime Band Contenders"
            },
            {
                "round_order": 3,
                "round_name": "Technical Interview",
                "round_type": "technical_interview",
                "round_description": "Evaluation of core CS concepts: OOPs, DBMS normalization, SQL joins, Data Structures, and final year capstone project.",
                "topics": ["OOP Concepts in Java/C++", "DBMS & SQL Joins", "Basic Data Structures", "Academic Projects"],
                "duration_minutes": 30,
                "source_url": "https://www.tcs.com/careers/india",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All Shortlisted Candidates"
            },
            {
                "round_order": 4,
                "round_name": "Managerial & HR Interview",
                "round_type": "hr",
                "round_description": "Verification of academic credentials, relocation flexibility, willingness to work in rotational night shifts, and situational questions.",
                "topics": ["Relocation Readiness", "Shift Flexibility", "Strengths & Weaknesses", "Career Goals"],
                "duration_minutes": 20,
                "source_url": "https://www.tcs.com/careers/india",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All Shortlisted Candidates"
            }
        ],
        "sample_questions": [
            {
                "topic": "Quantitative Aptitude",
                "question": "A train running at a speed of 54 km/hr crosses a platform in 20 seconds. If the length of the train is 120 meters, what is the length of the platform in meters?",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "BEGINNER",
                "options": json.dumps(["180 meters", "200 meters", "150 meters", "220 meters"]),
                "correct_answer": "180 meters",
                "explanation": "Speed = 54 * (5/18) = 15 m/s. Total distance = Speed * Time = 15 * 20 = 300 meters. Length of platform = Total distance - Length of train = 300 - 120 = 180 meters."
            },
            {
                "topic": "Advanced Coding",
                "question": "Given an integer array of size N, find the equilibrium index where the sum of lower indices equals the sum of higher indices.",
                "question_source": "AI_GENERATED",
                "difficulty": "INTERMEDIATE",
                "options": None,
                "correct_answer": "Compute total array sum. Traverse array while maintaining prefix sum: if prefix == total_sum - prefix - current_element, return index.",
                "explanation": "Calculates solution in O(N) time and O(1) auxiliary space without duplicate prefix arrays."
            }
        ]
    },
    {
        "id": "infosys",
        "name": "Infosys",
        "tier": "TIER_3",
        "official_career_url": "https://career.infosys.com/",
        "description": "Global leader in next-generation digital services and consulting. Evaluates candidates through campus drives and HackWithInfy for Systems Engineer (SE), Digital Specialist Engineer (DSE), and Specialist Programmer (SP) roles.",
        "source_url": "https://career.infosys.com/",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Infosys Official Careers & Campus Recruitment Guidelines. (Official notice: Infosys never charges any placement fee; beware of fraudulent recruitments).",
        "roles": [
            {
                "id": "infosys_se",
                "role_name": "Systems Engineer (SE) / Specialist Programmer (SP)",
                "hiring_program": "Infosys Campus Drive & HackWithInfy",
                "difficulty_level": "BEGINNER_TO_INTERMEDIATE",
                "required_skills": ["Mathematical Thinking", "Logical Reasoning", "Verbal Ability", "Pseudocode Analysis", "Puzzle Solving", "Hands-on Coding (Greedy, DP)"],
                "eligibility": "B.E/B.Tech/M.E/M.Tech/MCA/M.Sc, 60% or 6.0 CGPA throughout 10th, 12th, and graduation.",
                "location": "Bengaluru, Mysuru (DC & Training), Pune, Hyderabad, Chennai, Thiruvananthapuram"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Online Assessment (5 Sections)",
                "round_type": "aptitude",
                "round_description": "Comprehensive test: Reasoning Ability (15 Qs, 25 mins), Technical Ability/Mathematical Thinking (10 Qs, 35 mins), Verbal Ability (20 Qs, 20 mins), Pseudocode (5 Qs, 10 mins), and Numerical Puzzle (4 Qs, 10 mins).",
                "topics": ["Mathematical Thinking", "Reasoning Ability", "Verbal Ability", "Pseudocode", "Numerical Puzzles"],
                "duration_minutes": 100,
                "source_url": "https://career.infosys.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Systems Engineer Track"
            },
            {
                "round_order": 2,
                "round_name": "Hands-on Coding (DSE & SP Upgrade)",
                "round_type": "coding",
                "round_description": "3 algorithmic challenges for high-tier package upgrades (DSE and Specialist Programmer tracks) involving greedy logic and dynamic programming.",
                "topics": ["Dynamic Programming", "Greedy Algorithms", "Graph Traversals"],
                "duration_minutes": 180,
                "source_url": "https://career.infosys.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "HackWithInfy / DSE / SP"
            },
            {
                "round_order": 3,
                "round_name": "Technical Interview",
                "round_type": "technical_interview",
                "round_description": "Evaluation of core Java/Python concepts, OOP inheritance, database normalization, and project code execution.",
                "topics": ["Core Java / Python", "OOP Concepts", "SQL Joins", "Academic Project"],
                "duration_minutes": 35,
                "source_url": "https://career.infosys.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All Shortlisted Candidates"
            },
            {
                "round_order": 4,
                "round_name": "HR Interview",
                "round_type": "hr",
                "round_description": "Verification of documents, training readiness at Mysuru campus, and communication clarity.",
                "topics": ["Mysuru Training Readiness", "Relocation", "Communication"],
                "duration_minutes": 20,
                "source_url": "https://career.infosys.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "All Shortlisted Candidates"
            }
        ],
        "sample_questions": [
            {
                "topic": "Pseudocode",
                "question": "What is the return value of func(4, 3) given the recursive definition:\nint func(int a, int b) {\n  if(b == 0) return 1;\n  if(b % 2 == 0) return func(a * a, b / 2);\n  return a * func(a * a, b / 2);\n}",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "INTERMEDIATE",
                "options": json.dumps(["64", "16", "256", "32"]),
                "correct_answer": "64",
                "explanation": "This implements binary exponentiation computing a^b. 4^3 = 64."
            }
        ]
    },
    {
        "id": "wipro",
        "name": "Wipro",
        "tier": "TIER_3",
        "official_career_url": "https://careers.wipro.com/",
        "description": "Leading technology services and consulting company focused on building innovative solutions addressing clients' complex digital transformation needs through Elite National Talent Hunt (NTH) and Turbo programs.",
        "source_url": "https://careers.wipro.com/",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Wipro Elite National Talent Hunt (NTH) program specifications. The 3-stage online assessment includes a mandatory written essay.",
        "roles": [
            {
                "id": "wipro_nth",
                "role_name": "Project Engineer / Turbo Engineer",
                "hiring_program": "Wipro Elite National Talent Hunt (NTH)",
                "difficulty_level": "BEGINNER_TO_INTERMEDIATE",
                "required_skills": ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "Written Communication (Essay)", "Hands-on Coding in C/C++/Java/Python", "Core CS"],
                "eligibility": "B.E/B.Tech/5-year Integrated M.Tech in all branches, 60% or 6.0 CGPA throughout 10th, 12th, and graduation, max 1 active backlog.",
                "location": "Bengaluru, Hyderabad, Chennai, Pune, Kolkata, Noida"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "Elite NTH: Aptitude Test",
                "round_type": "aptitude",
                "round_description": "Covers Quantitative Ability, Logical Reasoning, and Verbal Ability across 48 minutes.",
                "topics": ["Quantitative Ability", "Logical Reasoning", "Verbal Ability"],
                "duration_minutes": 48,
                "source_url": "https://careers.wipro.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Elite NTH"
            },
            {
                "round_order": 2,
                "round_name": "Written Communication Test (WET)",
                "round_type": "communication",
                "round_description": "20-minute essay writing on a contemporary technological or social topic evaluated on grammar, vocabulary, sentence structure, and coherence.",
                "topics": ["Essay Writing", "Grammar & Vocabulary", "Clarity of Thought"],
                "duration_minutes": 20,
                "source_url": "https://careers.wipro.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Elite NTH"
            },
            {
                "round_order": 3,
                "round_name": "Online Programming Test",
                "round_type": "coding",
                "round_description": "2 coding problems to be solved in candidate's preferred language (C, C++, Java, Python) testing basic and intermediate algorithmic logic.",
                "topics": ["Arrays", "Strings", "Number Theory", "Recursion"],
                "duration_minutes": 60,
                "source_url": "https://careers.wipro.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Elite NTH"
            },
            {
                "round_order": 4,
                "round_name": "Technical & HR Interview",
                "round_type": "technical_interview",
                "round_description": "Combined panel evaluating academic projects, OOP fundamentals, basic SQL queries, and employment agreement terms.",
                "topics": ["Academic Projects", "OOP Concepts", "Basic SQL", "Willingness to Relocate"],
                "duration_minutes": 30,
                "source_url": "https://careers.wipro.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Elite NTH"
            }
        ],
        "sample_questions": [
            {
                "topic": "Quantitative Aptitude",
                "question": "A and B together can do a piece of work in 12 days, while B alone can finish it in 30 days. In how many days can A alone finish the work?",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "BEGINNER",
                "options": json.dumps(["20 days", "18 days", "22 days", "25 days"]),
                "correct_answer": "20 days",
                "explanation": "Work done by (A + B) in 1 day = 1/12. Work done by B in 1 day = 1/30. Work done by A in 1 day = (1/12) - (1/30) = (5 - 2)/60 = 3/60 = 1/20. So A alone takes 20 days."
            }
        ]
    },
    {
        "id": "hcl",
        "name": "HCLTech",
        "tier": "TIER_3",
        "official_career_url": "https://www.hcltech.com/careers",
        "description": "Global technology company helping enterprises reimagine their businesses for the digital age across 60 countries. Campus hiring emphasizes programming fundamentals, networking, and logical problem solving.",
        "source_url": "https://www.hcltech.com/careers",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from HCLTech Early Careers & On-Campus Program. Focuses on core computing fundamentals and communication.",
        "roles": [
            {
                "id": "hcl_get",
                "role_name": "Graduate Engineer Trainee (GET)",
                "hiring_program": "HCLTech First Careers & On-Campus Program",
                "difficulty_level": "BEGINNER",
                "required_skills": ["Quantitative Ability", "Logical Reasoning", "C / C++ / Java Basics", "Computer Networks", "Operating Systems", "SQL"],
                "eligibility": "B.E/B.Tech in all engineering branches, MCA, 60%+ throughout 10th, 12th, and graduation.",
                "location": "Noida, Chennai, Madurai, Lucknow, Nagpur, Bengaluru"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "HCL Online Assessment",
                "round_type": "aptitude",
                "round_description": "Section 1: Quantitative Aptitude (15 Qs), Section 2: Logical Reasoning (15 Qs), Section 3: English (15 Qs), Section 4: Technical MCQs (15 Qs).",
                "topics": ["Quantitative Aptitude", "Logical Reasoning", "English Verbal", "Technical CS MCQ"],
                "duration_minutes": 75,
                "source_url": "https://www.hcltech.com/careers",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "First Careers Track"
            },
            {
                "round_order": 2,
                "round_name": "Technical Interview",
                "round_type": "technical_interview",
                "round_description": "Evaluation of C/Java programming basics, computer networking (OSI model, TCP/IP), and SQL joins.",
                "topics": ["C/Java Syntax", "OSI Model", "SQL Queries", "Final Year Project"],
                "duration_minutes": 30,
                "source_url": "https://www.hcltech.com/careers",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "First Careers Track"
            },
            {
                "round_order": 3,
                "round_name": "HR Interview",
                "round_type": "hr",
                "round_description": "Verification of academic documents, shift flexibility, and communication skills.",
                "topics": ["Relocation", "Shift Readiness", "Communication"],
                "duration_minutes": 20,
                "source_url": "https://www.hcltech.com/careers",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "First Careers Track"
            }
        ],
        "sample_questions": [
            {
                "topic": "Computer Networks",
                "question": "Which layer of the OSI model is responsible for end-to-end reliability, segmentation, and flow control?",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "BEGINNER",
                "options": json.dumps(["Transport Layer", "Network Layer", "Data Link Layer", "Session Layer"]),
                "correct_answer": "Transport Layer",
                "explanation": "The Transport Layer (Layer 4, including TCP and UDP) manages end-to-end communication, segmentation, flow control, and error recovery."
            }
        ]
    },
    {
        "id": "tech_mahindra",
        "name": "Tech Mahindra",
        "tier": "TIER_3",
        "official_career_url": "https://careers.techmahindra.com/",
        "description": "Provider of digital transformation, consulting and business re-engineering services and solutions. Campus hiring evaluates aptitude, essay writing, and programming logic.",
        "source_url": "https://careers.techmahindra.com/",
        "last_verified_at": "2026-10-15",
        "data_notice": "Verified from Tech Mahindra All India Campus Drive guidelines. Includes automated essay evaluation and technical competency testing.",
        "roles": [
            {
                "id": "techm_ase",
                "role_name": "Associate Software Engineer",
                "hiring_program": "Tech Mahindra All India Campus Drive",
                "difficulty_level": "BEGINNER",
                "required_skills": ["Quantitative Ability", "Logical Reasoning", "English Essay Writing", "Technical Competency", "Basic Coding", "Networking"],
                "eligibility": "B.E/B.Tech (CS, IT, ECE, EEE, Telecom), MCA, 60% or 6.0 CGPA throughout 10th, 12th, and graduation.",
                "location": "Pune, Hyderabad, Chennai, Bengaluru, Noida"
            }
        ],
        "hiring_process": [
            {
                "round_order": 1,
                "round_name": "AMCAT Aptitude & Essay Round",
                "round_type": "aptitude",
                "round_description": "Aptitude section (Quant, Logical, English) followed by an automated AI-evaluated essay writing test.",
                "topics": ["Quantitative Ability", "Logical Deduction", "Essay Writing"],
                "duration_minutes": 75,
                "source_url": "https://careers.techmahindra.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Campus Drive"
            },
            {
                "round_order": 2,
                "round_name": "Technical Competency & Coding",
                "round_type": "coding",
                "round_description": "Technical MCQs on OOP, Linux, Networking, and 2 basic programming logic problems.",
                "topics": ["Linux Commands", "Networking", "Array Logic"],
                "duration_minutes": 60,
                "source_url": "https://careers.techmahindra.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Campus Drive"
            },
            {
                "round_order": 3,
                "round_name": "Technical & HR Panel Interview",
                "round_type": "hr",
                "round_description": "Review of academic projects, technical basics, communication clarity, and work location adaptability.",
                "topics": ["Projects", "Communication", "Relocation Readiness"],
                "duration_minutes": 30,
                "source_url": "https://careers.techmahindra.com/",
                "last_verified_at": "2026-10-15",
                "applicable_hiring_program": "Campus Drive"
            }
        ],
        "sample_questions": [
            {
                "topic": "Logical Reasoning",
                "question": "In a certain code, COMPUTER is written as RFUVQNPC. How is MEDICINE written in that code?",
                "question_source": "OFFICIAL_SAMPLE",
                "difficulty": "BEGINNER",
                "options": json.dumps(["EOJDJEFM", "EOJDEJFM", "MFEJDJOE", "EOJDJFEM"]),
                "correct_answer": "EOJDJEFM",
                "explanation": "The first and last letters are interchanged: M -> E, E -> M. Each intermediate letter is shifted forward by 1: E->F, D->E, I->J, C->D, I->J, N->O, then reversed."
            }
        ]
    }
]


def load_seed_blueprints() -> List[Dict[str, Any]]:
    """Loads blueprints from canonical company_blueprints_seed.json if present, falling back to embedded seed."""
    import os
    candidate_paths = [
        os.path.abspath('company_blueprints_seed.json'),
        os.path.join(os.path.dirname(__file__), '../data/company_blueprints_seed.json'),
        os.path.join(os.path.dirname(__file__), '../../../company_blueprints_seed.json'),
    ]
    for p in candidate_paths:
        if os.path.exists(p):
            try:
                with open(p, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    if data and isinstance(data, list):
                        return data
            except Exception:
                pass
    return VERIFIED_COMPANIES_SEED


def seed_company_intelligence_data():
    """Seeds verified company data, job roles, hiring processes, and questions into SQLite/Postgres DB."""
    seed_data = load_seed_blueprints()
    with connection() as db:
        now = datetime.utcnow().isoformat() + "Z"
        for comp in seed_data:
            comp_id = comp["id"]
            comp_type = comp.get("company_type", "Product")
            confidence_level = comp.get("blueprint_confidence", "Medium")
            research_st = comp.get("research_status", "Partially researched")
            research_dt = comp.get("research_date") or comp.get("last_verified_at")
            comp_val = dump(comp.get("compensation")) if comp.get("compensation") else None
            unresolved = comp.get("unresolved_conflicts")
            eval_weights = dump(comp.get("evaluation_weights")) if comp.get("evaluation_weights") else None
            tracks = dump(comp.get("hiring_tracks")) if comp.get("hiring_tracks") else None

            # 1. Insert or Replace Company
            db.execute(
                """
                INSERT OR REPLACE INTO companies (
                    id, name, official_career_url, tier, company_type, blueprint_confidence,
                    research_status, research_date, description, is_active, last_verified_at,
                    source_url, data_notice, compensation, unresolved_conflicts,
                    evaluation_weights, hiring_tracks, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    comp_id,
                    comp["name"],
                    comp.get("official_career_url", ""),
                    comp["tier"],
                    comp_type,
                    confidence_level,
                    research_st,
                    research_dt,
                    comp.get("description", ""),
                    comp.get("last_verified_at", now),
                    comp.get("source_url", ""),
                    comp.get("data_notice", ""),
                    comp_val,
                    unresolved,
                    eval_weights,
                    tracks,
                    now,
                ),
            )

            # 2. Insert Job Roles
            for role in comp.get("roles", []):
                role_id = role["id"]
                db.execute(
                    """
                    INSERT OR REPLACE INTO job_roles (
                        id, company_id, role_name, hiring_program, difficulty_level, required_skills, eligibility, location, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        role_id,
                        comp_id,
                        role["role_name"],
                        role["hiring_program"],
                        role["difficulty_level"],
                        dump(role["required_skills"]),
                        role["eligibility"],
                        role["location"],
                        now,
                    ),
                )

            # 3. Insert Hiring Process
            for round_idx, rnd in enumerate(comp.get("hiring_process", [])):
                proc_id = f"{comp_id}_round_{rnd['round_order']}"
                first_role_id = comp["roles"][0]["id"] if comp.get("roles") else "default"
                db.execute(
                    """
                    INSERT OR REPLACE INTO hiring_processes (
                        id, company_id, job_role_id, round_order, round_name, round_type, round_description, topics, duration_minutes, source_url, last_verified_at, applicable_hiring_program, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        proc_id,
                        comp_id,
                        first_role_id,
                        rnd["round_order"],
                        rnd["round_name"],
                        rnd["round_type"],
                        rnd["round_description"],
                        dump(rnd["topics"]),
                        rnd["duration_minutes"],
                        rnd.get("source_url", ""),
                        rnd.get("last_verified_at", now),
                        rnd.get("applicable_hiring_program", "Campus"),
                        now,
                    ),
                )

            # 4. Insert Sample Interview Questions
            for q_idx, q in enumerate(comp.get("sample_questions", [])):
                q_id = f"{comp_id}_q_{q_idx + 1}"
                first_role_id = comp["roles"][0]["id"] if comp.get("roles") else "default"
                db.execute(
                    """
                    INSERT OR REPLACE INTO interview_questions (
                        id, company_id, job_role_id, topic, question, question_source, difficulty, options, correct_answer, explanation, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        q_id,
                        comp_id,
                        first_role_id,
                        q["topic"],
                        q["question"],
                        q["question_source"],
                        q["difficulty"],
                        dump(q.get("options")) if isinstance(q.get("options"), list) else q.get("options"),
                        q.get("correct_answer"),
                        q.get("explanation"),
                        now,
                    ),
                )


def get_all_companies_with_tiers() -> List[Dict[str, Any]]:
    """Returns companies categorized with tiers, company types, roles, and verified hiring processes."""
    # Ensure tables are seeded
    try:
        with connection() as db:
            count_res = db.execute("SELECT COUNT(*) as cnt FROM companies").fetchone()
            if not count_res or count_res["cnt"] == 0:
                seed_company_intelligence_data()
    except Exception:
        seed_company_intelligence_data()

    results = []
    with connection() as db:
        companies_rows = db.execute("SELECT * FROM companies WHERE is_active = 1 ORDER BY name ASC").fetchall()
        for c in companies_rows:
            comp_id = c["id"]
            roles_rows = db.execute("SELECT * FROM job_roles WHERE company_id = ?", (comp_id,)).fetchall()
            rounds_rows = db.execute("SELECT * FROM hiring_processes WHERE company_id = ? ORDER BY round_order ASC", (comp_id,)).fetchall()
            questions_rows = db.execute("SELECT * FROM interview_questions WHERE company_id = ?", (comp_id,)).fetchall()

            roles = []
            for r in roles_rows:
                skills = []
                try:
                    skills = load(r["required_skills"]) if isinstance(r["required_skills"], str) else r["required_skills"]
                except Exception:
                    skills = []
                roles.append({
                    "id": r["id"],
                    "name": r["role_name"],
                    "role_name": r["role_name"],
                    "hiring_program": r["hiring_program"],
                    "difficulty_level": r["difficulty_level"],
                    "required_skills": skills,
                    "requirements": skills,
                    "eligibility": r["eligibility"],
                    "location": r["location"]
                })

            rounds = []
            for rnd in rounds_rows:
                topics = []
                try:
                    topics = load(rnd["topics"]) if isinstance(rnd["topics"], str) else rnd["topics"]
                except Exception:
                    topics = []
                rounds.append({
                    "id": f"round-{rnd['round_order']}" if rnd["round_order"] else rnd["id"],
                    "canonical_id": rnd["id"],
                    "order": rnd["round_order"],
                    "round_order": rnd["round_order"],
                    "name": rnd["round_name"],
                    "round_name": rnd["round_name"],
                    "type": rnd["round_type"],
                    "round_type": rnd["round_type"],
                    "description": rnd["round_description"],
                    "topics": topics,
                    "duration_minutes": rnd["duration_minutes"],
                    "thresholds": {"pass": 70.0, "excellent": 85.0, "partial": 50.0},
                    "source_url": rnd["source_url"],
                    "last_verified_at": rnd["last_verified_at"],
                    "applicable_hiring_program": rnd["applicable_hiring_program"]
                })

            questions = []
            for q in questions_rows:
                opts = None
                if q["options"]:
                    try:
                        opts = load(q["options"])
                    except Exception:
                        opts = None
                questions.append({
                    "id": q["id"],
                    "topic": q["topic"],
                    "question": q["question"],
                    "question_source": q["question_source"],
                    "difficulty": q["difficulty"],
                    "options": opts,
                    "correct_answer": q["correct_answer"],
                    "explanation": q["explanation"]
                })

            # Parse metadata
            comp_obj = None
            if c["compensation"]:
                try:
                    comp_obj = load(c["compensation"]) if isinstance(c["compensation"], str) else c["compensation"]
                except Exception:
                    comp_obj = None

            eval_w = None
            if c["evaluation_weights"]:
                try:
                    eval_w = load(c["evaluation_weights"]) if isinstance(c["evaluation_weights"], str) else c["evaluation_weights"]
                except Exception:
                    eval_w = None

            tracks = []
            if c["hiring_tracks"]:
                try:
                    tracks = load(c["hiring_tracks"]) if isinstance(c["hiring_tracks"], str) else c["hiring_tracks"]
                except Exception:
                    tracks = []

            results.append({
                "id": c["id"],
                "name": c["name"],
                "tier": c["tier"],
                "company_type": c["company_type"] if "company_type" in c.keys() and c["company_type"] else "Product",
                "blueprint_confidence": c["blueprint_confidence"] if "blueprint_confidence" in c.keys() and c["blueprint_confidence"] else "Medium",
                "research_status": c["research_status"] if "research_status" in c.keys() and c["research_status"] else "Partially researched",
                "research_date": c["research_date"] if "research_date" in c.keys() else None,
                "official_career_url": c["official_career_url"],
                "official_careers_url": c["official_career_url"],
                "description": c["description"],
                "last_verified_at": c["last_verified_at"],
                "source_url": c["source_url"],
                "data_notice": c["data_notice"],
                "compensation": comp_obj,
                "unresolved_conflicts": c["unresolved_conflicts"] if "unresolved_conflicts" in c.keys() else None,
                "evaluation_weights": eval_w,
                "hiring_tracks": tracks,
                "roles": roles,
                "rounds": rounds,
                "sample_questions": questions
            })

    return results


def get_company_details(company_id: str) -> Optional[Dict[str, Any]]:
    """Returns single company detailed intelligence."""
    companies = get_all_companies_with_tiers()
    return next((c for c in companies if c["id"] == company_id), None)


# Compatibility aliases for other routers and services
all_companies = get_all_companies_with_tiers
company = get_company_details


def role(blueprint: dict, role_id: str) -> dict | None:
    return next((item for item in blueprint.get('roles', []) if item.get('id') == role_id), None)


def confidence(evidence_count: int, source_type: str, year: int, role_relevance: float = 1) -> dict:
    source_weight = {'official': 1.0, 'candidate_reported': 0.72, 'ai_generated': 0.1}.get(source_type, 0.1)
    recency = max(0.25, 1.0 - max(0, 2026 - year) * 0.12)
    score = round(min(100, (min(evidence_count, 25) / 25 * 55 + source_weight * 25 + recency * 12 + role_relevance * 8)))
    return {
        'score': score,
        'label': 'high' if score >= 75 else 'medium' if score >= 50 else 'low',
        'factors': {
            'independent_reports': evidence_count,
            'source_reliability': source_weight,
            'recency_weight': recency,
            'role_relevance': role_relevance
        }
    }
