'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

interface TransactionLimit {
  id: string;
  name: string;
  type: 'TRANSACTION' | 'DAILY' | 'MONTHLY' | 'ANNUAL';
  category: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'ALL';
  accountType?: string;
  userRole?: string;
  amount: number;
  currency: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

const mockLimits: TransactionLimit[] = [
  {
    id: 'limit-001',
    name: 'Basic Savings - Daily Withdrawal',
    type: 'DAILY',
    category: 'WITHDRAWAL',
    accountType: 'SAV_BASIC',
    amount: 50000,
    currency: 'ETB',
    description: 'Daily withdrawal limit for basic savings accounts',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'limit-002',
    name: 'Premium Savings - Monthly Transfer',
    type: 'MONTHLY',
    category: 'TRANSFER',
    accountType: 'SAV_PREMIUM',
    amount: 2000000,
    currency: 'ETB',
    description: 'Monthly transfer limit for premium savings accounts',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'limit-003',
    name: 'Teller - Single Transaction',
    type: 'TRANSACTION',
    category: 'ALL',
    userRole: 'TELLER',
    amount: 100000,
    currency: 'ETB',
    description: 'Maximum single transaction amount for tellers',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'limit-004',
    name: 'Business Current - Daily Deposit',
    type: 'DAILY',
    category: 'DEPOSIT',
    accountType: 'CUR_BUSINESS',
    amount: 1000000,
    currency: 'ETB',
    description: 'Daily deposit limit for business current accounts',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'limit-005',
    name: 'Customer - Annual Transfer',
    type: 'ANNUAL',
    category: 'TRANSFER',
    userRole: 'CUSTOMER',
    amount: 10000000,
    currency: 'ETB',
    description: 'Annual transfer limit for customer accounts',
    status: 'INACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
];

export default function LimitsPage() {
  const [limits, setLimits] = useState<TransactionLimit[]>(mockLimits);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingLimit, setEditingLimit] = useState<TransactionLimit | null>(null);
  const [formData, setFormData] = useState<Partial<TransactionLimit>>({
    name: '',
    type: 'TRANSACTION',
    category: 'ALL',
    accountType: '',
    userRole: '',
    amount: 0,
    currency: 'ETB',
    description: '',
    status: 'ACTIVE',
  });

  const filteredLimits = limits.filter(limit => {
    const matchesSearch = limit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         limit.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || limit.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || limit.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || limit.status === statusFilter;
    return matchesSearch && matchesType && matchesCategory && matchesStatus;
  });

  const handleCreate = () => {
    const newLimit: TransactionLimit = {
      ...formData as TransactionLimit,
      id: `limit-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLimits([...limits, newLimit]);
    setIsCreateDialogOpen(false);
    resetForm();
  };

  const handleEdit = (limit: TransactionLimit) => {
    setEditingLimit(limit);
    setFormData(limit);
  };

  const handleUpdate = () => {
    if (!editingLimit) return;
    
    const updatedLimits = limits.map(limit => 
      limit.id === editingLimit.id 
        ? { ...formData as TransactionLimit, id: editingLimit.id, updatedAt: new Date().toISOString() }
        : limit
    );
    setLimits(updatedLimits);
    setEditingLimit(null);
    resetForm();
  };

  const handleDelete = (id: string) => {
    setLimits(limits.filter(limit => limit.id !== id));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'TRANSACTION',
      category: 'ALL',
      accountType: '',
      userRole: '',
      amount: 0,
      currency: 'ETB',
      description: '',
      status: 'ACTIVE',
    });
  };

  const getStatusColor = (status: string) => {
    return status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'TRANSACTION': return 'bg-blue-100 text-blue-800';
      case 'DAILY': return 'bg-green-100 text-green-800';
      case 'MONTHLY': return 'bg-yellow-100 text-yellow-800';
      case 'ANNUAL': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'DEPOSIT': return 'bg-green-100 text-green-800';
      case 'WITHDRAWAL': return 'bg-red-100 text-red-800';
      case 'TRANSFER': return 'bg-blue-100 text-blue-800';
      case 'ALL': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transaction Limits</h1>
          <p className="text-muted-foreground">Manage transaction limits by account type, user role, and time period</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Limit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Transaction Limit</DialogTitle>
              <DialogDescription>
                Configure transaction limits for specific account types or user roles.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="name">Limit Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Basic Savings - Daily Withdrawal"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe when this limit applies"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Limit Type</Label>
                  <Select value={formData.type} onValueChange={(value: 'TRANSACTION' | 'DAILY' | 'MONTHLY' | 'ANNUAL') => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRANSACTION">Per Transaction</SelectItem>
                      <SelectItem value="DAILY">Daily</SelectItem>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="ANNUAL">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="category">Transaction Category</Label>
                  <Select value={formData.category} onValueChange={(value: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'ALL') => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Transactions</SelectItem>
                      <SelectItem value="DEPOSIT">Deposits</SelectItem>
                      <SelectItem value="WITHDRAWAL">Withdrawals</SelectItem>
                      <SelectItem value="TRANSFER">Transfers</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="accountType">Account Type (Optional)</Label>
                  <Input
                    id="accountType"
                    value={formData.accountType}
                    onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                    placeholder="e.g., SAV_BASIC, CUR_BUSINESS"
                  />
                </div>
                <div>
                  <Label htmlFor="userRole">User Role (Optional)</Label>
                  <Select value={formData.userRole} onValueChange={(value) => setFormData({ ...formData, userRole: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      <SelectItem value="CUSTOMER">Customer</SelectItem>
                      <SelectItem value="TELLER">Teller</SelectItem>
                      <SelectItem value="KYC_OFFICER">KYC Officer</SelectItem>
                      <SelectItem value="BRANCH_MANAGER">Branch Manager</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Limit Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ETB">ETB</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value: 'ACTIVE' | 'INACTIVE') => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate}>Create Limit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Limits</CardTitle>
          <CardDescription>
            Configure limits for different transaction types, account types, and user roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search limits..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="TRANSACTION">Transaction</SelectItem>
                <SelectItem value="DAILY">Daily</SelectItem>
                <SelectItem value="MONTHLY">Monthly</SelectItem>
                <SelectItem value="ANNUAL">Annual</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="DEPOSIT">Deposits</SelectItem>
                <SelectItem value="WITHDRAWAL">Withdrawals</SelectItem>
                <SelectItem value="TRANSFER">Transfers</SelectItem>
                <SelectItem value="ALL">All Transactions</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLimits.map((limit) => (
                <TableRow key={limit.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{limit.name}</div>
                      <div className="text-sm text-gray-500">{limit.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getTypeColor(limit.type)}>
                      {limit.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getCategoryColor(limit.category)}>
                      {limit.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {limit.accountType && (
                        <div>Account: <code className="bg-gray-100 px-1 rounded">{limit.accountType}</code></div>
                      )}
                      {limit.userRole && (
                        <div>Role: <span className="font-medium">{limit.userRole}</span></div>
                      )}
                      {!limit.accountType && !limit.userRole && (
                        <span className="text-gray-500">Global</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {limit.amount.toLocaleString()} {limit.currency}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(limit.status)}>
                      {limit.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(limit)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(limit.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingLimit} onOpenChange={() => setEditingLimit(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Transaction Limit</DialogTitle>
            <DialogDescription>
              Update transaction limit configuration.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="edit-name">Limit Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-type">Limit Type</Label>
                <Select value={formData.type} onValueChange={(value: 'TRANSACTION' | 'DAILY' | 'MONTHLY' | 'ANNUAL') => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TRANSACTION">Per Transaction</SelectItem>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                    <SelectItem value="ANNUAL">Annual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-category">Transaction Category</Label>
                <Select value={formData.category} onValueChange={(value: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'ALL') => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Transactions</SelectItem>
                    <SelectItem value="DEPOSIT">Deposits</SelectItem>
                    <SelectItem value="WITHDRAWAL">Withdrawals</SelectItem>
                    <SelectItem value="TRANSFER">Transfers</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-accountType">Account Type (Optional)</Label>
                <Input
                  id="edit-accountType"
                  value={formData.accountType}
                  onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-userRole">User Role (Optional)</Label>
                <Select value={formData.userRole} onValueChange={(value) => setFormData({ ...formData, userRole: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    <SelectItem value="CUSTOMER">Customer</SelectItem>
                    <SelectItem value="TELLER">Teller</SelectItem>
                    <SelectItem value="KYC_OFFICER">KYC Officer</SelectItem>
                    <SelectItem value="BRANCH_MANAGER">Branch Manager</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-amount">Limit Amount</Label>
                <Input
                  id="edit-amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="edit-currency">Currency</Label>
                <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ETB">ETB</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <Select value={formData.status} onValueChange={(value: 'ACTIVE' | 'INACTIVE') => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingLimit(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>Update Limit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}