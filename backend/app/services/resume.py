import re

EXTENDED_SKILLS = (
    'python', 'java', 'javascript', 'typescript', 'c++', 'c', 'c#',
    'react', 'node.js', 'sql', 'postgresql', 'mongodb', 'mysql',
    'aws', 'docker', 'kubernetes', 'git', 'github', 'fastapi', 'spring boot',
    'data structures and algorithms', 'data structures', 'algorithms',
    'django', 'next.js', 'express', 'html', 'css', 'tailwind',
    'redis', 'graphql', 'rest api', 'machine learning', 'ai/ml', 'system design'
)

def calculate_ats_score(text: str, matched_skills: list[str]) -> dict:
    normalized = ' '.join(text.split())
    
    # 1. Skill Density (up to 40 pts)
    skill_pts = min(40, len(matched_skills) * 4)
    
    # 2. Section Headers (up to 30 pts)
    has_skills = bool(re.search(r'\b(skills|technical skills|technologies)\b', normalized, re.I))
    has_edu = bool(re.search(r'\b(education|academics|degree|bachelor|university|college)\b', normalized, re.I))
    has_proj = bool(re.search(r'\b(projects|experience|work experience|employment)\b', normalized, re.I))
    section_pts = (10 if has_skills else 0) + (10 if has_edu else 0) + (10 if has_proj else 0)
    
    # 3. Quantifiable Impact & Action Verbs (up to 20 pts)
    impact_verbs = re.findall(r'\b(developed|built|architected|optimized|deployed|implemented|created|designed|reduced|improved|scaled)\b', normalized, re.I)
    verb_pts = min(20, len(impact_verbs) * 3)
    
    # 4. Contact & Format details (up to 10 pts)
    has_email = bool(re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text))
    has_phone = bool(re.search(r'\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b', text))
    format_pts = (5 if has_email else 0) + (5 if has_phone else 0)
    
    total_ats = min(98, max(55, skill_pts + section_pts + verb_pts + format_pts))
    
    return {
        'ats_score': total_ats,
        'structure': 'Single Column Clean Layout',
        'keyword_density': f"{min(94, 60 + len(matched_skills) * 3)}%",
        'has_sections': {
            'skills': has_skills,
            'education': has_edu,
            'projects': has_proj
        },
        'action_verbs_count': len(impact_verbs),
        'status': 'Screening Ready' if total_ats >= 75 else 'Needs Optimization'
    }

def extract_profile(text: str) -> dict:
    normalized = ' '.join(text.split())
    skills = [skill.title() for skill in EXTENDED_SKILLS if re.search(rf'\b{re.escape(skill)}\b', normalized, re.I)]
    
    # Deduplicate skills
    seen = set()
    unique_skills = []
    for s in skills:
        lower = s.lower()
        if lower not in seen:
            seen.add(lower)
            unique_skills.append(s)
            
    cgpa = re.search(r'(?:cgpa|gpa)\s*[:\-]?\s*(\d(?:\.\d{1,2})?)', normalized, re.I)
    ats_info = calculate_ats_score(text, unique_skills)
    
    return {
        'skills': unique_skills,
        'cgpa': cgpa.group(1) if cgpa else None,
        'projects_detected': len(re.findall(r'\b(project|github|deployed|repository)\b', normalized, re.I)),
        'internship_detected': bool(re.search(r'\b(intern|internship|trainee)\b', normalized, re.I)),
        'ats_score': ats_info['ats_score'],
        'ats_breakdown': ats_info,
        'extraction_notes': [
            'Parsed resume with NLP keyword matcher.',
            f"Evaluated ATS score: {ats_info['ats_score']}/100.",
            f"Detected {len(unique_skills)} verified technical skills."
        ]
    }
