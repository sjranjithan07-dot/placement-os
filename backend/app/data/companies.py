COMPANIES = [
    # ─────────────────────────────────────────
    # TIER-1 — FAANG / Top Product
    # ─────────────────────────────────────────
    {
        'id': 'google', 'name': 'Google', 'tier': 'Tier-1',
        'roles': [{'id': 'swe', 'name': 'Software Engineer', 'requirements': ['Arrays', 'Trees', 'Graphs', 'Dynamic Programming', 'System Design']}],
        'rounds': [
            {'id': 'oa',        'name': 'Online Assessment (OA)',               'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Dynamic Programming', 'Sliding Window', 'Graph Traversal'],              'thresholds': {'excellent': 90, 'pass': 80, 'partial': 70}},
            {'id': 'technical', 'name': 'Technical Screening & Data Structures', 'type': 'technical_interview',  'order': 2, 'duration_minutes': 45,  'topics': ['Trees & Graphs', 'Edge Cases', 'Time Complexity Proofs'],              'thresholds': {'excellent': 90, 'pass': 85, 'partial': 70}},
            {'id': 'hr',        'name': 'Googleyness & Leadership',              'type': 'behavioral',           'order': 3, 'duration_minutes': 45,  'topics': ['Conflict Resolution', 'Ambiguity Handling', 'Ethics'],                 'thresholds': {'excellent': 90, 'pass': 80, 'partial': 60}},
        ]
    },
    {
        'id': 'amazon', 'name': 'Amazon', 'tier': 'Tier-1',
        'roles': [{'id': 'sde1', 'name': 'Software Development Engineer I', 'requirements': ['Trees', 'Graphs', 'OOP Design', 'Leadership Principles', 'DP']}],
        'rounds': [
            {'id': 'oa',        'name': 'Online Assessment (OA)',               'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Hash Maps', 'Priority Queues', 'String Manipulation'],                 'thresholds': {'excellent': 88, 'pass': 78, 'partial': 65}},
            {'id': 'technical', 'name': 'Technical & Leadership Principles',    'type': 'technical_interview',  'order': 2, 'duration_minutes': 60,  'topics': ['Customer Obsession', 'Ownership', 'BST', 'OOD'],                      'thresholds': {'excellent': 88, 'pass': 75, 'partial': 62}},
            {'id': 'bar_raiser','name': 'Bar Raiser',                           'type': 'system_design',        'order': 3, 'duration_minutes': 60,  'topics': ['Scalability', 'Load Balancing', 'Microservices'],                     'thresholds': {'excellent': 90, 'pass': 80, 'partial': 60}},
        ]
    },
    {
        'id': 'microsoft', 'name': 'Microsoft', 'tier': 'Tier-1',
        'roles': [{'id': 'swe', 'name': 'Software Engineer', 'requirements': ['Strings & Arrays', 'Linked Lists', 'System Design', 'Concurrency']}],
        'rounds': [
            {'id': 'oa',        'name': 'Codility Online Assessment',           'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Arrays', 'Strings', 'Linked Lists', 'Sorting'],                       'thresholds': {'excellent': 88, 'pass': 78, 'partial': 65}},
            {'id': 'technical', 'name': 'Problem Solving & CS Fundamentals',    'type': 'technical_interview',  'order': 2, 'duration_minutes': 45,  'topics': ['Operating Systems', 'Memory Management', 'DBMS'],                    'thresholds': {'excellent': 88, 'pass': 78, 'partial': 65}},
            {'id': 'hr',        'name': 'As-Appropriate (Managerial)',          'type': 'hr',                   'order': 3, 'duration_minutes': 45,  'topics': ['Project Architecture', 'Growth Mindset', 'Team Collaboration'],       'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
        ]
    },
    {
        'id': 'meta', 'name': 'Meta', 'tier': 'Tier-1',
        'roles': [{'id': 'swe', 'name': 'Software Engineer', 'requirements': ['Algorithms', 'System Design', 'Behavioral', 'Product Sense']}],
        'rounds': [
            {'id': 'oa',        'name': 'Online Coding Screen',                 'type': 'coding',               'order': 1, 'duration_minutes': 60,  'topics': ['Graphs', 'Dynamic Programming', 'Recursion'],                        'thresholds': {'excellent': 90, 'pass': 80, 'partial': 70}},
            {'id': 'technical', 'name': 'Technical Onsite (x2)',                'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['Trees', 'Arrays', 'Complexity Analysis'],                            'thresholds': {'excellent': 90, 'pass': 85, 'partial': 70}},
            {'id': 'system',    'name': 'System Design',                        'type': 'system_design',        'order': 3, 'duration_minutes': 60,  'topics': ['News Feed Design', 'Distributed Systems', 'Caching'],               'thresholds': {'excellent': 90, 'pass': 80, 'partial': 65}},
            {'id': 'hr',        'name': 'Behavioral & Culture Fit',             'type': 'behavioral',           'order': 4, 'duration_minutes': 45,  'topics': ['Impact', 'Move Fast', 'Cross-functional Collaboration'],             'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
        ]
    },
    {
        'id': 'apple', 'name': 'Apple', 'tier': 'Tier-1',
        'roles': [{'id': 'swe', 'name': 'Software Engineer', 'requirements': ['Swift/C++', 'Algorithms', 'System Design', 'Low-Level Programming']}],
        'rounds': [
            {'id': 'oa',        'name': 'Technical Phone Screen',               'type': 'coding',               'order': 1, 'duration_minutes': 60,  'topics': ['Arrays', 'Strings', 'Recursion'],                                    'thresholds': {'excellent': 88, 'pass': 78, 'partial': 65}},
            {'id': 'technical', 'name': 'Onsite Technical Rounds',              'type': 'technical_interview',  'order': 2, 'duration_minutes': 120, 'topics': ['Trees', 'Memory Management', 'OOP', 'System Design'],               'thresholds': {'excellent': 90, 'pass': 80, 'partial': 70}},
            {'id': 'hr',        'name': 'Values & Culture Fit',                 'type': 'behavioral',           'order': 3, 'duration_minutes': 45,  'topics': ['Innovation', 'Attention to Detail', 'Customer Focus'],              'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
        ]
    },
    {
        'id': 'adobe', 'name': 'Adobe', 'tier': 'Tier-1',
        'roles': [{'id': 'swe', 'name': 'Software Engineer', 'requirements': ['DSA', 'System Design', 'OOP', 'API Design']}],
        'rounds': [
            {'id': 'oa',        'name': 'HackerRank Assessment',                'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Arrays', 'Strings', 'DP', 'Sorting'],                               'thresholds': {'excellent': 88, 'pass': 78, 'partial': 65}},
            {'id': 'technical', 'name': 'Technical Interview (x2)',             'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['OOP', 'Design Patterns', 'REST API Design'],                        'thresholds': {'excellent': 88, 'pass': 80, 'partial': 65}},
            {'id': 'hr',        'name': 'Hiring Manager & HR',                  'type': 'hr',                   'order': 3, 'duration_minutes': 45,  'topics': ['Culture Fit', 'Project Impact', 'Creativity'],                     'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
        ]
    },
    {
        'id': 'uber', 'name': 'Uber', 'tier': 'Tier-1',
        'roles': [{'id': 'swe', 'name': 'Software Engineer', 'requirements': ['Distributed Systems', 'Algorithms', 'System Design', 'Go/Java']}],
        'rounds': [
            {'id': 'oa',        'name': 'HackerRank Coding Screen',             'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Graphs', 'Trees', 'Dynamic Programming'],                           'thresholds': {'excellent': 88, 'pass': 78, 'partial': 65}},
            {'id': 'technical', 'name': 'Technical Interview (x2)',             'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['Distributed Systems', 'Concurrency', 'Algorithms'],                 'thresholds': {'excellent': 90, 'pass': 80, 'partial': 70}},
            {'id': 'system',    'name': 'System Design (Ride-hailing Scale)',   'type': 'system_design',        'order': 3, 'duration_minutes': 60,  'topics': ['Geo-location', 'Real-time Matching', 'Fault Tolerance'],            'thresholds': {'excellent': 90, 'pass': 80, 'partial': 65}},
        ]
    },
    {
        'id': 'atlassian', 'name': 'Atlassian', 'tier': 'Tier-1',
        'roles': [{'id': 'swe', 'name': 'Software Engineer', 'requirements': ['Algorithms', 'System Design', 'Values Assessment', 'Java']}],
        'rounds': [
            {'id': 'oa',        'name': 'Karat Coding Interview',               'type': 'coding',               'order': 1, 'duration_minutes': 60,  'topics': ['Arrays', 'Strings', 'Trees'],                                        'thresholds': {'excellent': 88, 'pass': 78, 'partial': 65}},
            {'id': 'technical', 'name': 'Technical Onsite (x2)',                'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['System Design', 'OOP', 'Algorithms'],                               'thresholds': {'excellent': 88, 'pass': 80, 'partial': 65}},
            {'id': 'values',    'name': 'Values Interview',                     'type': 'behavioral',           'order': 3, 'duration_minutes': 45,  'topics': ['Open Company', 'Don\'t #@!% the Customer', 'Teamwork'],             'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
        ]
    },

    # ─────────────────────────────────────────
    # TIER-2 — High Growth / SaaS Unicorns
    # ─────────────────────────────────────────
    {
        'id': 'zoho', 'name': 'Zoho', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Developer', 'requirements': ['C / Java Basics', 'String Manipulation', 'Advanced Programming', 'Puzzles']}],
        'rounds': [
            {'id': 'oa',        'name': 'Aptitude & Basic Programming',         'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['C Output Tracing', 'Puzzles', 'Maths'],                             'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Advanced Programming (L2/L3)',         'type': 'technical_interview',  'order': 2, 'duration_minutes': 120, 'topics': ['Application Design', 'Data Modeling', 'String Manipulation'],      'thresholds': {'excellent': 90, 'pass': 75, 'partial': 60}},
            {'id': 'hr',        'name': 'Technical HR',                         'type': 'hr',                   'order': 3, 'duration_minutes': 45,  'topics': ['Code Optimization', 'Tech Stack Passion'],                         'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },
    {
        'id': 'freshworks', 'name': 'Freshworks', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Development Engineer', 'requirements': ['DSA', 'OOP', 'System Design', 'Ruby/Java/Python']}],
        'rounds': [
            {'id': 'oa',        'name': 'HackerRank Online Test',               'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Arrays', 'Strings', 'Trees', 'Hashing'],                           'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Technical Interview (x2)',             'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['OOP', 'DB Design', 'REST APIs', 'Framework Internals'],            'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'hr',        'name': 'Culture & HR Round',                   'type': 'hr',                   'order': 3, 'duration_minutes': 30,  'topics': ['Customer Obsession', 'SaaS Passion', 'Adaptability'],              'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },
    {
        'id': 'razorpay', 'name': 'Razorpay', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Development Engineer', 'requirements': ['DSA', 'System Design', 'Payments Domain', 'Java/Go']}],
        'rounds': [
            {'id': 'oa',        'name': 'Coding Assessment',                    'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Arrays', 'Graphs', 'DP', 'Hashing'],                               'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Technical Interviews (x2)',            'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['System Design', 'Concurrency', 'Payments Architecture'],           'thresholds': {'excellent': 87, 'pass': 77, 'partial': 62}},
            {'id': 'hr',        'name': 'Hiring Manager Round',                 'type': 'hr',                   'order': 3, 'duration_minutes': 45,  'topics': ['Ownership', 'Fintech Curiosity', 'Scale Thinking'],                'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },
    {
        'id': 'swiggy', 'name': 'Swiggy', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Development Engineer', 'requirements': ['DSA', 'System Design', 'Distributed Systems', 'Java']}],
        'rounds': [
            {'id': 'oa',        'name': 'Coding Round',                         'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Arrays', 'Trees', 'Graphs', 'DP'],                                 'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Technical Interviews (x2)',            'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['LLD', 'HLD', 'Delivery Logistics Systems'],                        'thresholds': {'excellent': 85, 'pass': 75, 'partial': 62}},
            {'id': 'hr',        'name': 'Culture Fit',                          'type': 'hr',                   'order': 3, 'duration_minutes': 30,  'topics': ['Bias for Action', 'Customer Focus', 'Ownership'],                  'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },
    {
        'id': 'zomato', 'name': 'Zomato', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Development Engineer', 'requirements': ['DSA', 'LLD', 'HLD', 'Python/Go']}],
        'rounds': [
            {'id': 'oa',        'name': 'Coding Assessment',                    'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Arrays', 'Trees', 'Hashing'],                                       'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Technical Interviews (x2)',            'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['LLD Design Patterns', 'HLD', 'DB Optimization'],                   'thresholds': {'excellent': 85, 'pass': 75, 'partial': 62}},
            {'id': 'hr',        'name': 'Hiring Manager',                       'type': 'hr',                   'order': 3, 'duration_minutes': 30,  'topics': ['Hustle', 'Data-driven Thinking', 'Culture Fit'],                   'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },
    {
        'id': 'meesho', 'name': 'Meesho', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Development Engineer', 'requirements': ['DSA', 'System Design', 'Java/Python', 'SQL']}],
        'rounds': [
            {'id': 'oa',        'name': 'Coding Test',                          'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Graphs', 'Arrays', 'Strings'],                                      'thresholds': {'excellent': 83, 'pass': 73, 'partial': 58}},
            {'id': 'technical', 'name': 'Technical Interviews (x2)',            'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['LLD', 'System Design', 'SQL Optimization'],                        'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'hr',        'name': 'Culture & Values',                     'type': 'hr',                   'order': 3, 'duration_minutes': 30,  'topics': ['Entrepreneurial Mindset', 'Impact Driven'],                        'thresholds': {'excellent': 83, 'pass': 70, 'partial': 58}},
        ]
    },
    {
        'id': 'groww', 'name': 'Groww', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Development Engineer', 'requirements': ['DSA', 'System Design', 'Fintech', 'Java/Kotlin']}],
        'rounds': [
            {'id': 'oa',        'name': 'HackerEarth Coding Round',             'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Trees', 'Graphs', 'DP'],                                           'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Technical Interviews (x2)',            'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['System Design', 'Concurrency', 'Fintech Systems'],                 'thresholds': {'excellent': 87, 'pass': 77, 'partial': 62}},
            {'id': 'hr',        'name': 'Culture Fit',                          'type': 'hr',                   'order': 3, 'duration_minutes': 30,  'topics': ['Ownership', 'Analytical Thinking', 'First Principles'],           'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },
    {
        'id': 'cred', 'name': 'CRED', 'tier': 'Tier-2',
        'roles': [{'id': 'sde', 'name': 'Software Development Engineer', 'requirements': ['DSA', 'Product Thinking', 'System Design', 'Python/Go']}],
        'rounds': [
            {'id': 'oa',        'name': 'Coding Assessment',                    'type': 'coding',               'order': 1, 'duration_minutes': 90,  'topics': ['Algorithms', 'Data Structures', 'Problem Solving'],               'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Technical + Product Sense',            'type': 'technical_interview',  'order': 2, 'duration_minutes': 90,  'topics': ['System Design', 'Product Thinking', 'API Design'],                'thresholds': {'excellent': 88, 'pass': 78, 'partial': 63}},
            {'id': 'hr',        'name': 'Values & Culture',                     'type': 'hr',                   'order': 3, 'duration_minutes': 45,  'topics': ['Taste', 'Craft', 'Ambition'],                                      'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },

    # ─────────────────────────────────────────
    # TIER-3 — Enterprise IT / Services
    # ─────────────────────────────────────────
    {
        'id': 'tcs', 'name': 'TCS', 'tier': 'Tier-3',
        'roles': [{'id': 'fresher-sde', 'name': 'Digital / Prime Software Engineer', 'requirements': ['Quantitative Aptitude', 'OOP', 'DBMS', 'SQL', 'Basic Coding']}],
        'rounds': [
            {'id': 'nqt',       'name': 'TCS NQT (National Qualifier Test)',    'type': 'aptitude',             'order': 1, 'duration_minutes': 120, 'topics': ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'C/C++/Java Basics'], 'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'technical', 'name': 'Technical Interview',                  'type': 'technical_interview',  'order': 2, 'duration_minutes': 30,  'topics': ['OOP', 'DBMS / SQL', 'Software Engineering', 'Projects'],          'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
            {'id': 'hr',        'name': 'Managerial & HR',                      'type': 'hr',                   'order': 3, 'duration_minutes': 20,  'topics': ['Strengths', 'Relocation Readiness', 'Night Shifts'],               'thresholds': {'excellent': 85, 'pass': 70, 'partial': 60}},
        ]
    },
    {
        'id': 'infosys', 'name': 'Infosys', 'tier': 'Tier-3',
        'roles': [{'id': 'sp', 'name': 'Specialist Programmer / DSE', 'requirements': ['HackWithInfy Coding', 'Greedy Algorithms', 'Dynamic Programming', 'Core Java/Python']}],
        'rounds': [
            {'id': 'oa',        'name': 'HackWithInfy Online Test',             'type': 'coding',               'order': 1, 'duration_minutes': 180, 'topics': ['Dynamic Programming', 'Greedy Algorithms', 'Backtracking'],        'thresholds': {'excellent': 85, 'pass': 70, 'partial': 55}},
            {'id': 'technical', 'name': 'Technical Interview',                  'type': 'technical_interview',  'order': 2, 'duration_minutes': 45,  'topics': ['Spring Boot / Django', 'SQL Joins', 'OOPs in depth'],              'thresholds': {'excellent': 85, 'pass': 75, 'partial': 60}},
            {'id': 'hr',        'name': 'HR Interview',                         'type': 'behavioral',           'order': 3, 'duration_minutes': 20,  'topics': ['Background Check', 'Flexibility', 'Teamwork'],                    'thresholds': {'excellent': 85, 'pass': 70, 'partial': 55}},
        ]
    },
    {
        'id': 'wipro', 'name': 'Wipro', 'tier': 'Tier-3',
        'roles': [{'id': 'ete', 'name': 'Elite / Turbo Engineer', 'requirements': ['Aptitude', 'English', 'Basic Coding', 'DBMS']}],
        'rounds': [
            {'id': 'oa',        'name': 'NLTH Online Test',                     'type': 'aptitude',             'order': 1, 'duration_minutes': 120, 'topics': ['Quant Aptitude', 'Verbal', 'Logical Reasoning', 'Coding'],         'thresholds': {'excellent': 82, 'pass': 70, 'partial': 55}},
            {'id': 'technical', 'name': 'Technical Interview',                  'type': 'technical_interview',  'order': 2, 'duration_minutes': 30,  'topics': ['OOP', 'SQL', 'Data Structures', 'Final Year Project'],            'thresholds': {'excellent': 82, 'pass': 70, 'partial': 55}},
            {'id': 'hr',        'name': 'HR Interview',                         'type': 'hr',                   'order': 3, 'duration_minutes': 20,  'topics': ['Willingness to Relocate', 'Bond Clause', 'Communication'],        'thresholds': {'excellent': 80, 'pass': 65, 'partial': 50}},
        ]
    },
    {
        'id': 'accenture', 'name': 'Accenture', 'tier': 'Tier-3',
        'roles': [{'id': 'aaea', 'name': 'Advanced Application Engineering Analyst', 'requirements': ['Cognitive Assessment', 'Pseudocode', 'Coding Fundamentals', 'Communication']}],
        'rounds': [
            {'id': 'cognitive', 'name': 'Cognitive & Technical Assessment',     'type': 'aptitude',             'order': 1, 'duration_minutes': 90,  'topics': ['Pseudocode Tracing', 'Networking', 'Cloud Basics'],               'thresholds': {'excellent': 85, 'pass': 73, 'partial': 58}},
            {'id': 'coding',    'name': 'Coding & Communication Test',          'type': 'coding',               'order': 2, 'duration_minutes': 65,  'topics': ['Array Manipulation', 'String Operations', 'Spoken English'],      'thresholds': {'excellent': 85, 'pass': 73, 'partial': 58}},
            {'id': 'hr',        'name': 'Technical & HR Interview',             'type': 'hr',                   'order': 3, 'duration_minutes': 30,  'topics': ['Final Year Project', 'Agile Methodology', 'Adaptability'],        'thresholds': {'excellent': 85, 'pass': 70, 'partial': 55}},
        ]
    },
    {
        'id': 'cognizant', 'name': 'Cognizant', 'tier': 'Tier-3',
        'roles': [{'id': 'programmer', 'name': 'Programmer Analyst / GenC Pro', 'requirements': ['Aptitude', 'English', 'Coding', 'DBMS']}],
        'rounds': [
            {'id': 'oa',        'name': 'AMCAT / GenC Elevate Test',            'type': 'aptitude',             'order': 1, 'duration_minutes': 90,  'topics': ['Quant', 'Logical', 'English', 'Automata Coding'],                 'thresholds': {'excellent': 82, 'pass': 70, 'partial': 55}},
            {'id': 'technical', 'name': 'Technical Interview',                  'type': 'technical_interview',  'order': 2, 'duration_minutes': 30,  'topics': ['OOP Concepts', 'SQL', 'DSA Basics'],                              'thresholds': {'excellent': 82, 'pass': 70, 'partial': 55}},
            {'id': 'hr',        'name': 'HR Round',                             'type': 'hr',                   'order': 3, 'duration_minutes': 20,  'topics': ['Communication', 'Relocation', 'Team Fit'],                        'thresholds': {'excellent': 80, 'pass': 65, 'partial': 50}},
        ]
    },
    {
        'id': 'hcl', 'name': 'HCL', 'tier': 'Tier-3',
        'roles': [{'id': 'engineer', 'name': 'Software Engineer / TechBee', 'requirements': ['Aptitude', 'OOP', 'Networking', 'SQL']}],
        'rounds': [
            {'id': 'oa',        'name': 'HCL TechBee Online Test',              'type': 'aptitude',             'order': 1, 'duration_minutes': 90,  'topics': ['Reasoning', 'Maths', 'English', 'Technical MCQ'],                 'thresholds': {'excellent': 80, 'pass': 68, 'partial': 53}},
            {'id': 'technical', 'name': 'Technical Interview',                  'type': 'technical_interview',  'order': 2, 'duration_minutes': 30,  'topics': ['Networking', 'OS Basics', 'OOP', 'SQL'],                          'thresholds': {'excellent': 80, 'pass': 68, 'partial': 53}},
            {'id': 'hr',        'name': 'HR Interview',                         'type': 'hr',                   'order': 3, 'duration_minutes': 20,  'topics': ['Relocation', 'Shift Flexibility', 'Communication'],               'thresholds': {'excellent': 78, 'pass': 63, 'partial': 48}},
        ]
    },
    {
        'id': 'capgemini', 'name': 'Capgemini', 'tier': 'Tier-3',
        'roles': [{'id': 'analyst', 'name': 'Analyst / Senior Analyst', 'requirements': ['Aptitude', 'Pseudocode', 'English', 'Basic Coding']}],
        'rounds': [
            {'id': 'oa',        'name': 'Capgemini Recruitment Test (CRT)',     'type': 'aptitude',             'order': 1, 'duration_minutes': 120, 'topics': ['Quant', 'Reasoning', 'Verbal', 'Pseudocode', 'Behavioral Competency'], 'thresholds': {'excellent': 82, 'pass': 70, 'partial': 55}},
            {'id': 'technical', 'name': 'Technical Interview',                  'type': 'technical_interview',  'order': 2, 'duration_minutes': 30,  'topics': ['OOP', 'DBMS', 'Networking Basics', 'Final Year Project'],         'thresholds': {'excellent': 82, 'pass': 70, 'partial': 55}},
            {'id': 'hr',        'name': 'HR Round',                             'type': 'hr',                   'order': 3, 'duration_minutes': 20,  'topics': ['Team Spirit', 'Communication', 'Flexibility'],                    'thresholds': {'excellent': 80, 'pass': 65, 'partial': 50}},
        ]
    },
    {
        'id': 'tech_mahindra', 'name': 'Tech Mahindra', 'tier': 'Tier-3',
        'roles': [{'id': 'associate', 'name': 'Associate Software Engineer', 'requirements': ['Aptitude', 'English', 'Basic Coding', 'Networking']}],
        'rounds': [
            {'id': 'oa',        'name': 'AMCAT Online Test',                    'type': 'aptitude',             'order': 1, 'duration_minutes': 90,  'topics': ['Quant', 'Reasoning', 'English', 'Coding Basics'],                 'thresholds': {'excellent': 80, 'pass': 68, 'partial': 53}},
            {'id': 'technical', 'name': 'Technical Interview',                  'type': 'technical_interview',  'order': 2, 'duration_minutes': 30,  'topics': ['OOP', 'Networking', 'DBMS', 'Final Project'],                     'thresholds': {'excellent': 80, 'pass': 68, 'partial': 53}},
            {'id': 'hr',        'name': 'HR Interview',                         'type': 'hr',                   'order': 3, 'duration_minutes': 20,  'topics': ['Communication', 'Relocation', 'Adaptability'],                    'thresholds': {'excellent': 78, 'pass': 63, 'partial': 48}},
        ]
    },
]

# Official careers links are the canonical source for live vacancies and current
# role requirements. They do not imply a fixed interview process.
OFFICIAL_CAREERS_URLS = {
    'google': 'https://www.google.com/about/careers/applications/jobs/results/', 'amazon': 'https://www.amazon.jobs/', 'microsoft': 'https://careers.microsoft.com/', 'meta': 'https://www.metacareers.com/', 'apple': 'https://jobs.apple.com/en-us/search', 'adobe': 'https://careers.adobe.com/', 'uber': 'https://www.uber.com/us/en/careers/', 'atlassian': 'https://www.atlassian.com/company/careers',
    'zoho': 'https://www.zoho.com/careers/', 'freshworks': 'https://www.freshworks.com/company/careers/', 'razorpay': 'https://razorpay.com/jobs/', 'swiggy': 'https://careers.swiggy.com/', 'zomato': 'https://www.zomato.com/careers', 'meesho': 'https://www.meesho.io/jobs', 'groww': 'https://groww.in/careers', 'cred': 'https://careers.cred.club/',
    'tcs': 'https://www.tcs.com/careers', 'infosys': 'https://www.infosys.com/careers.html', 'wipro': 'https://careers.wipro.com/', 'accenture': 'https://www.accenture.com/in-en/careers', 'cognizant': 'https://careers.cognizant.com/', 'hcl': 'https://www.hcltech.com/careers', 'capgemini': 'https://www.capgemini.com/careers/', 'tech_mahindra': 'https://careers.techmahindra.com/',
}

# Company names and role areas seed preparation templates. They are not verified
# claims about a current employer's hiring process. Reviewed sources are stored in
# the admin-managed historical_reports table and surfaced separately.
for company in COMPANIES:
    company['evidence'] = []
    company['data_notice'] = 'This is a practice template. Verify current role requirements and interview steps on the employer’s official careers site.'
    company['official_careers_url'] = OFFICIAL_CAREERS_URLS[company['id']]
