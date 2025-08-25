import { sendNotification } from './notificationStore';

export interface SLAConfig {
  id: string;
  name: string;
  description: string;
  thresholdHours: number;
  escalationHours: number;
  escalationRole: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SLATracker {
  id: string;
  entityType: 'kyc_application' | 'draft_account' | 'transaction';
  entityId: string;
  slaConfigId: string;
  startTime: Date;
  thresholdTime: Date;
  escalationTime: Date;
  status: 'active' | 'completed' | 'escalated' | 'expired';
  completedAt?: Date;
  escalatedAt?: Date;
  notes?: string;
}

// Default SLA configurations
export const DEFAULT_SLA_CONFIGS: SLAConfig[] = [
  {
    id: 'kyc-review-sla',
    name: 'KYC Application Review',
    description: 'Time limit for KYC officers to review applications',
    thresholdHours: 24,
    escalationHours: 48,
    escalationRole: 'BRANCH_MANAGER',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'account-activation-sla',
    name: 'Account Activation',
    description: 'Time limit for managers to activate draft accounts',
    thresholdHours: 12,
    escalationHours: 24,
    escalationRole: 'ADMIN',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'teller-approval-sla',
    name: 'Teller Transaction Approval',
    description: 'Time limit for teller transaction approvals',
    thresholdHours: 2,
    escalationHours: 4,
    escalationRole: 'BRANCH_MANAGER',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  }
];

// In-memory storage
let slaConfigs: SLAConfig[] = [...DEFAULT_SLA_CONFIGS];
let slaTrackers: SLATracker[] = [];

// Helper functions
function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

function addHours(date: Date, hours: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

// SLA Configuration Management
export function getSLAConfigs(): SLAConfig[] {
  return [...slaConfigs];
}

export function getSLAConfig(id: string): SLAConfig | undefined {
  return slaConfigs.find(config => config.id === id);
}

export function createSLAConfig(config: Omit<SLAConfig, 'id' | 'createdAt' | 'updatedAt'>): SLAConfig {
  const newConfig: SLAConfig = {
    ...config,
    id: generateId(),
    createdAt: new Date(),
    updatedAt: new Date()
  };
  slaConfigs.push(newConfig);
  return newConfig;
}

export function updateSLAConfig(id: string, updates: Partial<Omit<SLAConfig, 'id' | 'createdAt'>>): SLAConfig | null {
  const index = slaConfigs.findIndex(config => config.id === id);
  if (index === -1) return null;
  
  slaConfigs[index] = {
    ...slaConfigs[index],
    ...updates,
    updatedAt: new Date()
  };
  return slaConfigs[index];
}

// SLA Tracking Management
export function startSLATracking(
  entityType: SLATracker['entityType'],
  entityId: string,
  slaConfigId: string
): SLATracker {
  const config = getSLAConfig(slaConfigId);
  if (!config) {
    throw new Error(`SLA config not found: ${slaConfigId}`);
  }

  const now = new Date();
  const tracker: SLATracker = {
    id: generateId(),
    entityType,
    entityId,
    slaConfigId,
    startTime: now,
    thresholdTime: addHours(now, config.thresholdHours),
    escalationTime: addHours(now, config.escalationHours),
    status: 'active'
  };

  slaTrackers.push(tracker);
  return tracker;
}

export function completeSLATracking(trackerId: string, notes?: string): SLATracker | null {
  const index = slaTrackers.findIndex(tracker => tracker.id === trackerId);
  if (index === -1) return null;

  slaTrackers[index] = {
    ...slaTrackers[index],
    status: 'completed',
    completedAt: new Date(),
    notes
  };
  return slaTrackers[index];
}

export function escalateSLATracking(trackerId: string, notes?: string): SLATracker | null {
  const index = slaTrackers.findIndex(tracker => tracker.id === trackerId);
  if (index === -1) return null;

  const tracker = slaTrackers[index];
  const config = getSLAConfig(tracker.slaConfigId);
  
  slaTrackers[index] = {
    ...tracker,
    status: 'escalated',
    escalatedAt: new Date(),
    notes
  };

  // Send escalation notification
  if (config) {
    sendNotification({
      type: 'SLA_ESCALATION',
      recipientRole: config.escalationRole,
      data: {
        entityType: tracker.entityType,
        entityId: tracker.entityId,
        slaName: config.name,
        escalationTime: new Date().toISOString()
      }
    });
  }

  return slaTrackers[index];
}

// Query functions
export function getSLATrackers(filters?: {
  entityType?: SLATracker['entityType'];
  entityId?: string;
  status?: SLATracker['status'];
}): SLATracker[] {
  let result = [...slaTrackers];
  
  if (filters?.entityType) {
    result = result.filter(tracker => tracker.entityType === filters.entityType);
  }
  
  if (filters?.entityId) {
    result = result.filter(tracker => tracker.entityId === filters.entityId);
  }
  
  if (filters?.status) {
    result = result.filter(tracker => tracker.status === filters.status);
  }
  
  return result;
}

export function getOverdueSLATrackers(): SLATracker[] {
  const now = new Date();
  return slaTrackers.filter(tracker => 
    tracker.status === 'active' && tracker.thresholdTime < now
  );
}

export function getEscalationDueSLATrackers(): SLATracker[] {
  const now = new Date();
  return slaTrackers.filter(tracker => 
    tracker.status === 'active' && tracker.escalationTime < now
  );
}

// Auto-escalation service (would run as a background job)
export function processAutoEscalations(): void {
  const escalationDue = getEscalationDueSLATrackers();
  
  escalationDue.forEach(tracker => {
    escalateSLATracking(tracker.id, 'Auto-escalated due to SLA breach');
  });
}

// Utility functions for UI
export function getSLAStatus(tracker: SLATracker): {
  status: 'on-time' | 'approaching' | 'overdue' | 'escalated' | 'completed';
  timeRemaining?: number;
  isUrgent: boolean;
} {
  const now = new Date();
  
  if (tracker.status === 'completed') {
    return { status: 'completed', isUrgent: false };
  }
  
  if (tracker.status === 'escalated') {
    return { status: 'escalated', isUrgent: true };
  }
  
  const timeToThreshold = tracker.thresholdTime.getTime() - now.getTime();
  const timeToEscalation = tracker.escalationTime.getTime() - now.getTime();
  
  if (timeToEscalation <= 0) {
    return { status: 'escalated', isUrgent: true };
  }
  
  if (timeToThreshold <= 0) {
    return { 
      status: 'overdue', 
      timeRemaining: timeToEscalation,
      isUrgent: true 
    };
  }
  
  const quarterThreshold = (tracker.thresholdTime.getTime() - tracker.startTime.getTime()) * 0.25;
  if (timeToThreshold <= quarterThreshold) {
    return { 
      status: 'approaching', 
      timeRemaining: timeToThreshold,
      isUrgent: false 
    };
  }
  
  return { 
    status: 'on-time', 
    timeRemaining: timeToThreshold,
    isUrgent: false 
  };
}

export function formatTimeRemaining(milliseconds: number): string {
  const hours = Math.floor(milliseconds / (1000 * 60 * 60));
  const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}