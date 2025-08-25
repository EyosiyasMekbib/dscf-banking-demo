'use client';

import { useState } from 'react';
import { CheckCircle, User, FileText, Upload, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

import { OnboardingFormData, DocumentMetadata } from '@/types';

interface ReviewSubmitStepProps {
  formData: OnboardingFormData;
  onComplete: (applicationId: string) => void;
  onBack?: () => void;
  isLoading?: boolean;
}

export function ReviewSubmitStep({
  formData,
  onComplete,
  onBack,
  isLoading: parentLoading = false,
}: ReviewSubmitStepProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Format document type for display
  const formatDocumentType = (type: string): string => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle application submission
  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // The actual submission is handled by the parent onboarding page
      // This component just triggers the completion callback
      onComplete('submit');
    } catch (error) {
      console.error('Application submission error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = parentLoading || isSubmitting;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle className="h-5 w-5 text-blue-600" />
        <span className="text-sm font-medium text-blue-600">Review & Submit</span>
      </div>
      
      <p className="text-sm text-gray-600 mb-6">
        Please review all the information below before submitting your application.
      </p>

      {/* Fayda Verification Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-green-600" />
            <CardTitle className="text-base">Identity Verification</CardTitle>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              Verified
            </Badge>
          </div>
          <CardDescription>National ID verification completed</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">National ID:</span>
              <p className="text-gray-900">{formData.nationalIdData?.faydaId}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Phone Number:</span>
              <p className="text-gray-900">{formData.nationalIdData?.identity.phoneNumber}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Full Name:</span>
              <p className="text-gray-900">{formData.nationalIdData?.identity.name[0]?.value}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Date of Birth:</span>
              <p className="text-gray-900">
                {formData.nationalIdData?.identity.dob ? 
                  new Date(formData.nationalIdData.identity.dob).toLocaleDateString() : 
                  'N/A'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-base">Personal Information</CardTitle>
          </div>
          <CardDescription>Additional details provided</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Email:</span>
              <p className="text-gray-900">{formData.personalInfo?.email || 'Not provided'}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Gender:</span>
              <p className="text-gray-900">{formData.personalInfo?.gender || 'Not provided'}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Occupation:</span>
              <p className="text-gray-900">{formData.personalInfo?.occupation || 'Not provided'}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Monthly Income:</span>
              <p className="text-gray-900">{formData.personalInfo?.monthlyIncome || 'Not provided'}</p>
            </div>
          </div>
          
          {formData.personalInfo?.address && (
            <>
              <Separator />
              <div>
                <span className="font-medium text-gray-700">Address:</span>
                <p className="text-gray-900 mt-1">{formData.personalInfo.address}</p>
              </div>
            </>
          )}
          
          {formData.personalInfo?.purposeOfAccount && (
            <div>
              <span className="font-medium text-gray-700">Purpose of Account:</span>
              <p className="text-gray-900 mt-1">{formData.personalInfo.purposeOfAccount}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Documents Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-purple-600" />
            <CardTitle className="text-base">Uploaded Documents</CardTitle>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              {formData.documents?.length || 0} files
            </Badge>
          </div>
          <CardDescription>Supporting documents for verification</CardDescription>
        </CardHeader>
        
        <CardContent>
          {formData.documents && formData.documents.length > 0 ? (
            <div className="space-y-3">
              {formData.documents.map((doc: DocumentMetadata, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-sm">{formatDocumentType(doc.documentType)}</p>
                      <p className="text-xs text-gray-500">
                        {doc.fileName} • {formatFileSize(doc.fileSize)}
                      </p>
                    </div>
                  </div>
                  
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Uploaded
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-orange-600">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm">No documents uploaded</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Application Summary */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-900 mb-1">Ready to Submit</h3>
              <p className="text-sm text-blue-700 mb-3">
                Your application is complete and ready for review. Once submitted, our KYC team will review your application within 24-48 hours.
              </p>
              
              <div className="text-xs text-blue-600 space-y-1">
                <p>• Identity verification: Completed</p>
                <p>• Personal information: Provided</p>
                <p>• Documents: {formData.documents?.length || 0} uploaded</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        {onBack && (
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isLoading}
          >
            Back
          </Button>
        )}
        
        <Button
          onClick={handleSubmit}
          disabled={parentLoading || isSubmitting}
          className="flex-1"
        >
          {(parentLoading || isSubmitting) ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting Application...
            </>
          ) : (
            'Submit Application'
          )}
        </Button>
      </div>
    </div>
  );
}