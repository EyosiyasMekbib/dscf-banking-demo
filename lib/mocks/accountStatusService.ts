import { 
  OnboardingState, 
  ApplicationStatusUpdate, 
  getOnboardingSession, 
  getApplicationStatusHistory, 
  updateApplicationStatus,
  sendNotification
} from './onboardingStore';
import { Account } from '@/types';

// Account status types that reflect onboarding progress
export type AccountStatus = 
  | 'ONBOARDING_PENDING'     // User hasn't completed onboarding
  | 'KYC_PENDING'           // Onboarding complete, awaiting KYC review
  | 'KYC_UNDER_REVIEW'      // KYC officer is reviewing
  | 'KYC_APPROVED'          // KYC approved, account ready for activation
  | 'ACTIVE'                // Account is fully active
  | 'KYC_REJECTED'          // KYC rejected, account cannot be activated
  | 'SUSPENDED'             // Account temporarily suspended
  | 'CLOSED';               // Account permanently closed

// Enhanced account interface with onboarding status
export interface AccountWithStatus extends Account {
  onboardingStatus: AccountStatus;
  applicationId?: string;
  kycNotes?: string;
  lastStatusUpdate: string;
  canTransact: boolean;
  restrictions?: string[];
}

// Mock storage for account status mapping
const accountStatusMap = new Map<string, AccountWithStatus>();

