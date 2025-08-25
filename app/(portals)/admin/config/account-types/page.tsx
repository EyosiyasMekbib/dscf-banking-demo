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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

interface AccountType {
  id: string;
  name: string;
  code: string;
  description: string;
  interestRate: number;
  minimumBalance: number;
  monthlyFee: number;
  transactionLimit: number;
  dailyLimit: number;
  monthlyLimit: number;
  kycLevel: 'BASIC' | 'ENHANCED' | 'PREMIUM';
  overdraftAllowed: boolean;
  overdraftLimit?: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

const mockAccountTypes: AccountType[] = [
  {
    id: 'at-001',
    name: 'Basic Savings',
    code: 'SAV_BASIC',
    description: 'Standard savings account for individual customers',
    interestRate: 2.5,
    minimumBalance: 100,
    monthlyFee: 5,
    transactionLimit: 10000,
    dailyLimit: 50000,
    monthlyLimit: 500000,
    kycLevel: 'BASIC',
    overdraftAllowed: false,
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'at-002',
    name: 'Premium Savings',
    code: 'SAV_PREMIUM',
    description: 'High-yield savings account with premium benefits',
    interestRate: 4.5,
    minimumBalance: 10000,
    monthlyFee: 0,
    transactionLimit: 100000,
    dailyLimit: 200000,
    monthlyLimit: 2000000,
    kycLevel: 'ENHANCED',
    overdraftAllowed: true,
    overdraftLimit: 50000,
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'at-003',
    name: 'Business Current',
    code: 'CUR_BUSINESS',
    description: 'Current account for business operations',
    interestRate: 1.0,
    minimumBalance: 50000,
    monthlyFee: 25,
    transactionLimit: 500000,
    dailyLimit: 1000000,
    monthlyLimit: 10000000,
    kycLevel: 'PREMIUM',
    overdraftAllowed: true,
    overdraftLimit: 500000,
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
];

export default function AccountTypesPage() {
  const [accountTypes, setAccountTypes] = useState<AccountType[]>(mockAccountTypes);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAccountType, setEditingAccountType] = useState<AccountType | null>(null);
  const [formData, setFormData] = useState<Partial<AccountType>>({
    name: '',
    code: '',
    description: '',
    interestRate: 0,
    minimumBalance: 0,
    monthlyFee: 0,
    transactionLimit: 0,
    dailyLimit: 0,
    monthlyLimit: 0,
    kycLevel: 'BASIC',
    overdraftAllowed: false,
    overdraftLimit: 0,
    status: 'ACTIVE',
  });

  const filteredAccountTypes = accountTypes.filter(accountType => {
    const matchesSearch = accountType.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         accountType.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || accountType.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreate = () => {
    const newAccountType: AccountType = {
      ...formData as AccountType,
      id: `at-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setAccountTypes([...accountTypes, newAccountType]);
    setIsCreateDialogOpen(false);
    resetForm();
  };

  const handleEdit = (accountType: AccountType) => {
    setEditingAccountType(accountType);
    setFormData(accountType);
  };

  const handleUpdate = () => {
    if (!editingAccountType) return;
    
    const updatedAccountTypes = accountTypes.map(at => 
      at.id === editingAccountType.id 
        ? { ...formData as AccountType, id: editingAccountType.id, updatedAt: new Date().toISOString() }
        : at
    );
    setAccountTypes(updatedAccountTypes);
    setEditingAccountType(null);
    resetForm();
  };

  const handleDelete = (id: string) => {
    setAccountTypes(accountTypes.filter(at => at.id !== id));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      interestRate: 0,
      minimumBalance: 0,
      monthlyFee: 0,
      transactionLimit: 0,
      dailyLimit: 0,
      monthlyLimit: 0,
      kycLevel: 'BASIC',
      overdraftAllowed: false,
      overdraftLimit: 0,
      status: 'ACTIVE',
    });
  };

  const getStatusColor = (status: string) => {
    return status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getKycLevelColor = (level: string) => {
    switch (level) {
      case 'BASIC': return 'bg-blue-100 text-blue-800';
      case 'ENHANCED': return 'bg-yellow-100 text-yellow-800';
      case 'PREMIUM': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Account Types</h1>
          <p className="text-muted-foreground">Manage account types, interest rates, and limits</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Account Type
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Account Type</DialogTitle>
              <DialogDescription>
                Configure a new account type with interest rates, limits, and requirements.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Account Type Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Premium Savings"
                  />
                </div>
                <div>
                  <Label htmlFor="code">Account Code</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g., SAV_PREMIUM"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the account type and its benefits"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="interestRate">Interest Rate (%)</Label>
                  <Input
                    id="interestRate"
                    type="number"
                    step="0.1"
                    value={formData.interestRate}
                    onChange={(e) => setFormData({ ...formData, interestRate: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="minimumBalance">Minimum Balance</Label>
                  <Input
                    id="minimumBalance"
                    type="number"
                    value={formData.minimumBalance}
                    onChange={(e) => setFormData({ ...formData, minimumBalance: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="monthlyFee">Monthly Fee</Label>
                  <Input
                    id="monthlyFee"
                    type="number"
                    value={formData.monthlyFee}
                    onChange={(e) => setFormData({ ...formData, monthlyFee: parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="transactionLimit">Transaction Limit</Label>
                  <Input
                    id="transactionLimit"
                    type="number"
                    value={formData.transactionLimit}
                    onChange={(e) => setFormData({ ...formData, transactionLimit: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="dailyLimit">Daily Limit</Label>
                  <Input
                    id="dailyLimit"
                    type="number"
                    value={formData.dailyLimit}
                    onChange={(e) => setFormData({ ...formData, dailyLimit: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="monthlyLimit">Monthly Limit</Label>
                  <Input
                    id="monthlyLimit"
                    type="number"
                    value={formData.monthlyLimit}
                    onChange={(e) => setFormData({ ...formData, monthlyLimit: parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="kycLevel">KYC Level</Label>
                  <Select value={formData.kycLevel} onValueChange={(value: 'BASIC' | 'ENHANCED' | 'PREMIUM') => setFormData({ ...formData, kycLevel: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BASIC">Basic</SelectItem>
                      <SelectItem value="ENHANCED">Enhanced</SelectItem>
                      <SelectItem value="PREMIUM">Premium</SelectItem>
                    </SelectContent>
                  </Select>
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
              <div className="flex items-center space-x-2">
                <Switch
                  id="overdraftAllowed"
                  checked={formData.overdraftAllowed}
                  onCheckedChange={(checked: boolean) => setFormData({ ...formData, overdraftAllowed: checked })}
                />
                <Label htmlFor="overdraftAllowed">Allow Overdraft</Label>
              </div>
              {formData.overdraftAllowed && (
                <div>
                  <Label htmlFor="overdraftLimit">Overdraft Limit</Label>
                  <Input
                    id="overdraftLimit"
                    type="number"
                    value={formData.overdraftLimit}
                    onChange={(e) => setFormData({ ...formData, overdraftLimit: parseInt(e.target.value) })}
                  />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate}>Create Account Type</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Types</CardTitle>
          <CardDescription>
            Configure different account types with their respective limits and features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search account types..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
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
                <TableHead>Code</TableHead>
                <TableHead>Interest Rate</TableHead>
                <TableHead>Min Balance</TableHead>
                <TableHead>Monthly Fee</TableHead>
                <TableHead>KYC Level</TableHead>
                <TableHead>Overdraft</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAccountTypes.map((accountType) => (
                <TableRow key={accountType.id}>
                  <TableCell className="font-medium">{accountType.name}</TableCell>
                  <TableCell>
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      {accountType.code}
                    </code>
                  </TableCell>
                  <TableCell>{accountType.interestRate}%</TableCell>
                  <TableCell>{accountType.minimumBalance.toLocaleString()}</TableCell>
                  <TableCell>{accountType.monthlyFee.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge className={getKycLevelColor(accountType.kycLevel)}>
                      {accountType.kycLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {accountType.overdraftAllowed ? (
                      <span className="text-green-600">✓ {accountType.overdraftLimit?.toLocaleString()}</span>
                    ) : (
                      <span className="text-red-600">✗</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(accountType.status)}>
                      {accountType.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(accountType)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(accountType.id)}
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
      <Dialog open={!!editingAccountType} onOpenChange={() => setEditingAccountType(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Account Type</DialogTitle>
            <DialogDescription>
              Update account type configuration and limits.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-name">Account Type Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-code">Account Code</Label>
                <Input
                  id="edit-code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-interestRate">Interest Rate (%)</Label>
                <Input
                  id="edit-interestRate"
                  type="number"
                  step="0.1"
                  value={formData.interestRate}
                  onChange={(e) => setFormData({ ...formData, interestRate: parseFloat(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="edit-minimumBalance">Minimum Balance</Label>
                <Input
                  id="edit-minimumBalance"
                  type="number"
                  value={formData.minimumBalance}
                  onChange={(e) => setFormData({ ...formData, minimumBalance: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="edit-monthlyFee">Monthly Fee</Label>
                <Input
                  id="edit-monthlyFee"
                  type="number"
                  value={formData.monthlyFee}
                  onChange={(e) => setFormData({ ...formData, monthlyFee: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-transactionLimit">Transaction Limit</Label>
                <Input
                  id="edit-transactionLimit"
                  type="number"
                  value={formData.transactionLimit}
                  onChange={(e) => setFormData({ ...formData, transactionLimit: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="edit-dailyLimit">Daily Limit</Label>
                <Input
                  id="edit-dailyLimit"
                  type="number"
                  value={formData.dailyLimit}
                  onChange={(e) => setFormData({ ...formData, dailyLimit: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="edit-monthlyLimit">Monthly Limit</Label>
                <Input
                  id="edit-monthlyLimit"
                  type="number"
                  value={formData.monthlyLimit}
                  onChange={(e) => setFormData({ ...formData, monthlyLimit: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-kycLevel">KYC Level</Label>
                <Select value={formData.kycLevel} onValueChange={(value: 'BASIC' | 'ENHANCED' | 'PREMIUM') => setFormData({ ...formData, kycLevel: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BASIC">Basic</SelectItem>
                    <SelectItem value="ENHANCED">Enhanced</SelectItem>
                    <SelectItem value="PREMIUM">Premium</SelectItem>
                  </SelectContent>
                </Select>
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
            <div className="flex items-center space-x-2">
              <Switch
                id="edit-overdraftAllowed"
                checked={formData.overdraftAllowed}
                onCheckedChange={(checked: boolean) => setFormData({ ...formData, overdraftAllowed: checked })}
              />
              <Label htmlFor="edit-overdraftAllowed">Allow Overdraft</Label>
            </div>
            {formData.overdraftAllowed && (
              <div>
                <Label htmlFor="edit-overdraftLimit">Overdraft Limit</Label>
                <Input
                  id="edit-overdraftLimit"
                  type="number"
                  value={formData.overdraftLimit}
                  onChange={(e) => setFormData({ ...formData, overdraftLimit: parseInt(e.target.value) })}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingAccountType(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>Update Account Type</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}