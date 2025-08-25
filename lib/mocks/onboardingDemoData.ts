/**
 * Comprehensive demo data for the complete onboarding workflow
 * This file contains realistic scenarios to demonstrate the entire process
 * from customer application to account activation
 */

import { SLATracker } from './slaStore';

// Demo customer profiles with different risk levels and scenarios
export const demoCustomers = [
  {
    id: 'CUST-001',
    name: 'Abebe Kebede',
    email: 'abebe.kebede@email.com',
    phone: '+251911234567',
    faydaId: 'FID-001234567',
    riskProfile: 'LOW',
    scenario: 'Standard individual customer with clean background',
    documents: {
      nationalId: 'uploaded',
      proofOfAddress: 'uploaded',
      incomeProof: 'uploaded'
    }
  },
  {
    id: 'CUST-002',
    name: 'Fatima Ahmed',
    email: 'fatima.ahmed@business.com',
    phone: '+251922345678',
    faydaId: 'FID-002345678',
    riskProfile: 'MEDIUM',
    scenario: 'Business owner with higher transaction volumes',
    documents: {
      nationalId: 'uploaded',
      businessLicense: 'uploaded',
      taxCertificate: 'uploaded',
      proofOfAddress: 'uploaded'
    }
  },
  {
    id: 'CUST-003',
    name: 'Mohammed Hassan',
    email: 'mohammed.hassan@corp.et',
    phone: '+251933456789',
    faydaId: 'FID-003456789',
    riskProfile: 'HIGH',
    scenario: 'PEP (Politically Exposed Person) requiring enhanced due diligence',
    documents: {
      nationalId: 'uploaded',
      pepDeclaration: 'uploaded',
      sourceOfWealth: 'uploaded',
      proofOfAddress: 'uploaded'
    }
  },
  {
    id: 'CUST-004',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@diaspora.com',
    phone: '+251944567890',
    faydaId: 'FID-004567890',
    riskProfile: 'MEDIUM',
    scenario: 'Diaspora customer with foreign income sources',
    documents: {
      nationalId: 'uploaded',
      foreignIncomeProof: 'uploaded',
      proofOfAddress: 'uploaded'
    }
  }
];

