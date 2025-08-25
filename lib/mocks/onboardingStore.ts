import { KYCApplication, DocumentMetadata, NationalIdData } from '@/types';

// Enhanced onboarding state management
export interface OnboardingState {
  currentApplicationId?: string;
  step: 'fayda_verification' | 'personal_info' | 'document_upload' | 'review_submit' | 'submitted';
  faydaId?: string;
  nationalIdData?: NationalIdData;
  personalInfo?: {
    fullName: string;
    dateOfBirth: string;
    gender: string;
    phoneNumber: string;
    email: string;
    address: string;
    occupation?: string;
    monthlyIncome?: string;
    purposeOfAccount?: string;
  };
  documents: DocumentMetadata[];
  isSubmitted: boolean;
  submissionTimestamp?: string;
  errors: Record<string, string>;
}

// Application status tracking
export interface ApplicationStatusUpdate {
  applicationId: string;
  status: 'DRAFT' | 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'ESCALATED';
  reviewedBy?: string;
  reviewNotes?: string;
  timestamp: string;
  slaStatus: 'ON_TIME' | 'WARNING' | 'OVERDUE';
  nextStep?: string;
}

// Mock storage for onboarding sessions
const onboardingSessions = new Map<string, OnboardingState>();
const applicationStatuses = new Map<string, ApplicationStatusUpdate[]>();

