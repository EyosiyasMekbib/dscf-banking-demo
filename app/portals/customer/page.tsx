'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, ArrowUpRight, ArrowDownLeft, RefreshCw, Search, Filter, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Account, Transaction } from '@/types';
import { useCustomerAccounts, useAccountStatusHelpers } from '@/hooks/useAccountStatus';

// Mock data for customer accounts
const mockAccounts: Account[] = [
  {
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
  },
  {
    id: 'acc-002',
    accountNumber: 'VA-2024-001235',
    accountType: 'CURRENT',
    state: 'ACTIVE',
    currentBalance: 8500.25,
    availableBalance: 8500.25,
    currency: 'ETB',
    userId: 'user-001',
    createdAt: '2024-02-01T09:15:00Z',
    updatedAt: '2024-02-10T16:30:00Z',
  },
];

// Mock transaction data
const mockTransactions: Transaction[] = [
  {
    id: 'txn-001',
    accountId: 'acc-001',
    type: 'DEPOSIT',
    amount: 5000,
    currency: 'ETB',
    status: 'COMPLETED',
    description: 'Salary deposit',
    reference: 'SAL-20240120-001',
    createdAt: '2024-01-20T14:45:00Z',
  },
  {
    id: 'txn-002',
    accountId: 'acc-001',
    type: 'WITHDRAWAL',
    amount: 1500,
    currency: 'ETB',
    status: 'COMPLETED',
    description: 'ATM withdrawal',
    reference: 'ATM-20240119-001',
    createdAt: '2024-01-19T11:30:00Z',
  },
  {
    id: 'txn-003',
    accountId: 'acc-002',
    type: 'TRANSFER',
    amount: 2500,
    currency: 'ETB',
    status: 'COMPLETED',
    description: 'Transfer to savings',
    reference: 'TRF-20240118-001',
    createdAt: '2024-01-18T16:20:00Z',
  },
  {
    id: 'txn-004',
    accountId: 'acc-001',
    type: 'FEE',
    amount: 25,
    currency: 'ETB',
    status: 'COMPLETED',
    description: 'Monthly maintenance fee',
    reference: 'FEE-20240115-001',
    createdAt: '2024-01-15T08:00:00Z',
  },
];

