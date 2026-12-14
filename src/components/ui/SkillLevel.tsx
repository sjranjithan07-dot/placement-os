import React from 'react';
import { QualitativeLevel } from '../../types/skills';
import Badge from './Badge';
import {
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';

export interface SkillLevelProps {
  level: QualitativeLevel;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const SkillLevel: React.FC<SkillLevelProps> = ({
  level,
  size = 'sm',
  showIcon = true,
  className = '',
}) => {
  switch (level) {
    case 'Strong':
      return (
        <Badge
          variant="success"
          size={size}
          icon={showIcon ? <CheckCircle2 className="w-3 h-3" /> : undefined}
          className={className}
        >
          Strong
        </Badge>
      );
    case 'Good':
      return (
        <Badge
          variant="primary"
          size={size}
          icon={showIcon ? <TrendingUp className="w-3 h-3" /> : undefined}
          className={className}
        >
          Good
        </Badge>
      );
    case 'Developing':
      return (
        <Badge
          variant="warning"
          size={size}
          icon={showIcon ? <AlertTriangle className="w-3 h-3" /> : undefined}
          className={className}
        >
          Developing
        </Badge>
      );
    case 'Needs Improvement':
    default:
      return (
        <Badge
          variant="danger"
          size={size}
          icon={showIcon ? <AlertCircle className="w-3 h-3" /> : undefined}
          className={className}
        >
          Needs Improvement
        </Badge>
      );
  }
};

export default SkillLevel;
