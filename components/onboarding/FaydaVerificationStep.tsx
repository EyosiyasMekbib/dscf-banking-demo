'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Shield, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import {
  FaydaVerificationSchema,
  OtpVerificationSchema,
  type FaydaVerificationForm,
  type OtpVerificationForm,
  type NationalIdData,
} from '@/types';
import {
  mockFaydaVerifyId,
  mockFaydaVerifyOtp,
} from '@/lib/mocks';

interface FaydaVerificationStepProps {
  formData: any;
  onComplete: (data: { faydaId: string; nationalIdData: NationalIdData }) => void;
  onBack?: () => void;
  isLoading?: boolean;
}

type VerificationStage = 'fayda_input' | 'otp_verification' | 'completed';

export function FaydaVerificationStep({
  formData,
  onComplete,
  onBack,
  isLoading: parentLoading = false,
}: FaydaVerificationStepProps) {
  const [stage, setStage] = useState<VerificationStage>('fayda_input');
  const [isLoading, setIsLoading] = useState(false);
  const [otpData, setOtpData] = useState<{
    phone: string;
    faydaId: string;
    transactionId: string;
    expiresIn: number;
  } | null>(null);
  const [nationalIdData, setNationalIdData] = useState<NationalIdData | null>(null);
  const [otpTimer, setOtpTimer] = useState(0);

  // Initialize component state based on existing form data
  useEffect(() => {
    if (formData?.faydaId && formData?.nationalIdData) {
      // User has already completed verification
      setStage('completed');
      setNationalIdData(formData.nationalIdData);
    } else if (formData?.faydaId) {
      // User has Fayda ID but no national ID data, might need OTP verification
      setStage('fayda_input');
    }
  }, [formData]);

  // Fayda ID Form
  const faydaForm = useForm<FaydaVerificationForm>({
    resolver: zodResolver(FaydaVerificationSchema),
    defaultValues: {
      faydaId: formData?.faydaId || '',
    },
  });

  // OTP Form
  const otpForm = useForm<OtpVerificationForm>({
    resolver: zodResolver(OtpVerificationSchema),
    defaultValues: {
      otp: '',
    },
  });

  // Start OTP timer
  const startOtpTimer = (seconds: number) => {
    setOtpTimer(seconds);
    const interval = setInterval(() => {
      setOtpTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Handle Fayda ID verification
  const handleFaydaVerification = async (data: FaydaVerificationForm) => {
    // Validate form data before submission
    const validationResult = FaydaVerificationSchema.safeParse(data);
    if (!validationResult.success) {
      toast.error('Please enter a valid Fayda ID');
      return;
    }

    // Additional validation for Fayda ID format
    if (data.faydaId.length < 10) {
      faydaForm.setError('faydaId', { message: 'Fayda ID must be at least 10 characters' });
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await mockFaydaVerifyId(data.faydaId);
      
      setOtpData({
        phone: result.phone, // Phone returned from Fayda system
        faydaId: data.faydaId,
        transactionId: result.transactionId,
        expiresIn: result.expiresIn,
      });
      
      startOtpTimer(result.expiresIn);
      setStage('otp_verification');
      
      toast.success(result.message);
    } catch (error) {
      console.error('Fayda verification error:', error);
      toast.error(error instanceof Error ? error.message : 'Verification failed');
      // Reset form on error
      faydaForm.reset();
    } finally {
      setIsLoading(false);
    }
  };

  // Handle OTP verification
  const handleOtpVerification = async (data: OtpVerificationForm) => {
    if (!otpData) {
      toast.error('OTP session expired. Please restart verification.');
      setStage('fayda_input');
      return;
    }

    // Validate OTP format
    const validationResult = OtpVerificationSchema.safeParse(data);
    if (!validationResult.success) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    // Check if OTP timer has expired
    if (otpTimer <= 0) {
      toast.error('OTP has expired. Please request a new one.');
      otpForm.setError('otp', { message: 'OTP expired' });
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Use the proper mock service for OTP verification
      const otpResponse = await mockFaydaVerifyOtp(otpData.faydaId, data.otp);
      
      if (otpResponse.success) {
        setNationalIdData(otpResponse.data);
        setStage('completed');
        toast.success('Identity verified successfully!');
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error(error instanceof Error ? error.message : 'Invalid OTP');
      // Clear OTP field on error
      otpForm.setValue('otp', '');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle OTP resend (simplified - no external calls)
  const handleResendOtp = async () => {
    if (!otpData) return;
    
    setIsLoading(true);
    
    try {
      // Simulate resend without external API call
      startOtpTimer(300); // 5 minutes
      toast.success('OTP resent successfully!');
    } catch (error) {
      console.error('OTP resend error:', error);
      toast.error('Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle completion
  const handleComplete = () => {
    if (!otpData || !nationalIdData) return;
    
    onComplete({
      faydaId: otpData.faydaId,
      nationalIdData,
    });
  };

  // Format timer display
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Fayda ID Input Stage */}
      {stage === 'fayda_input' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">Secure Identity Verification</span>
          </div>
          
          <p className="text-sm text-gray-600 mb-6">
            We'll verify your identity using your Fayda ID and send an OTP to your registered phone number.
          </p>
          
          <Form {...faydaForm}>
            <form onSubmit={faydaForm.handleSubmit(handleFaydaVerification)} className="space-y-4">
              <FormField
                control={faydaForm.control}
                name="faydaId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fayda ID</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your Fayda ID"
                        disabled={isLoading || parentLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              

              
              <div className="flex gap-3 pt-4">
                {onBack && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    disabled={isLoading || parentLoading}
                  >
                    Back
                  </Button>
                )}
                
                <Button
                  type="submit"
                  disabled={isLoading || parentLoading}
                  className="flex-1"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Send OTP'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}

      {/* OTP Verification Stage */}
      {stage === 'otp_verification' && (
        <div className="space-y-4">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-green-600">OTP Sent</span>
            </div>
            <p className="text-sm text-gray-600">
              Enter the 6-digit code sent to {otpData?.phone}
            </p>
            {otpTimer > 0 && (
              <Badge variant="outline" className="mt-2">
                Expires in {formatTimer(otpTimer)}
              </Badge>
            )}
          </div>
          
          <Form {...otpForm}>
            <form onSubmit={otpForm.handleSubmit(handleOtpVerification)} className="space-y-4">
              <FormField
                control={otpForm.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OTP Code</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter 6-digit OTP"
                        maxLength={6}
                        disabled={isLoading || parentLoading}
                        className="text-center text-lg tracking-widest"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStage('fayda_input')}
                  disabled={isLoading || parentLoading}
                >
                  Back
                </Button>
                
                <Button
                  type="submit"
                  disabled={isLoading || parentLoading}
                  className="flex-1"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify OTP'
                  )}
                </Button>
              </div>
            </form>
          </Form>
          
          {otpTimer === 0 && (
            <div className="text-center pt-4">
              <Button
                variant="link"
                onClick={handleResendOtp}
                disabled={isLoading || parentLoading}
                className="text-sm"
              >
                Resend OTP
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Completed Stage */}
      {stage === 'completed' && nationalIdData && (
        <div className="space-y-4">
          <div className="text-center mb-6">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-green-600 mb-2">
              Identity Verified Successfully!
            </h3>
            <p className="text-sm text-gray-600">
              Your identity has been verified using the national ID system.
            </p>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Verified Information</CardTitle>
              <CardDescription>Information retrieved from national ID database</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Full Name:</span>
                  <p className="text-gray-900">{nationalIdData.identity.name[0].value}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Date of Birth:</span>
                  <p className="text-gray-900">{nationalIdData.identity.dob}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Gender:</span>
                  <p className="text-gray-900 capitalize">{nationalIdData.identity.gender[0].value}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Phone:</span>
                  <p className="text-gray-900">{nationalIdData.identity.phoneNumber}</p>
                </div>
                <div className="col-span-2">
                  <span className="font-medium text-gray-700">Address:</span>
                  <p className="text-gray-900">{nationalIdData.identity.fullAddress[0].value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStage('fayda_input')}
              disabled={parentLoading}
            >
              Verify Different ID
            </Button>
            
            <Button
              onClick={handleComplete}
              disabled={parentLoading}
              className="flex-1"
            >
              {parentLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Continue'
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}