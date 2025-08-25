import { NationalIdData, DocumentMetadata, KYCApplication, OtpData } from '@/types';
import { sendNotification } from './notificationStore';
import { startSLATracking, completeSLATracking } from './slaStore';

// Mock data storage
const mockOtpStore = new Map<string, OtpData & { otp: string; faydaId: string }>();
const mockApplications = new Map<string, KYCApplication>();
const mockDocuments = new Map<string, DocumentMetadata>();

// Utility functions
function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function generateApplicationNumber(): string {
  return 'APP' + Date.now().toString().slice(-8);
}

function generateTransactionId(): string {
  return 'TXN' + Date.now().toString().slice(-10);
}

function generateMockJWT(user: any): string {
  // This is a mock JWT - in real implementation, this would come from the server
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ 
    sub: user.id, 
    email: user.email, 
    roles: ['customer'],
    exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) // 24 hours
  }));
  const signature = 'mock-signature';
  return `${header}.${payload}.${signature}`;
}

function extractPersonalInfo(nationalIdData: NationalIdData) {
  return {
    fullName: nationalIdData.identity.name[0]?.value || '',
    dateOfBirth: nationalIdData.identity.dob,
    gender: nationalIdData.identity.gender[0]?.value || '',
    phoneNumber: nationalIdData.identity.phoneNumber,
    email: nationalIdData.identity.emailId,
    address: nationalIdData.identity.fullAddress[0]?.value || '',
  };
}

function extractFormData(nationalIdData: NationalIdData) {
  return {
    personalInfo: extractPersonalInfo(nationalIdData),
    faydaId: nationalIdData.faydaId,
  };
}

// Mock delay function
function mockDelay(ms: number = 1000): Promise<void> {
  const delay = process.env.NEXT_PUBLIC_MOCK_DELAY ? 
    parseInt(process.env.NEXT_PUBLIC_MOCK_DELAY) : ms;
  return new Promise(resolve => setTimeout(resolve, delay));
}

// Mock Fayda ID verification service
export const mockFaydaVerifyId = async (faydaId: string) => {
  await mockDelay(1200);
  
  // Simulate validation
  if (faydaId.length < 10) {
    throw new Error('Invalid Fayda ID format');
  }
  
  // Mock phone number retrieval from Fayda system
  const mockPhone = '+251911234567'; // Simulated phone from Fayda records
  
  // Generate mock OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const transactionId = generateTransactionId();
  
  // Store OTP in mock database using faydaId as key
  mockOtpStore.set(faydaId, {
    otp,
    faydaId,
    phone: mockPhone,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // 5 minutes
    attempts: 0,
    transactionId,
  });
  
  // In development, log the OTP for testing
  if (process.env.NODE_ENV === 'development') {
    console.log(`Mock OTP for Fayda ID ${faydaId}: ${otp}`);
    // Also show in toast for easier testing
    if (typeof window !== 'undefined') {
      const { toast } = await import('sonner');
      toast.info(`Development OTP: ${otp}`, {
        duration: 5000,
        description: `For Fayda ID: ${faydaId}`
      });
    }
  }
  
  return {
    success: true,
    message: "OTP sent to your registered phone number via Fayda",
    transactionId,
    phone: mockPhone, // Return masked phone for display
    expiresIn: 300 // 5 minutes
  };
};

// Mock OTP verification
export const mockFaydaVerifyOtp = async (faydaId: string, otp: string) => {
  await mockDelay(800);
  
  const storedOtp = mockOtpStore.get(faydaId);
  
  if (!storedOtp) {
    throw new Error('No OTP found for this Fayda ID');
  }
  
  if (new Date() > new Date(storedOtp.expiresAt)) {
    mockOtpStore.delete(faydaId);
    throw new Error('OTP has expired');
  }
  
  if (storedOtp.otp !== otp) {
    storedOtp.attempts += 1;
    if (storedOtp.attempts >= 3) {
      mockOtpStore.delete(faydaId);
      throw new Error('Too many failed attempts. Please request a new OTP.');
    }
    throw new Error('Invalid OTP');
  }
  
  // Clear OTP after successful verification
  mockOtpStore.delete(faydaId);
  
  // Mock national ID data retrieval
  const mockNationalIdData: NationalIdData = {
    faydaId: storedOtp.faydaId,
    identity: {
      name: [
        { language: "eng", value: "Milkon Bulcha" },
        { language: "amh", value: "ሚልኮን ቡልቻ" }
      ],
      dob: "25/11/1990",
      gender: [{ language: "eng", value: "male" }],
      phoneNumber: storedOtp.phone,
      emailId: "milkon.bulcha@example.com",
      fullAddress: [
        { language: "eng", value: "Woreda01, Yeka, Addis Ababa, Ethiopia" },
        { language: "amh", value: "ወረዳ01, የካ, አዲስ አበባ, ኢትዮጵያ" }
      ]
    },
    verificationStatus: "VERIFIED"
  };
  
  return {
    success: true,
    data: mockNationalIdData
  };
};