// Demo KYC applications in various stages
export const demoKycApplications = [
  {
    id: 'KYC-001',
    customerId: 'CUST-001',
    customerName: 'Abebe Kebede',
    status: 'PENDING_REVIEW',
    submittedAt: '2024-01-15T08:00:00Z',
    assignedOfficer: 'Sarah Wilson',
    riskLevel: 'LOW',
    amlChecks: {
      sanctionsList: 'CLEAR',
      pepCheck: 'CLEAR',
      adverseMedia: 'CLEAR'
    },
    faydaVerification: {
      status: 'VERIFIED',
      score: 95,
      biometricMatch: true
    },
    slaTracker: {
      id: 'sla-kyc-001',
      entityType: 'kyc_application',
      entityId: 'KYC-001',
      slaConfigId: 'kyc-review-sla',
      startTime: new Date('2024-01-15T08:00:00Z'),
      thresholdTime: new Date('2024-01-16T08:00:00Z'),
      escalationTime: new Date('2024-01-17T08:00:00Z'),
      status: 'active'
    } as SLATracker
  },
  {
    id: 'KYC-002',
    customerId: 'CUST-002',
    customerName: 'Fatima Ahmed',
    status: 'APPROVED',
    submittedAt: '2024-01-14T10:30:00Z',
    approvedAt: '2024-01-15T11:15:00Z',
    assignedOfficer: 'Michael Brown',
    riskLevel: 'MEDIUM',
    amlChecks: {
      sanctionsList: 'CLEAR',
      pepCheck: 'CLEAR',
      adverseMedia: 'CLEAR'
    },
    faydaVerification: {
      status: 'VERIFIED',
      score: 88,
      biometricMatch: true
    },
    approvalNotes: 'Business documentation verified. Enhanced monitoring recommended.',
    slaTracker: {
      id: 'sla-kyc-002',
      entityType: 'kyc_application',
      entityId: 'KYC-002',
      slaConfigId: 'kyc-review-sla',
      startTime: new Date('2024-01-14T10:30:00Z'),
      thresholdTime: new Date('2024-01-15T10:30:00Z'),
      escalationTime: new Date('2024-01-16T10:30:00Z'),
      status: 'completed'
    } as SLATracker
  },
  {
    id: 'KYC-003',
    customerId: 'CUST-003',
    customerName: 'Mohammed Hassan',
    status: 'ESCALATED',
    submittedAt: '2024-01-13T14:00:00Z',
    escalatedAt: '2024-01-14T16:45:00Z',
    assignedOfficer: 'Sarah Wilson',
    escalatedTo: 'Compliance Manager',
    riskLevel: 'HIGH',
    amlChecks: {
      sanctionsList: 'CLEAR',
      pepCheck: 'FLAGGED',
      adverseMedia: 'REQUIRES_REVIEW'
    },
    faydaVerification: {
      status: 'VERIFIED',
      score: 92,
      biometricMatch: true
    },
    escalationReason: 'PEP status requires senior review and enhanced due diligence',
    slaTracker: {
      id: 'sla-kyc-003',
      entityType: 'kyc_application',
      entityId: 'KYC-003',
      slaConfigId: 'kyc-escalated-sla',
      startTime: new Date('2024-01-13T14:00:00Z'),
      thresholdTime: new Date('2024-01-14T14:00:00Z'),
      escalationTime: new Date('2024-01-15T14:00:00Z'),
      status: 'escalated'
    } as SLATracker
  },
  {
    id: 'KYC-004',
    customerId: 'CUST-004',
    customerName: 'Sarah Wilson',
    status: 'PENDING_DOCUMENTS',
    submittedAt: '2024-01-15T12:00:00Z',
    assignedOfficer: 'David Johnson',
    riskLevel: 'MEDIUM',
    amlChecks: {
      sanctionsList: 'PENDING',
      pepCheck: 'PENDING',
      adverseMedia: 'PENDING'
    },
    faydaVerification: {
      status: 'VERIFIED',
      score: 90,
      biometricMatch: true
    },
    missingDocuments: ['Foreign income verification', 'Tax residency certificate'],
    slaTracker: {
      id: 'sla-kyc-004',
      entityType: 'kyc_application',
      entityId: 'KYC-004',
      slaConfigId: 'kyc-review-sla',
      startTime: new Date('2024-01-15T12:00:00Z'),
      thresholdTime: new Date('2024-01-16T12:00:00Z'),
      escalationTime: new Date('2024-01-17T12:00:00Z'),
      status: 'active'
    } as SLATracker
  }
];

// Demo draft accounts awaiting activation
export const demoDraftAccounts = [
  {
    id: 'ACC-001',
    accountNumber: 'VA-2024-001',
    customerId: 'CUST-001',
    customerName: 'Abebe Kebede',
    customerEmail: 'abebe.kebede@email.com',
    customerPhone: '+251911234567',
    accountType: 'SAVINGS',
    state: 'DRAFT',
    initialDeposit: 5000,
    kycApplicationId: 'KYC-001',
    kycOfficer: 'Sarah Wilson',
    approvedAt: '2024-01-15T10:30:00Z',
    riskScore: 'LOW',
    slaTracker: {
      id: 'sla-activation-001',
      entityType: 'draft_account',
      entityId: 'ACC-001',
      slaConfigId: 'account-activation-sla',
      startTime: new Date('2024-01-15T10:30:00Z'),
      thresholdTime: new Date('2024-01-16T10:30:00Z'),
      escalationTime: new Date('2024-01-17T10:30:00Z'),
      status: 'active'
    } as SLATracker
  },
  {
    id: 'ACC-002',
    accountNumber: 'VA-2024-002',
    customerId: 'CUST-002',
    customerName: 'Fatima Ahmed',
    customerEmail: 'fatima.ahmed@business.com',
    customerPhone: '+251922345678',
    accountType: 'CURRENT',
    state: 'DRAFT',
    initialDeposit: 25000,
    kycApplicationId: 'KYC-002',
    kycOfficer: 'Michael Brown',
    approvedAt: '2024-01-15T11:15:00Z',
    riskScore: 'MEDIUM',
    slaTracker: {
      id: 'sla-activation-002',
      entityType: 'draft_account',
      entityId: 'ACC-002',
      slaConfigId: 'account-activation-sla',
      startTime: new Date('2024-01-15T11:15:00Z'),
      thresholdTime: new Date('2024-01-16T11:15:00Z'),
      escalationTime: new Date('2024-01-17T11:15:00Z'),
      status: 'active'
    } as SLATracker
  }
];

