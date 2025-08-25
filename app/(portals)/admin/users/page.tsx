'use client';

import { useState } from 'react';
import {
  Users,
  Plus,
  Edit,
  Shield,
  Eye,
  Search,
  Filter,
  MoreHorizontal,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Calendar,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

import { ROLES, Role } from '@/types';

// Mock user data
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  roles: Role[];
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  lastLogin?: string;
  createdAt: string;
  branch?: string;
}

const mockUsers: User[] = [
  {
    id: 'user-001',
    email: 'admin@bank.com',
    firstName: 'System',
    lastName: 'Administrator',
    phone: '+251911234567',
    roles: [ROLES.ADMIN],
    status: 'ACTIVE',
    lastLogin: '2024-01-15T14:30:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    branch: 'Head Office',
  },
  {
    id: 'user-002',
    email: 'manager@bank.com',
    firstName: 'John',
    lastName: 'Manager',
    phone: '+251911234568',
    roles: [ROLES.BRANCH_MANAGER],
    status: 'ACTIVE',
    lastLogin: '2024-01-15T13:45:00Z',
    createdAt: '2024-01-02T00:00:00Z',
    branch: 'Main Branch',
  },
  {
    id: 'user-003',
    email: 'kyc.officer@bank.com',
    firstName: 'Jane',
    lastName: 'Smith',
    phone: '+251911234569',
    roles: [ROLES.KYC_OFFICER],
    status: 'ACTIVE',
    lastLogin: '2024-01-15T12:15:00Z',
    createdAt: '2024-01-03T00:00:00Z',
    branch: 'Main Branch',
  },
  {
    id: 'user-004',
    email: 'teller@bank.com',
    firstName: 'Mike',
    lastName: 'Johnson',
    phone: '+251911234570',
    roles: [ROLES.TELLER],
    status: 'ACTIVE',
    lastLogin: '2024-01-15T11:30:00Z',
    createdAt: '2024-01-04T00:00:00Z',
    branch: 'Main Branch',
  },
  {
    id: 'user-005',
    email: 'compliance@bank.com',
    firstName: 'Sarah',
    lastName: 'Wilson',
    phone: '+251911234571',
    roles: [ROLES.KYC_OFFICER, ROLES.ADMIN],
    status: 'ACTIVE',
    lastLogin: '2024-01-15T10:45:00Z',
    createdAt: '2024-01-05T00:00:00Z',
    branch: 'Head Office',
  },
  {
    id: 'user-006',
    email: 'inactive.user@bank.com',
    firstName: 'Inactive',
    lastName: 'User',
    roles: [ROLES.TELLER],
    status: 'INACTIVE',
    createdAt: '2024-01-06T00:00:00Z',
    branch: 'Branch 2',
  },
];

