'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  const [selectedApplication, setSelectedApplication] = useState<KYCApplication | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [decision, setDecision] = useState('');
  const [comments, setComments] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleReview = (application: KYCApplication) => {
    setSelectedApplication(application);
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = () => {
    console.log('Submitting review:', {
      applicationId: selectedApplication?.id,
      decision,
      comments,
    });
    setReviewDialogOpen(false);
    setDecision('');
    setComments('');
    setSelectedApplication(null);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  const filteredApplications = useMemo(() => {
    return mockApplications.filter(app => {
      const matchesSearch = app.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           app.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      const matchesRisk = riskFilter === 'all' || app.riskLevel === riskFilter;
      return matchesSearch && matchesStatus && matchesRisk;
    });
  }, [searchTerm, statusFilter, riskFilter]);

  const stats = useMemo(() => {
    const pending = mockApplications.filter(app => app.status === 'pending').length;
    const approved = mockApplications.filter(app => app.status === 'approved').length;
    const rejected = mockApplications.filter(app => app.status === 'rejected').length;
    const highRisk = mockApplications.filter(app => app.riskLevel === 'high').length;
    return { pending, approved, rejected, highRisk };
  }, []);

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
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              KYC Management Portal
            </h1>
            <p className="text-lg text-muted-foreground">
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

        {/* Enhanced Applications Table */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-xl">KYC Applications</CardTitle>
                <CardDescription>
                  Showing {filteredApplications.length} of {mockApplications.length} applications
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-sm">
                {filteredApplications.length} Results
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold">Application ID</TableHead>
                    <TableHead className="font-semibold">Customer</TableHead>
                    <TableHead className="font-semibold">Account Type</TableHead>
                    <TableHead className="font-semibold">Risk Level</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Submitted</TableHead>
                    <TableHead className="font-semibold text-center">Actions</TableHead>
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
                      const StatusIcon = statusIcons[application.status];
                      return (
                        <TableRow key={application.id} className="hover:bg-muted/50 transition-colors">
                          <TableCell className="font-mono font-medium text-blue-600 dark:text-blue-400">
                            {application.id}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                {application.customerName.split(' ').map(n => n[0]).join('')}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium">{application.customerName}</span>
                                <span className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Mail className="h-3 w-3" />
                                  {application.email}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize font-medium">
                              {application.accountType}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={`${riskColors[application.riskLevel]} font-medium`}>
                              {application.riskLevel.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <StatusIcon className="h-4 w-4" />
                              <Badge className={`${statusColors[application.status]} font-medium`}>
                                {application.status.toUpperCase()}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {formatDate(application.submittedAt)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleReview(application)}
                              className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition-colors"
                            >
                              <Eye className="h-4 w-4 mr-2" />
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
                    <Label>Full Name</Label>
                    <div className="text-sm font-medium">
                      {selectedApplication.customerName}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {selectedApplication.email}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      {selectedApplication.phone}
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
                    {selectedApplication.documents.map((doc: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span className="text-sm font-medium">{doc}</span>
                        </div>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>
                      </div>
                    ))}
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