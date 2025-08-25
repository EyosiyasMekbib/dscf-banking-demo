'use client';

import { CheckCircle, Clock, FileText, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ApplicationSuccessProps {
  applicationId: string;
  onContinue?: () => void;
}

export function ApplicationSuccess({ applicationId, onContinue }: ApplicationSuccessProps) {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Success Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Application Submitted Successfully!
          </h1>
          <p className="text-gray-600">
            Your KYC application has been received and is now under review.
          </p>
        </div>
      </div>

      {/* Application Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Application Details
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm font-medium text-gray-700">Application ID:</span>
              <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded mt-1">
                {applicationId}
              </p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-700">Status:</span>
              <div className="mt-1">
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  <Clock className="h-3 w-3 mr-1" />
                  Under Review
                </Badge>
              </div>
            </div>
          </div>
          
          <div>
            <span className="text-sm font-medium text-gray-700">Submitted:</span>
            <p className="text-sm text-gray-900 mt-1">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What Happens Next?</CardTitle>
          <CardDescription>
            Here's what you can expect during the review process
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-blue-600">1</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">KYC Review</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Our KYC officers will review your documents and information within 24-48 hours.
                </p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-blue-600">2</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Verification & Compliance</h4>
                <p className="text-sm text-gray-600 mt-1">
                  We'll verify your identity and run compliance checks including AML/PEP screening.
                </p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-blue-600">3</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Decision Notification</h4>
                <p className="text-sm text-gray-600 mt-1">
                  You'll receive an SMS and email notification with the review outcome.
                </p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-green-600">4</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Account Activation</h4>
                <p className="text-sm text-gray-600 mt-1">
                  If approved, your account will be created and activated by a branch manager.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Important Information */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Clock className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-amber-900 mb-2">Important Information</h4>
              <ul className="text-sm text-amber-800 space-y-1">
                <li>• Keep your application ID safe for future reference</li>
                <li>• Review typically takes 24-48 hours during business days</li>
                <li>• You'll be notified via SMS and email about any updates</li>
                <li>• If additional documents are needed, we'll contact you directly</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Need Help?</CardTitle>
          <CardDescription>
            Contact us if you have any questions about your application
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Customer Support</p>
                <p className="text-sm text-gray-600">+251-11-XXX-XXXX</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Email Support</p>
                <p className="text-sm text-gray-600">support@dscf.et</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Button */}
      <div className="text-center pt-4">
        {onContinue ? (
          <Button onClick={onContinue} size="lg" className="min-w-[200px]">
            Continue to Dashboard
          </Button>
        ) : (
          <Button 
            onClick={() => window.location.href = '/app'} 
            size="lg" 
            className="min-w-[200px]"
          >
            Go to Dashboard
          </Button>
        )}
      </div>
    </div>
  );
}