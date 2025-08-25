'use client';

import { useState } from 'react';
import {
  Users,
  Shield,
  Settings,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Plus,
  Edit,
  Database,
  FileText,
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
import { Separator } from '@/components/ui/separator';

// Mock data for admin KPIs
const mockAdminKpis = {
  totalUsers: 1247,
  activeAccounts: 892,
  pendingSlaEscalations: 5,
  systemAlerts: 3,
  configChangesToday: 12,
  auditEvents: 156,
};

// Mock data for recent system activities
const mockRecentActivities = [
  {
    id: '1',
    type: 'CONFIG_CHANGE',
    description: 'Updated daily withdrawal limit for Savings accounts',
    user: 'admin@bank.com',
    timestamp: '2024-01-15T14:30:00Z',
    severity: 'INFO',
  },
  {
    id: '2',
    type: 'ACCOUNT_SUSPENDED',
    description: 'Account VA-2024-045 suspended due to suspicious activity',
    user: 'compliance@bank.com',
    timestamp: '2024-01-15T13:45:00Z',
    severity: 'WARNING',
  },
  {
    id: '3',
    type: 'SLA_ESCALATION',
    description: 'KYC application APP-2024-123 escalated to manager',
    user: 'system',
    timestamp: '2024-01-15T12:15:00Z',
    severity: 'HIGH',
  },
  {
    id: '4',
    type: 'USER_ROLE_CHANGE',
    description: 'Added KYC Officer role to user jane.doe@bank.com',
    user: 'admin@bank.com',
    timestamp: '2024-01-15T11:30:00Z',
    severity: 'INFO',
  },
  {
    id: '5',
    type: 'SYSTEM_ALERT',
    description: 'High transaction volume detected in last hour',
    user: 'system',
    timestamp: '2024-01-15T10:45:00Z',
    severity: 'WARNING',
  },
];

// Mock data for pending escalations
const mockPendingEscalations = [
  {
    id: 'ESC-001',
    type: 'KYC_REVIEW',
    title: 'KYC Application Review Overdue',
    description: 'Application APP-2024-123 has exceeded SLA deadline',
    assignedTo: 'kyc.officer@bank.com',
    priority: 'HIGH',
    dueDate: '2024-01-14T16:00:00Z',
    escalatedAt: '2024-01-15T08:00:00Z',
  },
  {
    id: 'ESC-002',
    type: 'ACCOUNT_ACTIVATION',
    title: 'Account Activation Delayed',
    description: 'Draft account VA-2024-067 pending activation for 48+ hours',
    assignedTo: 'branch.manager@bank.com',
    priority: 'MEDIUM',
    dueDate: '2024-01-13T14:00:00Z',
    escalatedAt: '2024-01-15T09:30:00Z',
  },
];

function KpiCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  color = 'text-blue-600',
  onClick 
}: {
  title: string;
  value: string | number;
  icon: any;
  trend?: string;
  color?: string;
  onClick?: () => void;
}) {
  return (
    <Card className={onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${color === 'text-blue-600' ? 'text-muted-foreground' : color}`} />
      </CardHeader>
      <CardContent onClick={onClick}>
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <p className="text-xs text-muted-foreground">{trend}</p>
        )}
      </CardContent>
    </Card>
  );
}

function ActivityRow({ activity }: { activity: typeof mockRecentActivities[0] }) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'INFO': return 'bg-blue-100 text-blue-800';
      case 'WARNING': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'CONFIG_CHANGE': return <Settings className="h-4 w-4" />;
      case 'ACCOUNT_SUSPENDED': return <Shield className="h-4 w-4" />;
      case 'SLA_ESCALATION': return <AlertTriangle className="h-4 w-4" />;
      case 'USER_ROLE_CHANGE': return <Users className="h-4 w-4" />;
      case 'SYSTEM_ALERT': return <AlertTriangle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gray-100 rounded-lg">
            {getTypeIcon(activity.type)}
          </div>
          <div>
            <p className="font-medium text-sm">{activity.description}</p>
            <p className="text-xs text-muted-foreground">by {activity.user}</p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge className={getSeverityColor(activity.severity)}>
          {activity.severity}
        </Badge>
      </TableCell>
      <TableCell>
        <p className="text-sm text-muted-foreground">
          {new Date(activity.timestamp).toLocaleString()}
        </p>
      </TableCell>
      <TableCell>
        <Button size="sm" variant="outline">
          <Eye className="h-3 w-3 mr-1" />
          View
        </Button>
      </TableCell>
    </TableRow>
  );
}

function EscalationRow({ escalation }: { escalation: typeof mockPendingEscalations[0] }) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const hoursOverdue = Math.ceil(
    (new Date().getTime() - new Date(escalation.dueDate).getTime()) / (1000 * 60 * 60)
  );

  return (
    <TableRow>
      <TableCell>
        <div>
          <p className="font-medium">{escalation.title}</p>
          <p className="text-sm text-gray-600">{escalation.description}</p>
        </div>
      </TableCell>
      <TableCell>
        <Badge className={getPriorityColor(escalation.priority)}>
          {escalation.priority}
        </Badge>
      </TableCell>
      <TableCell>
        <div>
          <p className="text-sm">{escalation.assignedTo}</p>
          <p className="text-xs text-red-600 font-medium">
            {hoursOverdue}h overdue
          </p>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex space-x-2">
          <Button size="sm" variant="outline">
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          <Button size="sm">
            <Edit className="h-3 w-3 mr-1" />
            Reassign
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function AdminDashboardPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredActivities = mockRecentActivities.filter(activity =>
    activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activity.user.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            System overview, configuration management, and administrative controls
          </p>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          Live Updates
        </Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Users"
          value={mockAdminKpis.totalUsers}
          icon={Users}
          trend="+12 this week"
          color="text-blue-600"
          onClick={() => window.location.href = '/portals/admin/users'}
        />
        <KpiCard
          title="Active Accounts"
          value={mockAdminKpis.activeAccounts}
          icon={Database}
          trend="+8 today"
          color="text-green-600"
        />
        <KpiCard
          title="SLA Escalations"
          value={mockAdminKpis.pendingSlaEscalations}
          icon={AlertTriangle}
          trend="Require attention"
          color="text-red-600"
        />
        <KpiCard
          title="System Alerts"
          value={mockAdminKpis.systemAlerts}
          icon={Shield}
          trend="Active monitoring"
          color="text-yellow-600"
        />
        <KpiCard
          title="Config Changes"
          value={mockAdminKpis.configChangesToday}
          icon={Settings}
          trend="Today"
          color="text-purple-600"
        />
        <KpiCard
          title="Audit Events"
          value={mockAdminKpis.auditEvents}
          icon={FileText}
          trend="Last 24h"
          color="text-indigo-600"
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button 
              className="h-20 flex-col space-y-2" 
              variant="outline"
              onClick={() => window.location.href = '/portals/admin/config/account-types'}
            >
              <Settings className="h-6 w-6" />
              <span>Account Types</span>
            </Button>
            <Button 
              className="h-20 flex-col space-y-2" 
              variant="outline"
              onClick={() => window.location.href = '/portals/admin/config/limits'}
            >
              <Shield className="h-6 w-6" />
              <span>Limits & Rules</span>
            </Button>
            <Button 
              className="h-20 flex-col space-y-2" 
              variant="outline"
              onClick={() => window.location.href = '/portals/admin/config/slas'}
            >
              <Clock className="h-6 w-6" />
              <span>SLA Management</span>
            </Button>
            <Button 
              className="h-20 flex-col space-y-2" 
              variant="outline"
              onClick={() => window.location.href = '/portals/admin/users'}
            >
              <Users className="h-6 w-6" />
              <span>User Management</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pending Escalations */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Pending Escalations</span>
              <Badge variant="destructive">
                {mockPendingEscalations.length} urgent
              </Badge>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Issue</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockPendingEscalations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      No pending escalations
                    </TableCell>
                  </TableRow>
                ) : (
                  mockPendingEscalations.map((escalation) => (
                    <EscalationRow
                      key={escalation.id}
                      escalation={escalation}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Recent System Activities */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Recent System Activities</span>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-6">
            <Input
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Activity</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      No activities found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredActivities.map((activity) => (
                    <ActivityRow
                      key={activity.id}
                      activity={activity}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">API Health</p>
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-600">Operational</span>
                </div>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Database</p>
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-600">Connected</span>
                </div>
              </div>
              <Database className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">CBS Bridge</p>
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm font-medium text-yellow-600">Maintenance</span>
                </div>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}