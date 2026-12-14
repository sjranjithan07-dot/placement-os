import json
import logging
import re
import ssl
import urllib.request
from datetime import UTC, datetime
from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from ..database import connection, dump, load
from .deps import current_user

log = logging.getLogger(__name__)

router = APIRouter(prefix='/api/audit', tags=['code profiles intelligence'])

_ssl_context = ssl.create_default_context()


class ProfileAuditRequest(BaseModel):
    github: Optional[str] = Field(None, max_length=255)
    leetcode: Optional[str] = Field(None, max_length=255)
    target_company: Optional[str] = Field(None, max_length=150)
    api_key: Optional[str] = Field(None, max_length=255)  # Optional GitHub Token


COMPANY_DSA_BENCHMARKS = {
    'tier1': {
        'keywords': ('google', 'meta', 'apple', 'uber', 'amazon', 'microsoft', 'flipkart', 'goldman', 'atlassian', 'adobe', 'cisco', 'morgan stanley'),
        'target_count': 150,
        'tier_name': 'Tier 1 — Elite & Product Tech',
        'focus': 'Trees, Heaps, Sliding Window, Dynamic Programming & Graph Algorithms',
        'recommended_split': {'easy': 45, 'medium': 85, 'hard': 20}
    },
    'tier2': {
        'keywords': ('zoho', 'phonepe', 'razorpay', 'swiggy', 'zomato', 'cred', 'salesforce', 'oracle', 'paypal', 'intuit'),
        'target_count': 95,
        'tier_name': 'Tier 2 — Unicorn & High-Growth Tech',
        'focus': 'Arrays, Strings, Recursion, HashMaps, Two Pointers & Object-Oriented Principles',
        'recommended_split': {'easy': 35, 'medium': 50, 'hard': 10}
    },
    'tier3': {
        'keywords': ('tcs', 'infosys', 'wipro', 'cognizant', 'capgemini', 'accenture', 'lti', 'hcl', 'tech mahindra'),
        'target_count': 45,
        'tier_name': 'Tier 3 — Global Enterprise IT',
        'focus': 'Core Problem Logic, Array & String Manipulation, Basic Math & Searching',
        'recommended_split': {'easy': 30, 'medium': 15, 'hard': 0}
    }
}


def get_benchmark_tier_key(company: str) -> str:
    comp_clean = (company or '').lower().strip()
    for tier_key, data in COMPANY_DSA_BENCHMARKS.items():
        if any(kw in comp_clean for kw in data['keywords']):
            return tier_key
    return 'tier1'


def get_benchmark_for_company(company: str) -> dict:
    return COMPANY_DSA_BENCHMARKS[get_benchmark_tier_key(company)]


def clean_handle(input_val: Optional[str]) -> str:
    if not input_val:
        return ''
    val = input_val.strip()
    val = re.sub(r'^https?://(?:www\.)?(?:github\.com|leetcode\.com(?:/u)?)/', '', val)
    val = val.strip('/').split('/')[0].strip('@')
    return val


def fetch_real_github_data(handle: str, token: Optional[str] = None) -> tuple[dict, list[dict]]:
    """Fetches real user and repository intelligence from the GitHub Public API."""
    clean = clean_handle(handle)
    if not clean:
        return {}, []

    headers = {
        'User-Agent': 'PlacementOS-Intelligence/2.0',
        'Accept': 'application/vnd.github.v3+json'
    }
    if token and token.strip():
        headers['Authorization'] = f'Bearer {token.strip()}'

    user_info = {}
    repos_list = []

    # 1. Fetch User Profile
    try:
        user_req = urllib.request.Request(f'https://api.github.com/users/{clean}', headers=headers)
        with urllib.request.urlopen(user_req, context=_ssl_context, timeout=6) as resp:
            user_info = json.loads(resp.read().decode('utf-8'))
    except Exception as exc:
        log.warning("GitHub user fetch error for '%s': %s", clean, exc)

    # 2. Fetch Public Repositories (sorted by recently updated)
    try:
        repos_req = urllib.request.Request(
            f'https://api.github.com/users/{clean}/repos?sort=updated&per_page=15',
            headers=headers
        )
        with urllib.request.urlopen(repos_req, context=_ssl_context, timeout=6) as resp:
            repos_list = json.loads(resp.read().decode('utf-8'))
    except Exception as exc:
        log.warning("GitHub repos fetch error for '%s': %s", clean, exc)

    return user_info, repos_list


