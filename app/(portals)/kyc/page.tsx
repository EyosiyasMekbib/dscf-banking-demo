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
  ArrowRight,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
// Removed table imports as we're using card-based layout now

import { SLAIndicator, SLASummary } from '@/components/dashboard/SLAIndicator';
import { getSLATrackers, getOverdueSLATrackers, getEscalationDueSLATrackers } from '@/lib/mocks/slaStore';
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
  const overdueTrackers = getOverdueSLATrackers();
  const escalationDueTrackers = getEscalationDueSLATrackers();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">KYC Officer Dashboard</h1>
          <p className="text-muted-foreground">Monitor application reviews and SLA compliance</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            <TrendingUp className="h-3 w-3 mr-1" />
            Live Updates
          </Badge>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Review Queue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mockRecentApplications.length > 0 ? (
              <div className="space-y-3">
                {mockRecentApplications.slice(0, 3).map((application) => (
                  <div key={application.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{application.applicantName}</p>
                      <p className="text-xs text-muted-foreground">
                        ID: {application.id}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Submitted: {new Date(application.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      {getStatusBadge(application.status)}
                      {getRiskBadge(application.riskScore)}
                    </div>
                  </div>
                ))}
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => window.location.href = '/portals/kyc/applications'}
                >
                  View All Applications
                  <FileText className="h-4 w-4 ml-2" />
                </Button>
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No pending applications</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              SLA Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overdueTrackers.length > 0 && (
                <div className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                  <div className="space-y-1">
                    <p className="font-medium text-sm text-red-800">Overdue Applications</p>
                    <p className="text-xs text-red-600">{overdueTrackers.length} applications overdue</p>
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    URGENT
                  </Badge>
                </div>
              )}
              
              {escalationDueTrackers.length > 0 && (
                <div className="flex items-center justify-between p-3 border border-yellow-200 rounded-lg bg-yellow-50">
                  <div className="space-y-1">
                    <p className="font-medium text-sm text-yellow-800">Escalation Due</p>
                    <p className="text-xs text-yellow-600">{escalationDueTrackers.length} applications due for escalation</p>
                  </div>
                  <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-700">
                    WARNING
                  </Badge>
                </div>
              )}
              
              {overdueTrackers.length === 0 && escalationDueTrackers.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-50 text-green-500" />
                  <p className="text-sm">All applications within SLA</p>
                </div>
              )}
              
              <Button variant="outline" className="w-full">
                View SLA Dashboard
                <TrendingUp className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}