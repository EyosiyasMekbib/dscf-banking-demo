'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useKYCApplicationsWithAccounts, useAccountStatusHelpers } from '@/hooks/useAccountStatus';
import { AccountWithStatus } from '@/lib/mocks/accountStatusService';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  Search,
  Filter,
  Download,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Users,
} from 'lucide-react';

type ApplicationStatus = 'pending' | 'approved' | 'rejected';
type RiskLevel = 'low' | 'medium' | 'high';
type AccountType = 'savings' | 'checking' | 'business';

interface KYCApplication {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  status: ApplicationStatus;
  submittedAt: string;
  accountType: AccountType;
  riskLevel: RiskLevel;
  documents: string[];
}

// Mock data for KYC applications
const mockApplications: KYCApplication[] = [
  {
    id: 'KYC-001',
    customerName: 'John Doe',
    email: 'john.doe@email.com',
    phone: '+1234567890',
    status: 'pending',
    submittedAt: '2024-01-15T10:30:00Z',
    accountType: 'savings',
    riskLevel: 'low',
    documents: ['ID Card', 'Proof of Address', 'Income Statement'],
  },
  {
    id: 'KYC-002',
    customerName: 'Jane Smith',
    email: 'jane.smith@email.com',
    phone: '+1234567891',
    status: 'approved',
    submittedAt: '2024-01-14T14:20:00Z',
    accountType: 'checking',
    riskLevel: 'low',
    documents: ['Passport', 'Utility Bill', 'Bank Statement'],
  },
  {
    id: 'KYC-003',
    customerName: 'Bob Johnson',
    email: 'bob.johnson@email.com',
    phone: '+1234567892',
    status: 'rejected',
    submittedAt: '2024-01-13T09:15:00Z',
    accountType: 'business',
    riskLevel: 'high',
    documents: ['Business License', 'Tax Returns', 'Bank Statements'],
  },
];

const statusColors: Record<ApplicationStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const statusIcons: Record<ApplicationStatus, React.ComponentType<{ className?: string }>> = {
  pending: Clock,
  approved: CheckCircle,
  rejected: XCircle,
};

const riskColors: Record<RiskLevel, string> = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
};

