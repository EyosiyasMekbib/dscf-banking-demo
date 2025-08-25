'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  User,
  FileText,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Eye,
  MessageSquare,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

import { KYCApplication, DocumentMetadata } from '@/types';
import { 
  mockGetKycApplication, 
  mockApproveKycApplication, 
  mockRejectKycApplication, 
  mockEscalateKycApplication 
} from '@/lib/mocks';
import { updateApplicationStatus, sendNotification } from '@/lib/mocks/onboardingStore';

// Extended mock application data
const mockApplication: KYCApplication & {
  applicantName: string;
  riskScore: string;
  amlHits: string[];
  pepHits: string[];
  faydaData: any;
} = {
  id: 'KYC-001',
  userId: 'user-001',
  applicationType: 'INDIVIDUAL',
  status: 'PENDING',
  faydaVerified: true,
  personalInfo: {
    fullName: 'John Doe',
    dateOfBirth: '1990-01-15',
    gender: 'Male',
    phoneNumber: '+251911234567',
    email: 'john.doe@example.com',
    address: '123 Main St, Addis Ababa, Ethiopia',
    occupation: 'Software Engineer',
    monthlyIncome: '50000-100000',
    purposeOfAccount: 'Salary and savings',
  },
  documents: [
    {
      id: 'doc-1',
      fileName: 'national_id_front.jpg',
      fileSize: 2048576,
      fileType: 'image/jpeg',
      documentType: 'national_id',
      uploadedAt: '2024-01-15T08:30:00Z',
      status: 'VERIFIED',
      url: '/documents/national_id_front.jpg',
    },
    {
      id: 'doc-2',
      fileName: 'national_id_back.jpg',
      fileSize: 1987654,
      fileType: 'image/jpeg',
      documentType: 'national_id',
      uploadedAt: '2024-01-15T08:31:00Z',
      status: 'VERIFIED',
      url: '/documents/national_id_back.jpg',
    },
    {
      id: 'doc-3',
      fileName: 'selfie.jpg',
      fileSize: 1456789,
      fileType: 'image/jpeg',
      documentType: 'selfie',
      uploadedAt: '2024-01-15T08:32:00Z',
      status: 'VERIFIED',
      url: '/documents/selfie.jpg',
    },
  ],
  currentStep: 4,
  totalSteps: 4,
  submittedAt: '2024-01-15T10:30:00Z',
  priority: 1,
  slaDeadline: '2024-01-16T10:30:00Z',
  createdAt: '2024-01-15T08:00:00Z',
  // Extended properties
  applicantName: 'John Doe',
  riskScore: 'low',
  amlHits: [],
  pepHits: [],
  faydaData: {
    faydaId: 'FYD123456789',
    verificationStatus: 'VERIFIED',
    identity: {
      name: [{ language: 'en', value: 'John Doe' }],
      dob: '1990-01-15',
      gender: [{ language: 'en', value: 'Male' }],
      phoneNumber: '+251911234567',
      emailId: 'john.doe@example.com',
      fullAddress: [{ language: 'en', value: '123 Main St, Addis Ababa, Ethiopia' }],
    },
  },
};

