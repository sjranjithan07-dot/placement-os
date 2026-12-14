import React from 'react';
import {
  Inbox,
  ArrowRight,
} from 'lucide-react';
import Button from './Button';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  actionText,
  onAction,
  className = '',
}) => {
  return (
    <div className={`p-8 md:p-12 rounded-2xl bg-[#0B0B0E] border border-[#1E1E28] text-center flex flex-col items-center justify-center space-y-4 ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-[#14141B] border border-[#22222E] flex items-center justify-center text-primary-400">
        {icon || <Inbox className="w-7 h-7" />}
      </div>

      <div className="space-y-1.5 max-w-md">
        <h3 className="text-base font-bold text-white">{title}</h3>
        <p className="text-xs text-[#8E8EA0] leading-relaxed">{description}</p>
      </div>

      {actionText && onAction && (
        <Button variant="primary" size="sm" onClick={onAction} rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