// Generate session ID
function generateSessionId(): string {
  return 'session_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Initialize onboarding session
export function initializeOnboardingSession(): string {
  const sessionId = generateSessionId();
  const initialState: OnboardingState = {
    step: 'fayda_verification',
    documents: [],
    isSubmitted: false,
    errors: {}
  };
  
  onboardingSessions.set(sessionId, initialState);
  return sessionId;
}

// Get onboarding session
export function getOnboardingSession(sessionId: string): OnboardingState | null {
  return onboardingSessions.get(sessionId) || null;
}

// Update onboarding session
export function updateOnboardingSession(sessionId: string, updates: Partial<OnboardingState>): OnboardingState {
  const currentState = onboardingSessions.get(sessionId);
  if (!currentState) {
    throw new Error('Onboarding session not found');
  }
  
  const updatedState = { ...currentState, ...updates };
  onboardingSessions.set(sessionId, updatedState);
  return updatedState;
}

// Complete onboarding step
export function completeOnboardingStep(
  sessionId: string, 
  step: OnboardingState['step'], 
  data: any
): OnboardingState {
  const currentState = onboardingSessions.get(sessionId);
  if (!currentState) {
    throw new Error('Onboarding session not found');
  }

  let updates: Partial<OnboardingState> = {};
  
  switch (step) {
    case 'fayda_verification':
      updates = {
        faydaId: data.faydaId,
        nationalIdData: data.nationalIdData,
        personalInfo: {
          fullName: data.nationalIdData.identity.name[0].value,
          dateOfBirth: data.nationalIdData.identity.dob,
          gender: data.nationalIdData.identity.gender[0].value,
          phoneNumber: data.nationalIdData.identity.phoneNumber,
          email: data.nationalIdData.identity.emailId,
          address: data.nationalIdData.identity.fullAddress[0].value,
        },
        step: 'personal_info'
      };
      break;
      
    case 'personal_info':
      updates = {
        personalInfo: {
          ...currentState.personalInfo,
          ...data
        },
        step: 'document_upload'
      };
      break;
      
    case 'document_upload':
      updates = {
        documents: data.documents,
        step: 'review_submit'
      };
      break;
      
    case 'review_submit':
      const applicationId = data.applicationId || 'APP_' + Date.now().toString();
      updates = {
        currentApplicationId: applicationId,
        isSubmitted: true,
        submissionTimestamp: new Date().toISOString(),
        step: 'submitted'
      };
      
      // Create initial application status
      const initialStatus: ApplicationStatusUpdate = {
        applicationId,
        status: 'PENDING',
        timestamp: new Date().toISOString(),
        slaStatus: 'ON_TIME',
        nextStep: 'KYC Review'
      };
      
      applicationStatuses.set(applicationId, [initialStatus]);
      break;
  }
  
  return updateOnboardingSession(sessionId, updates);
}

// Get application status history
export function getApplicationStatusHistory(applicationId: string): ApplicationStatusUpdate[] {
  return applicationStatuses.get(applicationId) || [];
}

// Update application status (for KYC officer actions)
export function updateApplicationStatus(
  applicationId: string, 
  status: ApplicationStatusUpdate['status'],
  reviewedBy?: string,
  reviewNotes?: string
): ApplicationStatusUpdate {
  const currentHistory = applicationStatuses.get(applicationId) || [];
  
  const newStatus: ApplicationStatusUpdate = {
    applicationId,
    status,
    reviewedBy,
    reviewNotes,
    timestamp: new Date().toISOString(),
    slaStatus: calculateSlaStatus(applicationId, status),
    nextStep: getNextStep(status)
  };
  
  const updatedHistory = [...currentHistory, newStatus];
  applicationStatuses.set(applicationId, updatedHistory);
  
  return newStatus;
}

// Calculate SLA status based on submission time and current status
function calculateSlaStatus(applicationId: string, status: ApplicationStatusUpdate['status']): 'ON_TIME' | 'WARNING' | 'OVERDUE' {
  const history = applicationStatuses.get(applicationId) || [];
  const submissionTime = history[0]?.timestamp;
  
  if (!submissionTime) return 'ON_TIME';
  
  const now = new Date();
  const submitted = new Date(submissionTime);
  const hoursElapsed = (now.getTime() - submitted.getTime()) / (1000 * 60 * 60);
  
  // SLA thresholds
  const slaThresholds = {
    'PENDING': 24, // 24 hours for initial review
    'UNDER_REVIEW': 48, // 48 hours for KYC review
    'APPROVED': 72, // 72 hours for activation
  };
  
  const threshold = slaThresholds[status as keyof typeof slaThresholds] || 24;
  
  if (hoursElapsed > threshold) return 'OVERDUE';
  if (hoursElapsed > threshold * 0.8) return 'WARNING';
  return 'ON_TIME';
}

// Get next step based on current status
function getNextStep(status: ApplicationStatusUpdate['status']): string {
  const nextSteps = {
    'DRAFT': 'Complete Application',
    'PENDING': 'KYC Review',
    'UNDER_REVIEW': 'KYC Decision',
    'APPROVED': 'Account Activation',
    'REJECTED': 'Application Closed',
    'ESCALATED': 'Senior Review'
  };
  
  return nextSteps[status] || 'Unknown';
}

// Mock notification system
export interface NotificationEvent {
  id: string;
  type: 'application_submitted' | 'kyc_approved' | 'kyc_rejected' | 'account_activated' | 'sla_warning';
  recipientId: string;
  recipientType: 'customer' | 'kyc_officer' | 'branch_manager' | 'admin';
  title: string;
  message: string;
  data?: any;
  timestamp: string;
  read: boolean;
}

const notifications = new Map<string, NotificationEvent[]>();

// Send notification
export function sendNotification(
  recipientId: string,
  recipientType: NotificationEvent['recipientType'],
  type: NotificationEvent['type'],
  title: string,
  message: string,
  data?: any
): NotificationEvent {
  const notification: NotificationEvent = {
    id: 'notif_' + Date.now().toString(),
    type,
    recipientId,
    recipientType,
    title,
    message,
    data,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  const userNotifications = notifications.get(recipientId) || [];
  userNotifications.unshift(notification);
  notifications.set(recipientId, userNotifications);
  
  // In development, log notifications
  if (process.env.NODE_ENV === 'development') {
    console.log(`📧 Notification sent to ${recipientType} ${recipientId}:`, { title, message });
  }
  
  return notification;
}

// Get notifications for user
export function getUserNotifications(userId: string): NotificationEvent[] {
  return notifications.get(userId) || [];
}

// Mark notification as read
export function markNotificationAsRead(userId: string, notificationId: string): boolean {
  const userNotifications = notifications.get(userId) || [];
  const notification = userNotifications.find(n => n.id === notificationId);
  
  if (notification) {
    notification.read = true;
    return true;
  }
  
  return false;
}

// Export the stores for testing/debugging
export const mockOnboardingStore = {
  sessions: onboardingSessions,
  applicationStatuses,
  notifications
};