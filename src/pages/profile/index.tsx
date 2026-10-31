import React, { useState } from 'react';
import {
  User,
  GraduationCap,
  Briefcase,
  Code2,
  Trophy,
  Target,
  Edit3,
  Building2,
  Calendar,
  ExternalLink,
  Mail,
  MapPin,
  Sparkles,
  CheckCircle2,
  X,
  Plus,
  Save,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useUserStore } from '../../store/userStore';

export const ProfilePage: React.FC = () => {
  const { profile, updateProfile, addSkill, removeSkill } = useUserStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Safe extractions to prevent undefined errors
  const technicalSkills: string[] = Array.isArray(profile?.skills)
    ? (profile.skills as unknown as string[])
    : Array.isArray(profile?.skills?.technical)
    ? profile.skills.technical
    : [];

  const coreCSSkills: string[] = Array.isArray(profile?.skills)
    ? []
    : Array.isArray(profile?.skills?.coreCS)
    ? profile.skills.coreCS
    : [];

  const toolsSkills: string[] = Array.isArray(profile?.skills)
    ? []
    : Array.isArray(profile?.skills?.tools)
    ? profile.skills.tools
    : [];

  const hasAnySkills = technicalSkills.length > 0 || coreCSSkills.length > 0 || toolsSkills.length > 0;

  const experience = Array.isArray(profile?.experience) ? profile.experience : [];
  const projects = Array.isArray(profile?.projects) ? profile.projects : [];
  const education = Array.isArray(profile?.education) ? profile.education : [];
  const achievements = Array.isArray(profile?.achievements) ? profile.achievements : [];
  const targetCompanies = Array.isArray(profile?.targetCompanies) && profile.targetCompanies.length > 0
    ? profile.targetCompanies
    : profile?.targetCompany ? [profile.targetCompany] : ['Google', 'Microsoft', 'TCS'];

  const candidateId = profile?.id ? `POS-${profile.id.slice(0, 8).toUpperCase()}` : 'POS-IN-2026-CAND';
  const readinessScore = profile?.scores?.readiness ?? Math.round(
    ((profile?.scores?.aptitudeScore || 70) + (profile?.scores?.codingScore || 75) + (profile?.scores?.interviewScore || 72)) / 3
  );

  // Edit Form State
  const [editName, setEditName] = useState(profile?.name || '');
  const [editCollege, setEditCollege] = useState(profile?.college || '');
  const [editDegree, setEditDegree] = useState(profile?.degree || '');
  const [editGradYear, setEditGradYear] = useState(profile?.graduationYear || '2026');
  const [editTargetRole, setEditTargetRole] = useState(profile?.targetRole || 'Software Development Engineer');
  const [newSkillInput, setNewSkillInput] = useState('');

  const handleOpenEdit = () => {
    setEditName(profile?.name || '');
    setEditCollege(profile?.college || '');
    setEditDegree(profile?.degree || '');
    setEditGradYear(profile?.graduationYear || '2026');
    setEditTargetRole(profile?.targetRole || 'Software Development Engineer');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: editName,
      college: editCollege,
      degree: editDegree,
      graduationYear: editGradYear,
      targetRole: editTargetRole,
    });
    setIsEditModalOpen(false);
  };

  const handleAddSkill = (category: 'technical' | 'coreCS' | 'tools') => {
    if (!newSkillInput.trim()) return;
    addSkill(category, newSkillInput);
    setNewSkillInput('');
  };

  const handleRemoveSkill = (category: 'technical' | 'coreCS' | 'tools', skill: string) => {
    removeSkill(category, skill);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Hero Profile Header Card / Digital Candidate Passport */}
      <div className="p-6 md:p-8 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 cg-card-shadow relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#0070AD]/15 via-[#00C2FF]/10 to-transparent blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-[#0070AD] via-purple-600 to-teal-500 p-0.5 shadow-md">
                <div className="w-full h-full rounded-2xl bg-slate-100 dark:bg-[#070D18] overflow-hidden flex items-center justify-center font-bold text-2xl text-[#0070AD] dark:text-[#00C2FF]">
                  {profile?.name?.charAt(0) || 'C'}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0D0D12] flex items-center justify-center shadow-sm" title="Ready for Campus Hiring">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{profile?.name || 'Candidate'}</h1>
                <Badge variant="success" size="sm" dot>
                  Placement Ready
                </Badge>
                <Badge variant="primary" size="sm">
                  Class of {profile?.graduationYear || '2026'}
                </Badge>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-[#94A3B8] border border-slate-200 dark:border-white/10">
                  Passport: {candidateId}
                </span>
              </div>

              <p className="text-xs text-[#0070AD] dark:text-[#00C2FF] font-medium mt-1 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                <span>{profile?.degree || 'B.Tech / B.E. Computer Science'}</span>
                <span>•</span>
                <span className="text-slate-900 dark:text-white font-semibold">{profile?.college || 'College of Engineering'}</span>
              </p>

              <div className="flex items-center gap-4 mt-2 text-xs text-slate-600 dark:text-[#94A3B8] flex-wrap">
                <span className="flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                  Target Role: <strong className="text-slate-900 dark:text-white">{profile?.targetRole || 'Software Development Engineer'}</strong>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Graduating: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{profile?.graduationYear || '2026'}</strong>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Verified Readiness: <strong className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">{readinessScore}%</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-center">
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenEdit}
              leftIcon={<Edit3 className="w-4 h-4" />}
            >
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Target Companies Strip */}
        <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center gap-3 flex-wrap">
          <span className="text-[11px] font-mono uppercase text-slate-500 dark:text-[#94A3B8] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
            Target Recruiter Sequence:
          </span>
          {targetCompanies.map((comp) => (
            <span
              key={comp}
              className="text-xs font-mono px-3 py-1 rounded-lg bg-slate-100 dark:bg-[#070D18] text-slate-800 dark:text-[#00C2FF] border border-slate-200 dark:border-white/10 font-bold"
            >
              {comp}
            </span>
          ))}
        </div>
      </div>

      {/* Main Grid: Skills, Experience, Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Experience, Projects, Education */}
        <div className="lg:col-span-8 space-y-6">
          {/* Work Experience */}
          <div className="p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 shadow-sm dark:shadow-xl transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                <span>Experience &amp; Internships</span>
              </h2>
              <span className="text-xs text-slate-500 dark:text-[#94A3B8]">{experience.length} Positions</span>
            </div>

            {experience.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <Briefcase className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">No experience added yet.</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Internships or work experience can be managed in profile calibration.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {experience.map((exp: any) => (
                  <div key={exp.id || exp.role} className="p-4 rounded-xl bg-slate-50/80 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{exp.role}</h3>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8]">{exp.period}</span>
                    </div>
                    <span className="text-xs text-[#0070AD] dark:text-[#00C2FF] font-medium block mt-0.5">{exp.company}</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Projects */}
          <div className="p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 shadow-sm dark:shadow-xl transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Featured Technical Projects</span>
              </h2>
            </div>
            {projects.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <Code2 className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">No projects added yet.</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Your GitHub repositories and technical projects are verified here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((proj: any) => (
                  <div key={proj.id || proj.title} className="p-4 rounded-xl bg-slate-50/80 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{proj.title}</h3>
                      <div className="flex gap-1.5 flex-wrap">
                        {Array.isArray(proj.stack) && proj.stack.map((st: string) => (
                          <span key={st} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0B1528] text-[#0070AD] dark:text-[#00C2FF] border border-slate-200 dark:border-white/10">
                            {st}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{proj.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Education */}
          <div className="p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 shadow-sm dark:shadow-xl transition-colors">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <GraduationCap className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>Academic Education</span>
            </h2>
            {education.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <GraduationCap className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">No formal education records listed.</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Degree details: {profile?.degree || 'B.E. Computer Science'}, {profile?.college || 'University'}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {education.map((edu: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{edu.institution}</h4>
                      <span className="text-xs text-slate-600 dark:text-[#94A3B8]">{edu.degree}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 block">{edu.score}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{edu.period}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (4 cols): Skills & Achievements */}
        <div className="lg:col-span-4 space-y-6">
          {/* Categorized Skills */}
          <div className="p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 shadow-sm dark:shadow-xl space-y-4 transition-colors">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              <span>Skills &amp; Competencies</span>
            </h2>

            {!hasAnySkills ? (
              <div className="py-6 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">No skills added yet.</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Add skills in the Edit Profile form.</p>
              </div>
            ) : (
              <>
                {technicalSkills.length > 0 && (
                  <div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8] uppercase block mb-2">Technical &amp; Core Stack</span>
                    <div className="flex flex-wrap gap-1.5">
                      {technicalSkills.map((sk) => (
                        <span key={sk} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#070D18] text-slate-800 dark:text-[#00C2FF] border border-slate-200 dark:border-white/10">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}
                {coreCSSkills.length > 0 && (
                  <div className="pt-3 border-t border-slate-200/80 dark:border-white/10">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8] uppercase block mb-2">Core CS &amp; Algorithms</span>
                    <div className="flex flex-wrap gap-1.5">
                      {coreCSSkills.map((sk) => (
                        <span key={sk} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#070D18] text-teal-800 dark:text-teal-300 border border-slate-200 dark:border-white/10">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}
                {toolsSkills.length > 0 && (
                  <div className="pt-3 border-t border-slate-200/80 dark:border-white/10">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8] uppercase block mb-2">Tools &amp; Cloud</span>
                    <div className="flex flex-wrap gap-1.5">
                      {toolsSkills.map((sk) => (
                        <span key={sk} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#070D18] text-purple-800 dark:text-purple-300 border border-slate-200 dark:border-white/10">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Honors & Achievements */}
          <div className="p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 shadow-sm dark:shadow-xl transition-colors">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
              <span>Key Achievements</span>
            </h2>
            {achievements.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <Trophy className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">No achievements yet.</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Achievements will appear as you complete assessments.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {achievements.map((ach: any) => (
                  <div key={ach.id || ach.title} className="p-3 rounded-xl bg-slate-50/80 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{ach.title}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/30">
                        {ach.badge || 'Verified'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-[#94A3B8] mt-1">
                      <span>{ach.organization}</span>
                      <span className="font-mono">{ach.year}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 dark:bg-[#050811]/85 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 p-4 sm:p-6 shadow-2xl relative max-h-[85dvh] overflow-y-auto">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#070D18] touch-manipulation transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center">
                <Edit3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Student Profile</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Modify credentials and target recruiter preferences</p>
              </div>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 dark:text-slate-300 block mb-1">College / University</label>
                  <input
                    type="text"
                    value={editCollege}
                    onChange={(e) => setEditCollege(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 dark:text-slate-300 block mb-1">Graduation Year</label>
                  <input
                    type="text"
                    value={editGradYear}
                    onChange={(e) => setEditGradYear(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 block mb-1">Degree Program</label>
                <input
                  type="text"
                  value={editDegree}
                  onChange={(e) => setEditDegree(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 block mb-1">Target Engineering Role</label>
                <input
                  type="text"
                  value={editTargetRole}
                  onChange={(e) => setEditTargetRole(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF]"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" leftIcon={<Save className="w-4 h-4" />}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