def fetch_real_leetcode_data(handle: str) -> Optional[dict]:
    """Queries LeetCode public GraphQL API for real solved problem metrics and ranking."""
    clean = clean_handle(handle)
    if not clean:
        return None

    query = """query userPublicProfile($username: String!) {
  matchedUser(username: $username) {
    username
    submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
      }
    }
    profile {
      ranking
      reputation
      realName
      userAvatar
    }
  }
}"""
    payload = json.dumps({'query': query, 'variables': {'username': clean}}).encode('utf-8')
    req = urllib.request.Request(
        'https://leetcode.com/graphql',
        data=payload,
        headers={
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Referer': f'https://leetcode.com/{clean}/'
        }
    )

    try:
        with urllib.request.urlopen(req, context=_ssl_context, timeout=7) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            return data.get('data', {}).get('matchedUser')
    except Exception as exc:
        log.warning("LeetCode GraphQL fetch error for '%s': %s", clean, exc)

    # Fallback to public mirror API if direct GraphQL is throttled
    try:
        mirror_req = urllib.request.Request(
            f'https://alfa-leetcode-api.onrender.com/userProfile/{clean}',
            headers={'User-Agent': 'PlacementOS/2.0'}
        )
        with urllib.request.urlopen(mirror_req, context=_ssl_context, timeout=5) as resp:
            mdata = json.loads(resp.read().decode('utf-8'))
            if mdata and 'totalSolved' in mdata:
                return {
                    'username': clean,
                    'submitStatsGlobal': {
                        'acSubmissionNum': [
                            {'difficulty': 'All', 'count': mdata.get('totalSolved', 0)},
                            {'difficulty': 'Easy', 'count': mdata.get('easySolved', 0)},
                            {'difficulty': 'Medium', 'count': mdata.get('mediumSolved', 0)},
                            {'difficulty': 'Hard', 'count': mdata.get('hardSolved', 0)},
                        ]
                    },
                    'profile': {
                        'ranking': mdata.get('ranking', 0),
                        'reputation': mdata.get('reputation', 0),
                    }
                }
    except Exception:
        pass

    return None


