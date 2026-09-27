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

  // Edit Form State
  const [editName, setEditName] = useState(profile.name);
  const [editCollege, setEditCollege] = useState(profile.college);
  const [editDegree, setEditDegree] = useState(profile.degree);
  const [editGradYear, setEditGradYear] = useState(profile.graduationYear);
  const [editTargetRole, setEditTargetRole] = useState(profile.targetRole);
  const [newSkillInput, setNewSkillInput] = useState('');

  const handleOpenEdit = () => {
    setEditName(profile.name);
    setEditCollege(profile.college);
    setEditDegree(profile.degree);
    setEditGradYear(profile.graduationYear);
    setEditTargetRole(profile.targetRole);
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
      {/* Hero Profile Header Card */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-[#111118] via-[#141420] to-[#0D0D12] border border-[#242434] shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-20 h-20 md:w-24 md:md-24 rounded-2xl bg-gradient-to-br from-primary-600 via-purple-600 to-teal-500 p-0.5 shadow-glow-primary">
                <div className="w-full h-full rounded-2xl bg-[#14141C] overflow-hidden flex items-center justify-center font-bold text-2xl text-primary-300">
                  {profile.name.charAt(0)}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[#0D0D12] flex items-center justify-center" title="Ready for Campus Hiring">
                <CheckCircle2 className="w-3.5 h-3.5 text-black" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-white tracking-tight">{profile.name}</h1>
                <Badge variant="success" size="sm" dot>
                  Placement Ready
                </Badge>
                <Badge variant="primary" size="sm">
                  Class of {profile.graduationYear}
                </Badge>
              </div>

              <p className="text-xs text-primary-300 font-medium mt-1 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary-400" />
                <span>{profile.degree}</span>
                <span>•</span>
                <span className="text-white">{profile.college}</span>
              </p>

              <div className="flex items-center gap-4 mt-2 text-xs text-[#8E8EA0] flex-wrap">
                <span className="flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-primary-400" />
                  Target Role: <strong className="text-white">{profile.targetRole}</strong>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  Graduating: <strong className="text-emerald-400 font-mono">{profile.graduationYear}</strong>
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
        <div className="mt-6 pt-4 border-t border-[#20202E] flex items-center gap-3 flex-wrap">
          <span className="text-[11px] font-mono uppercase text-[#8E8EA0] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-primary-400" />
            Target Companies:
          </span>
          {profile.targetCompanies.map((comp) => (
            <span
              key={comp}
              className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#181824] text-white border border-[#2A2A3E]"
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
          <div className="p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary-400" />
                <span>Experience &amp; Internships</span>
              </h2>
              <span className="text-xs text-[#8E8EA0]">{profile.experience.length} Positions</span>
            </div>

            {profile.experience.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <Briefcase className="w-8 h-8 text-[#363646] mx-auto" />
                <p className="text-xs text-[#636375]">No experience added yet.</p>
                <p className="text-[11px] text-[#4A4A5A]">Add internships or work experience after completing onboarding.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {profile.experience.map((exp) => (
                  <div key={exp.id} className="p-4 rounded-xl bg-[#14141C] border border-[#22222E]">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-sm font-bold text-white">{exp.role}</h3>
                      <span className="text-[11px] font-mono text-[#8E8EA0]">{exp.period}</span>
                    </div>
                    <span className="text-xs text-primary-400 font-medium block mt-0.5">{exp.company}</span>
                    <p className="text-xs text-[#A0A0B4] mt-2 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Projects */}
          <div className="p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>Featured Technical Projects</span>
              </h2>
            </div>
            {profile.projects.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <Code2 className="w-8 h-8 text-[#363646] mx-auto" />
                <p className="text-xs text-[#636375]">No projects added yet.</p>
                <p className="text-[11px] text-[#4A4A5A]">Add your GitHub projects via the profile edit form.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {profile.projects.map((proj) => (
                  <div key={proj.id} className="p-4 rounded-xl bg-[#14141C] border border-[#22222E]">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-sm font-bold text-white">{proj.title}</h3>
                      <div className="flex gap-1.5 flex-wrap">
                        {proj.stack.map((st) => (
                          <span key={st} className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1C1C2A] text-primary-300 border border-[#2B2B3E]">
                            {st}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#A0A0B4] mt-2 leading-relaxed">{proj.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Education */}
          <div className="p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C]">
            <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <GraduationCap className="w-4 h-4 text-purple-400" />
              <span>Academic Education</span>
            </h2>
            {profile.education.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <GraduationCap className="w-8 h-8 text-[#363646] mx-auto" />
                <p className="text-xs text-[#636375]">No education entries yet.</p>
                <p className="text-[11px] text-[#4A4A5A]">Fill in your academic details during onboarding.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {profile.education.map((edu, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#14141C] border border-[#22222E] flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white">{edu.institution}</h4>
                      <span className="text-xs text-[#8E8EA0]">{edu.degree}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-400 block">{edu.score}</span>
                      <span className="text-[10px] text-[#636375] font-mono">{edu.period}</span>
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
          <div className="p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Skills &amp; Competencies</span>
            </h2>

            {profile.skills.technical.length === 0 && profile.skills.coreCS.length === 0 && profile.skills.tools.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-[#363646] mx-auto" />
                <p className="text-xs text-[#636375]">No skills added yet.</p>
                <p className="text-[11px] text-[#4A4A5A]">Add skills in the Edit Profile form.</p>
              </div>
            ) : (
              <>
                {profile.skills.technical.length > 0 && (
                  <div>
                    <span className="text-[11px] font-mono text-[#8E8EA0] uppercase block mb-2">Technical &amp; Frontend</span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.skills.technical.map((sk) => (
                        <span key={sk} className="text-xs px-2.5 py-1 rounded-lg bg-[#141420] text-primary-300 border border-[#242436]">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}
                {profile.skills.coreCS.length > 0 && (
                  <div className="pt-3 border-t border-[#1C1C26]">
                    <span className="text-[11px] font-mono text-[#8E8EA0] uppercase block mb-2">Core CS &amp; Algorithms</span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.skills.coreCS.map((sk) => (
                        <span key={sk} className="text-xs px-2.5 py-1 rounded-lg bg-[#141420] text-teal-300 border border-[#242436]">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}
                {profile.skills.tools.length > 0 && (
                  <div className="pt-3 border-t border-[#1C1C26]">
                    <span className="text-[11px] font-mono text-[#8E8EA0] uppercase block mb-2">Tools &amp; Cloud</span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.skills.tools.map((sk) => (
                        <span key={sk} className="text-xs px-2.5 py-1 rounded-lg bg-[#141420] text-purple-300 border border-[#242436]">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Honors & Achievements */}
          <div className="p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C]">
            <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span>Key Achievements</span>
            </h2>
            {profile.achievements.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <Trophy className="w-8 h-8 text-[#363646] mx-auto" />
                <p className="text-xs text-[#636375]">No achievements yet.</p>
                <p className="text-[11px] text-[#4A4A5A]">Achievements will appear as you complete assessments.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {profile.achievements.map((ach) => (
                  <div key={ach.id} className="p-3 rounded-xl bg-[#14141C] border border-[#22222E]">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white">{ach.title}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">
                        {ach.badge}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#8E8EA0] mt-1">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl rounded-2xl bg-[#111118] border border-[#2E2E3E] p-4 sm:p-6 shadow-2xl relative max-h-[85dvh] overflow-y-auto">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#8E8EA0] hover:text-white hover:bg-[#1A1A24] touch-manipulation"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-[#20202E]">
              <div className="w-10 h-10 rounded-xl bg-primary-500/20 text-primary-400 flex items-center justify-center">
                <Edit3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Edit Student Profile</h3>
                <p className="text-xs text-[#8E8EA0]">Modify credentials and target recruiter preferences</p>
              </div>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs text-[#8E8EA0] block mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#14141C] border border-[#262638] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#8E8EA0] block mb-1">College / University</label>
                  <input
                    type="text"
                    value={editCollege}
                    onChange={(e) => setEditCollege(e.target.value)}
                    className="w-full bg-[#14141C] border border-[#262638] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-[#8E8EA0] block mb-1">Graduation Year</label>
                  <input
                    type="text"
                    value={editGradYear}
                    onChange={(e) => setEditGradYear(e.target.value)}
                    className="w-full bg-[#14141C] border border-[#262638] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-primary-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#8E8EA0] block mb-1">Degree Program</label>
                <input
                  type="text"
                  value={editDegree}
                  onChange={(e) => setEditDegree(e.target.value)}
                  className="w-full bg-[#14141C] border border-[#262638] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-[#8E8EA0] block mb-1">Target Engineering Role</label>
                <input
                  type="text"
                  value={editTargetRole}
                  onChange={(e) => setEditTargetRole(e.target.value)}
                  className="w-full bg-[#14141C] border border-[#262638] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div className="pt-3 border-t border-[#20202E] flex items-center justify-between">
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