// Demo pending deposits for teller processing
export const demoPendingDeposits = [
  {
    id: 'DEP-001',
    accountId: 'ACC-001',
    customerName: 'Abebe Kebede',
    accountNumber: 'VA-2024-001',
    amount: 5000,
    currency: 'ETB',
    depositMethod: 'CASH',
    submittedBy: 'Branch Manager',
    submittedAt: '2024-01-15T10:30:00Z',
    status: 'PENDING',
    slaTracker: {
      id: 'sla-deposit-001',
      entityType: 'transaction',
      entityId: 'DEP-001',
      slaConfigId: 'deposit-processing-sla',
      startTime: new Date('2024-01-15T10:30:00Z'),
      thresholdTime: new Date('2024-01-15T14:30:00Z'),
      escalationTime: new Date('2024-01-15T18:30:00Z'),
      status: 'active'
    } as SLATracker
  },
  {
    id: 'DEP-002',
    accountId: 'ACC-002',
    customerName: 'Fatima Ahmed',
    accountNumber: 'VA-2024-002',
    amount: 25000,
    currency: 'ETB',
    depositMethod: 'BANK_TRANSFER',
    submittedBy: 'Branch Manager',
    submittedAt: '2024-01-15T11:15:00Z',
    status: 'PENDING',
    slaTracker: {
      id: 'sla-deposit-002',
      entityType: 'transaction',
      entityId: 'DEP-002',
      slaConfigId: 'deposit-processing-sla',
      startTime: new Date('2024-01-15T11:15:00Z'),
      thresholdTime: new Date('2024-01-15T15:15:00Z'),
      escalationTime: new Date('2024-01-15T19:15:00Z'),
      status: 'active'
    } as SLATracker
  }
];

// Demo workflow scenarios for testing
export const demoWorkflowScenarios = [
  {
    id: 'SCENARIO-001',
    name: 'Happy Path - Standard Customer',
    description: 'Complete onboarding flow for a low-risk individual customer',
    steps: [
      { step: 1, action: 'Customer submits application', status: 'COMPLETED', timestamp: '2024-01-15T08:00:00Z' },
      { step: 2, action: 'Fayda ID verification', status: 'COMPLETED', timestamp: '2024-01-15T08:05:00Z' },
      { step: 3, action: 'Document upload', status: 'COMPLETED', timestamp: '2024-01-15T08:15:00Z' },
      { step: 4, action: 'KYC review', status: 'COMPLETED', timestamp: '2024-01-15T10:30:00Z' },
      { step: 5, action: 'Draft account creation', status: 'COMPLETED', timestamp: '2024-01-15T10:35:00Z' },
      { step: 6, action: 'Manager activation', status: 'PENDING', timestamp: null },
      { step: 7, action: 'Initial deposit processing', status: 'PENDING', timestamp: null },
      { step: 8, action: 'Account activation', status: 'PENDING', timestamp: null }
    ],
    estimatedCompletion: '2024-01-16T12:00:00Z'
  },
  {
    id: 'SCENARIO-002',
    name: 'Business Customer - Enhanced KYC',
    description: 'Business customer requiring additional documentation and review',
    steps: [
      { step: 1, action: 'Customer submits application', status: 'COMPLETED', timestamp: '2024-01-14T10:30:00Z' },
      { step: 2, action: 'Fayda ID verification', status: 'COMPLETED', timestamp: '2024-01-14T10:35:00Z' },
      { step: 3, action: 'Business document upload', status: 'COMPLETED', timestamp: '2024-01-14T11:00:00Z' },
      { step: 4, action: 'Enhanced KYC review', status: 'COMPLETED', timestamp: '2024-01-15T11:15:00Z' },
      { step: 5, action: 'Draft account creation', status: 'COMPLETED', timestamp: '2024-01-15T11:20:00Z' },
      { step: 6, action: 'Manager activation', status: 'PENDING', timestamp: null },
      { step: 7, action: 'Initial deposit processing', status: 'PENDING', timestamp: null },
      { step: 8, action: 'Account activation', status: 'PENDING', timestamp: null }
    ],
    estimatedCompletion: '2024-01-16T14:00:00Z'
  },
  {
    id: 'SCENARIO-003',
    name: 'PEP Customer - Escalated Review',
    description: 'High-risk PEP customer requiring compliance escalation',
    steps: [
      { step: 1, action: 'Customer submits application', status: 'COMPLETED', timestamp: '2024-01-13T14:00:00Z' },
      { step: 2, action: 'Fayda ID verification', status: 'COMPLETED', timestamp: '2024-01-13T14:05:00Z' },
      { step: 3, action: 'Enhanced document upload', status: 'COMPLETED', timestamp: '2024-01-13T15:00:00Z' },
      { step: 4, action: 'Initial KYC review', status: 'COMPLETED', timestamp: '2024-01-14T10:00:00Z' },
      { step: 5, action: 'Compliance escalation', status: 'IN_PROGRESS', timestamp: '2024-01-14T16:45:00Z' },
      { step: 6, action: 'Senior review', status: 'PENDING', timestamp: null },
      { step: 7, action: 'Final approval decision', status: 'PENDING', timestamp: null },
      { step: 8, action: 'Account creation (if approved)', status: 'PENDING', timestamp: null }
    ],
    estimatedCompletion: '2024-01-18T16:00:00Z'
  }
];

