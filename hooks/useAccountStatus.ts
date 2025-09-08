import { useState, useEffect } from 'react';
import {
  AccountWithStatus,
  AccountStatus,
  getAccountsByUserId,
  getAccountById,
  getAllAccounts,
  getAccountStatusSummary,
  initializeAccountFromOnboarding,
  updateAccountStatusFromKYC,
  activateAccount
} from '@/lib/mocks/accountStatusService';
import { getOnboardingSession } from '@/lib/mocks/onboardingStore';

// Hook for customer portal - get accounts for current user
export function useCustomerAccounts(userId: string) {
  const [accounts, setAccounts] = useState<AccountWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get existing accounts
        let userAccounts = getAccountsByUserId(userId);
        
        // If no accounts exist, check if user has completed onboarding
        if (userAccounts.length === 0) {
          // Try to find onboarding session for this user
          // In a real app, you'd have a proper user-session mapping
          const sessionId = `session-${userId}`; // Mock session ID
          const onboardingState = getOnboardingSession(sessionId);
          
          if (onboardingState && onboardingState.isSubmitted) {
            // Initialize account from onboarding state
            const newAccount = initializeAccountFromOnboarding(sessionId, userId);
            if (newAccount) {
              userAccounts = [newAccount];
            }
          }
        }
        
        setAccounts(userAccounts);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch accounts');
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, [userId]);

  const refreshAccounts = () => {
    const userAccounts = getAccountsByUserId(userId);
    setAccounts(userAccounts);
  };

  return {
    accounts,
    loading,
    error,
    refreshAccounts
  };
}

// Hook for KYC portal - get all applications with account status
export function useKYCApplicationsWithAccounts() {
  const [applications, setApplications] = useState<AccountWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get all accounts that have application IDs (KYC applications)
        const allAccounts = getAllAccounts();
        const applicationsWithAccounts = allAccounts.filter(account => account.applicationId);
        
        setApplications(applicationsWithAccounts);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch applications');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const updateApplicationStatus = async (
    applicationId: string,
    newStatus: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'ESCALATED',
    reviewedBy?: string,
    reviewNotes?: string
  ) => {
    try {
      const updatedAccount = updateAccountStatusFromKYC(
        applicationId,
        newStatus,
        reviewedBy,
        reviewNotes
      );
      
      if (updatedAccount) {
        // Update the applications list
        setApplications(prev => 
          prev.map(app => 
            app.applicationId === applicationId ? updatedAccount : app
          )
        );
        return updatedAccount;
      }
      
      throw new Error('Failed to update application status');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
      throw err;
    }
  };

  const refreshApplications = () => {
    const allAccounts = getAllAccounts();
    const applicationsWithAccounts = allAccounts.filter(account => account.applicationId);
    setApplications(applicationsWithAccounts);
  };

  return {
    applications,
    loading,
    error,
    updateApplicationStatus,
    refreshApplications
  };
}

// Hook for manager portal - get account status summary and management functions
export function useAccountManagement() {
  const [summary, setSummary] = useState({
    total: 0,
    byStatus: {} as Record<AccountStatus, number>,
    pendingKyc: 0,
    active: 0
  });
  const [accounts, setAccounts] = useState<AccountWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const statusSummary = getAccountStatusSummary();
        const allAccounts = getAllAccounts();
        
        setSummary(statusSummary);
        setAccounts(allAccounts);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch account data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const activateAccountById = async (accountId: string) => {
    try {
      const activatedAccount = activateAccount(accountId);
      
      if (activatedAccount) {
        // Update the accounts list
        setAccounts(prev => 
          prev.map(acc => 
            acc.id === accountId ? activatedAccount : acc
          )
        );
        
        // Update summary
        const newSummary = getAccountStatusSummary();
        setSummary(newSummary);
        
        return activatedAccount;
      }
      
      throw new Error('Failed to activate account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to activate account');
      throw err;
    }
  };

  const refreshData = () => {
    const statusSummary = getAccountStatusSummary();
    const allAccounts = getAllAccounts();
    
    setSummary(statusSummary);
    setAccounts(allAccounts);
  };

  return {
    summary,
    accounts,
    loading,
    error,
    activateAccountById,
    refreshData
  };
}

// Hook for getting single account status
export function useAccountStatus(accountId: string) {
  const [account, setAccount] = useState<AccountWithStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const accountData = getAccountById(accountId);
        setAccount(accountData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch account');
      } finally {
        setLoading(false);
      }
    };

    if (accountId) {
      fetchAccount();
    }
  }, [accountId]);

  const refreshAccount = () => {
    const accountData = getAccountById(accountId);
    setAccount(accountData);
  };

  return {
    account,
    loading,
    error,
    refreshAccount
  };
}

// Utility hook for account status display helpers
export function useAccountStatusHelpers() {
  const getStatusColor = (status: AccountStatus): string => {
    const colors: Record<AccountStatus, string> = {
      'ONBOARDING_PENDING': 'bg-yellow-100 text-yellow-800',
      'KYC_PENDING': 'bg-blue-100 text-blue-800',
      'KYC_UNDER_REVIEW': 'bg-orange-100 text-orange-800',
      'KYC_APPROVED': 'bg-green-100 text-green-800',
      'ACTIVE': 'bg-green-100 text-green-800',
      'KYC_REJECTED': 'bg-red-100 text-red-800',
      'SUSPENDED': 'bg-gray-100 text-gray-800',
      'CLOSED': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: AccountStatus): string => {
    const labels: Record<AccountStatus, string> = {
      'ONBOARDING_PENDING': 'Onboarding Pending',
      'KYC_PENDING': 'KYC Pending',
      'KYC_UNDER_REVIEW': 'Under Review',
      'KYC_APPROVED': 'KYC Approved',
      'ACTIVE': 'Active',
      'KYC_REJECTED': 'KYC Rejected',
      'SUSPENDED': 'Suspended',
      'CLOSED': 'Closed'
    };
    return labels[status] || status;
  };

  const canTransact = (account: AccountWithStatus): boolean => {
    return account.canTransact && account.onboardingStatus === 'ACTIVE';
  };

  const getAccountRestrictions = (account: AccountWithStatus): string[] => {
    return account.restrictions || [];
  };

  return {
    getStatusColor,
    getStatusLabel,
    canTransact,
    getAccountRestrictions
  };
}