// Mock OTP resend
export const mockFaydaResendOtp = async (faydaId: string) => {
  const existingOtp = mockOtpStore.get(faydaId);
  if (!existingOtp) {
    throw new Error('No active OTP session found');
  }
  
  return mockFaydaVerifyId(existingOtp.faydaId);
};

// Mock document upload
export const mockDocumentUpload = async (file: File, documentType: string) => {
  await mockDelay(1500);
  
  // Validate file parameter
  if (!file) {
    throw new Error('No file provided for upload.');
  }
  
  // Validate file type and size
  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  if (!file.type || !allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only JPEG, PNG, and PDF are allowed.');
  }
  
  if (!file.size || file.size > maxSize) {
    throw new Error('File size too large. Maximum 5MB allowed.');
  }
  
  const documentId = generateId();
  const document: DocumentMetadata = {
    id: documentId,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    documentType,
    uploadedAt: new Date().toISOString(),
    status: 'UPLOADED',
    url: URL.createObjectURL(file) // For preview purposes
  };
  
  mockDocuments.set(documentId, document);
  
  return {
    success: true,
    data: document
  };
};

// Enhanced registration with Fayda data
export const mockRegisterWithFayda = async (registrationData: {
  faydaId: string;
  nationalIdData: NationalIdData;
  additionalInfo?: {
    occupation?: string;
    monthlyIncome?: string;
    purposeOfAccount?: string;
  };
  documents: DocumentMetadata[];
}) => {
  await mockDelay(1000);
  
  // Create user account with national ID data
  const userId = generateId();
  const user = {
    id: userId,
    faydaId: registrationData.faydaId,
    email: registrationData.nationalIdData.identity.emailId,
    phoneNumber: registrationData.nationalIdData.identity.phoneNumber,
    fullName: registrationData.nationalIdData.identity.name[0].value,
    dateOfBirth: registrationData.nationalIdData.identity.dob,
    gender: registrationData.nationalIdData.identity.gender[0].value,
    address: registrationData.nationalIdData.identity.fullAddress[0].value,
    status: 'ACTIVE',
    roles: ['customer'],
    createdAt: new Date().toISOString()
  };
  
  // Create KYC application with combined data
  const applicationId = generateId();
  const kycApplication: KYCApplication = {
    id: applicationId,
    applicationNumber: generateApplicationNumber(),
    userId: user.id,
    applicationType: 'INDIVIDUAL',
    status: 'DRAFT',
    faydaVerified: true,
    personalInfo: {
      ...extractPersonalInfo(registrationData.nationalIdData),
      ...registrationData.additionalInfo
    },
    documents: registrationData.documents,
    currentStep: 1,
    totalSteps: 4,
    priority: 1,
    createdAt: new Date().toISOString()
  };
  
  mockApplications.set(applicationId, kycApplication);
  
  return {
    success: true,
    data: {
      user,
      kycApplication,
      token: generateMockJWT(user),
      message: 'Registration completed successfully. Please complete your KYC application.'
    }
  };
};

