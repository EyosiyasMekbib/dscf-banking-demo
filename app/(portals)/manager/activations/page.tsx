'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Users,
  CreditCard,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  UserCheck,
  Filter,
  Search,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

import { Account } from '@/types';
import { mockGetDraftAccounts, mockActivateDraftAccount } from '@/lib/mocks';
import { SLAIndicator } from '@/components/dashboard/SLAIndicator';
import { SLATracker } from '@/lib/mocks/slaStore';

// Mock SLA trackers for account activation
const mockActivationSLATrackers: Record<string, SLATracker> = {
  'ACC-001': {
    id: 'sla-activation-001',
    entityType: 'account_activation',
    entityId: 'ACC-001',
    slaConfigId: 'account-activation-sla',
    startTime: new Date('2024-01-15T10:30:00Z'),
    thresholdTime: new Date('2024-01-16T10:30:00Z'),
    escalationTime: new Date('2024-01-17T10:30:00Z'),
    status: 'active'
  },
  'ACC-002': {
    id: 'sla-activation-002',
    entityType: 'account_activation',
    entityId: 'ACC-002',
    slaConfigId: 'account-activation-sla',
    startTime: new Date('2024-01-15T11:15:00Z'),
    thresholdTime: new Date('2024-01-16T11:15:00Z'),
    escalationTime: new Date('2024-01-17T11:15:00Z'),
    status: 'active'
  },
  'ACC-003': {
    id: 'sla-activation-003',
    entityType: 'account_activation',
    entityId: 'ACC-003',
    slaConfigId: 'account-activation-sla',
    startTime: new Date('2024-01-14T16:45:00Z'),
    thresholdTime: new Date('2024-01-15T16:45:00Z'),
    escalationTime: new Date('2024-01-16T16:45:00Z'),
    status: 'overdue'
  },
  'ACC-004': {
    id: 'sla-activation-004',
    entityType: 'account_activation',
    entityId: 'ACC-004',
    slaConfigId: 'account-activation-sla',
    startTime: new Date('2024-01-15T14:30:00Z'),
    thresholdTime: new Date('2024-01-16T14:30:00Z'),
    escalationTime: new Date('2024-01-17T14:30:00Z'),
    status: 'active'
  }
};

// Mock data for draft accounts awaiting activation
const mockDraftAccountsFallback: (Account & {
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  initialDeposit: number;
  kycOfficer: string;
  approvedAt: string;
  slaDeadline: string;
  riskScore: string;
  kycApplicationId: string;
  slaTracker?: SLATracker;
})[] = [
  {
    id: 'ACC-001',
    accountNumber: 'VA-2024-001',
    userId: 'user-001',
    accountType: 'SAVINGS',
    state: 'DRAFT',
    currentBalance: 0,
    availableBalance: 0,
    currency: 'ETB',
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    // Extended properties
    applicantName: 'John Doe',
    applicantEmail: 'john.doe@example.com',
    applicantPhone: '+251911234567',
    initialDeposit: 5000,
    kycOfficer: 'Sarah Wilson',
    approvedAt: '2024-01-15T10:30:00Z',
    slaDeadline: '2024-01-16T10:30:00Z',
    riskScore: 'LOW',
    kycApplicationId: 'KYC-001',
    slaTracker: mockActivationSLATrackers['ACC-001'],
  },
  {
    id: 'ACC-002',
    accountNumber: 'VA-2024-002',
    userId: 'user-002',
    accountType: 'CURRENT',
    state: 'DRAFT',
    currentBalance: 0,
    availableBalance: 0,
    currency: 'ETB',
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-01-15T11:15:00Z',
    // Extended properties
    applicantName: 'Jane Smith',
    applicantEmail: 'jane.smith@example.com',
    applicantPhone: '+251922345678',
    initialDeposit: 10000,
    kycOfficer: 'Michael Brown',
    approvedAt: '2024-01-15T11:15:00Z',
    slaDeadline: '2024-01-16T11:15:00Z',
    riskScore: 'LOW',
    kycApplicationId: 'KYC-002',
    slaTracker: mockActivationSLATrackers['ACC-002'],
  },
  {
    id: 'ACC-003',
    accountNumber: 'VA-2024-003',
    userId: 'user-003',
    accountType: 'SAVINGS',
    state: 'DRAFT',
    currentBalance: 0,
    availableBalance: 0,
    currency: 'ETB',
    createdAt: '2024-01-14T14:00:00Z',
    updatedAt: '2024-01-14T16:45:00Z',
    // Extended properties
    applicantName: 'Ahmed Hassan',
    applicantEmail: 'ahmed.hassan@example.com',
    applicantPhone: '+251933456789',
    initialDeposit: 2500,
    kycOfficer: 'Sarah Wilson',
    approvedAt: '2024-01-14T16:45:00Z',
    slaDeadline: '2024-01-15T16:45:00Z', // Overdue
    riskScore: 'MEDIUM',
    kycApplicationId: 'KYC-003',
    slaTracker: mockActivationSLATrackers['ACC-003'],
  },
  {
    id: 'ACC-004',
    accountNumber: 'VA-2024-004',
    userId: 'user-004',
    accountType: 'FIXED_DEPOSIT',
    state: 'DRAFT',
    currentBalance: 0,
    availableBalance: 0,
    currency: 'ETB',
    createdAt: '2024-01-15T12:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    // Extended properties
    applicantName: 'Fatima Ali',
    applicantEmail: 'fatima.ali@example.com',
    applicantPhone: '+251944567890',
    initialDeposit: 50000,
    kycOfficer: 'David Johnson',
    approvedAt: '2024-01-15T14:30:00Z',
    slaDeadline: '2024-01-16T14:30:00Z',
    riskScore: 'LOW',
    kycApplicationId: 'KYC-004',
    slaTracker: mockActivationSLATrackers['ACC-004'],
  },
];

