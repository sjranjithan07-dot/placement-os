import React from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  FileText,
  Building2,
} from 'lucide-react';
import Card from '../../../components/ui/Card';

export const ActionGrid: React.FC = () => {
  return (
    <section className="space-y-4 pt-4">
      <h3 className="text-xs font-black text-white uppercase tracking-widest font-mono text-[#636375]">
        Quick Launch
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link to="/app/assessment" className="block">
          <Card variant="interactive" className="p-5 flex items-center gap-4 hover:border-primary-500/50 dashboard-card group hover:-translate-y-1 transition-transform duration-300">
            <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-400 shrink-0 group-hover:scale-110 transition-transform">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">Assessment Hub</h4>
              <p className="text-[11px] text-[#8E8EA0] mt-0.5 font-medium">Company-specific rounds</p>
            </div>
          </Card>
        </Link>
        <Link to="/app/resume" className="block">
          <Card variant="interactive" className="p-5 flex items-center gap-4 hover:border-emerald-500/50 dashboard-card group hover:-translate-y-1 transition-transform duration-300">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">ATS Resume Scorer</h4>
              <p className="text-[11px] text-[#8E8EA0] mt-0.5 font-medium">Upload & analyse resume</p>
            </div>
          </Card>
        </Link>
        <Link to="/app/companies" className="block">
          <Card variant="interactive" className="p-5 flex items-center gap-4 hover:border-purple-500/50 dashboard-card group hover:-translate-y-1 transition-transform duration-300">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0 group-hover:scale-110 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">Company Blueprints</h4>
              <p className="text-[11px] text-[#8E8EA0] mt-0.5 font-medium">Hiring rubrics & rounds</p>
            </div>
          </Card>
        </Link>
      </div>
    </section>
  );
};
