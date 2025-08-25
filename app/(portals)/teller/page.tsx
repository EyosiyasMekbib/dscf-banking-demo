'use client';

import { useState } from 'react';
import {
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  TrendingUp,
  Users,
  CreditCard,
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
import { Separator } from '@/components/ui/separator';

import { Transaction } from '@/types';
import { SLAIndicator } from '@/components/dashboard/SLAIndicator';
import { SLATracker } from '@/lib/mocks/slaStore';

// Mock SLA trackers for pending deposits
const mockDepositSLATrackers: Record<string, SLATracker> = {
  'DEP-001': {
    id: 'sla-deposit-001',
    entityType: 'deposit_processing',
    entityId: 'DEP-001',
    slaConfigId: 'deposit-processing-sla',
    startTime: new Date('2024-01-15T10:30:00Z'),
    thresholdTime: new Date('2024-01-15T14:30:00Z'),
    escalationTime: new Date('2024-01-15T18:30:00Z'),
    status: 'active'
  },
  'DEP-002': {
    id: 'sla-deposit-002',
    entityType: 'deposit_processing',
    entityId: 'DEP-002',
    slaConfigId: 'deposit-processing-sla',
    startTime: new Date('2024-01-15T11:15:00Z'),
    thresholdTime: new Date('2024-01-15T15:15:00Z'),
    escalationTime: new Date('2024-01-15T19:15:00Z'),
    status: 'active'
  },
  'DEP-003': {
    id: 'sla-deposit-003',
    entityType: 'deposit_processing',
    entityId: 'DEP-003',
    slaConfigId: 'deposit-processing-sla',
    startTime: new Date('2024-01-14T16:45:00Z'),
    thresholdTime: new Date('2024-01-14T20:45:00Z'),
    escalationTime: new Date('2024-01-15T00:45:00Z'),
    status: 'overdue'
  }
};

// Mock data for pending deposits
const mockDepositSLATrackers: Record<string, SLATracker> = {
  'DEP-001': {
    id: 'sla-deposit-001',
    entityType: 'deposit_processing',
    entityId: 'DEP-001',
    slaConfigId: 'deposit-processing-sla',
    startTime: new Date('2024-01-15T10:30:00Z'),
    thresholdTime: new Date('2024-01-15T14:30:00Z'),
    escalationTime: new Date('2024-01-15T18:30:00Z'),
    status: 'active'
  },
  'DEP-002': {
    id: 'sla-deposit-002',
    entityType: 'deposit_processing',
    entityId: 'DEP-002',
    slaConfigId: 'deposit-processing-sla',
    startTime: new Date('2024-01-15T11:15:00Z'),
    thresholdTime: new Date('2024-01-15T15:15:00Z'),
    escalationTime: new Date('2024-01-15T19:15:00Z'),
    status: 'active'
  },
  'DEP-003': {
    id: 'sla-deposit-003',
    entityType: 'deposit_processing',
    entityId: 'DEP-003',
    slaConfigId: 'deposit-processing-sla',
    startTime: new Date('2024-01-14T16:45:00Z'),
    thresholdTime: new Date('2024-01-14T20:45:00Z'),
    escalationTime: new Date('2024-01-15T00:45:00Z'),
    status: 'overdue'
  }
};

// Mock data for pending deposits
const mockPendingDeposits: (Transaction & {
  customerName: string;
  accountNumber: string;
  depositMethod: string;
  slaDeadline: string;
  submittedBy: string;
  slaTracker?: SLATracker;
})[] = [
  {
    id: 'DEP-001',
    accountId: 'ACC-001',
    type: 'DEPOSIT',
    amount: 5000,
    currency: 'ETB',
    description: 'Initial deposit for new account',
    reference: 'REF-001',
    status: 'PENDING',
    createdAt: '2024-01-15T10:30:00Z',
    // Extended properties
    customerName: 'John Doe',
    accountNumber: 'VA-2024-001',
    depositMethod: 'CASH',
    slaDeadline: '2024-01-15T14:30:00Z',
    submittedBy: 'Branch Manager',
    slaTracker: mockDepositSLATrackers['DEP-001'],
  },
  {
    id: 'DEP-002',
    accountId: 'ACC-002',
    type: 'DEPOSIT',
    amount: 10000,
    currency: 'ETB',
    description: 'Initial deposit for current account',
    reference: 'REF-002',
    status: 'PENDING',
    createdAt: '2024-01-15T11:15:00Z',
    // Extended properties
    customerName: 'Jane Smith',
    accountNumber: 'VA-2024-002',
    depositMethod: 'BANK_TRANSFER',
    slaDeadline: '2024-01-15T15:15:00Z',
    submittedBy: 'Branch Manager',
    slaTracker: mockDepositSLATrackers['DEP-002'],
  },
  {
    id: 'DEP-003',
    accountId: 'ACC-003',
    type: 'DEPOSIT',
    amount: 25000,
    currency: 'ETB',
    description: 'Large cash deposit - requires verification',
    reference: 'REF-003',
    status: 'PENDING',
    createdAt: '2024-01-14T16:45:00Z',
    // Extended properties
    customerName: 'Ahmed Hassan',
    accountNumber: 'VA-2024-003',
    depositMethod: 'CASH',
    slaDeadline: '2024-01-14T20:45:00Z', // Overdue
    submittedBy: 'Customer',
    slaTracker: mockDepositSLATrackers['DEP-003'],
  },
];

// Mock data for flagged transactions
const mockFlaggedTransactions: (Transaction & {
  customerName: string;
  accountNumber: string;
  flagReason: string;
  riskLevel: string;
  flaggedAt: string;
})[] = [
  {
    id: 'TXN-001',
    accountId: 'ACC-005',
    type: 'WITHDRAWAL',
    amount: 50000,
    currency: 'ETB',
    description: 'Large withdrawal request',
    reference: 'REF-004',
    status: 'PENDING',
    createdAt: '2024-01-15T09:00:00Z',
    // Extended properties
    customerName: 'Michael Johnson',
    accountNumber: 'VA-2024-005',
    flagReason: 'Amount exceeds daily limit',
    riskLevel: 'MEDIUM',
    flaggedAt: '2024-01-15T09:01:00Z',
  },
  {
    id: 'TXN-002',
    accountId: 'ACC-006',
    type: 'TRANSFER',
    amount: 75000,
    currency: 'ETB',
    description: 'Transfer to external account',
    reference: 'REF-005',
    status: 'PENDING',
    createdAt: '2024-01-15T13:30:00Z',
    // Extended properties
    customerName: 'Sarah Wilson',
    accountNumber: 'VA-2024-006',
    flagReason: 'Unusual transaction pattern',
    riskLevel: 'HIGH',
    flaggedAt: '2024-01-15T13:31:00Z',
  },
];

// Mock KPI data
const mockKpis = {
  pendingDeposits: mockPendingDeposits.length,
  overdueDeposits: mockPendingDeposits.filter(d => new Date() > new Date(d.slaDeadline)).length,
  flaggedTransactions: mockFlaggedTransactions.length,
  processedToday: 15,
};

function KpiCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  color = 'text-blue-600' 
}: {
  title: string;
  value: string | number;
  icon: any;
  trend?: string;
  color?: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {trend && (
              <p className="text-xs text-gray-500 mt-1">{trend}</p>
            )}
          </div>
          <Icon className={`h-8 w-8 ${color}`} />
        </div>
      </CardContent>
    </Card>
  );
}

