import React from 'react';
import CameraPreview from '../../components/interview/CameraPreview';
import InterviewTimer from '../../components/interview/InterviewTimer';
import QuestionPanel from '../../components/interview/QuestionPanel';
import RecordingIndicator from '../../components/interview/RecordingIndicator';
import AIAnalysis from '../../components/interview/AIAnalysis';
import Button from '../../components/ui/Button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const InterviewAssessment: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#222228] pb-3">
        <div className="flex items-center gap-3">
          <RecordingIndicator isRecording={true} audioLevel={70} />
          <span className="text-xs text-[#8E8EA0] hidden sm:inline">AI Placement Session In Progress</span>
        </div>

        <Button
          variant="primary"
          size="xs"
          rightIcon={<ArrowRight className="w-3 h-3" />}
          onClick={() => navigate('/dashboard')}
        >
          Complete Session
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <CameraPreview candidateName="Rohith Kumar (Live Candidate Stream)" isAiScanning={true} />
          <QuestionPanel
            questionNumber={1}
            totalQuestions={4}
            questionText="Describe a situation where you had to lead a technical migration with tight deadlines and incomplete specifications. What tradeoffs did you make?"
            category="Behavioral Leadership (STAR)"
            targetCompetencies={['Ownership', 'Tradeoff Analysis', 'Crisis Communication', 'Velocity vs Quality']}
          />
        </div>

        <div className="space-y-4">
          <InterviewTimer recommendedSeconds={120} />
          <AIAnalysis fillerWordCount={1} />
        </div>
      </div>
    </div>
  );
};

export default InterviewAssessment;
