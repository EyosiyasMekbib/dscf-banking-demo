'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Clock,
  AlertTriangle,
  CheckCircle,
  Users,
  FileText,
  TrendingUp,
  Calendar,
  Eye,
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

import { SLAIndicator, SLASummary } from '@/components/dashboard/SLAIndicator';
import { getSLATrackers, getOverdueTrackers, getEscalationDueTrackers } from '@/lib/mocks/slaStore';
import { KYCApplication } from '@/types';
import { request } from '@/lib/apiClient';

// Mock KPI data
const mockKPIs = {
  totalApplications: 156,
  pendingReview: 23,
  approvedToday: 8,
  rejectedToday: 2,
  averageProcessingTime: '4.2h',
  slaCompliance: 94.5,
};

// Mock recent applications for quick access
const mockRecentApplications = [
  {
    id: 'KYC-001',
    applicantName: 'John Doe',
    type: 'INDIVIDUAL',
    status: 'PENDING',
    submittedAt: '2024-01-15T10:30:00Z',
    priority: 1,
    riskScore: 'low' as const,
  },
  {
    id: 'KYC-002',
    applicantName: 'Jane Smith',
    type: 'BUSINESS',
    status: 'PENDING',
    submittedAt: '2024-01-15T09:15:00Z',
    priority: 2,
    riskScore: 'medium' as const,
  },
  {
    id: 'KYC-004',
    applicantName: 'Tech Solutions Ltd',
    type: 'BUSINESS',
    status: 'PENDING',
    submittedAt: '2024-01-15T08:45:00Z',
    priority: 1,
    riskScore: 'high' as const,
  },
];

function getRiskBadge(risk: string) {
  switch (risk) {
    case 'low':
      return <Badge variant="outline" className="text-green-600 border-green-200">Low Risk</Badge>;
    case 'medium':
      return <Badge variant="outline" className="text-yellow-600 border-yellow-200">Medium Risk</Badge>;
    case 'high':
      return <Badge variant="outline" className="text-red-600 border-red-200">High Risk</Badge>;
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'PENDING':
      return <Badge variant="outline" className="text-yellow-600 border-yellow-200">Pending Review</Badge>;
    case 'APPROVED':
      return <Badge variant="outline" className="text-green-600 border-green-200">Approved</Badge>;
    case 'REJECTED':
      return <Badge variant="outline" className="text-red-600 border-red-200">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function KYCOverviewPage() {
  // Get SLA trackers for summary
  const allTrackers = getSLATrackers({ entityType: 'kyc_application' });
  const overdueTrackers = getOverdueTrackers();
  const escalationDueTrackers = getEscalationDueTrackers();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">KYC Overview</h1>
          <p className="text-gray-600">Monitor application reviews and SLA compliance</p>
        </div>
        <Button onClick={() => window.location.href = '/portals/kyc/applications'}>
          <FileText className="h-4 w-4 mr-2" />
          View All Applications
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockKPIs.totalApplications}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{mockKPIs.pendingReview}</div>
            <p className="text-xs text-muted-foreground">Awaiting decision</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processed Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {mockKPIs.approvedToday + mockKPIs.rejectedToday}
            </div>
            <p className="text-xs text-muted-foreground">
              {mockKPIs.approvedToday} approved, {mockKPIs.rejectedToday} rejected
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{mockKPIs.slaCompliance}%</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* SLA Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            SLA Status Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SLASummary trackers={allTrackers} />
          
          {overdueTrackers.length > 0 && (
            <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
              <h4 className="font-medium text-red-800 mb-2">Overdue Applications ({overdueTrackers.length})</h4>
              <div className="space-y-2">
                {overdueTrackers.slice(0, 3).map((tracker) => (
                  <div key={tracker.id} className="flex items-center justify-between text-sm">
                    <span className="text-red-700">{tracker.entityId}</span>
                    <SLAIndicator tracker={tracker} size="sm" />
                  </div>
                ))}
                {overdueTrackers.length > 3 && (
                  <p className="text-xs text-red-600">+{overdueTrackers.length - 3} more overdue</p>
                )}
              </div>
            </div>
          )}

          {escalationDueTrackers.length > 0 && (
            <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="font-medium text-yellow-800 mb-2">Escalation Due ({escalationDueTrackers.length})</h4>
              <div className="space-y-2">
                {escalationDueTrackers.slice(0, 3).map((tracker) => (
                  <div key={tracker.id} className="flex items-center justify-between text-sm">
                    <span className="text-yellow-700">{tracker.entityId}</span>
                    <SLAIndicator tracker={tracker} size="sm" />
                  </div>
                ))}
                {escalationDueTrackers.length > 3 && (
                  <p className="text-xs text-yellow-600">+{escalationDueTrackers.length - 3} more due for escalation</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Applications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Recent Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application ID</TableHead>
                <TableHead>Applicant</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockRecentApplications.map((application) => (
                <TableRow key={application.id}>
                  <TableCell className="font-medium">{application.id}</TableCell>
                  <TableCell>{application.applicantName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{application.type}</Badge>
                  </TableCell>
                  <TableCell>{getStatusBadge(application.status)}</TableCell>
                  <TableCell>{getRiskBadge(application.riskScore)}</TableCell>
                  <TableCell>
                    {new Date(application.submittedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => window.location.href = `/portals/kyc/applications/${application.id}`}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Review
                    </Button>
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