function DepositActionDialog({ 
  deposit, 
  action, 
  onConfirm 
}: { 
  deposit: typeof mockPendingDeposits[0];
  action: 'approve' | 'reject';
  onConfirm: (depositId: string, action: string, notes: string) => void;
}) {
  const [notes, setNotes] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleConfirm = () => {
    onConfirm(deposit.id, action, notes);
    setIsOpen(false);
    setNotes('');
  };

  const config = action === 'approve' 
    ? {
        title: 'Approve Deposit',
        description: 'This will process the deposit and credit the customer account.',
        buttonClass: 'bg-green-600 hover:bg-green-700',
        buttonText: 'Approve Deposit',
      }
    : {
        title: 'Reject Deposit',
        description: 'This will reject the deposit. Please provide a reason.',
        buttonClass: 'bg-red-600 hover:bg-red-700',
        buttonText: 'Reject Deposit',
      };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm" 
          className={action === 'approve' ? 'bg-green-600 hover:bg-green-700' : ''}
          variant={action === 'reject' ? 'destructive' : 'default'}
        >
          {action === 'approve' ? (
            <><CheckCircle className="h-3 w-3 mr-1" />Approve</>
          ) : (
            <><XCircle className="h-3 w-3 mr-1" />Reject</>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>
            {config.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Deposit Details */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <Label className="text-gray-500">Customer</Label>
                <p className="font-medium">{deposit.customerName}</p>
              </div>
              <div>
                <Label className="text-gray-500">Account</Label>
                <p className="font-mono">{deposit.accountNumber}</p>
              </div>
              <div>
                <Label className="text-gray-500">Amount</Label>
                <p className="font-medium">ETB {deposit.amount.toLocaleString()}</p>
              </div>
              <div>
                <Label className="text-gray-500">Method</Label>
                <p>{deposit.depositMethod}</p>
              </div>
            </div>
          </div>
          
          <div>
            <Label htmlFor="notes">
              {action === 'reject' ? 'Rejection Reason (Required)' : 'Processing Notes (Optional)'}
            </Label>
            <Textarea
              id="notes"
              placeholder={`Enter ${action} notes...`}
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button 
            className={config.buttonClass}
            onClick={handleConfirm}
            disabled={action === 'reject' && !notes.trim()}
          >
            {config.buttonText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DepositRow({ 
  deposit, 
  onAction 
}: { 
  deposit: typeof mockPendingDeposits[0];
  onAction: (depositId: string, action: string, notes: string) => void;
}) {
  const slaDeadline = new Date(deposit.slaDeadline);
  const isOverdue = new Date() > slaDeadline;
  const timeUntilDeadline = Math.ceil(
    (slaDeadline.getTime() - new Date().getTime()) / (1000 * 60 * 60)
  );

  return (
    <TableRow className={isOverdue ? 'bg-red-50' : ''}>
      <TableCell>
        <div>
          <p className="font-medium">{deposit.customerName}</p>
          <p className="text-sm text-gray-500">{deposit.accountNumber}</p>
        </div>
      </TableCell>
      <TableCell>
        <div>
          <p className="font-medium">ETB {deposit.amount.toLocaleString()}</p>
          <p className="text-sm text-gray-500">{deposit.depositMethod}</p>
        </div>
      </TableCell>
      <TableCell>
        <div>
          <p className="text-sm">{deposit.submittedBy}</p>
          <p className="text-xs text-gray-500">
            {new Date(deposit.createdAt).toLocaleString()}
          </p>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center space-x-2">
          {deposit.slaTracker && (
            <SLAIndicator tracker={deposit.slaTracker} size="sm" />
          )}
          <div className={`text-sm ${
            isOverdue ? 'text-red-600' : timeUntilDeadline < 1 ? 'text-yellow-600' : 'text-gray-600'
          }`}>
            <div className="flex items-center space-x-1">
              {isOverdue ? (
                <><AlertTriangle className="h-3 w-3" /><span className="font-medium">Overdue</span></>
              ) : (
                <><Clock className="h-3 w-3" /><span className="font-medium">{timeUntilDeadline}h left</span></>
              )}
            </div>
            <p className="text-xs">
              Due: {slaDeadline.toLocaleDateString()}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex space-x-2">
          <Button size="sm" variant="outline">
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          <DepositActionDialog 
            deposit={deposit}
            action="approve"
            onConfirm={onAction}
          />
          <DepositActionDialog 
            deposit={deposit}
            action="reject"
            onConfirm={onAction}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

function FlaggedTransactionRow({ 
  transaction 
}: { 
  transaction: typeof mockFlaggedTransactions[0];
}) {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <TableRow>
      <TableCell>
        <div>
          <p className="font-medium">{transaction.customerName}</p>
          <p className="text-sm text-gray-500">{transaction.accountNumber}</p>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline">
          {transaction.type}
        </Badge>
      </TableCell>
      <TableCell>
        <p className="font-medium">ETB {transaction.amount.toLocaleString()}</p>
      </TableCell>
      <TableCell>
        <div>
          <Badge className={getRiskColor(transaction.riskLevel)}>
            {transaction.riskLevel}
          </Badge>
          <p className="text-xs text-gray-500 mt-1">{transaction.flagReason}</p>
        </div>
      </TableCell>
      <TableCell>
        <p className="text-xs text-gray-500">
          {new Date(transaction.flaggedAt).toLocaleString()}
        </p>
      </TableCell>
      <TableCell>
        <div className="flex space-x-2">
          <Button size="sm" variant="outline">
            <Eye className="h-3 w-3 mr-1" />
            Review
          </Button>
          <Button size="sm" className="bg-green-600 hover:bg-green-700">
            <CheckCircle className="h-3 w-3 mr-1" />
            Clear
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function TellerDashboardPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const handleDepositAction = (depositId: string, action: string, notes: string) => {
    console.log(`${action} deposit ${depositId} with notes:`, notes);
    // Here you would make the API call
    // POST /teller/deposits/:id/approve or /reject
    alert(`Deposit ${action}ed successfully!`);
  };

  const filteredDeposits = mockPendingDeposits.filter(deposit => {
    const matchesSearch = deposit.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deposit.accountNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Teller Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Process pending deposits and review flagged transactions
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="Pending Deposits"
          value={mockKpis.pendingDeposits}
          icon={DollarSign}
          trend="Awaiting processing"
          color="text-blue-600"
        />
        <KpiCard
          title="Overdue Items"
          value={mockKpis.overdueDeposits}
          icon={AlertTriangle}
          trend="Require immediate attention"
          color="text-red-600"
        />
        <KpiCard
          title="Flagged Transactions"
          value={mockKpis.flaggedTransactions}
          icon={Filter}
          trend="Need review"
          color="text-yellow-600"
        />
        <KpiCard
          title="Processed Today"
          value={mockKpis.processedToday}
          icon={CheckCircle}
          trend="Successfully completed"
          color="text-green-600"
        />
      </div>

      {/* Pending Deposits */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Pending Deposits</span>
              <Badge variant="outline">
                {filteredDeposits.length} items
              </Badge>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-6">
            <Input
              placeholder="Search by customer name or account number..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Deposits Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount & Method</TableHead>
                  <TableHead>Submitted By</TableHead>
                  <TableHead>SLA Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDeposits.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No pending deposits found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDeposits.map((deposit) => (
                    <DepositRow
                      key={deposit.id}
                      deposit={deposit}
                      onAction={handleDepositAction}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Flagged Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5" />
            <span>Flagged Transactions</span>
            <Badge variant="outline">
              {mockFlaggedTransactions.length} items
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Risk & Reason</TableHead>
                  <TableHead>Flagged At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockFlaggedTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No flagged transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  mockFlaggedTransactions.map((transaction) => (
                    <FlaggedTransactionRow
                      key={transaction.id}
                      transaction={transaction}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Daily Reports</h3>
                <p className="text-sm text-gray-600">View processing statistics</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CreditCard className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">Account Lookup</h3>
                <p className="text-sm text-gray-600">Search customer accounts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Users className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-semibold">Customer Support</h3>
                <p className="text-sm text-gray-600">Handle customer queries</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}