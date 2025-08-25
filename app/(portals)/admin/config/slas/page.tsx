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
import { Pencil, Plus, Trash2, Clock, AlertTriangle } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

interface SLAConfiguration {
  id: string;
  name: string;
  process: 'KYC_REVIEW' | 'ACCOUNT_ACTIVATION' | 'TRANSACTION_APPROVAL' | 'DEPOSIT_PROCESSING' | 'COMPLIANCE_CHECK';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  targetTime: number; // in hours
  warningTime: number; // in hours
  escalationTime: number; // in hours
  escalationRole: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

const mockSLAs: SLAConfiguration[] = [
  {
    id: 'sla-001',
    name: 'KYC Application Review',
    process: 'KYC_REVIEW',
    priority: 'HIGH',
    targetTime: 24,
    warningTime: 18,
    escalationTime: 48,
    escalationRole: 'BRANCH_MANAGER',
    description: 'Standard KYC application review process',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'sla-002',
    name: 'Account Activation',
    process: 'ACCOUNT_ACTIVATION',
    priority: 'MEDIUM',
    targetTime: 4,
    warningTime: 3,
    escalationTime: 8,
    escalationRole: 'ADMIN',
    description: 'Account activation after KYC approval',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'sla-003',
    name: 'High-Value Transaction Approval',
    process: 'TRANSACTION_APPROVAL',
    priority: 'CRITICAL',
    targetTime: 1,
    warningTime: 0.5,
    escalationTime: 2,
    escalationRole: 'BRANCH_MANAGER',
    description: 'Approval for transactions above threshold',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'sla-004',
    name: 'Deposit Processing',
    process: 'DEPOSIT_PROCESSING',
    priority: 'MEDIUM',
    targetTime: 2,
    warningTime: 1.5,
    escalationTime: 4,
    escalationRole: 'BRANCH_MANAGER',
    description: 'Processing of customer deposits',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'sla-005',
    name: 'Compliance Review',
    process: 'COMPLIANCE_CHECK',
    priority: 'HIGH',
    targetTime: 12,
    warningTime: 8,
    escalationTime: 24,
    escalationRole: 'ADMIN',
    description: 'Compliance and AML checks',
    status: 'INACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
];

export default function SLAsPage() {
  const [slas, setSLAs] = useState<SLAConfiguration[]>(mockSLAs);
  const [searchTerm, setSearchTerm] = useState('');
  const [processFilter, setProcessFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingSLA, setEditingSLA] = useState<SLAConfiguration | null>(null);
  const [formData, setFormData] = useState<Partial<SLAConfiguration>>({
    name: '',
    process: 'KYC_REVIEW',
    priority: 'MEDIUM',
    targetTime: 24,
    warningTime: 18,
    escalationTime: 48,
    escalationRole: 'BRANCH_MANAGER',
    description: '',
    status: 'ACTIVE',
  });

  const filteredSLAs = slas.filter(sla => {
    const matchesSearch = sla.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sla.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProcess = processFilter === 'all' || sla.process === processFilter;
    const matchesPriority = priorityFilter === 'all' || sla.priority === priorityFilter;
    const matchesStatus = statusFilter === 'all' || sla.status === statusFilter;
    return matchesSearch && matchesProcess && matchesPriority && matchesStatus;
  });

  const handleCreate = () => {
    const newSLA: SLAConfiguration = {
      ...formData as SLAConfiguration,
      id: `sla-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSLAs([...slas, newSLA]);
    setIsCreateDialogOpen(false);
    resetForm();
  };

  const handleEdit = (sla: SLAConfiguration) => {
    setEditingSLA(sla);
    setFormData(sla);
  };

  const handleUpdate = () => {
    if (!editingSLA) return;
    
    const updatedSLAs = slas.map(sla => 
      sla.id === editingSLA.id 
        ? { ...formData as SLAConfiguration, id: editingSLA.id, updatedAt: new Date().toISOString() }
        : sla
    );
    setSLAs(updatedSLAs);
    setEditingSLA(null);
    resetForm();
  };

  const handleDelete = (id: string) => {
    setSLAs(slas.filter(sla => sla.id !== id));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      process: 'KYC_REVIEW',
      priority: 'MEDIUM',
      targetTime: 24,
      warningTime: 18,
      escalationTime: 48,
      escalationRole: 'BRANCH_MANAGER',
      description: '',
      status: 'ACTIVE',
    });
  };

  const getStatusColor = (status: string) => {
    return status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'bg-gray-100 text-gray-800';
      case 'MEDIUM': return 'bg-blue-100 text-blue-800';
      case 'HIGH': return 'bg-yellow-100 text-yellow-800';
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProcessColor = (process: string) => {
    switch (process) {
      case 'KYC_REVIEW': return 'bg-purple-100 text-purple-800';
      case 'ACCOUNT_ACTIVATION': return 'bg-green-100 text-green-800';
      case 'TRANSACTION_APPROVAL': return 'bg-blue-100 text-blue-800';
      case 'DEPOSIT_PROCESSING': return 'bg-yellow-100 text-yellow-800';
      case 'COMPLIANCE_CHECK': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (hours: number) => {
    if (hours < 1) {
      return `${hours * 60} min`;
    } else if (hours < 24) {
      return `${hours} hr${hours !== 1 ? 's' : ''}`;
    } else {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return `${days}d${remainingHours > 0 ? ` ${remainingHours}h` : ''}`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SLA Configuration</h1>
          <p className="text-muted-foreground">Manage service level agreements and escalation policies</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create SLA
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New SLA Configuration</DialogTitle>
              <DialogDescription>
                Define service level agreements with target times and escalation policies.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="name">SLA Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., KYC Application Review"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the process and SLA requirements"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="process">Process Type</Label>
                  <Select value={formData.process} onValueChange={(value: 'KYC_REVIEW' | 'ACCOUNT_ACTIVATION' | 'TRANSACTION_APPROVAL' | 'DEPOSIT_PROCESSING' | 'COMPLIANCE_CHECK') => setFormData({ ...formData, process: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KYC_REVIEW">KYC Review</SelectItem>
                      <SelectItem value="ACCOUNT_ACTIVATION">Account Activation</SelectItem>
                      <SelectItem value="TRANSACTION_APPROVAL">Transaction Approval</SelectItem>
                      <SelectItem value="DEPOSIT_PROCESSING">Deposit Processing</SelectItem>
                      <SelectItem value="COMPLIANCE_CHECK">Compliance Check</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="priority">Priority Level</Label>
                  <Select value={formData.priority} onValueChange={(value: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') => setFormData({ ...formData, priority: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="CRITICAL">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="targetTime">Target Time (hours)</Label>
                  <Input
                    id="targetTime"
                    type="number"
                    step="0.5"
                    value={formData.targetTime}
                    onChange={(e) => setFormData({ ...formData, targetTime: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="warningTime">Warning Time (hours)</Label>
                  <Input
                    id="warningTime"
                    type="number"
                    step="0.5"
                    value={formData.warningTime}
                    onChange={(e) => setFormData({ ...formData, warningTime: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="escalationTime">Escalation Time (hours)</Label>
                  <Input
                    id="escalationTime"
                    type="number"
                    step="0.5"
                    value={formData.escalationTime}
                    onChange={(e) => setFormData({ ...formData, escalationTime: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="escalationRole">Escalation Role</Label>
                  <Select value={formData.escalationRole} onValueChange={(value) => setFormData({ ...formData, escalationRole: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRANCH_MANAGER">Branch Manager</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                      <SelectItem value="KYC_OFFICER">KYC Officer</SelectItem>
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
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate}>Create SLA</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active SLAs</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{slas.filter(s => s.status === 'ACTIVE').length}</div>
            <p className="text-xs text-muted-foreground">Currently monitored</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical SLAs</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {slas.filter(s => s.priority === 'CRITICAL' && s.status === 'ACTIVE').length}
            </div>
            <p className="text-xs text-muted-foreground">High priority processes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Target Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(slas.reduce((acc, sla) => acc + sla.targetTime, 0) / slas.length)}h
            </div>
            <p className="text-xs text-muted-foreground">Across all processes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Processes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{slas.length}</div>
            <p className="text-xs text-muted-foreground">Configured SLAs</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>SLA Configurations</CardTitle>
          <CardDescription>
            Manage service level agreements and escalation policies for different processes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search SLAs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={processFilter} onValueChange={setProcessFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Processes</SelectItem>
                <SelectItem value="KYC_REVIEW">KYC Review</SelectItem>
                <SelectItem value="ACCOUNT_ACTIVATION">Account Activation</SelectItem>
                <SelectItem value="TRANSACTION_APPROVAL">Transaction Approval</SelectItem>
                <SelectItem value="DEPOSIT_PROCESSING">Deposit Processing</SelectItem>
                <SelectItem value="COMPLIANCE_CHECK">Compliance Check</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="CRITICAL">Critical</SelectItem>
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
                <TableHead>Process</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Timings</TableHead>
                <TableHead>Escalation</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSLAs.map((sla) => (
                <TableRow key={sla.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{sla.name}</div>
                      <div className="text-sm text-gray-500">{sla.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getProcessColor(sla.process)}>
                      {sla.process.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getPriorityColor(sla.priority)}>
                      {sla.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm space-y-1">
                      <div>Target: <span className="font-medium">{formatTime(sla.targetTime)}</span></div>
                      <div>Warning: <span className="text-yellow-600">{formatTime(sla.warningTime)}</span></div>
                      <div>Escalation: <span className="text-red-600">{formatTime(sla.escalationTime)}</span></div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <span className="font-medium">{sla.escalationRole.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(sla.status)}>
                      {sla.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(sla)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(sla.id)}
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
      <Dialog open={!!editingSLA} onOpenChange={() => setEditingSLA(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit SLA Configuration</DialogTitle>
            <DialogDescription>
              Update SLA timings and escalation policies.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="edit-name">SLA Name</Label>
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
                <Label htmlFor="edit-process">Process Type</Label>
                <Select value={formData.process} onValueChange={(value: 'KYC_REVIEW' | 'ACCOUNT_ACTIVATION' | 'TRANSACTION_APPROVAL' | 'DEPOSIT_PROCESSING' | 'COMPLIANCE_CHECK') => setFormData({ ...formData, process: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KYC_REVIEW">KYC Review</SelectItem>
                    <SelectItem value="ACCOUNT_ACTIVATION">Account Activation</SelectItem>
                    <SelectItem value="TRANSACTION_APPROVAL">Transaction Approval</SelectItem>
                    <SelectItem value="DEPOSIT_PROCESSING">Deposit Processing</SelectItem>
                    <SelectItem value="COMPLIANCE_CHECK">Compliance Check</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-priority">Priority Level</Label>
                <Select value={formData.priority} onValueChange={(value: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="CRITICAL">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-targetTime">Target Time (hours)</Label>
                <Input
                  id="edit-targetTime"
                  type="number"
                  step="0.5"
                  value={formData.targetTime}
                  onChange={(e) => setFormData({ ...formData, targetTime: parseFloat(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="edit-warningTime">Warning Time (hours)</Label>
                <Input
                  id="edit-warningTime"
                  type="number"
                  step="0.5"
                  value={formData.warningTime}
                  onChange={(e) => setFormData({ ...formData, warningTime: parseFloat(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="edit-escalationTime">Escalation Time (hours)</Label>
                <Input
                  id="edit-escalationTime"
                  type="number"
                  step="0.5"
                  value={formData.escalationTime}
                  onChange={(e) => setFormData({ ...formData, escalationTime: parseFloat(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-escalationRole">Escalation Role</Label>
                <Select value={formData.escalationRole} onValueChange={(value) => setFormData({ ...formData, escalationRole: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BRANCH_MANAGER">Branch Manager</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="KYC_OFFICER">KYC Officer</SelectItem>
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingSLA(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>Update SLA</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}