// Initialize account status based on onboarding state
export function initializeAccountFromOnboarding(
  sessionId: string, 
  userId: string
): AccountWithStatus | null {
  const onboardingState = getOnboardingSession(sessionId);
  if (!onboardingState) return null;

  const accountId = `acc-${Date.now()}`;
  const accountNumber = `VA-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  
  const account: AccountWithStatus = {
    id: accountId,
    accountNumber,
    accountType: 'SAVINGS', // Default type, can be updated later
    state: 'PENDING', // Will be updated based on onboarding status
    currentBalance: 0,
    availableBalance: 0,
    currency: 'ETB',
    userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    onboardingStatus: getAccountStatusFromOnboarding(onboardingState),
    applicationId: onboardingState.currentApplicationId,
    lastStatusUpdate: new Date().toISOString(),
    canTransact: false,
    restrictions: getAccountRestrictions(getAccountStatusFromOnboarding(onboardingState))
  };

  accountStatusMap.set(accountId, account);
  return account;
}

// Get account status based on onboarding state
function getAccountStatusFromOnboarding(onboardingState: OnboardingState): AccountStatus {
  if (!onboardingState.isSubmitted) {
    return 'ONBOARDING_PENDING';
  }

  if (!onboardingState.currentApplicationId) {
    return 'KYC_PENDING';
  }

  // Check application status history
  const statusHistory = getApplicationStatusHistory(onboardingState.currentApplicationId);
  const latestStatus = statusHistory[statusHistory.length - 1];

  if (!latestStatus) {
    return 'KYC_PENDING';
  }

  switch (latestStatus.status) {
    case 'PENDING':
      return 'KYC_PENDING';
    case 'UNDER_REVIEW':
      return 'KYC_UNDER_REVIEW';
    case 'APPROVED':
      return 'KYC_APPROVED';
    case 'REJECTED':
      return 'KYC_REJECTED';
    case 'ESCALATED':
      return 'KYC_UNDER_REVIEW';
    default:
      return 'KYC_PENDING';
  }
}

// Get account restrictions based on status
function getAccountRestrictions(status: AccountStatus): string[] {
  const restrictions: Record<AccountStatus, string[]> = {
    'ONBOARDING_PENDING': ['No transactions allowed', 'Complete onboarding first'],
    'KYC_PENDING': ['No transactions allowed', 'Awaiting KYC review'],
    'KYC_UNDER_REVIEW': ['No transactions allowed', 'KYC review in progress'],
    'KYC_APPROVED': ['Limited transactions', 'Account activation pending'],
    'ACTIVE': [],
    'KYC_REJECTED': ['Account blocked', 'KYC requirements not met'],
    'SUSPENDED': ['Account temporarily suspended'],
    'CLOSED': ['Account permanently closed']
  };

  return restrictions[status] || [];
}

// Update account status when KYC status changes
export function updateAccountStatusFromKYC(
  applicationId: string,
  newKycStatus: ApplicationStatusUpdate['status'],
  reviewedBy?: string,
  reviewNotes?: string
): AccountWithStatus | null {
  // Find account by application ID
  const account = Array.from(accountStatusMap.values())
    .find(acc => acc.applicationId === applicationId);
  
  if (!account) return null;

  // Update KYC status
  updateApplicationStatus(applicationId, newKycStatus, reviewedBy, reviewNotes);
  
  // Map KYC status to account status
  let newAccountStatus: AccountStatus;
  let canTransact = false;
  let accountState: Account['state'] = 'PENDING';

  switch (newKycStatus) {
    case 'APPROVED':
      newAccountStatus = 'KYC_APPROVED';
      canTransact = true;
      accountState = 'ACTIVE';
      break;
    case 'REJECTED':
      newAccountStatus = 'KYC_REJECTED';
      canTransact = false;
      accountState = 'SUSPENDED';
      break;
    case 'UNDER_REVIEW':
      newAccountStatus = 'KYC_UNDER_REVIEW';
      canTransact = false;
      accountState = 'PENDING';
      break;
    case 'ESCALATED':
      newAccountStatus = 'KYC_UNDER_REVIEW';
      canTransact = false;
      accountState = 'PENDING';
      break;
    default:
      newAccountStatus = 'KYC_PENDING';
      canTransact = false;
      accountState = 'PENDING';
  }

  // Update account
  const updatedAccount: AccountWithStatus = {
    ...account,
    state: accountState,
    onboardingStatus: newAccountStatus,
    canTransact,
    restrictions: getAccountRestrictions(newAccountStatus),
    kycNotes: reviewNotes,
    lastStatusUpdate: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  accountStatusMap.set(account.id, updatedAccount);

  // Send notification to customer
  const notificationMessages = {
    'APPROVED': {
      title: 'Account Approved! 🎉',
      message: 'Your KYC has been approved and your account is now active. You can start making transactions.'
    },
    'REJECTED': {
      title: 'KYC Review Required',
      message: 'Your KYC application needs additional documentation. Please contact support for details.'
    },
    'UNDER_REVIEW': {
      title: 'KYC Under Review',
      message: 'Your application is being reviewed by our KYC team. We\'ll update you soon.'
    },
    'ESCALATED': {
      title: 'KYC Review in Progress',
      message: 'Your application requires additional review. This may take a bit longer than usual.'
    }
  };

  const notification = notificationMessages[newKycStatus as keyof typeof notificationMessages];
  if (notification) {
    sendNotification(
      account.userId,
      'customer',
      newKycStatus === 'APPROVED' ? 'kyc_approved' : 'kyc_rejected',
      notification.title,
      notification.message,
      { accountId: account.id, applicationId }
    );
  }

  return updatedAccount;
}

// Get account by user ID
export function getAccountsByUserId(userId: string): AccountWithStatus[] {
  return Array.from(accountStatusMap.values())
    .filter(account => account.userId === userId);
}

// Get account by ID
export function getAccountById(accountId: string): AccountWithStatus | null {
  return accountStatusMap.get(accountId) || null;
}

// Get all accounts (for admin/manager portals)
export function getAllAccounts(): AccountWithStatus[] {
  return Array.from(accountStatusMap.values());
}

// Activate account (final step after KYC approval)
export function activateAccount(accountId: string): AccountWithStatus | null {
  const account = accountStatusMap.get(accountId);
  if (!account || account.onboardingStatus !== 'KYC_APPROVED') {
    return null;
  }

  const activatedAccount: AccountWithStatus = {
    ...account,
    state: 'ACTIVE',
    onboardingStatus: 'ACTIVE',
    canTransact: true,
    restrictions: [],
    lastStatusUpdate: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  accountStatusMap.set(accountId, activatedAccount);

  // Send activation notification
  sendNotification(
    account.userId,
    'customer',
    'account_activated',
    'Account Activated! 🚀',
    'Your virtual account is now fully active. Welcome to our banking platform!',
    { accountId }
  );

  return activatedAccount;
}

// Get account status summary for dashboards
export function getAccountStatusSummary(): {
  total: number;
  byStatus: Record<AccountStatus, number>;
  pendingKyc: number;
  active: number;
} {
  const accounts = getAllAccounts();
  const byStatus: Record<AccountStatus, number> = {
    'ONBOARDING_PENDING': 0,
    'KYC_PENDING': 0,
    'KYC_UNDER_REVIEW': 0,
    'KYC_APPROVED': 0,
    'ACTIVE': 0,
    'KYC_REJECTED': 0,
    'SUSPENDED': 0,
    'CLOSED': 0
  };

  accounts.forEach(account => {
    byStatus[account.onboardingStatus]++;
  });

  return {
    total: accounts.length,
    byStatus,
    pendingKyc: byStatus['KYC_PENDING'] + byStatus['KYC_UNDER_REVIEW'],
    active: byStatus['ACTIVE']
  };
}

// Initialize with mock data for testing
function initializeMockData() {
  const mockAccounts: AccountWithStatus[] = [
    {
      id: 'acc-001',
      accountNumber: 'VA-2024-001001',
      accountType: 'SAVINGS',
      currency: 'ETB',
      state: 'PENDING',
      currentBalance: 0,
      availableBalance: 0,
      userId: 'user-001',
      applicationId: 'KYC-001',
      onboardingStatus: 'KYC_PENDING',
      lastStatusUpdate: new Date().toISOString(),
      canTransact: false,
      restrictions: ['KYC_PENDING'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'acc-002',
      accountNumber: 'VA-2024-001002',
      accountType: 'CHECKING',
      currency: 'ETB',
      state: 'PENDING',
      currentBalance: 0,
      availableBalance: 0,
      userId: 'user-002',
      applicationId: 'KYC-002',
      onboardingStatus: 'KYC_UNDER_REVIEW',
      lastStatusUpdate: new Date().toISOString(),
      canTransact: false,
      restrictions: ['KYC_UNDER_REVIEW'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'acc-003',
      accountNumber: 'VA-2024-001003',
      accountType: 'BUSINESS',
      currency: 'ETB',
      state: 'ACTIVE',
      currentBalance: 5000,
      availableBalance: 5000,
      userId: 'user-003',
      applicationId: 'KYC-003',
      onboardingStatus: 'ACTIVE',
      lastStatusUpdate: new Date().toISOString(),
      canTransact: true,
      restrictions: [],
      createdAt: new Date().toISOString()
    }
  ];

  mockAccounts.forEach(account => {
    accountStatusMap.set(account.id, account);
  });
}

// Initialize mock data on module load
initializeMockData();

// Export the store for testing/debugging
export const mockAccountStatusStore = {
  accounts: accountStatusMap
};