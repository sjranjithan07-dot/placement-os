import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Sparkles, CheckCircle2, Zap } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import { PersonalizedRecommendation } from '../../types/recommendations';

export interface RecommendationCardProps {
  recommendation: PersonalizedRecommendation;
  className?: string;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  className = '',
}) => {
  const isHigh = recommendation.priority === 'High';

  return (
    <Card
      variant={isHigh ? 'ai' : 'interactive'}
      className={`p-5 flex flex-col justify-between space-y-4 ${
        isHigh ? 'border-primary-500/40 bg-gradient-to-br from-[#12121B] to-[#0A0A0F]' : ''
      } ${className}`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#181822] border border-[#242432] flex items-center justify-center text-primary-400">
              <Zap className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-bold text-white tracking-tight">{recommendation.skill}</span>
          </div>

          <Badge variant={isHigh ? 'danger' : 'warning'} size="xs">
            {recommendation.priority} Priority
          </Badge>
        </div>

        {/* Why this is recommended */}
        <div className="p-3 rounded-xl bg-[#09090D] border border-[#1A1A24] space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-primary-400 font-bold block">
            Why this is recommended:
          </span>
          <p className="text-xs text-[#8E8EA0] leading-relaxed">
            {recommendation.why}
          </p>
        </div>

        {/* Recommended topics */}
        <div className="space-y-1.5">
          <span className="text-[10px] uppercase font-mono tracking-wider text-[#636375] block">
            Recommended Practice Topics:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {recommendation.recommendedTopics.map((topic, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-[#161622] border border-[#262638] text-[11px] font-mono text-primary-300"
              >
                → {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#1C1C26] flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-[#636375] font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>~{recommendation.estimatedMinutes} mins</span>
        </div>

        <Link to={recommendation.practiceRoute}>
          <Button variant={isHigh ? 'primary' : 'secondary'} size="xs" rightIcon={<ArrowRight className="w-3 h-3" />}>
            {recommendation.practiceButtonText}
          </Button>
        </Link>
      </div>
    </Card>
  );
};

export default RecommendationCard;
