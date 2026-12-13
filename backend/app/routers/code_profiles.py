import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from ..database import connection, dump, load
from .deps import current_user

router = APIRouter(prefix='/api/audit', tags=['code profiles intelligence'])


class ProfileAuditRequest(BaseModel):
    github: Optional[str] = Field(None, max_length=255)
    leetcode: Optional[str] = Field(None, max_length=255)
    target_company: Optional[str] = Field(None, max_length=150)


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


def get_benchmark_for_company(company: str) -> dict:
    comp_clean = (company or '').lower().strip()
    for tier_key, data in COMPANY_DSA_BENCHMARKS.items():
        if any(kw in comp_clean for kw in data['keywords']):
            return data
    return COMPANY_DSA_BENCHMARKS['tier1']


def clean_handle(input_val: Optional[str]) -> str:
    if not input_val:
        return ''
    val = input_val.strip()
    val = re.sub(r'^https?://(?:www\.)?(?:github\.com|leetcode\.com(?:/u)?)/', '', val)
    val = val.strip('/').split('/')[0].strip('@')
    return val


def _http_json(url: str, data: Optional[dict] = None, headers: Optional[dict] = None) -> Optional[object]:
    req_headers = {'User-Agent': 'PlacementOS', 'Accept': 'application/json', **(headers or {})}
    body = None
    if data is not None:
        body = json.dumps(data).encode('utf-8')
        req_headers['Content-Type'] = 'application/json'
    try:
        req = urllib.request.Request(url, data=body, headers=req_headers)
        with urllib.request.urlopen(req, timeout=8) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        return None


def fetch_github_repos(handle: str) -> Optional[list]:
    """Public, non-fork repositories for a GitHub user, or None if GitHub could not be reached."""
    headers = {'Accept': 'application/vnd.github+json'}
    token = os.getenv('GITHUB_TOKEN')
    if token:
        headers['Authorization'] = f'Bearer {token}'
    data = _http_json(
        f'https://api.github.com/users/{urllib.parse.quote(handle)}/repos?per_page=100&sort=pushed',
        headers=headers,
    )
    if not isinstance(data, list):
        return None
    return [r for r in data if isinstance(r, dict) and not r.get('fork')]


def fetch_leetcode_stats(handle: str) -> Optional[dict]:
    """Accepted-problem counts and ranking from LeetCode's public GraphQL API, or None if unavailable."""
    query = (
        'query userStats($username: String!) { matchedUser(username: $username) { '
        'profile { ranking } submitStatsGlobal { acSubmissionNum { difficulty count } } } }'
    )
    data = _http_json('https://leetcode.com/graphql', data={'query': query, 'variables': {'username': handle}},
                      headers={'Referer': 'https://leetcode.com'})
    user = ((data or {}).get('data') or {}).get('matchedUser') if isinstance(data, dict) else None
    if not user:
        return None
    counts = {item.get('difficulty'): int(item.get('count') or 0)
              for item in (user.get('submitStatsGlobal') or {}).get('acSubmissionNum', [])}
    return {
        'easy': counts.get('Easy', 0),
        'medium': counts.get('Medium', 0),
        'hard': counts.get('Hard', 0),
        'ranking': (user.get('profile') or {}).get('ranking'),
    }


def _recommended_projects(target_company: str) -> list:
    comp_clean = target_company.lower().strip()
    if any(kw in comp_clean for kw in COMPANY_DSA_BENCHMARKS['tier1']['keywords']):
        return [
            {'title': 'Distributed Key-Value Store / Cache', 'tech': 'Go or Java, Raft Consensus, gRPC', 'reason': f'Shows concurrency and fault tolerance, often probed at {target_company}'},
            {'title': 'High-Throughput Message Queue / Event Bus', 'tech': 'Kafka / RabbitMQ, Redis, Node or Python', 'reason': f'Shows event-driven design at scale for {target_company}'},
        ]
    if any(kw in comp_clean for kw in COMPANY_DSA_BENCHMARKS['tier2']['keywords']):
        return [
            {'title': 'Custom In-Memory Database with Query Parser', 'tech': 'Core Java / C++', 'reason': f'Shows raw data-structure skills for {target_company}'},
            {'title': 'Multi-Threaded Web Crawler / Rate Limiter', 'tech': 'Core Java, Multithreading, Sockets', 'reason': f'Common discussion topic in {target_company} technical rounds'},
        ]
    return [
        {'title': 'Full-Stack Deployment with CI/CD', 'tech': 'GitHub Actions, Docker, Cloud Run', 'reason': 'Useful talking point in HR/technical discussions'},
    ]


