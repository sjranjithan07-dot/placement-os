import re

SKILLS = ('python','java','javascript','typescript','react','node.js','sql','postgresql','aws','docker','git','fastapi')
def extract_profile(text: str) -> dict:
    normalized = ' '.join(text.split())
    skills = [skill for skill in SKILLS if re.search(rf'\b{re.escape(skill)}\b', normalized, re.I)]
    cgpa = re.search(r'(?:cgpa|gpa)\s*[:\-]?\s*(\d(?:\.\d{1,2})?)', normalized, re.I)
    return {'skills':skills, 'cgpa':cgpa.group(1) if cgpa else None, 'projects_detected':len(re.findall(r'\b(project|github|deployed)\b',normalized,re.I)), 'internship_detected':bool(re.search(r'\b(intern|internship)\b',normalized,re.I)), 'extraction_notes':['Heuristic extraction for MVP; review and edit this profile before relying on it.']}