// Demo SLA configurations
export const demoSlaConfigurations = [
  {
    id: 'kyc-review-sla',
    name: 'KYC Review SLA',
    description: 'Standard KYC application review timeframe',
    thresholdHours: 24,
    escalationHours: 48,
    autoEscalation: true,
    escalationRoles: ['compliance_manager', 'senior_kyc_officer']
  },
  {
    id: 'kyc-escalated-sla',
    name: 'Escalated KYC Review SLA',
    description: 'Extended timeframe for escalated KYC cases',
    thresholdHours: 72,
    escalationHours: 120,
    autoEscalation: true,
    escalationRoles: ['compliance_director', 'risk_manager']
  },
  {
    id: 'account-activation-sla',
    name: 'Account Activation SLA',
    description: 'Manager account activation timeframe',
    thresholdHours: 24,
    escalationHours: 48,
    autoEscalation: true,
    escalationRoles: ['branch_manager', 'operations_manager']
  },
  {
    id: 'deposit-processing-sla',
    name: 'Deposit Processing SLA',
    description: 'Teller deposit processing timeframe',
    thresholdHours: 4,
    escalationHours: 8,
    autoEscalation: true,
    escalationRoles: ['senior_teller', 'branch_manager']
  }
];

// Demo notification templates
export const demoNotificationTemplates = [
  {
    id: 'kyc-approved',
    type: 'customer',
    channel: 'sms',
    template: 'Good news! Your account application has been approved. Your virtual account number is {accountNumber}. Initial deposit processing will begin shortly.'
  },
  {
    id: 'kyc-rejected',
    type: 'customer',
    channel: 'sms',
    template: 'We regret to inform you that your account application has been declined. Reason: {rejectionReason}. Please contact our customer service for more information.'
  },
  {
    id: 'account-activated',
    type: 'customer',
    channel: 'sms',
    template: 'Congratulations! Your virtual account {accountNumber} is now active. You can start using our banking services immediately.'
  },
  {
    id: 'sla-escalation',
    type: 'internal',
    channel: 'email',
    template: 'SLA Alert: {entityType} {entityId} has exceeded the threshold time and requires immediate attention. Current status: {status}'
  }
];

export default {
  demoCustomers,
  demoKycApplications,
  demoDraftAccounts,
  demoPendingDeposits,
  demoWorkflowScenarios,
  demoSlaConfigurations,
  demoNotificationTemplates
};