def audit_github_profile(handle: str, target_company: str = 'Amazon') -> dict:
    clean = clean_handle(handle)
    repos = fetch_github_repos(clean) if clean else None
    verified = repos is not None

    projects = []
    languages: list[str] = []
    for r in (repos or [])[:12]:
        lang = r.get('language')
        if lang and lang not in languages:
            languages.append(lang)
        projects.append({
            'name': r.get('name', ''),
            'tech': lang or 'Not detected',
            'stars': int(r.get('stargazers_count') or 0),
            'desc': r.get('description') or 'No description provided.',
            'category': lang or 'Repository',
            'repoUrl': r.get('html_url'),
            'pushed_at': r.get('pushed_at'),
        })

    cutoff = datetime.now(UTC) - timedelta(days=183)
    recently_active = any(
        p['pushed_at'] and datetime.fromisoformat(p['pushed_at'].replace('Z', '+00:00')) >= cutoff
        for p in projects
    )
    checklist = [
        {'item': 'Public repositories found', 'status': len(projects) > 0},
        {'item': 'Projects have descriptions', 'status': any(p['desc'] != 'No description provided.' for p in projects)},
        {'item': 'Uses 2+ programming languages', 'status': len(languages) >= 2},
        {'item': 'Pushed in the last 6 months', 'status': recently_active},
    ]

    if not clean:
        verdict = 'Connect your GitHub profile'
        advice = 'Add your GitHub username to audit your public repositories.'
    elif not verified:
        verdict = 'GitHub profile could not be fetched'
        advice = 'Check the username, or try again later if GitHub is rate-limiting requests.'
    elif not projects:
        verdict = f'No public repositories found for @{clean}'
        advice = f'Publish your projects publicly so recruiters at {target_company} can review them.'
    else:
        plural = 'repository' if len(projects) == 1 else 'repositories'
        verdict = f'{len(projects)} public {plural} found for @{clean}'
        advice = (
            f'Languages detected: {", ".join(languages) or "none"}. '
            f'Be ready to explain the architecture and trade-offs of each project in the {target_company} technical round.'
        )

    passed = sum(1 for c in checklist if c['status'])
    return {
        'handle': clean,
        'profile_url': f'https://github.com/{clean}' if clean else None,
        'verified': verified,
        'projects_count': len(projects),
        'projects': projects,
        'target_company': target_company,
        'verdict': verdict,
        'advice': advice,
        'suitability_rating': f'{passed}/{len(checklist)} profile checks passed' if verified else 'Not audited',
        'missing_major_projects': _recommended_projects(target_company),
        'architecture_score': round(passed / len(checklist) * 100) if verified else 0,
        'tech_stack_detected': languages,
        'architecture_checklist': checklist,
    }


def audit_leetcode_profile(handle: str, target_company: str) -> dict:
    clean = clean_handle(handle)
    benchmark = get_benchmark_for_company(target_company)
    stats = fetch_leetcode_stats(clean) if clean else None
    verified = stats is not None

    solved = {
        'easy': stats['easy'] if stats else 0,
        'medium': stats['medium'] if stats else 0,
        'hard': stats['hard'] if stats else 0,
    }
    total_solved = sum(solved.values())
    problem_gap = max(0, benchmark['target_count'] - total_solved)
    progress_pct = min(100, int((total_solved / benchmark['target_count']) * 100))

    if not clean:
        gap_message = 'Add your LeetCode username to compare your solved count with the company benchmark.'
    elif not verified:
        gap_message = 'LeetCode profile could not be fetched. Check the username or try again later.'
    elif problem_gap > 0:
        gap_message = (
            f"Need +{problem_gap} more DSA problems for the {target_company} benchmark of {benchmark['target_count']}. "
            f"Priority focus: {benchmark['focus']}."
        )
    else:
        gap_message = f"Your {total_solved} solved problems meet the {target_company} benchmark of {benchmark['target_count']}."

    topic_priorities = [
        {
            'topic': f'{level.capitalize()} problems',
            'weight': f'Target {target}',
            'status': 'Target met' if solved[level] >= target else f'Needs {target - solved[level]} more',
        }
        for level, target in benchmark['recommended_split'].items() if target > 0
    ]

    ranking = stats.get('ranking') if stats else None
    return {
        'handle': clean,
        'profile_url': f'https://leetcode.com/u/{clean}' if clean else None,
        'verified': verified,
        'total_solved': total_solved,
        'easy': solved['easy'],
        'medium': solved['medium'],
        'hard': solved['hard'],
        'ranking': f'Rank #{ranking:,}' if isinstance(ranking, int) and ranking > 0 else None,
        'acceptance_rate': None,
        'target_company': target_company,
        'benchmark_target': benchmark['target_count'],
        'benchmark_tier': benchmark['tier_name'],
        'benchmark_focus': benchmark['focus'],
        'problem_gap': problem_gap,
        'progress_percentage': progress_pct,
        'gap_message': gap_message,
        'topic_priorities': topic_priorities,
    }


@router.post('/profiles')
@router.get('/profiles')
def audit_profiles(payload: Optional[ProfileAuditRequest] = None, user: dict = Depends(current_user)):
    """Analyze GitHub repositories and LeetCode problem count against company benchmarks."""
    target_comp = 'Amazon'
    github_handle = None
    leetcode_handle = None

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

    github_audit = audit_github_profile(github_handle or '', target_comp)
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
