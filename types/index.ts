import { z } from 'zod';

// Base Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// User and Authentication Types
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  fullName: z.string().optional(),
  roles: z.array(z.string()),
  status: z.string(),
  createdAt: z.string().optional(),
});

export type User = z.infer<typeof UserSchema>;

// Role Constants
export const ROLES = {
  ADMIN: 'admin',
  BRANCH_MANAGER: 'branch_manager',
  KYC_OFFICER: 'kyc_officer',
  TELLER: 'teller',
  CUSTOMER: 'customer',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

// Helper function to determine the best portal for a user based on their roles
export function getBestPortal(userRoles: string[]): string {
  // Priority order: Admin > Branch Manager > KYC Officer > Teller > Customer
  if (userRoles.includes(ROLES.ADMIN)) return '/portals/admin';
  if (userRoles.includes(ROLES.BRANCH_MANAGER)) return '/portals/manager';
  if (userRoles.includes(ROLES.KYC_OFFICER)) return '/portals/kyc';
  if (userRoles.includes(ROLES.TELLER)) return '/portals/teller';
  if (userRoles.includes(ROLES.CUSTOMER)) return '/app';
  
  // Default fallback
  return '/app';
}

// Fayda ID and National ID Types
export const NationalIdDataSchema = z.object({
  faydaId: z.string(),
  identity: z.object({
    name: z.array(z.object({
      language: z.string(),
      value: z.string(),
    })),
    dob: z.string(),
    gender: z.array(z.object({
      language: z.string(),
      value: z.string(),
    })),
    phoneNumber: z.string(),
    emailId: z.string().email(),
    fullAddress: z.array(z.object({
      language: z.string(),
      value: z.string(),
    })),
  }),
  verificationStatus: z.string(),
});

export type NationalIdData = z.infer<typeof NationalIdDataSchema>;

// Document Types
export const DocumentMetadataSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  fileSize: z.number(),
  fileType: z.string(),
  documentType: z.string(),
  uploadedAt: z.string(),
  status: z.enum(['UPLOADED', 'VERIFIED', 'REJECTED']),
  url: z.string().optional(),
  rejectionReason: z.string().optional(),
});

export type DocumentMetadata = z.infer<typeof DocumentMetadataSchema>;

export const DOCUMENT_TYPES = {
  NATIONAL_ID: 'national_id',
  PASSPORT: 'passport',
  INCOME_STATEMENT: 'income_statement',
  BANK_STATEMENT: 'bank_statement',
  SELFIE: 'selfie',
} as const;

export type DocumentType = typeof DOCUMENT_TYPES[keyof typeof DOCUMENT_TYPES];

// KYC Application Types
export const KYCApplicationSchema = z.object({
  id: z.string(),
  applicationNumber: z.string().optional(),
  userId: z.string(),
  applicationType: z.enum(['INDIVIDUAL', 'BUSINESS']),
  status: z.enum(['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'ESCALATED']),
  faydaVerified: z.boolean().default(false),
  personalInfo: z.object({
    fullName: z.string(),
    dateOfBirth: z.string(),
    gender: z.string(),
    phoneNumber: z.string(),
    email: z.string().email(),
    address: z.string(),
    occupation: z.string().optional(),
    monthlyIncome: z.string().optional(),
    purposeOfAccount: z.string().optional(),
  }).optional(),
  documents: z.array(DocumentMetadataSchema),
  currentStep: z.number().default(1),
  totalSteps: z.number().default(4),
  submittedAt: z.string().optional(),
  reviewedBy: z.string().optional(),
  reviewNotes: z.string().optional(),
  rejectionReason: z.string().optional(),
  priority: z.number().default(1),
  slaDeadline: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export type KYCApplication = z.infer<typeof KYCApplicationSchema>;

// Account Types
export const AccountSchema = z.object({
  id: z.string(),
  accountNumber: z.string(),
  accountType: z.string(),
  currency: z.string().default('ETB'),
  state: z.enum(['PENDING', 'DRAFT', 'ACTIVE', 'SUSPENDED', 'CLOSED']),
  currentBalance: z.number().default(0),
  availableBalance: z.number().default(0),
  userId: z.string(),
  kycApplicationId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export type Account = z.infer<typeof AccountSchema>;

// Transaction Types
export const TransactionSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  type: z.enum(['DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'FEE']),
  amount: z.number(),
  currency: z.string().default('ETB'),
  description: z.string(),
  reference: z.string().optional(),
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED']),
  createdAt: z.string(),
  completedAt: z.string().optional(),
});

export type Transaction = z.infer<typeof TransactionSchema>;

// Onboarding Flow Types
export interface OnboardingStep {
  id: string;
  title: string;
  description?: string;
  component: React.ComponentType<any>;
  validation?: z.ZodSchema;
  isComplete: boolean;
  canSkip?: boolean;
}

export interface OnboardingFormData {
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
  documents?: DocumentMetadata[];
  additionalInfo?: Record<string, any>;
}

// Application Progress Types
export interface ApplicationStep {
  id: number;
  name: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
  completedAt?: string;
}

export interface ApplicationProgress {
  applicationId: string;
  currentStep: number;
  totalSteps: number;
  steps: ApplicationStep[];
  overallStatus: string;
}

// OTP Types
export interface OtpData {
  phone: string;
  expiresAt: string;
  attempts: number;
  transactionId?: string;
}

// API Error Types
export interface ApiError {
  message: string;
  code?: string;
  field?: string;
  details?: Record<string, any>;
}

// Form Validation Schemas
export const LoginFormSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const FaydaVerificationSchema = z.object({
  faydaId: z.string().min(10, 'Please enter a valid Fayda ID'),
});

export const OtpVerificationSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'OTP must be exactly 6 digits'),
});

export const PersonalInfoSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  phoneNumber: z.string().min(10, 'Valid phone number is required'),
  email: z.string().email('Valid email address is required'),
  address: z.string().min(10, 'Complete address is required'),
  occupation: z.string().optional(),
  monthlyIncome: z.string().optional(),
  purposeOfAccount: z.string().optional(),
});

export type LoginForm = z.infer<typeof LoginFormSchema>;
export type FaydaVerificationForm = z.infer<typeof FaydaVerificationSchema>;
export type OtpVerificationForm = z.infer<typeof OtpVerificationSchema>;
export type PersonalInfoForm = z.infer<typeof PersonalInfoSchema>;