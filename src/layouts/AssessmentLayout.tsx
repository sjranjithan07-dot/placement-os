import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Shield,
  LogOut,
  Maximize2,
  Minimize2,
  AlertCircle,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export const AssessmentLayout: React.FC = () => {
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const getAssessmentMeta = () => {
    if (location.pathname.includes('aptitude')) {
      return { title: 'Aptitude & Logical Reasoning Diagnostic', type: 'Aptitude Test' };
    }
    if (location.pathname.includes('coding')) {
      return { title: 'Algorithmic Coding Sandbox Assessment', type: 'Technical Coding' };
    }
    if (location.pathname.includes('interview')) {
      return { title: 'AI Placement Mock Interview Simulation', type: 'Voice & Video' };
    }
    return { title: 'Placement OS Focused Assessment', type: 'Proctored Assessment' };
  };

  const meta = getAssessmentMeta();

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  const handleConfirmExit = () => {
    setIsExitModalOpen(false);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col selection:bg-primary-500/30 selection:text-white">
      {/* Distraction-Free Header (NO Dashboard Sidebar) */}
      <header className="h-14 px-4 md:px-6 bg-[#0B0B0D] border-b border-[#222228] flex items-center justify-between shrink-0 select-none z-30">
        {/* Left: Exit trigger & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsExitModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16161B] border border-[#222228] text-xs text-[#8E8EA0] hover:text-white hover:border-rose-500/50 hover:bg-rose-950/30 transition-all"
            title="Leave Assessment"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Exit Session</span>
          </button>

          <div className="h-4 w-[1px] bg-[#222228] hidden sm:block" />

          <div className="flex items-center gap-2">
            <h1 className="text-xs md:text-sm font-semibold text-white tracking-tight truncate max-w-[240px] md:max-w-md">
              {meta.title}
            </h1>
            <Badge variant="primary" size="sm" className="hidden md:inline-flex">
              {meta.type}
            </Badge>
          </div>
        </div>

        {/* Right: Proctored status & Fullscreen */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#8E8EA0] bg-[#111114] px-2.5 py-1 rounded-lg border border-[#222228]">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-mono">Distraction-Free Environment</span>
          </div>

          <button
            onClick={toggleFullscreen}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8E8EA0] hover:text-white hover:bg-[#16161B] transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main Focus Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-5 overflow-y-auto">
        <Outlet />
      </main>

      {/* Exit Confirmation Modal */}
      <Modal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        title="Leave Current Assessment?"
        description="Are you sure you want to exit? Your current in-progress state will be saved locally."
        maxWidth="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setIsExitModalOpen(false)}>
              Continue Assessment
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmExit}>
              Exit to Dashboard
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-950/20 border border-rose-800/30 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>
            Exiting now will pause your active assessment timer and return you to the Placement OS cockpit.
          </span>
        </div>
      </Modal>
    </div>
  );
};

export default AssessmentLayout;