export default function CustomerDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  
  // Mock user ID - in a real app, this would come from authentication
  const userId = 'user-001';
  
  // Use the new hooks for account status integration
  const { accounts, loading, error, refreshAccounts } = useCustomerAccounts(userId);
  const { getStatusColor, getStatusLabel, canTransact, getAccountRestrictions } = useAccountStatusHelpers();

  // Filter transactions based on search term and selected account
  const filteredTransactions = mockTransactions.filter(transaction => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAccount = selectedAccount === 'all' || transaction.accountId === selectedAccount;
    return matchesSearch && matchesAccount;
  });

  // Calculate totals
  const totalBalance = mockAccounts.reduce((sum, account) => sum + account.currentBalance, 0);
  const totalAvailable = mockAccounts.reduce((sum, account) => sum + account.availableBalance, 0);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return <ArrowDownLeft className="h-4 w-4 text-green-600" />;
      case 'WITHDRAWAL':
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      case 'TRANSFER':
        return <RefreshCw className="h-4 w-4 text-blue-600" />;
      case 'FEE':
        return <ArrowUpRight className="h-4 w-4 text-orange-600" />;
      default:
        return <RefreshCw className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      COMPLETED: 'default',
      PENDING: 'secondary',
      FAILED: 'destructive',
      CANCELLED: 'outline',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading your account information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="max-w-md mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Accounts</h1>
          <p className="text-muted-foreground">
            Manage your virtual accounts and view transaction history
          </p>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          Live Updates
        </Badge>
      </div>

      {/* Account Status Alert */}
      {accounts.length > 0 && accounts.some(acc => acc.onboardingStatus !== 'ACTIVE') && (
        <Alert>
          <Clock className="h-4 w-4" />
          <AlertDescription>
            {accounts.some(acc => acc.onboardingStatus === 'ONBOARDING_PENDING') && 
              'Complete your onboarding process to activate your account. '}
            {accounts.some(acc => acc.onboardingStatus === 'KYC_PENDING') && 
              'Your KYC application is being reviewed. '}
            {accounts.some(acc => acc.onboardingStatus === 'KYC_UNDER_REVIEW') && 
              'Your KYC is under review by our team. '}
            {accounts.some(acc => acc.onboardingStatus === 'KYC_APPROVED') && 
              'Your KYC has been approved! Account activation is pending. '}
            {accounts.some(acc => acc.onboardingStatus === 'KYC_REJECTED') && 
              'Your KYC application needs attention. Please contact support. '}
          </AlertDescription>
        </Alert>
      )}

      {/* Account Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accounts.reduce((sum, acc) => sum + acc.currentBalance, 0).toLocaleString()} ETB</div>
            <p className="text-xs text-muted-foreground">
              Across {accounts.length} accounts
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <ArrowDownLeft className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accounts.reduce((sum, acc) => sum + acc.availableBalance, 0).toLocaleString()} ETB</div>
            <p className="text-xs text-muted-foreground">
              Ready for transactions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Accounts</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accounts.filter(acc => acc.onboardingStatus === 'ACTIVE').length}</div>
            <p className="text-xs text-muted-foreground">
              Out of {accounts.length} total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredTransactions.length}</div>
            <p className="text-xs text-muted-foreground">
              Total transactions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Account Details */}
      <div className="grid gap-6 md:grid-cols-2">
        {accounts.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Accounts Found</h3>
              <p className="text-muted-foreground text-center mb-4">
                Complete your onboarding process to create your first virtual account.
              </p>
              <Button onClick={() => window.location.href = '/onboarding'}>
                Start Onboarding
              </Button>
            </CardContent>
          </Card>
        ) : (
          accounts.map((account) => {
            const restrictions = getAccountRestrictions(account);
            const canMakeTransactions = canTransact(account);
            
            return (
              <Card key={account.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{account.accountNumber}</CardTitle>
                      <CardDescription>{account.accountType} Account</CardDescription>
                    </div>
                    <div className="flex flex-col gap-1">
                      <Badge variant={account.state === 'ACTIVE' ? 'default' : 'secondary'}>
                        {account.state}
                      </Badge>
                      <Badge className={getStatusColor(account.onboardingStatus)}>
                        {getStatusLabel(account.onboardingStatus)}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Current Balance</p>
                      <p className="text-2xl font-bold">{account.currentBalance.toLocaleString()} {account.currency}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Available Balance</p>
                      <p className="text-2xl font-bold">{account.availableBalance.toLocaleString()} {account.currency}</p>
                    </div>
                  </div>
                  
                  {/* Account Restrictions */}
                  {restrictions.length > 0 && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-1">
                          {restrictions.map((restriction, index) => (
                            <div key={index} className="text-sm">{restriction}</div>
                          ))}
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {/* KYC Notes */}
                  {account.kycNotes && (
                    <div className="text-sm text-muted-foreground">
                      <strong>Note:</strong> {account.kycNotes}
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1" 
                      disabled={!canMakeTransactions}
                      title={!canMakeTransactions ? 'Complete account activation to enable transfers' : ''}
                    >
                      Transfer
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      disabled={!canMakeTransactions}
                      title={!canMakeTransactions ? 'Complete account activation to enable CBS transfers' : ''}
                    >
                      CBS Transfer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Your latest account activity
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getTransactionIcon(transaction.type)}
                      {transaction.type}
                    </div>
                  </TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell className="font-mono text-sm">
                    {transaction.reference || 'N/A'}
                  </TableCell>
                  <TableCell className="font-mono">
                    <span className={transaction.type === 'DEPOSIT' ? 'text-green-600' : 'text-red-600'}>
                      {transaction.type === 'DEPOSIT' ? '+' : '-'}{transaction.amount.toLocaleString()} {transaction.currency}
                    </span>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(transaction.status)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredTransactions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No transactions found matching your criteria.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}