function DocumentCard({ document }: { document: DocumentMetadata }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VERIFIED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'UPLOADED': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-muted-foreground';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-sm">{document.fileName}</p>
              <p className="text-xs text-muted-foreground">
                {document.documentType.replace('_', ' ').toUpperCase()} • {formatFileSize(document.fileSize)}
              </p>
            </div>
          </div>
          <Badge className={getStatusColor(document.status)}>
            {document.status}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Uploaded: {new Date(document.uploadedAt).toLocaleDateString()}
          </p>
          <div className="flex space-x-2">
            <Button size="sm" variant="outline">
              <Eye className="h-3 w-3 mr-1" />
              View
            </Button>
            <Button size="sm" variant="outline">
              <Download className="h-3 w-3 mr-1" />
              Download
            </Button>
          </div>
        </div>
        
        {document.rejectionReason && (
          <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
            <p className="text-xs text-red-700">
              <strong>Rejection Reason:</strong> {document.rejectionReason}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DecisionDialog({ 
  action, 
  onConfirm, 
  children 
}: { 
  action: 'approve' | 'reject' | 'escalate';
  onConfirm: (remarks: string) => void;
  children: React.ReactNode;
}) {
  const [remarks, setRemarks] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleConfirm = () => {
    onConfirm(remarks);
    setIsOpen(false);
    setRemarks('');
  };

  const getActionConfig = () => {
    switch (action) {
      case 'approve':
        return {
          title: 'Approve Application',
          description: 'This will approve the KYC application and move it to account creation.',
          color: 'bg-green-600 hover:bg-green-700',
        };
      case 'reject':
        return {
          title: 'Reject Application',
          description: 'This will reject the KYC application. Please provide a reason.',
          color: 'bg-red-600 hover:bg-red-700',
        };
      case 'escalate':
        return {
          title: 'Escalate Application',
          description: 'This will escalate the application to a senior officer for review.',
          color: 'bg-orange-600 hover:bg-orange-700',
        };
    }
  };

  const config = getActionConfig();

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>
            {config.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="remarks">Remarks {action === 'reject' ? '(Required)' : '(Optional)'}</Label>
            <Textarea
              id="remarks"
              placeholder={`Enter ${action} remarks...`}
              value={remarks}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRemarks(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button 
            className={config.color}
            onClick={handleConfirm}
            disabled={action === 'reject' && !remarks.trim()}
          >
            Confirm {action.charAt(0).toUpperCase() + action.slice(1)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function KYCApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const applicationId = params.id as string;

  // Fetch application data
  const { data: application, isLoading, error } = useQuery({
    queryKey: ['kyc-application', applicationId],
    queryFn: () => mockGetKycApplication(applicationId),
  });

  // Decision mutations
  const approveMutation = useMutation({
    mutationFn: ({ remarks }: { remarks: string }) => 
      mockApproveKycApplication(applicationId, remarks),
    onSuccess: (response) => {
      if (response.success) {
        // Update application status in onboarding store
        updateApplicationStatus(applicationId, 'APPROVED', 'KYC Officer approved application');
        
        // Send notification
        sendNotification({
          type: 'kyc_approved',
          applicationId,
          message: 'Your KYC application has been approved. Account creation in progress.',
          timestamp: new Date().toISOString()
        });
        
        queryClient.invalidateQueries({ queryKey: ['kyc-applications'] });
        router.push('/kyc/applications');
      }
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ remarks }: { remarks: string }) => 
      mockRejectKycApplication(applicationId, remarks),
    onSuccess: (response) => {
      if (response.success) {
        updateApplicationStatus(applicationId, 'REJECTED', 'KYC Officer rejected application');
        
        sendNotification({
          type: 'kyc_rejected',
          applicationId,
          message: 'Your KYC application has been rejected. Please review and resubmit.',
          timestamp: new Date().toISOString()
        });
        
        queryClient.invalidateQueries({ queryKey: ['kyc-applications'] });
        router.push('/kyc/applications');
      }
    },
  });

  const escalateMutation = useMutation({
    mutationFn: ({ remarks }: { remarks: string }) => 
      mockEscalateKycApplication(applicationId, remarks),
    onSuccess: (response) => {
      if (response.success) {
        updateApplicationStatus(applicationId, 'ESCALATED', 'Application escalated to senior review');
        
        sendNotification({
          type: 'kyc_escalated',
          applicationId,
          message: 'Your application is under additional review. This may take additional time.',
          timestamp: new Date().toISOString()
        });
        
        queryClient.invalidateQueries({ queryKey: ['kyc-applications'] });
        router.push('/kyc/applications');
      }
    },
  });

  const handleDecision = (action: 'approve' | 'reject' | 'escalate', remarks: string) => {
    switch (action) {
      case 'approve':
        approveMutation.mutate({ remarks });
        break;
      case 'reject':
        rejectMutation.mutate({ remarks });
        break;
      case 'escalate':
        escalateMutation.mutate({ remarks });
        break;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-64 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-6">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Application Not Found</h3>
        <p className="text-muted-foreground mb-4">The requested KYC application could not be found.</p>
          <Button onClick={() => router.push('/kyc/applications')}>
            Back to Applications
          </Button>
        </div>
      </div>
    );
  }

  const mockApplication = application.data;

  // Add extended properties for the UI
  const extendedApplication = {
    ...mockApplication,
    applicantName: mockApplication.personalInfo?.fullName || 'Unknown',
    riskScore: 'low',
    amlHits: [] as string[],
    pepHits: [] as string[],
    faydaData: {
      faydaId: 'FYD123456789',
      verificationStatus: 'VERIFIED',
      identity: {
        name: [{ language: 'en', value: mockApplication.personalInfo?.fullName || 'Unknown' }],
        dob: mockApplication.personalInfo?.dateOfBirth || '',
        gender: [{ language: 'en', value: mockApplication.personalInfo?.gender || '' }],
        phoneNumber: mockApplication.personalInfo?.phoneNumber || '',
        emailId: mockApplication.personalInfo?.email || '',
        fullAddress: [{ language: 'en', value: mockApplication.personalInfo?.address || '' }],
      },
    },
    slaDeadline: mockApplication.createdAt ? 
      new Date(new Date(mockApplication.createdAt).getTime() + 24 * 60 * 60 * 1000).toISOString() : 
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };

  const slaDeadline = extendedApplication.slaDeadline ? new Date(extendedApplication.slaDeadline) : null;
  const isOverdue = slaDeadline ? new Date() > slaDeadline : false;
  const timeUntilDeadline = slaDeadline ? Math.ceil(
    (slaDeadline.getTime() - new Date().getTime()) / (1000 * 60 * 60)
  ) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
          KYC Application Details
        </h1>
        <p className="text-muted-foreground mt-1">
              Application ID: {extendedApplication.id}
            </p>
          </div>
        </div>
        
        {/* SLA Status */}
        <div className={`text-right ${
          isOverdue ? 'text-red-600' : timeUntilDeadline < 2 ? 'text-yellow-600' : 'text-muted-foreground'
        }`}>
          <p className="font-medium">
            {isOverdue ? 'Overdue' : `${timeUntilDeadline}h remaining`}
          </p>
          <p className="text-sm">
            SLA Deadline: {slaDeadline?.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Applicant Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Full Name</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.fullName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Date of Birth</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.dateOfBirth}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Gender</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.gender}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Phone Number</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.phoneNumber}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Email</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Occupation</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.occupation || 'Not provided'}</p>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Address</Label>
                <p className="text-sm">{extendedApplication.personalInfo?.address}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Monthly Income</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.monthlyIncome || 'Not provided'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Purpose of Account</Label>
                  <p className="text-sm">{extendedApplication.personalInfo?.purposeOfAccount || 'Not provided'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fayda Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Fayda Verification</span>
                {extendedApplication.faydaVerified && (
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Fayda ID</Label>
                  <p className="text-sm font-mono">{extendedApplication.faydaData?.faydaId}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Verification Status</Label>
                  <p className="text-sm">{extendedApplication.faydaData?.verificationStatus}</p>
                </div>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded p-3">
                <p className="text-sm text-green-700">
                  ✓ Identity verified through Fayda national ID system
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Verification completed on {new Date(extendedApplication.createdAt).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Uploaded Documents</span>
                <Badge variant="outline">
                  {extendedApplication.documents.length} files
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {extendedApplication.documents.map((document) => (
                  <DocumentCard key={document.id} document={document} />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Application Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Application Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <Badge className="bg-yellow-100 text-yellow-800">
                  {extendedApplication.status}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Type</span>
                <Badge variant="outline">
                  {extendedApplication.applicationType}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Priority</span>
                <Badge variant="outline">
                  {extendedApplication.priority}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Risk Score</span>
                <Badge className="bg-green-100 text-green-800">
                  {extendedApplication.riskScore.toUpperCase()}
                </Badge>
              </div>
              
              <Separator />
              
              <div>
                <span className="text-sm font-medium">Submitted</span>
                <p className="text-sm text-muted-foreground">
                  {extendedApplication.submittedAt ? new Date(extendedApplication.submittedAt).toLocaleString() : 'N/A'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Risk Assessment */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Risk Assessment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Risk</span>
                <Badge className="bg-green-100 text-green-800">
                  LOW RISK
                </Badge>
              </div>
              
              <div>
                <span className="text-sm font-medium">AML Hits</span>
                <p className="text-sm text-muted-foreground">
                  {extendedApplication.amlHits.length === 0 ? 'No matches found' : `${extendedApplication.amlHits.length} matches`}
                </p>
              </div>
              
              <div>
                <span className="text-sm font-medium">PEP Hits</span>
                <p className="text-sm text-muted-foreground">
                  {extendedApplication.pepHits.length === 0 ? 'No matches found' : `${extendedApplication.pepHits.length} matches`}
                </p>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded p-3">
                <p className="text-sm text-green-700">
                  ✓ No adverse findings detected
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Decision Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Decision Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <DecisionDialog 
                action="approve" 
                onConfirm={(remarks) => handleDecision('approve', remarks)}
              >
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve Application
                </Button>
              </DecisionDialog>
              
              <DecisionDialog 
                action="reject" 
                onConfirm={(remarks) => handleDecision('reject', remarks)}
              >
                <Button variant="destructive" className="w-full">
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject Application
                </Button>
              </DecisionDialog>
              
              <DecisionDialog 
                action="escalate" 
                onConfirm={(remarks) => handleDecision('escalate', remarks)}
              >
                <Button variant="outline" className="w-full">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Escalate to Senior
                </Button>
              </DecisionDialog>
              
              <Separator />
              
              <Button variant="outline" className="w-full">
                <MessageSquare className="h-4 w-4 mr-2" />
                Request More Info
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}