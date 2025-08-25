'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Clock, AlertCircle, FileText, User, Upload, Send } from 'lucide-react';
import { toast } from 'sonner';

interface ApplicationStatus {
  id: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'ESCALATED';
  submittedAt: string;
  lastUpdated: string;
  reviewedBy?: string;
  reviewNotes?: string;
  estimatedCompletionTime?: string;
  slaStatus: 'ON_TIME' | 'WARNING' | 'OVERDUE';
  timeline: {
    step: string;
    status: 'COMPLETED' | 'CURRENT' | 'PENDING';
    completedAt?: string;
    description: string;
  }[];
}

const mockGetApplicationStatus = async (applicationId: string): Promise<ApplicationStatus> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    id: applicationId,
    status: 'UNDER_REVIEW',
    submittedAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString(),
    estimatedCompletionTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now
    slaStatus: 'ON_TIME',
    timeline: [
      {
        step: 'Application Submitted',
        status: 'COMPLETED',
        completedAt: new Date().toISOString(),
        description: 'Your application has been successfully submitted'
      },
      {
        step: 'Document Verification',
        status: 'CURRENT',
        description: 'Our team is reviewing your uploaded documents'
      },
      {
        step: 'KYC Review',
        status: 'PENDING',
        description: 'KYC officer will review your application'
      },
      {
        step: 'Account Activation',
        status: 'PENDING',
        description: 'Branch manager will activate your account'
      }
    ]
  };
};

const getStatusColor = (status: ApplicationStatus['status']) => {
  switch (status) {
    case 'PENDING': return 'bg-yellow-100 text-yellow-800';
    case 'UNDER_REVIEW': return 'bg-blue-100 text-blue-800';
    case 'APPROVED': return 'bg-green-100 text-green-800';
    case 'REJECTED': return 'bg-red-100 text-red-800';
    case 'ESCALATED': return 'bg-orange-100 text-orange-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getSlaStatusColor = (slaStatus: ApplicationStatus['slaStatus']) => {
  switch (slaStatus) {
    case 'ON_TIME': return 'bg-green-100 text-green-800';
    case 'WARNING': return 'bg-yellow-100 text-yellow-800';
    case 'OVERDUE': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStepIcon = (step: string) => {
  switch (step) {
    case 'Application Submitted': return Send;
    case 'Document Verification': return Upload;
    case 'KYC Review': return User;
    case 'Account Activation': return CheckCircle;
    default: return FileText;
  }
};

export default function ApplicationStatusPage() {
  const params = useParams();
  const router = useRouter();
  const applicationId = params.id as string;
  
  const [applicationStatus, setApplicationStatus] = useState<ApplicationStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplicationStatus = async () => {
      try {
        setIsLoading(true);
        const status = await mockGetApplicationStatus(applicationId);
        setApplicationStatus(status);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch application status');
        toast.error('Failed to load application status');
      } finally {
        setIsLoading(false);
      }
    };

    if (applicationId) {
      fetchApplicationStatus();
    }
  }, [applicationId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading application status...</p>
        </div>
      </div>
    );
  }

  if (error || !applicationStatus) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              {error || 'Application not found'}
            </p>
            <Button onClick={() => router.push('/onboarding')} className="w-full">
              Start New Application
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedSteps = applicationStatus.timeline.filter(step => step.status === 'COMPLETED').length;
  const totalSteps = applicationStatus.timeline.length;
  const progress = (completedSteps / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Application Status
          </h1>
          <p className="text-gray-600">
            Track the progress of your account opening application
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Status Overview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Current Status Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Application Overview</span>
                  <Badge className={getStatusColor(applicationStatus.status)}>
                    {applicationStatus.status.replace('_', ' ')}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Application ID: {applicationStatus.id}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Progress</span>
                      <span>{completedSteps} of {totalSteps} steps completed</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Submitted:</span>
                      <p className="font-medium">
                        {new Date(applicationStatus.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Last Updated:</span>
                      <p className="font-medium">
                        {new Date(applicationStatus.lastUpdated).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  {applicationStatus.estimatedCompletionTime && (
                    <div className="text-sm">
                      <span className="text-gray-600">Estimated Completion:</span>
                      <p className="font-medium">
                        {new Date(applicationStatus.estimatedCompletionTime).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Application Timeline</CardTitle>
                <CardDescription>
                  Track the progress of your application through each stage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {applicationStatus.timeline.map((step, index) => {
                    const Icon = getStepIcon(step.step);
                    const isCompleted = step.status === 'COMPLETED';
                    const isCurrent = step.status === 'CURRENT';
                    
                    return (
                      <div key={index} className="flex items-start space-x-4">
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                          isCompleted ? 'bg-green-100 text-green-600' :
                          isCurrent ? 'bg-blue-100 text-blue-600' :
                          'bg-gray-100 text-gray-400'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="h-5 w-5" />
                          ) : isCurrent ? (
                            <Clock className="h-5 w-5" />
                          ) : (
                            <Icon className="h-5 w-5" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-sm font-medium ${
                              isCompleted ? 'text-green-900' :
                              isCurrent ? 'text-blue-900' :
                              'text-gray-500'
                            }`}>
                              {step.step}
                            </h4>
                            {step.completedAt && (
                              <span className="text-xs text-gray-500">
                                {new Date(step.completedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* SLA Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Processing Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">SLA Status:</span>
                    <Badge className={getSlaStatusColor(applicationStatus.slaStatus)}>
                      {applicationStatus.slaStatus.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  {applicationStatus.reviewedBy && (
                    <div>
                      <span className="text-sm text-gray-600">Reviewed by:</span>
                      <p className="text-sm font-medium">{applicationStatus.reviewedBy}</p>
                    </div>
                  )}
                  
                  {applicationStatus.reviewNotes && (
                    <div>
                      <span className="text-sm text-gray-600">Notes:</span>
                      <p className="text-sm text-gray-900 mt-1">{applicationStatus.reviewNotes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => window.location.reload()}
                >
                  Refresh Status
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => router.push('/portal')}
                >
                  Go to Portal
                </Button>
                
                <Separator />
                
                <div className="text-xs text-gray-500">
                  <p>Need help? Contact our support team:</p>
                  <p className="font-medium">support@dscfbank.com</p>
                  <p className="font-medium">+251-11-123-4567</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}