function ActivationDialog({ 
  account, 
  onConfirm 
}: { 
  account: typeof mockDraftAccountsFallback[0];
  onConfirm: (accountId: string, notes: string) => void;
}) {
  const [notes, setNotes] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleConfirm = () => {
    onConfirm(account.id, notes);
    setIsOpen(false);
    setNotes('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-green-600 hover:bg-green-700">
          <UserCheck className="h-3 w-3 mr-1" />
          Activate
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Activate Account</DialogTitle>
          <DialogDescription>
            Review the account details and confirm activation for {account.applicantName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Account Summary */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <Label className="text-sm font-medium text-gray-500">Account Number</Label>
              <p className="text-sm font-mono">{account.accountNumber}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Account Type</Label>
              <p className="text-sm">{account.accountType}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Initial Deposit</Label>
              <p className="text-sm font-medium">ETB {account.initialDeposit.toLocaleString()}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Risk Score</Label>
              <Badge className={account.riskScore === 'LOW' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                {account.riskScore}
              </Badge>
            </div>
          </div>
          
          {/* Customer Details */}
          <div>
            <h4 className="font-medium mb-3">Customer Information</h4>
            <div className="grid grid-cols-1 gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Name:</span>
                <span>{account.applicantName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Email:</span>
                <span>{account.applicantEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phone:</span>
                <span>{account.applicantPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">KYC Officer:</span>
                <span>{account.kycOfficer}</span>
              </div>
            </div>
          </div>
          
          {/* Activation Notes */}
          <div>
            <Label htmlFor="notes">Activation Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Enter any notes about this activation..."
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
              className="mt-1"
            />
          </div>
          
          {/* Confirmation */}
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <p className="text-sm text-blue-700">
              ⚠️ <strong>Confirmation Required:</strong> This action will activate the account and allow the customer to start transacting. 
              The initial deposit will be processed by the teller team.
            </p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button 
            className="bg-green-600 hover:bg-green-700"
            onClick={handleConfirm}
          >
            Confirm Activation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AccountRow({ 
  account, 
  onActivate,
  onViewDetails 
}: { 
  account: typeof mockDraftAccountsFallback[0];
  onActivate: (accountId: string, notes: string) => void;
  onViewDetails: (accountId: string) => void;
}) {
  const slaDeadline = new Date(account.slaDeadline);
  const isOverdue = new Date() > slaDeadline;
  const timeUntilDeadline = Math.ceil(
    (slaDeadline.getTime() - new Date().getTime()) / (1000 * 60 * 60)
  );

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <TableRow className={isOverdue ? 'bg-red-50' : ''}>
      <TableCell>
        <div>
          <p className="font-medium">{account.applicantName}</p>
          <p className="text-sm text-gray-500">{account.accountNumber}</p>
          <p className="text-xs text-gray-400">{account.applicantEmail}</p>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline">
          {account.accountType.replace('_', ' ')}
        </Badge>
      </TableCell>
      <TableCell>
        <div>
          <p className="font-medium">ETB {account.initialDeposit.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Initial deposit</p>
        </div>
      </TableCell>
      <TableCell>
        <Badge className={getRiskColor(account.riskScore)}>
          {account.riskScore}
        </Badge>
      </TableCell>
      <TableCell>
        <div>
          <p className="text-sm">{account.kycOfficer}</p>
          <p className="text-xs text-gray-500">
            Approved: {new Date(account.approvedAt).toLocaleDateString()}
          </p>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center space-x-2">
          {account.slaTracker && (
            <SLAIndicator tracker={account.slaTracker} size="sm" />
          )}
          <div className={`text-sm ${
            isOverdue ? 'text-red-600' : timeUntilDeadline < 2 ? 'text-yellow-600' : 'text-gray-600'
          }`}>
            {isOverdue && (
              <div className="flex items-center space-x-1">
                <AlertTriangle className="h-3 w-3" />
                <span className="font-medium">Overdue</span>
              </div>
            )}
            {!isOverdue && (
              <div className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span className="font-medium">{timeUntilDeadline}h left</span>
              </div>
            )}
            <p className="text-xs">
              {slaDeadline.toLocaleDateString()}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex space-x-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => onViewDetails(account.id)}
          >
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          <ActivationDialog 
            account={account}
            onConfirm={onActivate}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function ActivationsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [slaFilter, setSlaFilter] = useState('all');

  // Fetch draft accounts
  const { data: draftAccountsData, isLoading, error } = useQuery({
    queryKey: ['draft-accounts', 'DRAFT'],
    queryFn: () => mockGetDraftAccounts({ status: 'DRAFT' })
  });

  // Activate account mutation
  const activateAccountMutation = useMutation({
    mutationFn: ({ accountId, notes }: { accountId: string; notes: string }) => 
      mockActivateDraftAccount(accountId, notes),
    onSuccess: (response) => {
      if (response.success) {
        queryClient.invalidateQueries({ queryKey: ['draft-accounts'] });
        alert('Account activated successfully!');
      } else {
        alert('Failed to activate account: ' + response.error);
      }
    },
    onError: (error) => {
      console.error('Activation error:', error);
      alert('Failed to activate account');
    }
  });

  const handleActivateAccount = (accountId: string, notes: string) => {
    activateAccountMutation.mutate({ accountId, notes });
  };

  const handleViewDetails = (accountId: string) => {
    // Navigate to account details or KYC application details
    router.push(`/kyc/applications/${accountId}`);
  };

  // Use data from API or fallback to mock data
  const draftAccounts = draftAccountsData?.data?.accounts || mockDraftAccountsFallback;
  
  // Transform DraftAccount to expected format for compatibility
  const transformedAccounts = draftAccounts.map((account: any) => {
    if (account.personalInfo) {
      // This is a DraftAccount from API
      return {
        ...account,
        applicantName: account.personalInfo.fullName,
        applicantEmail: account.personalInfo.email,
        applicantPhone: account.personalInfo.phoneNumber,
        initialDeposit: account.balance || 0,
        kycOfficer: account.approvedBy || 'Unknown',
        approvedAt: account.createdAt,
        slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
        riskScore: account.kycLevel === 'BASIC' ? 'LOW' : account.kycLevel === 'ENHANCED' ? 'MEDIUM' : 'HIGH',
        kycApplicationId: account.applicationId,
        state: account.status,
        userId: account.customerId,
        currentBalance: account.balance,
        availableBalance: account.balance,
        updatedAt: account.updatedAt
      };
    }
    // This is already in the expected format (fallback data)
    return account;
  });
  
  const filteredAccounts = transformedAccounts.filter((account: any) => {
    const matchesSearch = account.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         account.accountNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         account.applicantEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || account.accountType === typeFilter;
    const matchesRisk = riskFilter === 'all' || account.riskScore === riskFilter;
    
    let matchesSla = true;
    if (slaFilter === 'overdue') {
      matchesSla = new Date() > new Date(account.slaDeadline);
    } else if (slaFilter === 'urgent') {
      const timeLeft = Math.ceil((new Date(account.slaDeadline).getTime() - new Date().getTime()) / (1000 * 60 * 60));
      matchesSla = timeLeft <= 2 && timeLeft > 0;
    }
    
    return matchesSearch && matchesType && matchesRisk && matchesSla;
  });

  const overdueCount = transformedAccounts.filter((account: any) => 
    new Date() > new Date(account.slaDeadline || account.createdAt)
  ).length;

  const urgentCount = transformedAccounts.filter((account: any) => {
    const deadline = account.slaDeadline || account.createdAt;
    const timeLeft = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60));
    return timeLeft <= 2 && timeLeft > 0;
  }).length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Account Activations</h1>
              <p className="text-gray-600 mt-1">Loading activation queue...</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-12"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Account Activations</h1>
              <p className="text-red-600 mt-1">Error loading activation queue</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
            <h1 className="text-2xl font-bold text-gray-900">Account Activations</h1>
            <p className="text-gray-600 mt-1">
              Review and activate approved KYC applications
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Pending</p>
                <p className="text-2xl font-bold text-gray-900">{transformedAccounts.length}</p>
              </div>
              <CreditCard className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Urgent</p>
                <p className="text-2xl font-bold text-yellow-600">{urgentCount}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">On Track</p>
                <p className="text-2xl font-bold text-green-600">
                  {transformedAccounts.length - overdueCount - urgentCount}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Activation Queue</span>
            <Badge variant="outline">
              {filteredAccounts.length} accounts
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by name, account number, or email..."
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Account Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="SAVINGS">Savings</SelectItem>
                  <SelectItem value="CURRENT">Current</SelectItem>
                  <SelectItem value="FIXED_DEPOSIT">Fixed Deposit</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Risk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk</SelectItem>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={slaFilter} onValueChange={setSlaFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="SLA" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All SLA</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Accounts Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Account Type</TableHead>
                  <TableHead>Initial Deposit</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>KYC Officer</TableHead>
                  <TableHead>SLA Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAccounts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      No accounts found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAccounts.map((account) => (
                    <AccountRow
                      key={account.id}
                      account={account}
                      onActivate={handleActivateAccount}
                      onViewDetails={handleViewDetails}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}