function UserRoleDialog({ 
  user, 
  onSave 
}: { 
  user: User;
  onSave: (userId: string, roles: Role[]) => void;
}) {
  const [selectedRoles, setSelectedRoles] = useState<Role[]>(user.roles);
  const [isOpen, setIsOpen] = useState(false);

  const handleRoleChange = (role: Role, checked: boolean) => {
    if (checked) {
      setSelectedRoles(prev => [...prev, role]);
    } else {
      setSelectedRoles(prev => prev.filter(r => r !== role));
    }
  };

  const handleSave = () => {
    onSave(user.id, selectedRoles);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Shield className="h-3 w-3 mr-1" />
          Manage Roles
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage User Roles</DialogTitle>
          <DialogDescription>
            Update roles for {user.firstName} {user.lastName} ({user.email})
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* User Info */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">{user.firstName} {user.lastName}</p>
                <p className="text-sm text-gray-600">{user.email}</p>
                <p className="text-xs text-gray-500">{user.branch}</p>
              </div>
            </div>
          </div>
          
          {/* Role Selection */}
          <div>
            <Label className="text-base font-medium">Available Roles</Label>
            <div className="mt-3 space-y-3">
              {Object.values(ROLES).map((role) => {
              const isChecked = selectedRoles.includes(role);
              return (
                <div key={role} className="flex items-center space-x-3">
                  <Checkbox
                    id={role}
                    checked={isChecked}
                    onCheckedChange={(checked: boolean) => handleRoleChange(role, checked)}
                  />
                  <Label htmlFor={role} className="flex-1 cursor-pointer">
                    <div>
                      <p className="font-medium">{role.replace('_', ' ')}</p>
                      <p className="text-sm text-gray-600">
                        {role === ROLES.ADMIN && 'Full system access and configuration management'}
                        {role === ROLES.BRANCH_MANAGER && 'Account activation and branch oversight'}
                        {role === ROLES.KYC_OFFICER && 'KYC application review and approval'}
                        {role === ROLES.TELLER && 'Transaction processing and customer service'}
                        {role === ROLES.CUSTOMER && 'Basic account access and transactions'}
                      </p>
                    </div>
                  </Label>
                </div>
              );
            })}
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CreateUserDialog({ 
  onSave 
}: { 
  onSave: (userData: Partial<User>) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    branch: '',
    roles: [] as Role[],
  });

  const handleRoleChange = (role: Role, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({ ...prev, roles: [...prev.roles, role] }));
    } else {
      setFormData(prev => ({ ...prev, roles: prev.roles.filter(r => r !== role) }));
    }
  };

  const handleSave = () => {
    onSave({
      ...formData,
      status: 'ACTIVE' as const,
      createdAt: new Date().toISOString(),
    });
    setIsOpen(false);
    setFormData({
      email: '',
      firstName: '',
      lastName: '',
      phone: '',
      branch: '',
      roles: [],
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New User</DialogTitle>
          <DialogDescription>
            Add a new user to the system and assign appropriate roles.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setFormData(prev => ({ ...prev, firstName: e.target.value }))
                }
                placeholder="Enter first name"
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setFormData(prev => ({ ...prev, lastName: e.target.value }))
                }
                placeholder="Enter last name"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setFormData(prev => ({ ...prev, email: e.target.value }))
              }
              placeholder="user@bank.com"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setFormData(prev => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+251911234567"
              />
            </div>
            <div>
              <Label htmlFor="branch">Branch</Label>
              <Select onValueChange={(value) => setFormData(prev => ({ ...prev, branch: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Head Office">Head Office</SelectItem>
                  <SelectItem value="Main Branch">Main Branch</SelectItem>
                  <SelectItem value="Branch 2">Branch 2</SelectItem>
                  <SelectItem value="Branch 3">Branch 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Separator />
          
          {/* Role Assignment */}
          <div>
            <Label className="text-base font-medium">Assign Roles</Label>
            <div className="mt-3 space-y-3">
              {Object.values(ROLES).map((role) => {
              const isChecked = formData.roles.includes(role);
              return (
                <div key={role} className="flex items-center space-x-3">
                  <Checkbox
                    id={`new-${role}`}
                    checked={isChecked}
                    onCheckedChange={(checked: boolean) => handleRoleChange(role, checked)}
                  />
                  <Label htmlFor={`new-${role}`} className="flex-1 cursor-pointer">
                    <div>
                      <p className="font-medium">{role.replace('_', ' ')}</p>
                      <p className="text-sm text-gray-600">
                        {role === ROLES.ADMIN && 'Full system access and configuration management'}
                        {role === ROLES.BRANCH_MANAGER && 'Account activation and branch oversight'}
                        {role === ROLES.KYC_OFFICER && 'KYC application review and approval'}
                        {role === ROLES.TELLER && 'Transaction processing and customer service'}
                        {role === ROLES.CUSTOMER && 'Basic account access and transactions'}
                      </p>
                    </div>
                  </Label>
                </div>
              );
            })}
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!formData.email || !formData.firstName || !formData.lastName || formData.roles.length === 0}
          >
            Create User
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UserRow({ 
  user, 
  onUpdateRoles, 
  onUpdateStatus 
}: { 
  user: User;
  onUpdateRoles: (userId: string, roles: Role[]) => void;
  onUpdateStatus: (userId: string, status: User['status']) => void;
}) {
  const getStatusColor = (status: User['status']) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'INACTIVE': return 'bg-gray-100 text-gray-800';
      case 'SUSPENDED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: Role) => {
    switch (role) {
      case ROLES.ADMIN: return 'bg-purple-100 text-purple-800';
      case ROLES.BRANCH_MANAGER: return 'bg-blue-100 text-blue-800';
      case ROLES.KYC_OFFICER: return 'bg-green-100 text-green-800';
      case ROLES.TELLER: return 'bg-yellow-100 text-yellow-800';
      case ROLES.CUSTOMER: return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <Users className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium">{user.firstName} {user.lastName}</p>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span className="flex items-center space-x-1">
                <Mail className="h-3 w-3" />
                <span>{user.email}</span>
              </span>
              {user.phone && (
                <span className="flex items-center space-x-1">
                  <Phone className="h-3 w-3" />
                  <span>{user.phone}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {user.roles.map((role) => (
            <Badge key={role} className={getRoleColor(role)}>
              {role.replace('_', ' ')}
            </Badge>
          ))}
        </div>
      </TableCell>
      <TableCell>
        <div>
          <Badge className={getStatusColor(user.status)}>
            {user.status}
          </Badge>
          <p className="text-xs text-gray-500 mt-1">{user.branch}</p>
        </div>
      </TableCell>
      <TableCell>
        <div className="text-sm text-gray-600">
          {user.lastLogin ? (
            <div className="flex items-center space-x-1">
              <Calendar className="h-3 w-3" />
              <span>{new Date(user.lastLogin).toLocaleDateString()}</span>
            </div>
          ) : (
            <span className="text-gray-400">Never</span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline">
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          <UserRoleDialog user={user} onSave={onUpdateRoles} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onUpdateStatus(user.id, 'ACTIVE')}>
                <UserCheck className="h-3 w-3 mr-2" />
                Activate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onUpdateStatus(user.id, 'SUSPENDED')}>
                <UserX className="h-3 w-3 mr-2" />
                Suspend
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onUpdateStatus(user.id, 'INACTIVE')}>
                <UserX className="h-3 w-3 mr-2" />
                Deactivate
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const handleUpdateRoles = (userId: string, roles: Role[]) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, roles } : user
    ));
    console.log(`Updated roles for user ${userId}:`, roles);
    // Here you would make the API call: POST /users/:id/roles
  };

  const handleUpdateStatus = (userId: string, status: User['status']) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, status } : user
    ));
    console.log(`Updated status for user ${userId}:`, status);
    // Here you would make the API call: POST /users/:id/status
  };

  const handleCreateUser = (userData: Partial<User>) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      ...userData as User,
    };
    setUsers(prev => [newUser, ...prev]);
    console.log('Created new user:', newUser);
    // Here you would make the API call: POST /users
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.roles.includes(roleFilter as Role);
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const userStats = {
    total: users.length,
    active: users.filter(u => u.status === 'ACTIVE').length,
    inactive: users.filter(u => u.status === 'INACTIVE').length,
    suspended: users.filter(u => u.status === 'SUSPENDED').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">
            Manage user accounts, roles, and permissions
          </p>
        </div>
        <CreateUserDialog onSave={handleCreateUser} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{userStats.total}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">{userStats.active}</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Inactive</p>
                <p className="text-2xl font-bold text-gray-600">{userStats.inactive}</p>
              </div>
              <UserX className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Suspended</p>
                <p className="text-2xl font-bold text-red-600">{userStats.suspended}</p>
              </div>
              <Shield className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {Object.values(ROLES).map(role => (
                    <SelectItem key={role} value={role}>
                      {role.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="SUSPENDED">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Users</span>
            <Badge variant="outline">
              {filteredUsers.length} users
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Status & Branch</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No users found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      onUpdateRoles={handleUpdateRoles}
                      onUpdateStatus={handleUpdateStatus}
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