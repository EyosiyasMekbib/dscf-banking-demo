'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Filter,
  Download,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  User,
  Building2,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

import { KYCApplication } from '@/types';
import { request } from '@/lib/apiClient';
import { SLAStatus } from '@/components/dashboard/SLAStatus';
import { getSLATrackers, type SLATracker } from '@/lib/mocks/slaStore';

// Extended type for display purposes
type ExtendedKYCApplication = KYCApplication & {
  applicantName: string;
  riskScore: 'low' | 'medium' | 'high';
  amlHits: string[];
  assignedOfficer?: string;
  slaTracker?: SLATracker;
};

// Mock SLA trackers for applications
const mockSLATrackers: Record<string, SLATracker> = {
  'KYC-001': {
    id: 'sla-kyc-001',
    entityType: 'kyc_application',
    entityId: 'KYC-001',
    slaConfigId: 'kyc-review-sla',
    startTime: new Date('2024-01-15T08:00:00Z'),
    thresholdTime: new Date('2024-01-16T08:00:00Z'),
    escalationTime: new Date('2024-01-17T08:00:00Z'),
    status: 'active'
  },
  'KYC-002': {
    id: 'sla-kyc-002',
    entityType: 'kyc_application',
    entityId: 'KYC-002',
    slaConfigId: 'kyc-review-sla',
    startTime: new Date('2024-01-15T07:30:00Z'),
    thresholdTime: new Date('2024-01-15T19:30:00Z'),
    escalationTime: new Date('2024-01-16T07:30:00Z'),
    status: 'active'
  },
  'KYC-003': {
    id: 'sla-kyc-003',
    entityType: 'kyc_application',
    entityId: 'KYC-003',
    slaConfigId: 'kyc-review-sla',
    startTime: new Date('2024-01-14T12:00:00Z'),
    thresholdTime: new Date('2024-01-15T12:00:00Z'),
    escalationTime: new Date('2024-01-16T12:00:00Z'),
    status: 'completed',
    completedAt: new Date('2024-01-14T16:20:00Z')
  }
};

// Mock data
const mockApplications: ExtendedKYCApplication[] = [
  {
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
      address: '123 Main St, Addis Ababa',
    },
    documents: [],
    currentStep: 4,
    totalSteps: 4,
    submittedAt: '2024-01-15T10:30:00Z',
    priority: 1,
    slaDeadline: '2024-01-16T10:30:00Z',
    createdAt: '2024-01-15T08:00:00Z',
    applicantName: 'John Doe',
    riskScore: 'low',
    amlHits: [],
    assignedOfficer: 'Sarah Wilson',
    slaTracker: mockSLATrackers['KYC-001'],
  },
  {
    id: 'KYC-002',
    userId: 'user-002',
    applicationType: 'BUSINESS',
    status: 'PENDING',
    faydaVerified: true,
    personalInfo: {
      fullName: 'Jane Smith',
      dateOfBirth: '1985-03-20',
      gender: 'Female',
      phoneNumber: '+251922345678',
      email: 'jane.smith@business.com',
      address: '456 Business Ave, Addis Ababa',
    },
    documents: [],
    currentStep: 4,
    totalSteps: 4,
    submittedAt: '2024-01-15T09:15:00Z',
    priority: 2,
    slaDeadline: '2024-01-15T21:15:00Z',
    createdAt: '2024-01-15T07:30:00Z',
    applicantName: 'Jane Smith',
    riskScore: 'medium',
    amlHits: ['Suspicious transaction pattern'],
    assignedOfficer: 'Mike Johnson',
    slaTracker: mockSLATrackers['KYC-002'],
  },
  {
    id: 'KYC-003',
    userId: 'user-003',
    applicationType: 'INDIVIDUAL',
    status: 'APPROVED',
    faydaVerified: true,
    personalInfo: {
      fullName: 'Ahmed Hassan',
      dateOfBirth: '1988-07-10',
      gender: 'Male',
      phoneNumber: '+251933456789',
      email: 'ahmed.hassan@example.com',
      address: '789 Central Ave, Addis Ababa',
    },
    documents: [],
    currentStep: 4,
    totalSteps: 4,
    submittedAt: '2024-01-14T14:20:00Z',
    reviewedBy: 'current-user',
    priority: 1,
    slaDeadline: '2024-01-15T14:20:00Z',
    createdAt: '2024-01-14T12:00:00Z',
    applicantName: 'Ahmed Hassan',
    riskScore: 'low',
    amlHits: [],
    assignedOfficer: 'Current User',
    slaTracker: mockSLATrackers['KYC-003'],
  },
];

