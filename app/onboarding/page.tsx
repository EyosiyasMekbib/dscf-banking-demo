'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, AlertCircle, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';

import { OnboardingFormData, NationalIdData, DocumentMetadata } from '@/types';
import { FaydaVerificationStep } from '@/components/onboarding/FaydaVerificationStep';
import { PersonalInfoStep } from '@/components/onboarding/PersonalInfoStep';
import { DocumentUploadStep } from '@/components/onboarding/DocumentUploadStep';
import { ReviewSubmitStep } from '@/components/onboarding/ReviewSubmitStep';

import {
  mockFaydaVerifyId,
  mockFaydaVerifyOtp,
  mockDocumentUpload,
  mockRegisterWithFayda,
  mockSubmitKycApplication,
} from '@/lib/mocks';

import { 
  initializeOnboardingSession, 
  getOnboardingSession, 
  updateOnboardingSession,
  completeOnboardingStep,
  sendNotification,
  OnboardingState 
} from '@/lib/mocks/onboardingStore';

type OnboardingStep = 'fayda_verification' | 'personal_info' | 'document_upload' | 'review_submit' | 'submitted';

interface StepConfig {
  id: OnboardingStep;
  title: string;
  description: string;
  component: React.ComponentType<any>;
}

const ONBOARDING_STEPS: StepConfig[] = [
  {
    id: 'fayda_verification',
    title: 'Identity Verification',
    description: 'Verify your identity using Fayda ID',
    component: FaydaVerificationStep,
  },
  {
    id: 'personal_info',
    title: 'Personal Information',
    description: 'Complete your personal details',
    component: PersonalInfoStep,
  },
  {
    id: 'document_upload',
    title: 'Document Upload',
    description: 'Upload required documents',
    component: DocumentUploadStep,
  },
  {
    id: 'review_submit',
    title: 'Review & Submit',
    description: 'Review and submit your application',
    component: ReviewSubmitStep,
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [onboardingState, setOnboardingState] = useState<OnboardingState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  // Initialize or restore onboarding session
  useEffect(() => {
    const initializeSession = async () => {
      try {
        const existingSessionId = localStorage.getItem('onboarding_session_id');
        
        if (existingSessionId) {
          const existingSession = getOnboardingSession(existingSessionId);
          if (existingSession && !existingSession.isSubmitted) {
            setSessionId(existingSessionId);
            setOnboardingState(existingSession);
            return;
          } else if (existingSession?.isSubmitted) {
            // Clear completed session from localStorage
            localStorage.removeItem('onboarding_session_id');
          }
        }
        
        // Create new session
        const newSessionId = initializeOnboardingSession();
        const newSession = getOnboardingSession(newSessionId);
        setSessionId(newSessionId);
        setOnboardingState(newSession);
        localStorage.setItem('onboarding_session_id', newSessionId);
      } catch (err: any) {
        console.error('Failed to initialize onboarding session:', err);
        setError('Failed to initialize onboarding session. Please refresh the page.');
        toast.error('Session initialization failed. Please refresh the page.');
      }
    };
    
    initializeSession();
  }, []);

  // Sync onboarding state changes to localStorage
  useEffect(() => {
    if (sessionId && onboardingState) {
      // Only persist if not submitted to avoid stale data
      if (!onboardingState.isSubmitted) {
        localStorage.setItem('onboarding_session_id', sessionId);
      } else {
        // Remove from localStorage once submitted
        localStorage.removeItem('onboarding_session_id');
      }
    }
  }, [sessionId, onboardingState]);

  // Redirect if application is submitted
  useEffect(() => {
    if (onboardingState?.isSubmitted && onboardingState.currentApplicationId && !isRedirecting) {
      setIsRedirecting(true);
      
      // Add a small delay to prevent immediate redirect loops
      const redirectTimer = setTimeout(() => {
        // Double-check the state before redirecting
        if (onboardingState.isSubmitted && onboardingState.currentApplicationId) {
          router.push(`/onboarding/status/${onboardingState.currentApplicationId}`);
        }
      }, 100);

      return () => {
        clearTimeout(redirectTimer);
        setIsRedirecting(false);
      };
    }
  }, [onboardingState?.isSubmitted, onboardingState?.currentApplicationId, router, isRedirecting]);

  const currentStepConfig = ONBOARDING_STEPS.find(step => step.id === onboardingState?.step);
  const currentStepIndex = ONBOARDING_STEPS.findIndex(step => step.id === onboardingState?.step);
  
  // Calculate progress based on completed steps
  const getCompletedStepsCount = () => {
    if (!onboardingState) return 0;
    let completed = 0;
    if (onboardingState.faydaId && onboardingState.nationalIdData) completed++;
    if (onboardingState.personalInfo) completed++;
    if (onboardingState.documents && onboardingState.documents.length > 0) completed++;
    if (onboardingState.isSubmitted) completed++;
    return completed;
  };
  
  const completedSteps = getCompletedStepsCount();
  const progress = (completedSteps / ONBOARDING_STEPS.length) * 100;

  const handleStepComplete = async (stepData: any) => {
    if (!sessionId || !onboardingState) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      let processedData = stepData;
      
      // Process step-specific data
      switch (onboardingState.step) {
        case 'fayda_verification':
           // FaydaVerificationStep handles its own verification flow
           // Just use the data it provides after completion
           processedData = {
             faydaId: stepData.faydaId,
             nationalIdData: stepData.nationalIdData
           };
          break;
          
        case 'document_upload':
          // Upload documents
          const uploadPromises = stepData.documents.map((doc: any) => 
            mockDocumentUpload(doc.file, doc.type)
          );
          const uploadedDocs = await Promise.all(uploadPromises);
          processedData = {
            documents: uploadedDocs
          };
          break;
          
        case 'review_submit':
           // First register the user with Fayda data
           const registrationData = {
             faydaId: onboardingState.faydaId!,
             nationalIdData: onboardingState.nationalIdData!,
             additionalInfo: {
               occupation: onboardingState.personalInfo?.occupation,
               monthlyIncome: onboardingState.personalInfo?.monthlyIncome,
               purposeOfAccount: onboardingState.personalInfo?.purposeOfAccount,
             },
             documents: onboardingState.documents || [],
           };
           
           const registrationResult = await mockRegisterWithFayda(registrationData);
           
           // Submit KYC application
           const applicationResponse = await mockSubmitKycApplication(registrationResult.data.kycApplication.id);
           
           // Send notification to customer
           sendNotification(
             'customer_' + Date.now(),
             'customer',
             'application_submitted',
             'Application Submitted Successfully',
             'Your KYC application has been submitted and is now under review. You will be notified of the outcome within 24-48 hours.',
             { applicationId: registrationResult.data.kycApplication.id }
           );
           
           // Send notification to KYC officers
           sendNotification(
             'kyc_queue',
             'kyc_officer',
             'application_submitted',
             'New KYC Application',
             `New application ${registrationResult.data.kycApplication.id} requires review`,
             { applicationId: registrationResult.data.kycApplication.id, priority: 'normal' }
           );
          
          processedData = {
             applicationId: registrationResult.data.kycApplication.id
           };
          break;
      }
      
      // Complete the step
      const updatedState = completeOnboardingStep(sessionId, onboardingState.step, processedData);
      setOnboardingState(updatedState);
      
      toast.success('Step completed successfully!');
      
      // For the final step, show specific success message
      if (updatedState.step === 'submitted') {
        toast.success('Application submitted successfully! Redirecting to status page...');
      }
      
    } catch (err: any) {
      console.error('Step completion error:', err);
      
      // Categorize errors for better user experience
      let errorMessage = 'An unexpected error occurred';
      let userMessage = 'Failed to complete step';
      
      if (err.message?.includes('network') || err.message?.includes('fetch')) {
        errorMessage = 'Network connection error';
        userMessage = 'Network error. Please check your connection and try again.';
      } else if (err.message?.includes('timeout')) {
        errorMessage = 'Request timeout';
        userMessage = 'Request timed out. Please try again.';
      } else if (err.message?.includes('validation')) {
        errorMessage = 'Validation error';
        userMessage = 'Please check your information and try again.';
      } else if (err.message?.includes('session')) {
        errorMessage = 'Session error';
        userMessage = 'Session expired. Please refresh the page.';
      } else if (err.message) {
        errorMessage = err.message;
        userMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(userMessage);
      
      // For critical errors, suggest page refresh
      if (errorMessage.includes('session') || errorMessage.includes('initialization')) {
        setTimeout(() => {
          toast.error('If the problem persists, please refresh the page.', {
            duration: 5000,
          });
        }, 2000);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreviousStep = () => {
    if (!onboardingState || currentStepIndex === 0 || !sessionId) return;
    
    const previousStep = ONBOARDING_STEPS[currentStepIndex - 1];
    
    try {
      // Update the onboarding store with the previous step
      const updatedState = updateOnboardingSession(sessionId, { step: previousStep.id });
      setOnboardingState(updatedState);
      
      // Clear any errors when navigating back
      setError(null);
      toast.success(`Navigated back to ${previousStep.title}`);
    } catch (err: any) {
      console.error('Error navigating to previous step:', err);
      const errorMessage = err.message || 'Failed to navigate to previous step';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  // Retry mechanism for failed operations
  const retryOperation = async (operation: () => Promise<void>, maxRetries = 3) => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await operation();
        return; // Success, exit retry loop
      } catch (err: any) {
        lastError = err;
        console.warn(`Operation failed (attempt ${attempt}/${maxRetries}):`, err);
        
        if (attempt < maxRetries) {
          // Wait before retrying (exponential backoff)
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    // All retries failed, throw the last error
    throw lastError!;
  };



  if (!onboardingState || !currentStepConfig) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading onboarding session...</p>
        </div>
      </div>
    );
  }

  // Show redirecting state
  if (isRedirecting) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
          <p className="text-gray-600">Redirecting to application status...</p>
        </div>
      </div>
    );
  }

  const StepComponent = currentStepConfig.component;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Account Opening Application
          </h1>
          <p className="text-gray-600">
            Complete your application to open a virtual account
          </p>
        </div>

        {/* Progress */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">
                  Step {currentStepIndex + 1} of {ONBOARDING_STEPS.length}: {currentStepConfig.title}
                </CardTitle>
                <CardDescription>{currentStepConfig.description}</CardDescription>
              </div>
              <div className="text-sm text-gray-500">
                Step {currentStepIndex + 1} of {ONBOARDING_STEPS.length}
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
        </Card>

        {/* Error Display */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-800 mb-1">
                    Something went wrong
                  </h3>
                  <p className="text-sm text-red-700 mb-3">{error}</p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setError(null)}
                      className="border-red-300 text-red-700 hover:bg-red-100"
                    >
                      Dismiss
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.location.reload()}
                      className="border-red-300 text-red-700 hover:bg-red-100"
                    >
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Refresh Page
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step Content */}
        <Card className="relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-600" />
                <p className="text-sm text-gray-600">Processing...</p>
              </div>
            </div>
          )}
          <CardContent className="pt-6">
            <StepComponent
              formData={onboardingState}
              onComplete={handleStepComplete}
              isLoading={isLoading}
              error={error}
            />
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handlePreviousStep}
            disabled={currentStepIndex === 0 || isLoading}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          
          <div className="text-sm text-gray-500 flex items-center gap-2">
            Session ID: {sessionId?.slice(-8)}
            {onboardingState.submissionTimestamp && (
              <Badge variant="secondary">
                <CheckCircle className="h-3 w-3 mr-1" />
                Submitted
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}