export default function KYCPortal() {
  // Mock user ID - in real app, get from auth context
  const userId = 'user-123';
  
  // Use the new hooks for account status integration
  const { applications, loading, error, updateApplicationStatus, refreshApplications } = useKYCApplicationsWithAccounts();
  const { getStatusColor, getStatusLabel } = useAccountStatusHelpers();
  
  const [selectedApplication, setSelectedApplication] = useState<AccountWithStatus | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [decision, setDecision] = useState('');
  const [comments, setComments] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleReview = (application: AccountWithStatus) => {
    setSelectedApplication(application);
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedApplication) return;
    
    try {
      const status = decision === 'approve' ? 'APPROVED' : decision === 'reject' ? 'REJECTED' : 'UNDER_REVIEW';
      await updateApplicationStatus(
        selectedApplication.id,
        status,
        userId,
        comments
      );
      
      setReviewDialogOpen(false);
      setDecision('');
      setComments('');
      setSelectedApplication(null);
      
      // Refresh the applications list
      refreshApplications();
    } catch (error) {
      console.error('Failed to update application status:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshApplications();
    } catch (error) {
      console.error('Failed to refresh applications:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      const matchesSearch = app.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           app.applicationId?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'pending' && (app.onboardingStatus === 'KYC_PENDING' || app.onboardingStatus === 'KYC_UNDER_REVIEW')) ||
        (statusFilter === 'approved' && app.onboardingStatus === 'KYC_APPROVED') ||
        (statusFilter === 'rejected' && app.onboardingStatus === 'KYC_REJECTED');
      const matchesRisk = riskFilter === 'all'; // Risk level not available in AccountWithStatus
      return matchesSearch && matchesStatus && matchesRisk;
    });
  }, [applications, searchTerm, statusFilter, riskFilter]);

  const stats = useMemo(() => {
    const pending = applications.filter(app => 
      app.onboardingStatus === 'KYC_PENDING' || app.onboardingStatus === 'KYC_UNDER_REVIEW'
    ).length;
    const approved = applications.filter(app => app.onboardingStatus === 'KYC_APPROVED').length;
    const rejected = applications.filter(app => app.onboardingStatus === 'KYC_REJECTED').length;
    const highRisk = 0; // Risk level not available in AccountWithStatus
    return { pending, approved, rejected, highRisk };
  }, [applications]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900">KYC Management Portal</h1>
            <p className="text-gray-600 mt-1">
              Review and manage customer onboarding applications with advanced filtering and analytics
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Enhanced KPI Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-red-900/5 to-red-900/10 dark:from-red-900/10 dark:to-red-900/15">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800 dark:text-red-300">Pending Reviews</CardTitle>
              <div className="p-2 bg-red-900/10 dark:bg-red-900/20 rounded-full">
                <Clock className="h-4 w-4 text-red-700 dark:text-red-300" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900 dark:text-red-100">{stats.pending}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-green-500" />
                <p className="text-xs text-muted-foreground">+2 from yesterday</p>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-900/5 rounded-full -translate-y-10 translate-x-10" />
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-red-900/5 to-red-900/10 dark:from-red-900/10 dark:to-red-900/15">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800 dark:text-red-300">Approved Today</CardTitle>
              <div className="p-2 bg-red-900/10 dark:bg-red-900/20 rounded-full">
                <CheckCircle className="h-4 w-4 text-red-700 dark:text-red-300" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900 dark:text-red-100">{stats.approved}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-green-500" />
                <p className="text-xs text-muted-foreground">+12% from yesterday</p>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-900/5 rounded-full -translate-y-10 translate-x-10" />
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-red-900/5 to-red-900/10 dark:from-red-900/10 dark:to-red-900/15">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800 dark:text-red-300">Rejected Today</CardTitle>
              <div className="p-2 bg-red-900/10 dark:bg-red-900/20 rounded-full">
                <XCircle className="h-4 w-4 text-red-700 dark:text-red-300" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900 dark:text-red-100">{stats.rejected}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-red-500 rotate-180" />
                <p className="text-xs text-muted-foreground">-5% from yesterday</p>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-900/5 rounded-full -translate-y-10 translate-x-10" />
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-red-900/5 to-red-900/10 dark:from-red-900/10 dark:to-red-900/15">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800 dark:text-red-300">High Risk Cases</CardTitle>
              <div className="p-2 bg-red-900/10 dark:bg-red-900/20 rounded-full">
                <AlertTriangle className="h-4 w-4 text-red-700 dark:text-red-300" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900 dark:text-red-100">{stats.highRisk}</div>
              <div className="flex items-center gap-1 mt-1">
                <Users className="h-3 w-3 text-red-600" />
                <p className="text-xs text-muted-foreground">Requires attention</p>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-900/5 rounded-full -translate-y-10 translate-x-10" />
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Search & Filter Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email, or application ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Select value={statusFilter} onValueChange={(value: ApplicationStatus | 'all') => setStatusFilter(value)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={riskFilter} onValueChange={(value: RiskLevel | 'all') => setRiskFilter(value)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Risk Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risk</SelectItem>
                    <SelectItem value="low">Low Risk</SelectItem>
                    <SelectItem value="medium">Medium Risk</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Applications Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>KYC Applications</span>
                  <Badge variant="outline">
                    {filteredApplications.length} applications
                  </Badge>
                </CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  Review and manage customer onboarding applications
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Application ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Account Type</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Search className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">No applications found matching your criteria</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredApplications.map((application) => {
                      // Map onboarding status to display status
                      const displayStatus = application.onboardingStatus === 'KYC_PENDING' ? 'pending' :
                                          application.onboardingStatus === 'KYC_APPROVED' ? 'approved' :
                                          application.onboardingStatus === 'KYC_REJECTED' ? 'rejected' : 'pending';
                      const StatusIcon = statusIcons[displayStatus as ApplicationStatus];
                      
                      return (
                        <TableRow key={application.id}>
                          <TableCell className="font-medium">
                            {application.applicationId || application.id}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 text-sm font-medium">
                                {application.userId.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-medium">User {application.userId}</div>
                                <div className="text-sm text-gray-600">Account: {application.accountNumber}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {application.accountType}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-gray-100 text-gray-800">
                              N/A
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(application.onboardingStatus)}>
                              {getStatusLabel(application.onboardingStatus)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {formatDate(application.createdAt)}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleReview(application)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Review
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Review Dialog */}
        <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review KYC Application</DialogTitle>
            <DialogDescription>
              Review the customer's application and make a decision
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-6">
              {/* Customer Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Customer Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>User ID</Label>
                    <div className="text-sm font-medium">
                      {selectedApplication.userId}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {selectedApplication.accountNumber}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Application ID</Label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      {selectedApplication.applicationId || 'N/A'}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Account Type</Label>
                    <div className="text-sm font-medium capitalize">
                      {selectedApplication.accountType}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Documents */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Submitted Documents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm font-medium">KYC Documents</span>
                      </div>
                      <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>
                      </div>
                  </div>
                </CardContent>
              </Card>

              {/* Decision Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Review Decision</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="decision">Decision</Label>
                    <Select value={decision} onValueChange={setDecision}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a decision" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approved">Approve</SelectItem>
                        <SelectItem value="rejected">Reject</SelectItem>
                        <SelectItem value="pending">Request More Information</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="comments">Comments</Label>
                    <Textarea
                      id="comments"
                      placeholder="Add your review comments..."
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReviewDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={!decision}
            >
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}