function getStatusIcon(status: string) {
  switch (status) {
    case 'PENDING':
      return <Clock className="h-4 w-4 text-yellow-600" />;
    case 'APPROVED':
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    case 'REJECTED':
      return <XCircle className="h-4 w-4 text-red-600" />;
    case 'ESCALATED':
      return <AlertTriangle className="h-4 w-4 text-orange-600" />;
    default:
        return <FileText className="h-4 w-4 text-muted-foreground" />;
  }
}

function getStatusBadge(status: string) {
  const variants = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    APPROVED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
    ESCALATED: 'bg-orange-100 text-orange-800',
    DRAFT: 'bg-gray-100 text-muted-foreground',
  };
  
  return (
    <Badge className={variants[status as keyof typeof variants] || 'bg-gray-100 text-muted-foreground'}>
      {status}
    </Badge>
  );
}

function getRiskBadge(risk: string) {
  const variants = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };
  
  return (
    <Badge className={variants[risk as keyof typeof variants] || 'bg-gray-100 text-muted-foreground'}>
      {risk.toUpperCase()}
    </Badge>
  );
}

export default function KYCApplicationsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');

  // Filter applications based on search and filters
  const filteredApplications = mockApplications.filter((app) => {
    const matchesSearch = 
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.personalInfo?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesType = typeFilter === 'all' || app.applicationType === typeFilter;
    const matchesRisk = riskFilter === 'all' || app.riskScore === riskFilter;
    
    return matchesSearch && matchesStatus && matchesType && matchesRisk;
  });

  const handleViewApplication = (applicationId: string) => {
    // Navigate to application detail page
    window.location.href = `/kyc/applications/${applicationId}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">KYC Applications</h1>
        <p className="text-muted-foreground mt-1">
            Review and manage customer onboarding applications
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search applications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="ESCALATED">Escalated</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Type Filter */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                <SelectItem value="BUSINESS">Business</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Risk Filter */}
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Risk Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="low">Low Risk</SelectItem>
                <SelectItem value="medium">Medium Risk</SelectItem>
                <SelectItem value="high">High Risk</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Clear Filters */}
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setTypeFilter('all');
                setRiskFilter('all');
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredApplications.length} of {mockApplications.length} applications
        </p>
      </div>

      {/* Applications Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application</TableHead>
                <TableHead>Applicant</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>SLA</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApplications.map((application) => {
                const slaDeadline = application.slaDeadline ? new Date(application.slaDeadline) : null;
                const isOverdue = slaDeadline ? new Date() > slaDeadline : false;
                const timeUntilDeadline = slaDeadline ? Math.ceil(
                  (slaDeadline.getTime() - new Date().getTime()) / (1000 * 60 * 60)
                ) : 0;
                
                return (
                  <TableRow key={application.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(application.status)}
                        <div>
                          <p className="font-medium text-sm">{application.id}</p>
                          <p className="text-xs text-muted-foreground">Priority {application.priority}</p>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {application.applicationType === 'INDIVIDUAL' ? (
                          <User className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{application.applicantName}</p>
                          <p className="text-xs text-muted-foreground">{application.personalInfo?.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <Badge variant="outline">
                        {application.applicationType}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      {getStatusBadge(application.status)}
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1">
                        {getRiskBadge(application.riskScore)}
                        {application.amlHits.length > 0 && (
                          <Badge variant="destructive" className="text-xs block w-fit">
                            AML: {application.amlHits.length}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <p className="text-sm">
                        {application.submittedAt ? new Date(application.submittedAt).toLocaleDateString() : 'N/A'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {application.submittedAt ? new Date(application.submittedAt).toLocaleTimeString() : ''}
                      </p>
                    </TableCell>
                    
                    <TableCell>
                      {application.slaTracker ? (
                        <SLAStatus 
                          tracker={application.slaTracker} 
                          size="sm" 
                          showTimeRemaining={true}
                        />
                      ) : (
                        <div className="text-sm text-muted-foreground">No SLA</div>
                      )}
                    </TableCell>
                    
                    <TableCell>
                      <p className="text-sm">{application.assignedOfficer || 'Unassigned'}</p>
                    </TableCell>
                    
                    <TableCell>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleViewApplication(application.id)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Review
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          
          {filteredApplications.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p>No applications found</p>
              <p className="text-sm">Try adjusting your search criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}