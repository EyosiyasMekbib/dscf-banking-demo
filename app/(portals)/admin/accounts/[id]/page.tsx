'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertTriangle, Ban, CheckCircle, Clock, DollarSign, FileText, Lock, Shield, Unlock, User, XCircle } from 'lucide-react';
import { Account, Transaction } from '@/types';

interface AccountAction {
  id: string;
  action: 'SUSPEND' | 'UNSUSPEND' | 'CLOSE' | 'REOPEN' | 'LIMIT_UPDATE';
  reason: string;
  performedBy: string;
  performedAt: string;
  details?: string;
}

interface ExtendedAccount extends Account {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  kycStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  lastActivity: string;
  flags: string[];
  notes: string;
  interestRate: number;
  minimumBalance: number;
}

interface ExtendedTransaction extends Transaction {
  customerName: string;
  timestamp: string;
}

const mockAccount: ExtendedAccount = {
  id: 'acc-001',
  accountNumber: 'VA-2024-001234',
  accountType: 'SAVINGS',
  state: 'ACTIVE',
  currentBalance: 15750.50,
  availableBalance: 15250.50,
  currency: 'ETB',
  userId: 'user-001',

  createdAt: '2024-01-15T10:30:00Z',
  updatedAt: '2024-01-20T14:45:00Z',
  customerName: 'Abebe Kebede',
  customerEmail: 'abebe.kebede@email.com',
  customerPhone: '+251911234567',
  kycStatus: 'APPROVED',
  riskLevel: 'LOW',
  lastActivity: '2024-01-20T14:45:00Z',
  flags: ['HIGH_VELOCITY_DEPOSITS'],
  notes: 'Customer has been flagged for unusual deposit patterns. Monitoring required.',
  interestRate: 3.5,
  minimumBalance: 100,
};

const mockTransactions: ExtendedTransaction[] = [
  {
    id: 'txn-001',
    accountId: 'acc-001',
    type: 'DEPOSIT',
    amount: 5000,
    currency: 'ETB',
    status: 'COMPLETED',
    description: 'Cash deposit at branch',
    reference: 'DEP-20240120-001',
    createdAt: '2024-01-20T14:45:00Z',
    updatedAt: '2024-01-20T14:45:00Z',
    timestamp: '2024-01-20T14:45:00Z',
    customerName: 'Abebe Kebede',
  },
  {
    id: 'txn-002',
    accountId: 'acc-001',
    type: 'WITHDRAWAL',
    amount: 1500,
    currency: 'ETB',
    status: 'COMPLETED',
    description: 'ATM withdrawal',
    reference: 'WTH-20240119-001',
    createdAt: '2024-01-19T11:30:00Z',

    timestamp: '2024-01-19T11:30:00Z',
    customerName: 'Abebe Kebede',
  },
  {
    id: 'txn-003',
    accountId: 'acc-001',
    type: 'TRANSFER',
    amount: 2500,
    currency: 'ETB',
    status: 'COMPLETED',
    description: 'Internal transfer to VA-2024-005678',
    reference: 'TRF-20240118-001',
    createdAt: '2024-01-18T16:20:00Z',

    timestamp: '2024-01-18T16:20:00Z',
    customerName: 'Abebe Kebede',
  },
];

const mockActions: AccountAction[] = [
  {
    id: 'action-001',
    action: 'SUSPEND',
    reason: 'Suspicious activity detected',
    performedBy: 'admin@bank.com',
    performedAt: '2024-01-10T09:15:00Z',
    details: 'Multiple large deposits from unknown sources',
  },
  {
    id: 'action-002',
    action: 'UNSUSPEND',
    reason: 'Investigation completed - no fraud detected',
    performedBy: 'compliance@bank.com',
    performedAt: '2024-01-12T14:30:00Z',
    details: 'Customer provided valid documentation for deposits',
  },
];

