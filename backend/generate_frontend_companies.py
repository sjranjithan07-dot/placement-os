"""Generates src/data/companies.ts from canonical company_blueprints_seed.json."""
import json
import os

with open('company_blueprints_seed.json', 'r', encoding='utf-8') as f:
    companies = json.load(f)

# Visual styling helper
def get_styling(c):
    cid = c['id']
    tier = c['tier']
    ctype = c.get('company_type', 'Product')
    letter = c['name'][0].upper()

    colors = {
        'google': 'from-red-500/20 via-yellow-500/20 to-blue-500/20 border-blue-500/40 text-blue-400',
        'microsoft': 'from-blue-600/20 to-cyan-500/20 border-blue-500/40 text-blue-400',
        'amazon': 'from-amber-500/20 to-orange-500/20 border-amber-500/40 text-amber-400',
        'adobe': 'from-red-600/20 to-pink-500/20 border-red-500/40 text-red-400',
        'atlassian': 'from-blue-700/20 to-indigo-500/20 border-blue-500/40 text-blue-400',
        'flipkart': 'from-blue-500/20 to-yellow-500/20 border-blue-500/40 text-blue-400',
        'uber': 'from-slate-700/20 to-zinc-800/20 border-slate-500/40 text-slate-300',
        'salesforce': 'from-sky-500/20 to-blue-500/20 border-sky-500/40 text-sky-400',
        'apple': 'from-zinc-500/20 to-slate-400/20 border-zinc-400/40 text-zinc-300',
        'walmart': 'from-blue-600/20 to-amber-500/20 border-blue-500/40 text-blue-400',
        'goldman_sachs': 'from-sky-700/20 to-blue-900/20 border-sky-500/40 text-sky-300',
        'linkedin': 'from-blue-600/20 to-sky-600/20 border-blue-500/40 text-blue-400',
        'intuit': 'from-blue-600/20 to-emerald-500/20 border-blue-500/40 text-blue-400',
        'phonepe': 'from-purple-600/20 to-indigo-500/20 border-purple-500/40 text-purple-400',
        'razorpay': 'from-blue-600/20 to-cyan-500/20 border-blue-500/40 text-blue-400',
        'swiggy': 'from-orange-600/20 to-amber-500/20 border-orange-500/40 text-orange-400',
        'zomato': 'from-red-600/20 to-rose-500/20 border-red-500/40 text-red-400',
        'meesho': 'from-pink-600/20 to-purple-500/20 border-pink-500/40 text-pink-400',
        'cred': 'from-zinc-800/30 to-black/40 border-zinc-600/40 text-zinc-200',
        'freshworks': 'from-orange-500/20 to-emerald-500/20 border-orange-500/40 text-orange-400',
        'zoho': 'from-red-500/20 via-green-500/20 to-blue-500/20 border-emerald-500/40 text-emerald-400',
        'groww': 'from-emerald-600/20 to-teal-500/20 border-emerald-500/40 text-emerald-400',
        'zerodha': 'from-blue-600/20 to-indigo-600/20 border-blue-500/40 text-blue-400',
        'postman': 'from-orange-500/20 to-red-500/20 border-orange-500/40 text-orange-400',
        'oracle': 'from-red-700/20 to-rose-600/20 border-red-500/40 text-red-400',
        'jpmorgan': 'from-amber-700/20 to-stone-800/20 border-amber-500/40 text-amber-300',
        'wells_fargo': 'from-red-700/20 to-yellow-600/20 border-red-500/40 text-yellow-400',
        'tcs': 'from-blue-600/20 to-indigo-600/20 border-blue-500/40 text-blue-400',
        'infosys': 'from-blue-500/20 to-sky-400/20 border-blue-400/40 text-blue-400',
        'wipro': 'from-emerald-600/20 to-teal-500/20 border-emerald-500/40 text-emerald-400',
        'cognizant': 'from-blue-700/20 to-indigo-600/20 border-blue-500/40 text-blue-400',
        'accenture': 'from-purple-600/20 to-pink-500/20 border-purple-500/40 text-purple-400',
        'capgemini': 'from-sky-600/20 to-blue-600/20 border-sky-500/40 text-sky-400',
        'hcl': 'from-blue-600/20 to-indigo-700/20 border-blue-500/40 text-blue-400',
        'tech_mahindra': 'from-red-600/20 to-slate-700/20 border-red-500/40 text-red-400',
        'deloitte': 'from-emerald-700/20 to-teal-800/20 border-emerald-500/40 text-emerald-400',
    }

    fallback = (
        'from-purple-500/20 to-blue-500/20 border-purple-500/40 text-purple-400' if tier == 'TIER_1'
        else 'from-cyan-500/20 to-blue-500/20 border-cyan-500/40 text-cyan-400' if tier == 'TIER_2'
        else 'from-amber-500/20 to-orange-500/20 border-amber-500/40 text-amber-400'
    )
    return colors.get(cid, fallback), letter