def audit_github_profile(handle: str, target_company: str = 'Amazon', token: Optional[str] = None) -> dict:
    clean = clean_handle(handle)
    comp_clean = target_company.lower().strip()

    user_info, raw_repos = fetch_real_github_data(clean, token)

    detected_repos = []
    detected_languages = set()

    if raw_repos and isinstance(raw_repos, list):
        # Prioritize original non-fork repos first, then forks
        sorted_repos = sorted(raw_repos, key=lambda r: (not r.get('fork', False), r.get('stargazers_count', 0)), reverse=True)
        for r in sorted_repos[:8]:
            lang = r.get('language') or 'Software'
            detected_languages.add(lang)
            stars = r.get('stargazers_count', 0)
            forks = r.get('forks_count', 0)
            topics = r.get('topics') or []

            # Infer appropriate project category
            cat = 'Software Application'
            desc_lower = (r.get('description') or '').lower()
            name_lower = r.get('name', '').lower()
            if any(k in desc_lower or k in name_lower for k in ('api', 'service', 'server', 'spring', 'fastapi', 'backend')):
                cat = 'Backend Microservice'
            elif any(k in desc_lower or k in name_lower for k in ('ui', 'frontend', 'react', 'vue', 'tailwind', 'app')):
                cat = 'Full-Stack Platform'
            elif any(k in desc_lower or k in name_lower for k in ('ml', 'ai', 'model', 'neural', 'vision', 'llm')):
                cat = 'AI & Machine Learning'
            elif any(k in desc_lower or k in name_lower for k in ('dsa', 'algorithm', 'leetcode', 'problem', 'code')):
                cat = 'Algorithmic Systems'

            suitability = min(95, 70 + (stars * 3) + (10 if not r.get('fork') else 0))

            detected_repos.append({
                'name': r.get('name', 'Repository'),
                'tech': f"{lang}{', ' + ', '.join(topics[:2]) if topics else ''}",
                'stars': stars,
                'forks': forks,
                'desc': r.get('description') or f"Real public GitHub project by @{clean}.",
                'category': cat,
                'repoUrl': r.get('html_url') or f"https://github.com/{clean}/{r.get('name')}",
                'suitability_score': suitability,
                'architecture_tags': [lang] + (['Docker'] if 'docker' in desc_lower else []) + (['Original Repo'] if not r.get('fork') else ['Forked Project'])
            })

    # If no real repos found from network (unlinked / empty profile), strictly return empty
    # Zero mock or fake repos allowed
    has_real_repos = len(detected_repos) > 0

    if not has_real_repos:
        verdict = f"Awaiting Real GitHub Repositories for {target_company}"
        advice = (
            f"Enter your real GitHub username above and click 'Analyze Real Profiles' to scan your live public repositories. "
            f"No public repositories have been audited yet for {target_company} screening."
        )
        suitability_rating = 'Pending Live Real Profile Scan'
        missing_major_projects = [
            {'title': 'Distributed Key-Value Store / Cache', 'tech': 'Go or Java, Raft Consensus, gRPC', 'reason': f'Evaluates concurrency and fault tolerance for {target_company}'},
            {'title': 'High-Throughput Message Queue / Event Bus', 'tech': 'Kafka / RabbitMQ, Redis, Python / Node', 'reason': f'Demonstrates event-driven scale tested at {target_company}'},
            {'title': 'Full-Stack Web Application with DB', 'tech': 'React, Python or Java, PostgreSQL', 'reason': f'Standard baseline portfolio project for {target_company}'}
        ]
    else:
        is_tier1 = any(kw in comp_clean for kw in ('google', 'meta', 'apple', 'uber', 'amazon', 'microsoft', 'flipkart', 'goldman', 'atlassian', 'adobe'))
        is_tier2 = any(kw in comp_clean for kw in ('zoho', 'phonepe', 'razorpay', 'swiggy', 'zomato', 'cred', 'salesforce', 'oracle'))

        if is_tier1:
            verdict = f"Production Systems Scaling Review for {target_company}"
            advice = (
                f"Your GitHub repositories demonstrate good fundamentals. For {target_company} technical screening, "
                f"enhance your portfolio with 1 production-grade distributed system showcasing concurrency, caching (Redis), "
                f"or fault tolerance (Raft/Paxos/Queueing)."
            )
            suitability_rating = 'Moderate to Good Match (Add 1 High-Scale Distributed System)'
            missing_major_projects = [
                {'title': 'Distributed Key-Value Store / Cache', 'tech': 'Go or Java, Raft Consensus, gRPC', 'reason': f'Evaluates concurrency and fault tolerance for {target_company}'},
                {'title': 'High-Throughput Message Queue / Event Bus', 'tech': 'Kafka / RabbitMQ, Redis, Python / Node', 'reason': f'Demonstrates event-driven scale tested at {target_company}'},
                {'title': 'Large Scale Database Indexing / Sharding Simulation', 'tech': 'PostgreSQL, Redis, B-Tree', 'reason': f'Demonstrates deep database internals for {target_company}'}
            ]
        elif is_tier2:
            verdict = f"⚡ Core OOPS & System Reliability Focus for {target_company}"
            advice = (
                f"Detected repos show clean syntax. For {target_company} technical rounds, demonstrate raw Low-Level Object Oriented Design "
                f"and custom data structure implementations without solely relying on full-stack libraries."
            )
            suitability_rating = 'Good Match (Focus on Clean Low-Level Design & Raw DSA)'
            missing_major_projects = [
                {'title': 'Custom In-Memory Database with Query Parser', 'tech': 'Core Java / C++', 'reason': f'Tests raw memory handling and data structures for {target_company}'},
                {'title': 'Multi-Threaded Web Crawler / Rate Limiter', 'tech': 'Core Java, Multithreading, Sockets', 'reason': f'High priority topic in {target_company} second round'}
            ]
        else:
            verdict = f"Portfolio Reviewed for {target_company} Campus Drives"
            advice = (
                f"Your public repositories were scanned live. For {target_company} technical rounds, be ready to "
                f"explain your database schema design, API endpoints, and deployment architecture in depth."
            )
            suitability_rating = f'Portfolio Reviewed — See Project Breakdown'
            missing_major_projects = [
                {'title': 'Full-Stack Deployment with CI/CD', 'tech': 'GitHub Actions, Docker, Cloud Run', 'reason': 'Bonus points during enterprise HR/Tech discussions'}
            ]

    has_multi_tier = any('backend' in p['category'].lower() or 'full-stack' in p['category'].lower() for p in detected_repos)
    has_type_safety = any(l in detected_languages for l in ('TypeScript', 'Java', 'Go', 'Rust', 'C++', 'C#'))

    # Real signal detection from fetched repo metadata (topics/descriptions only)
    repo_blob = ' '.join(
        ' '.join([r.get('name', ''), r.get('description') or '', ' '.join(r.get('topics') or [])]).lower()
        for r in (raw_repos if isinstance(raw_repos, list) else [])
    )
    has_docker = 'docker' in repo_blob or 'container' in repo_blob
    has_ci_cd = any(k in repo_blob for k in ('github-actions', 'github actions', 'ci-cd', 'ci/cd', 'continuous-integration', 'circleci', 'jenkins', 'travis'))

    # Transparent heuristic score derived only from real fetched signals
    architecture_score = 0
    if detected_repos:
        architecture_score += min(40, len(detected_repos) * 8)
        if has_multi_tier:
            architecture_score += 20
        if has_type_safety:
            architecture_score += 15
        if has_docker:
            architecture_score += 10
        if has_ci_cd:
            architecture_score += 10
        architecture_score += min(5, sum(p['stars'] for p in detected_repos) // 10)
        architecture_score = min(100, architecture_score)

    return {
        'handle': clean or 'candidate-dev',
        'profile_url': f"https://github.com/{clean}" if clean else None,
        'user_avatar': user_info.get('avatar_url'),
        'user_bio': user_info.get('bio'),
        'public_repos_count': user_info.get('public_repos', len(detected_repos)),
        'followers_count': user_info.get('followers', 0),
        'is_live_data': bool(user_info or (raw_repos and len(raw_repos) > 0)),
        'verified': bool(clean),
        'projects_count': len(detected_repos),
        'projects': detected_repos,
        'target_company': target_company,
        'verdict': verdict,
        'advice': advice,
        'suitability_rating': suitability_rating,
        'missing_major_projects': missing_major_projects,
        'architecture_score': architecture_score if detected_repos else 0,
        'tech_stack_detected': sorted(list(detected_languages)),
        'architecture_checklist': [
            {'item': 'Multi-Tier REST Architecture', 'status': has_multi_tier},
            {'item': 'Type Safety & Schema Validation', 'status': has_type_safety},
            {'item': 'Docker / Containerization Signals', 'status': has_docker},
            {'item': 'CI/CD Pipeline Signals', 'status': has_ci_cd}
        ]
    }


def audit_leetcode_profile(handle: str, target_company: str) -> dict:
    clean = clean_handle(handle)
    benchmark = get_benchmark_for_company(target_company)

    live_user = fetch_real_leetcode_data(clean)

    if live_user:
        submissions = live_user.get('submitStatsGlobal', {}).get('acSubmissionNum', [])
        stats_map = {item['difficulty']: item['count'] for item in submissions}
        solved_easy = stats_map.get('Easy', 0)
        solved_med = stats_map.get('Medium', 0)
        solved_hard = stats_map.get('Hard', 0)
        total_solved = stats_map.get('All', solved_easy + solved_med + solved_hard)
        raw_ranking = live_user.get('profile', {}).get('ranking')
        ranking_display = f"Global Rank: #{raw_ranking:,}" if raw_ranking else 'Top 25%'
        is_live = True
    else:
        # Strictly zero fake metrics if unlinked or not found
        solved_easy = 0
        solved_med = 0
        solved_hard = 0
        total_solved = 0
        ranking_display = 'Unlinked'
        is_live = False

    problem_gap = max(0, benchmark['target_count'] - total_solved)
    progress_pct = min(100, int((total_solved / benchmark['target_count']) * 100))

    if problem_gap > 0:
        gap_message = (
            f"Need +{problem_gap} more solved DSA problems for {target_company} technical screening! "
            f"Candidates selected at {target_company} typically solve {benchmark['target_count']}+ problems. "
            f"Priority focus: {benchmark['focus']}."
        )
    else:
        gap_message = (
            f"Target Cleared! Your {total_solved} solved problems meet the technical screening threshold for {target_company}."
        )

    # Recommended focus topics per tier — product guidance, not measured user data.
    # LeetCode's public API does not expose per-topic solve counts, so statuses
    # are labeled as recommendations rather than fabricated "needs X more" claims.
    tier_topics = {
        'tier1': [
            {'topic': 'Trees & Binary Search Trees', 'priority': 'High'},
            {'topic': 'Graphs (BFS/DFS, Dijkstra)', 'priority': 'High'},
            {'topic': 'Dynamic Programming & Memoization', 'priority': 'High'},
            {'topic': 'Sliding Window & Two Pointers', 'priority': 'Medium'},
            {'topic': 'Heaps & Priority Queues', 'priority': 'Medium'},
        ],
        'tier2': [
            {'topic': 'Arrays & HashMaps', 'priority': 'High'},
            {'topic': 'Strings & Two Pointers', 'priority': 'High'},
            {'topic': 'Recursion & Backtracking', 'priority': 'Medium'},
            {'topic': 'Trees & Basic Graphs', 'priority': 'Medium'},
            {'topic': 'Dynamic Programming Basics', 'priority': 'Medium'},
        ],
        'tier3': [
            {'topic': 'Array Manipulation', 'priority': 'High'},
            {'topic': 'Strings & Searching', 'priority': 'High'},
            {'topic': 'Basic Math & Number Theory', 'priority': 'Medium'},
            {'topic': 'Sorting & Hashing', 'priority': 'Medium'},
            {'topic': 'Simple Recursion', 'priority': 'Low'},
        ],
    }
    topic_priorities = [
        {**t, 'status': 'Recommended focus for this tier'}
        for t in tier_topics.get(get_benchmark_tier_key(target_company), tier_topics['tier1'])
    ]

    return {
        'handle': clean or 'candidate_code',
        'profile_url': f"https://leetcode.com/u/{clean}" if clean else None,
        'verified': bool(clean),
        'is_live_data': is_live,
        'total_solved': total_solved,
        'easy': solved_easy,
        'medium': solved_med,
        'hard': solved_hard,
        'ranking': ranking_display,
        'acceptance_rate': None,
        'target_company': target_company,
        'benchmark_target': benchmark['target_count'],
        'benchmark_tier': benchmark['tier_name'],
        'benchmark_focus': benchmark['focus'],
        'benchmark_note': 'Recommended preparation target — not an official company requirement',
        'problem_gap': problem_gap,
        'progress_percentage': progress_pct,
        'gap_message': gap_message,
        'topic_priorities': topic_priorities
    }


@router.post('/profiles')
@router.get('/profiles')
def audit_profiles(payload: Optional[ProfileAuditRequest] = None, user: dict = Depends(current_user)):
    """Analyze real GitHub repositories and LeetCode problem count against company benchmarks."""
    target_comp = 'Amazon'
    github_handle = None
    leetcode_handle = None
    api_key = None

    # Pull existing handles from user profile if not provided in payload
    with connection() as db:
        prow = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if prow:
            pdata = load(prow['payload'])
            target_comp = pdata.get('targetCompany') or pdata.get('target_company') or 'Amazon'
            github_handle = pdata.get('github') or pdata.get('githubRepo')
            leetcode_handle = pdata.get('leetcode')

    if payload:
        if payload.target_company:
            target_comp = payload.target_company
        if payload.github:
            github_handle = payload.github
        if payload.leetcode:
            leetcode_handle = payload.leetcode
        if payload.api_key:
            api_key = payload.api_key

    github_audit = audit_github_profile(github_handle or '', target_comp, token=api_key)
    leetcode_audit = audit_leetcode_profile(leetcode_handle or '', target_comp)

    # Persist audit data into candidate profile
    with connection() as db:
        prow = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user['id'],)).fetchone()
        if prow:
            curr = load(prow['payload'])
            curr['github_audit'] = github_audit
            curr['leetcode_audit'] = leetcode_audit
            if github_handle:
                curr['github'] = github_handle
            if leetcode_handle:
                curr['leetcode'] = leetcode_handle
            db.execute('UPDATE profiles SET payload=? WHERE user_id=?', (dump(curr), user['id']))

    return {
        'data': {
            'target_company': target_comp,
            'github': github_audit,
            'leetcode': leetcode_audit,
            'audit_timestamp': datetime.now(UTC).isoformat()
        },
        'status': 200
    }