// Mock application progress tracking
export const mockGetApplicationProgress = async (applicationId: string) => {
  await mockDelay(500);
  
  const application = mockApplications.get(applicationId);
  if (!application) {
    throw new Error('Application not found');
  }
  
  const steps = [
    { id: 1, name: 'Personal Information', status: 'COMPLETED' as const, completedAt: application.createdAt },
    { id: 2, name: 'Document Upload', status: application.documents.length > 0 ? 'COMPLETED' as const : 'PENDING' as const },
    { id: 3, name: 'Review & Submit', status: application.status === 'PENDING' ? 'COMPLETED' as const : 'PENDING' as const },
    { id: 4, name: 'KYC Review', status: application.status === 'APPROVED' ? 'COMPLETED' as const : 'PENDING' as const }
  ];
  
  return {
    success: true,
    data: {
      applicationId,
      currentStep: steps.findIndex(step => step.status === 'PENDING') + 1 || steps.length,
      totalSteps: steps.length,
      steps,
      overallStatus: application.status
    }
  };
};

// Mock KYC application submission
export const mockSubmitKycApplication = async (applicationId: string) => {
  await mockDelay(800);
  
  const application = mockApplications.get(applicationId);
  
  if (!application) {
    throw new Error('Application not found');
  }
  
  // Validate application completeness
  if (!application.personalInfo || !application.documents.length) {
    throw new Error('Application incomplete. Please fill all required fields and upload documents.');
  }
  
  // Update application status
  const updatedApplication: KYCApplication = {
    ...application,
    status: 'PENDING',
    submittedAt: new Date().toISOString(),
    currentStep: 4,
    priority: 1, // Default priority
    slaDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days SLA
  };
  
  mockApplications.set(applicationId, updatedApplication);
  
  // Start SLA tracking for KYC review
  startSLATracking('kyc_application', applicationId, 'kyc-review-sla');
  
  return {
    success: true,
    data: updatedApplication,
    message: 'KYC application submitted successfully. Review will be completed within 3 business days.'
  };
};

// Mock get KYC application
export const mockGetKycApplication = async (applicationId: string) => {
  await mockDelay(300);
  
  const application = mockApplications.get(applicationId);
  if (!application) {
    throw new Error('Application not found');
  }
  
  return {
    success: true,
    data: application
  };
};

