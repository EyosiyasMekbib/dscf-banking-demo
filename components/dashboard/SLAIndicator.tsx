'use client';

import { Badge } from '@/components/ui/badge';
import { Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getSLAStatus, formatTimeRemaining, type SLATracker } from '@/lib/mocks/slaStore';

interface SLAIndicatorProps {
  tracker: SLATracker;
  className?: string;
  showTimeRemaining?: boolean;
}

export function SLAIndicator({ tracker, className, showTimeRemaining = true }: SLAIndicatorProps) {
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
          icon: Clock,
          text: 'Approaching',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
      case 'overdue':
        return {
          variant: 'destructive' as const,
          icon: AlertTriangle,
          text: 'Overdue',
          className: 'bg-orange-100 text-orange-800 border-orange-200'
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

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Badge 
        variant={config.variant}
        className={cn('flex items-center gap-1', config.className)}
      >
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
      
      {showTimeRemaining && slaStatus.timeRemaining && slaStatus.status !== 'completed' && (
        <span className={cn(
          'text-xs font-medium',
          slaStatus.isUrgent ? 'text-red-600' : 'text-gray-600'
        )}>
          {formatTimeRemaining(slaStatus.timeRemaining)} remaining
        </span>
      )}
    </div>
  );
}

interface SLAProgressBarProps {
  tracker: SLATracker;
  className?: string;
}

export function SLAProgressBar({ tracker, className }: SLAProgressBarProps) {
  const now = new Date();
  const startTime = tracker.startTime.getTime();
  const thresholdTime = tracker.thresholdTime.getTime();
  const escalationTime = tracker.escalationTime.getTime();
  const currentTime = now.getTime();
  
  // Calculate progress as percentage of time elapsed
  const totalDuration = escalationTime - startTime;
  const elapsed = Math.min(currentTime - startTime, totalDuration);
  const progress = (elapsed / totalDuration) * 100;
  
  // Determine color based on progress
  const getProgressColor = () => {
    if (tracker.status === 'completed') return 'bg-green-500';
    if (tracker.status === 'escalated') return 'bg-red-500';
    if (currentTime > escalationTime) return 'bg-red-500';
    if (currentTime > thresholdTime) return 'bg-orange-500';
    if (progress > 75) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  return (
    <div className={cn('w-full', className)}>
      <div className="flex justify-between text-xs text-gray-600 mb-1">
        <span>SLA Progress</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={cn('h-2 rounded-full transition-all duration-300', getProgressColor())}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Started</span>
        <span>Threshold</span>
        <span>Escalation</span>
      </div>
    </div>
  );
}

interface SLASummaryProps {
  trackers: SLATracker[];
  className?: string;
}

export function SLASummary({ trackers, className }: SLASummaryProps) {
  const summary = trackers.reduce(
    (acc, tracker) => {
      const status = getSLAStatus(tracker);
      acc[status.status] = (acc[status.status] || 0) + 1;
      if (status.isUrgent) acc.urgent += 1;
      return acc;
    },
    {
      'on-time': 0,
      'approaching': 0,
      'overdue': 0,
      'escalated': 0,
      'completed': 0,
      urgent: 0
    }
  );

  return (
    <div className={cn('grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4', className)}>
      <div className="text-center">
        <div className="text-2xl font-bold text-green-600">{summary['on-time']}</div>
        <div className="text-xs text-gray-600">On Time</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-yellow-600">{summary.approaching}</div>
        <div className="text-xs text-gray-600">Approaching</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-orange-600">{summary.overdue}</div>
        <div className="text-xs text-gray-600">Overdue</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-red-600">{summary.escalated}</div>
        <div className="text-xs text-gray-600">Escalated</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-blue-600">{summary.completed}</div>
        <div className="text-xs text-gray-600">Completed</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-red-600">{summary.urgent}</div>
        <div className="text-xs text-gray-600">Urgent</div>
      </div>
    </div>
  );
}