export default function AccountDetailsPage() {
  const params = useParams();
  const accountId = params.id as string;
  
  const [account, setAccount] = useState<ExtendedAccount>(mockAccount);
  const [transactions] = useState<ExtendedTransaction[]>(mockTransactions);
  const [actions, setActions] = useState<AccountAction[]>(mockActions);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'SUSPEND' | 'UNSUSPEND' | 'CLOSE' | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [actionDetails, setActionDetails] = useState('');

  const handleAccountAction = () => {
    if (!selectedAction || !actionReason) return;

    const newAction: AccountAction = {
      id: `action-${Date.now()}`,
      action: selectedAction,
      reason: actionReason,
      performedBy: 'current-admin@bank.com', // This would come from auth context
      performedAt: new Date().toISOString(),
      details: actionDetails,
    };

    setActions([newAction, ...actions]);
    
    // Update account state based on action
    let newState = account.state;
    if (selectedAction === 'SUSPEND') {
      newState = 'SUSPENDED';
    } else if (selectedAction === 'UNSUSPEND') {
      newState = 'ACTIVE';
    } else if (selectedAction === 'CLOSE') {
      newState = 'CLOSED';
    }
    
    setAccount({ ...account, state: newState, updatedAt: new Date().toISOString() });
    
    // Reset form
    setIsActionDialogOpen(false);
    setSelectedAction(null);
    setActionReason('');
    setActionDetails('');
  };

  const getStateColor = (state: string) => {
    switch (state) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'SUSPENDED': return 'bg-yellow-100 text-yellow-800';
      case 'CLOSED': return 'bg-red-100 text-red-800';
      case 'DRAFT': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTransactionStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'SUSPEND': return <Ban className="h-4 w-4" />;
      case 'UNSUSPEND': return <Unlock className="h-4 w-4" />;
      case 'CLOSE': return <XCircle className="h-4 w-4" />;
      case 'REOPEN': return <CheckCircle className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const canPerformAction = (action: 'SUSPEND' | 'UNSUSPEND' | 'CLOSE') => {
    switch (action) {
      case 'SUSPEND': return account.state === 'ACTIVE';
      case 'UNSUSPEND': return account.state === 'SUSPENDED';
      case 'CLOSE': return account.state === 'ACTIVE' || account.state === 'SUSPENDED';
      default: return false;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Account Details</h1>
          <p className="text-muted-foreground">Manage account lifecycle and compliance actions</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isActionDialogOpen} onOpenChange={setIsActionDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Shield className="mr-2 h-4 w-4" />
                Account Actions
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Account Action</DialogTitle>
                <DialogDescription>
                  Perform administrative actions on this account. All actions are logged and audited.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="action">Action Type</Label>
                  <Select value={selectedAction || ''} onValueChange={(value: 'SUSPEND' | 'UNSUSPEND' | 'CLOSE') => setSelectedAction(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an action" />
                    </SelectTrigger>
                    <SelectContent>
                      {canPerformAction('SUSPEND') && (
                        <SelectItem value="SUSPEND">Suspend Account</SelectItem>
                      )}
                      {canPerformAction('UNSUSPEND') && (
                        <SelectItem value="UNSUSPEND">Unsuspend Account</SelectItem>
                      )}
                      {canPerformAction('CLOSE') && (
                        <SelectItem value="CLOSE">Close Account</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="reason">Reason (Required)</Label>
                  <Textarea
                    id="reason"
                    placeholder="Provide a reason for this action..."
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="details">Additional Details (Optional)</Label>
                  <Textarea
                    id="details"
                    placeholder="Any additional context or details..."
                    value={actionDetails}
                    onChange={(e) => setActionDetails(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsActionDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleAccountAction}
                  disabled={!selectedAction || !actionReason}
                  variant={selectedAction === 'CLOSE' ? 'destructive' : 'default'}
                >
                  {selectedAction === 'SUSPEND' && 'Suspend Account'}
                  {selectedAction === 'UNSUSPEND' && 'Unsuspend Account'}
                  {selectedAction === 'CLOSE' && 'Close Account'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Account Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">Account Number</Label>
                  <p className="font-mono text-lg">{account.accountNumber}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Account Type</Label>
                  <p className="text-lg">{account.accountType}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Current Balance</Label>
                  <p className="text-lg font-semibold">{account.currency} {account.currentBalance.toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Available Balance</Label>
                  <p className="text-lg">{account.currency} {account.availableBalance.toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">State</Label>
                  <Badge className={getStateColor(account.state)}>{account.state}</Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Risk Level</Label>
                  <Badge className={getRiskColor(account.riskLevel)}>{account.riskLevel}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">Name</Label>
                  <p className="text-lg">{account.customerName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Email</Label>
                  <p className="text-lg">{account.customerEmail}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Phone</Label>
                  <p className="text-lg">{account.customerPhone}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">KYC Status</Label>
                  <Badge className={account.kycStatus === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {account.kycStatus}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Recent Transactions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{transaction.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{transaction.description}</div>
                          <div className="text-sm text-gray-500">{transaction.reference}</div>
                        </div>
                      </TableCell>
                      <TableCell className={transaction.type === 'WITHDRAWAL' ? 'text-red-600' : 'text-green-600'}>
                        {transaction.type === 'WITHDRAWAL' ? '-' : '+'}{transaction.currency} {transaction.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge className={getTransactionStatusColor(transaction.status)}>
                          {transaction.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Account Flags */}
          {account.flags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Account Flags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {account.flags.map((flag, index) => (
                    <Badge key={index} variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-200">
                      {flag.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Account Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{account.notes}</p>
            </CardContent>
          </Card>

          {/* Account Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Account Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Created</Label>
                <p className="text-sm">{new Date(account.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Last Updated</Label>
                <p className="text-sm">{new Date(account.updatedAt).toLocaleDateString()}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Last Activity</Label>
                <p className="text-sm">{new Date(account.lastActivity).toLocaleDateString()}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Interest Rate</Label>
                <p className="text-sm">{account.interestRate}%</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Minimum Balance</Label>
                <p className="text-sm">{account.currency} {account.minimumBalance.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Action History
          </CardTitle>
          <CardDescription>
            Complete audit trail of all administrative actions performed on this account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Performed By</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {actions.map((action) => (
                <TableRow key={action.id}>
                  <TableCell>
                    {new Date(action.performedAt).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getActionIcon(action.action)}
                      <Badge variant="outline">{action.action}</Badge>
                    </div>
                  </TableCell>
                  <TableCell>{action.reason}</TableCell>
                  <TableCell>{action.performedBy}</TableCell>
                  <TableCell>
                    {action.details && (
                      <p className="text-sm text-gray-600">{action.details}</p>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}