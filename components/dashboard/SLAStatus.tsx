'use client';

import { Badge } from '@/components/ui/badge';
import { Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { getSLAStatus, formatTimeRemaining, type SLATracker } from '@/lib/mocks/slaStore';

interface SLAStatusProps {
  tracker: SLATracker;
  showTimeRemaining?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function SLAStatus({ tracker, showTimeRemaining = true, size = 'md' }: SLAStatusProps) {
  const slaStatus = getSLAStatus(tracker);
  
  const getStatusConfig = () => {
    switch (slaStatus.status) {
      case 'completed':
        return {
          variant: 'default' as const,
          icon: CheckCircle,
          text: 'Completed',
          className: 'bg-green-100 text-green-800 border-green-200'
        };
      case 'on-time':
        return {
          variant: 'secondary' as const,
          icon: Clock,
          text: 'On Time',
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      case 'approaching':
        return {
          variant: 'outline' as const,
          icon: AlertTriangle,
          text: 'Approaching',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
      case 'overdue':
        return {
          variant: 'destructive' as const,
          icon: AlertTriangle,
          text: 'Overdue',
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      case 'escalated':
        return {
          variant: 'destructive' as const,
          icon: XCircle,
          text: 'Escalated',
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      default:
        return {
          variant: 'secondary' as const,
          icon: Clock,
          text: 'Unknown',
          className: 'bg-gray-100 text-gray-800 border-gray-200'
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-2.5 py-1.5',
    lg: 'text-base px-3 py-2'
  };
  
  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant={config.variant}
        className={`${config.className} ${sizeClasses[size]} flex items-center gap-1.5`}
      >
        <Icon className={iconSizes[size]} />
        {config.text}
      </Badge>
      
      {showTimeRemaining && slaStatus.timeRemaining && slaStatus.status !== 'completed' && (
        <span className={`text-xs ${
          slaStatus.isUrgent ? 'text-red-600 font-medium' : 'text-gray-500'
        }`}>
          {formatTimeRemaining(slaStatus.timeRemaining)} remaining
        </span>
      )}
    </div>
  );
}

interface SLAProgressBarProps {
  tracker: SLATracker;
  showLabels?: boolean;
}

export function SLAProgressBar({ tracker, showLabels = true }: SLAProgressBarProps) {
  const now = new Date();
  const totalTime = tracker.thresholdTime.getTime() - tracker.startTime.getTime();
  const elapsedTime = now.getTime() - tracker.startTime.getTime();
  const progress = Math.min((elapsedTime / totalTime) * 100, 100);
  
  const slaStatus = getSLAStatus(tracker);
  
  const getProgressColor = () => {
    if (slaStatus.status === 'completed') return 'bg-green-500';
    if (slaStatus.status === 'escalated') return 'bg-red-500';
    if (slaStatus.status === 'overdue') return 'bg-red-400';
    if (slaStatus.status === 'approaching') return 'bg-yellow-400';
    return 'bg-blue-400';
  };

  return (
    <div className="space-y-2">
      {showLabels && (
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">SLA Progress</span>
          <span className={slaStatus.isUrgent ? 'text-red-600 font-medium' : 'text-gray-600'}>
            {Math.round(progress)}%
          </span>
        </div>
      )}
      
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all duration-300 ${getProgressColor()}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {showLabels && slaStatus.timeRemaining && (
        <div className="flex justify-between text-xs text-gray-500">
          <span>Started {tracker.startTime.toLocaleDateString()}</span>
          <span>
            {slaStatus.status === 'completed' 
              ? 'Completed' 
              : `${formatTimeRemaining(slaStatus.timeRemaining)} left`
            }
          </span>
        </div>
      )}
    </div>
  );
}

interface SLACardProps {
  tracker: SLATracker;
  title: string;
  description?: string;
  onEscalate?: () => void;
}

export function SLACard({ tracker, title, description, onEscalate }: SLACardProps) {
  const slaStatus = getSLAStatus(tracker);
  
  return (
    <div className={`p-4 rounded-lg border ${
      slaStatus.isUrgent 
        ? 'border-red-200 bg-red-50' 
        : 'border-gray-200 bg-white'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-medium text-gray-900">{title}</h4>
          {description && (
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          )}
        </div>
        <SLAStatus tracker={tracker} size="sm" />
      </div>
      
      <SLAProgressBar tracker={tracker} />
      
      {slaStatus.status === 'overdue' && onEscalate && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <button
            onClick={onEscalate}
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Escalate Now
          </button>
        </div>
      )}
    </div>
  );
}