ts_profiles = []

for c in companies:
    cid = c['id']
    name = c['name']
    tier = c['tier']
    ctype = c.get('company_type', 'Product')
    conf = c.get('blueprint_confidence', 'Medium')
    res_st = c.get('research_status', 'Partially researched')
    res_dt = c.get('research_date')
    diff = 'Hard' if tier == 'TIER_1' else 'Medium' if tier == 'TIER_2' else 'Moderate'
    about = c.get('description', '')

    role_name = c['roles'][0]['role_name'] if c.get('roles') else 'Software Engineer'
    package = c.get('compensation', {}).get('total_ctc', 'Disclosed on selection') if c.get('compensation') else 'Disclosed on selection'
    bg, letter = get_styling(c)

    # Collect topics
    topics = set()
    for rnd in c.get('hiring_process', []):
        for t in rnd.get('topics', []):
            topics.add(t)
    common_topics = list(topics)[:6] if topics else ['Data Structures', 'Algorithms', 'Core CS']

    patterns = [rnd.get('round_name', f"Round {rnd['round_order']}") for rnd in c.get('hiring_process', [])][:3]

    # Map rounds
    mapped_rounds = []
    for rnd in c.get('hiring_process', []):
        rtype = 'OA' if rnd.get('round_type') == 'coding' and 'assessment' in rnd.get('round_name', '').lower() else \
                'Technical' if rnd.get('round_type') == 'technical_interview' else \
                'Behavioral' if rnd.get('round_type') == 'behavioral' else \
                'OA' if rnd.get('round_type') in ['aptitude', 'coding'] else 'Technical'
        mapped_rounds.append({
            'roundNumber': rnd['round_order'],
            'name': rnd['round_name'],
            'type': rtype,
            'durationMinutes': rnd.get('duration_minutes', 60),
            'description': rnd.get('round_description', ''),
            'keyTopics': rnd.get('topics', [])[:4]
        })

    profile = {
        'id': cid,
        'name': name,
        'role': role_name,
        'tier': tier,
        'company_type': ctype,
        'blueprint_confidence': conf,
        'research_status': res_st,
        'research_date': res_dt,
        'difficulty': diff,
        'about': about,
        'readiness': 0,
        'aptitude': 0,
        'coding': 0,
        'interview': 0,
        'resume': 0,
        'commonTopics': common_topics,
        'interviewPattern': patterns,
        'logoBg': bg,
        'logoLetter': letter,
        'hiringSeason': 'Campus & Off-Campus (2026-2027 cycle)',
        'avgPackage': package,
        'compensation': c.get('compensation'),
        'unresolved_conflicts': c.get('unresolved_conflicts'),
        'hiring_tracks': c.get('hiring_tracks', []),
        'evaluation_weights': c.get('evaluation_weights', {'aptitude': 0.25, 'coding': 0.45, 'interview': 0.30}),
        'rounds': mapped_rounds
    }
    ts_profiles.append(profile)

out_ts = "import { CompanyProfile } from '../types/company';\n\nexport const MOCK_COMPANIES: CompanyProfile[] = " + json.dumps(ts_profiles, indent=2) + ";\n"

with open('src/data/companies.ts', 'w', encoding='utf-8') as f:
    f.write(out_ts)

print(f"Successfully generated src/data/companies.ts with {len(ts_profiles)} companies!")
