'use client';

import { useState } from 'react';
import {
  Users,
  CreditCard,
  Clock,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Eye,
  UserCheck,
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

import { Account } from '@/types';

type ExtendedAccount = Account & {
  applicantName: string;
  initialDeposit: number;
  kycOfficer: string;
  approvedAt: string;
  slaDeadline: string;
};

// Mock data for draft accounts awaiting activation
const mockDraftAccounts: ExtendedAccount[] = [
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
    initialDeposit: 5000,
    kycOfficer: 'Sarah Wilson',
    approvedAt: '2024-01-15T10:30:00Z',
    slaDeadline: '2024-01-16T10:30:00Z',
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
    initialDeposit: 10000,
    kycOfficer: 'Michael Brown',
    approvedAt: '2024-01-15T11:15:00Z',
    slaDeadline: '2024-01-16T11:15:00Z',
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
    initialDeposit: 2500,
    kycOfficer: 'Sarah Wilson',
    approvedAt: '2024-01-14T16:45:00Z',
    slaDeadline: '2024-01-15T16:45:00Z', // Overdue
  },
];

const mockKpis = {
  totalDraftAccounts: 12,
  overdueActivations: 3,
  activatedToday: 8,
  pendingInitialDeposits: 5,
};

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: string;
  color?: string;
}

function KpiCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  color = 'text-blue-600' 
}: KpiCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {trend && (
              <p className={`text-xs ${color} mt-1`}>{trend}</p>
            )}
          </div>
          <Icon className={`h-8 w-8 ${color}`} />
        </div>
      </CardContent>
    </Card>
  );
}

interface AccountRowProps {
  account: ExtendedAccount;
  onActivate: (accountId: string) => void;
}

function AccountRow({ account, onActivate }: AccountRowProps) {
  const isOverdue = new Date(account.slaDeadline) < new Date();
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <TableRow className={isOverdue ? 'bg-red-50' : ''}>
      <TableCell>
        <div className="space-y-1">
          <div className="font-medium text-gray-900">
            {account.applicantName}
          </div>
          <div className="text-sm text-gray-500">
            {account.accountNumber}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline" className="capitalize">
          {account.accountType.toLowerCase().replace('_', ' ')}
        </Badge>
      </TableCell>
      <TableCell className="font-medium">
        {formatCurrency(account.initialDeposit)}
      </TableCell>
      <TableCell>
        <div className="text-sm">
          <div className="font-medium">{account.kycOfficer}</div>
          <div className="text-gray-500">
            Approved {formatDate(account.approvedAt)}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center space-x-2">
          {isOverdue ? (
            <>
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <Badge variant="destructive">Overdue</Badge>
            </>
          ) : (
            <>
              <Clock className="h-4 w-4 text-yellow-500" />
              <Badge variant="secondary">
                Due {formatDate(account.slaDeadline)}
              </Badge>
            </>
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
          >
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          <Button
            size="sm"
            className="bg-green-600 hover:bg-green-700"
            onClick={() => onActivate(account.id)}
          >
            <UserCheck className="h-3 w-3 mr-1" />
            Activate
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function ManagerDashboardPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const handleActivateAccount = (accountId: string) => {
    console.log('Activating account:', accountId);
    // Here you would make the API call to activate the account
    // For now, just show success message
    alert('Account activated successfully!');
  };

  const filteredAccounts = mockDraftAccounts.filter(account => {
    const matchesSearch = account.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         account.accountNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || account.accountType === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Branch Manager Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Manage account activations and oversee branch operations
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="Draft Accounts"
          value={mockKpis.totalDraftAccounts}
          icon={CreditCard}
          trend="Awaiting activation"
          color="text-blue-600"
        />
        <KpiCard
          title="Overdue Activations"
          value={mockKpis.overdueActivations}
          icon={AlertTriangle}
          trend="Require immediate attention"
          color="text-red-600"
        />
        <KpiCard
          title="Activated Today"
          value={mockKpis.activatedToday}
          icon={CheckCircle}
          trend="Successfully processed"
          color="text-green-600"
        />
        <KpiCard
          title="Pending Deposits"
          value={mockKpis.pendingInitialDeposits}
          icon={Clock}
          trend="Awaiting teller processing"
          color="text-yellow-600"
        />
      </div>

      {/* Activation Queue */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Account Activation Queue</span>
                <Badge variant="outline">
                  {filteredAccounts.length} accounts
                </Badge>
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Approved KYC applications ready for account activation
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search by name or account number..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Account Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="SAVINGS">Savings</SelectItem>
                <SelectItem value="CURRENT">Current</SelectItem>
                <SelectItem value="FIXED_DEPOSIT">Fixed Deposit</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Accounts Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Account Type</TableHead>
                  <TableHead>Initial Deposit</TableHead>
                  <TableHead>KYC Officer</TableHead>
                  <TableHead>SLA Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAccounts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No accounts found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAccounts.map((account) => (
                    <AccountRow
                      key={account.id}
                      account={account}
                      onActivate={handleActivateAccount}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Branch Performance</h3>
                <p className="text-sm text-gray-600">View detailed analytics</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">Staff Management</h3>
                <p className="text-sm text-gray-600">Manage branch staff</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-semibold">SLA Monitoring</h3>
                <p className="text-sm text-gray-600">Track service levels</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}