// Mock update KYC application
export const mockUpdateKycApplication = async (applicationId: string, updates: Partial<KYCApplication>) => {
  await mockDelay(500);
  
  const application = mockApplications.get(applicationId);
  if (!application) {
    throw new Error('Application not found');
  }
  
  const updatedApplication = {
    ...application,
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  mockApplications.set(applicationId, updatedApplication);
  
  return {
    success: true,
    data: updatedApplication
  };
};

// Mock KYC decision functions
export const mockApproveKycApplication = async (applicationId: string, remarks: string) => {
  await mockDelay(800);
  
  const application = mockApplications.get(applicationId);
  if (!application) {
    return {
      success: false,
      error: 'Application not found'
    };
  }
  
  const updatedApplication = {
    ...application,
    status: 'APPROVED' as const,
    reviewedAt: new Date().toISOString(),
    reviewRemarks: remarks,
    reviewedBy: 'kyc-001', // Mock KYC officer ID
    updatedAt: new Date().toISOString()
  };
  
  mockApplications.set(applicationId, updatedApplication);
  
  // Automatically create draft account upon approval
  try {
    const draftAccountResult = await mockCreateDraftAccount(applicationId);
    if (draftAccountResult.success) {
      // Complete SLA tracking
      completeSLATracking(`sla-${applicationId}`, 'KYC application approved');
      
      // Send notification to customer
      try {
        await sendNotification({
          type: 'KYC_APPROVED',
          recipient: updatedApplication.personalInfo?.email || 'unknown',
          recipientType: 'USER',
          variables: {
            applicationId: applicationId,
            customerName: updatedApplication.personalInfo?.fullName || 'Customer'
          },
          actionUrl: '/app'
        });
      } catch (error) {
        console.error('Failed to send approval notification:', error);
      }
      
      return {
        success: true,
        data: {
          application: updatedApplication,
          draftAccount: draftAccountResult.data
        },
        message: 'Application approved and draft account created successfully. Awaiting manager activation.'
      };
    }
  } catch (error) {
    // If draft account creation fails, still return successful approval
    console.warn('Draft account creation failed:', error);
  }
  
  // Complete SLA tracking
  completeSLATracking(`sla-${applicationId}`, 'KYC application approved');
  
  // Send notification to customer
  try {
    await sendNotification({
      type: 'KYC_APPROVED',
      recipient: updatedApplication.personalInfo?.email || 'unknown',
      recipientType: 'USER',
      variables: {
        applicationId: applicationId,
        customerName: updatedApplication.personalInfo?.fullName || 'Customer'
      },
      actionUrl: '/app'
    });
  } catch (error) {
    console.error('Failed to send approval notification:', error);
  }
  
  return {
    success: true,
    data: updatedApplication,
    message: 'Application approved successfully.'
  };
};

export const mockRejectKycApplication = async (applicationId: string, remarks: string) => {
  await mockDelay(800);
  
  const application = mockApplications.get(applicationId);
  if (!application) {
    return {
      success: false,
      error: 'Application not found'
    };
  }
  
  const updatedApplication = {
    ...application,
    status: 'REJECTED' as const,
    reviewedAt: new Date().toISOString(),
    reviewRemarks: remarks,
    reviewedBy: 'kyc-001', // Mock KYC officer ID
    updatedAt: new Date().toISOString()
  };
  
  mockApplications.set(applicationId, updatedApplication);
  
  // Complete SLA tracking
  completeSLATracking(`sla-${applicationId}`, 'KYC application rejected');
  
  // Send notification to customer
  try {
    await sendNotification({
      type: 'KYC_REJECTED',
      recipient: updatedApplication.personalInfo?.email || 'unknown',
      recipientType: 'USER',
      variables: {
        applicationId: applicationId,
        reason: remarks,
        customerName: updatedApplication.personalInfo?.fullName || 'Customer'
      },
      actionUrl: '/onboarding'
    });
  } catch (error) {
    console.error('Failed to send rejection notification:', error);
  }
  
  return {
    success: true,
    data: updatedApplication
  };
};

export const mockEscalateKycApplication = async (applicationId: string, remarks: string) => {
  await mockDelay(800);
  
  const application = mockApplications.get(applicationId);
  if (!application) {
    return {
      success: false,
      error: 'Application not found'
    };
  }
  
  const updatedApplication = {
    ...application,
    status: 'ESCALATED' as const,
    escalatedAt: new Date().toISOString(),
    escalationRemarks: remarks,
    escalatedBy: 'kyc-001', // Mock KYC officer ID
    updatedAt: new Date().toISOString()
  };
  
  mockApplications.set(applicationId, updatedApplication);
  
  // Send notification to branch manager
  try {
    await sendNotification({
      type: 'KYC_ESCALATED',
      recipient: 'branch_manager',
      recipientType: 'ROLE',
      variables: {
        applicationId: applicationId,
        customerName: updatedApplication.personalInfo?.fullName || 'Customer',
        escalationReason: remarks
      },
      actionUrl: `/portals/manager/applications/${applicationId}`
    });
  } catch (error) {
    console.error('Failed to send escalation notification:', error);
  }
  
  return {
    success: true,
    data: updatedApplication
  };
};

// Export mock store for testing/debugging
// Mock authentication functions
// Predefined test accounts for different roles
const TEST_ACCOUNTS = {
  'admin@dscf.com': {
    password: 'admin123',
    user: {
      id: 'admin-001',
      email: 'admin@dscf.com',
      roles: ['admin'],
      fullName: 'System Administrator',
      phone: '+251911123456',
      status: 'active',
      createdAt: '2024-01-01T00:00:00Z',
    }
  },
  'kyc@dscf.com': {
    password: 'kyc123',
    user: {
      id: 'kyc-001',
      email: 'kyc@dscf.com',
      roles: ['kyc_officer'],
      fullName: 'KYC Officer',
      phone: '+251911234567',
      status: 'active',
      createdAt: '2024-01-01T00:00:00Z',
    }
  },
  'manager@dscf.com': {
    password: 'manager123',
    user: {
      id: 'manager-001',
      email: 'manager@dscf.com',
      roles: ['branch_manager'],
      fullName: 'Branch Manager',
      phone: '+251911345678',
      status: 'active',
      createdAt: '2024-01-01T00:00:00Z',
    }
  },
  'teller@dscf.com': {
    password: 'teller123',
    user: {
      id: 'teller-001',
      email: 'teller@dscf.com',
      roles: ['teller'],
      fullName: 'Bank Teller',
      phone: '+251911456789',
      status: 'active',
      createdAt: '2024-01-01T00:00:00Z',
    }
  },
  'customer@dscf.com': {
    password: 'customer123',
    user: {
      id: 'customer-001',
      email: 'customer@dscf.com',
      roles: ['customer'],
      fullName: 'John Doe',
      phone: '+251911567890',
      status: 'active',
      createdAt: '2024-01-01T00:00:00Z',
    }
  },
};

export const mockLogin = async (email: string, password: string) => {
  await mockDelay(1000);
  
  // Mock user validation
  if (!email || !password) {
    throw new Error('Email and password are required');
  }
  
  // Check if it's a predefined test account
  const testAccount = TEST_ACCOUNTS[email as keyof typeof TEST_ACCOUNTS];
  if (testAccount) {
    if (testAccount.password !== password) {
      throw new Error('Invalid credentials');
    }
    
    // Generate mock JWT token
    const token = generateMockJWT(testAccount.user);
    
    // Set current user for session tracking
    currentUser = testAccount.user;
    
    return {
      success: true,
      data: {
        user: testAccount.user,
        token: token,
      },
    };
  }
  
  // For other emails, accept any valid email format (fallback)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error('Invalid email format');
  }
  
  // Mock user data for non-predefined accounts
  const mockUser = {
    id: generateId(),
    email: email,
    roles: ['customer'], // Default role
    fullName: 'Demo User',
    phone: '+251911000000',
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  
  // Generate mock JWT token
  const token = generateMockJWT(mockUser);
  
  // Set current user for session tracking
  currentUser = mockUser;
  
  return {
    success: true,
    data: {
      user: mockUser,
      token: token,
    },
  };
};

export const mockLogout = async () => {
  await mockDelay(500);
  
  // Clear current user session
  currentUser = null;
  
  return {
    success: true,
    data: { message: 'Logged out successfully' },
  };
};

// Store the current logged-in user
let currentUser: any = null;

export const mockGetCurrentUser = async () => {
  await mockDelay(500);
  
  if (!currentUser) {
    return {
      success: false,
      error: 'No user logged in',
    };
  }
  
  return {
    success: true,
    data: currentUser,
  };
};

// Draft Account Management
interface DraftAccount {
  id: string;
  applicationId: string;
  customerId: string;
  accountNumber: string;
  virtualAccountNumber: string;
  accountType: 'SAVINGS' | 'CURRENT';
  status: 'DRAFT' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
  balance: number;
  currency: 'ETB';
  createdAt: string;
  updatedAt: string;
  approvedBy?: string;
  activatedBy?: string;
  activatedAt?: string;
  personalInfo: {
    fullName: string;
    email: string;
    phoneNumber: string;
    dateOfBirth: string;
    address: string;
  };
  kycLevel: 'BASIC' | 'ENHANCED' | 'PREMIUM';
  limits: {
    dailyTransactionLimit: number;
    monthlyTransactionLimit: number;
    singleTransactionLimit: number;
  };
}

// Mock draft accounts storage
const mockDraftAccounts = new Map<string, DraftAccount>();

// Generate virtual account number
const generateVirtualAccountNumber = (): string => {
  const prefix = '7000'; // Virtual account prefix
  const randomDigits = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
  return `${prefix}${randomDigits}`;
};

// Generate regular account number
const generateAccountNumber = (): string => {
  const prefix = '1000'; // Regular account prefix
  const randomDigits = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
  return `${prefix}${randomDigits}`;
};

// Create draft account upon KYC approval
export const mockCreateDraftAccount = async (applicationId: string) => {
  await mockDelay(1000);
  
  const application = mockApplications.get(applicationId);
  if (!application) {
    return {
      success: false,
      error: 'Application not found'
    };
  }
  
  if (application.status !== 'APPROVED') {
    return {
      success: false,
      error: 'Application must be approved before creating draft account'
    };
  }
  
  // Check if draft account already exists for this application
  const existingAccount = Array.from(mockDraftAccounts.values())
    .find(account => account.applicationId === applicationId);
  
  if (existingAccount) {
    return {
      success: true,
      data: existingAccount
    };
  }
  
  const accountId = generateId();
  const customerId = generateId();
  
  const draftAccount: DraftAccount = {
    id: accountId,
    applicationId: applicationId,
    customerId: customerId,
    accountNumber: generateAccountNumber(),
    virtualAccountNumber: generateVirtualAccountNumber(),
    accountType: 'SAVINGS', // Default to savings
    status: 'DRAFT',
    balance: 0,
    currency: 'ETB',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    approvedBy: application.reviewedBy,
    personalInfo: {
      fullName: application.personalInfo?.fullName || '',
      email: application.personalInfo?.email || '',
      phoneNumber: application.personalInfo?.phoneNumber || '',
      dateOfBirth: application.personalInfo?.dateOfBirth || '',
      address: application.personalInfo?.address || ''
    },
    kycLevel: 'BASIC',
    limits: {
      dailyTransactionLimit: 50000, // ETB
      monthlyTransactionLimit: 500000, // ETB
      singleTransactionLimit: 25000 // ETB
    }
  };
  
  mockDraftAccounts.set(accountId, draftAccount);
  
  // Start SLA tracking for account activation
  startSLATracking('draft_account', accountId, 'account-activation-sla');
  
  return {
    success: true,
    data: draftAccount,
    message: 'Draft account created successfully. Awaiting manager activation.'
  };
};

// Get draft accounts (for manager portal)
export const mockGetDraftAccounts = async (filters?: { status?: string; limit?: number; offset?: number }) => {
  await mockDelay(500);
  
  let accounts = Array.from(mockDraftAccounts.values());
  
  // Apply filters
  if (filters?.status) {
    accounts = accounts.filter(account => account.status === filters.status);
  }
  
  // Sort by creation date (newest first)
  accounts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  // Apply pagination
  const offset = filters?.offset || 0;
  const limit = filters?.limit || 50;
  const paginatedAccounts = accounts.slice(offset, offset + limit);
  
  return {
    success: true,
    data: {
      accounts: paginatedAccounts,
      total: accounts.length,
      offset: offset,
      limit: limit
    }
  };
};

// Get single draft account
export const mockGetDraftAccount = async (accountId: string) => {
  await mockDelay(300);
  
  const account = mockDraftAccounts.get(accountId);
  if (!account) {
    return {
      success: false,
      error: 'Account not found'
    };
  }
  
  return {
    success: true,
    data: account
  };
};

// Activate draft account (manager function)
export const mockActivateDraftAccount = async (accountId: string, managerId: string) => {
  await mockDelay(1000);
  
  const account = mockDraftAccounts.get(accountId);
  if (!account) {
    return {
      success: false,
      error: 'Account not found'
    };
  }
  
  if (account.status !== 'DRAFT') {
    return {
      success: false,
      error: 'Only draft accounts can be activated'
    };
  }
  
  const updatedAccount: DraftAccount = {
    ...account,
    status: 'ACTIVE',
    activatedBy: managerId,
    activatedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  mockDraftAccounts.set(accountId, updatedAccount);
  
  // Complete SLA tracking for account activation
  completeSLATracking(`sla-${accountId}`, 'Account activated by manager');
  
  // Send notification to customer
  try {
    await sendNotification({
      type: 'ACCOUNT_ACTIVATED',
      recipient: account.personalInfo.email,
      recipientType: 'USER',
      variables: {
        accountNumber: account.accountNumber,
        customerName: account.personalInfo.fullName
      },
      actionUrl: '/app'
    });
  } catch (error) {
    console.error('Failed to send activation notification:', error);
  }
  
  return {
    success: true,
    data: updatedAccount,
    message: 'Account activated successfully. Customer can now perform transactions.'
  };
};

// Get accounts by status (for different portals)
export const mockGetAccountsByStatus = async (status: string, limit = 50, offset = 0) => {
  await mockDelay(500);
  
  let accounts = Array.from(mockDraftAccounts.values())
    .filter(account => account.status === status)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(offset, offset + limit);
  
  return {
    success: true,
    data: {
      accounts,
      total: accounts.length,
      offset,
      limit
    }
  };
};

export const mockStore = {
  otpStore: mockOtpStore,
  applications: mockApplications,
  documents: mockDocuments,
  draftAccounts: mockDraftAccounts,
};