'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, User, Briefcase } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import {
  PersonalInfoSchema,
  type PersonalInfoForm,
  type OnboardingFormData,
} from '@/types';

interface PersonalInfoStepProps {
  formData: OnboardingFormData;
  onComplete: (data: PersonalInfoForm) => void;
  onBack?: () => void;
  isLoading?: boolean;
}

const OCCUPATION_OPTIONS = [
  'Student',
  'Employee',
  'Self-employed',
  'Business Owner',
  'Government Employee',
  'Teacher',
  'Healthcare Worker',
  'Engineer',
  'Farmer',
  'Trader',
  'Driver',
  'Other',
];

const INCOME_RANGES = [
  'Below 5,000 ETB',
  '5,000 - 10,000 ETB',
  '10,000 - 20,000 ETB',
  '20,000 - 50,000 ETB',
  '50,000 - 100,000 ETB',
  'Above 100,000 ETB',
];

const ACCOUNT_PURPOSES = [
  'Personal Savings',
  'Salary Account',
  'Business Operations',
  'Investment',
  'Education',
  'Emergency Fund',
  'Other',
];

export function PersonalInfoStep({
  formData,
  onComplete,
  onBack,
  isLoading: parentLoading = false,
}: PersonalInfoStepProps) {
  const form = useForm<PersonalInfoForm>({
    resolver: zodResolver(PersonalInfoSchema),
    defaultValues: {
      fullName: formData.personalInfo?.fullName || '',
      dateOfBirth: formData.personalInfo?.dateOfBirth || '',
      gender: formData.personalInfo?.gender || '',
      phoneNumber: formData.personalInfo?.phoneNumber || '',
      email: formData.personalInfo?.email || '',
      address: formData.personalInfo?.address || '',
      occupation: formData.personalInfo?.occupation || '',
      monthlyIncome: formData.personalInfo?.monthlyIncome || '',
      purposeOfAccount: formData.personalInfo?.purposeOfAccount || '',
    },
  });

  const onSubmit = async (data: PersonalInfoForm) => {
    try {
      // Validate form data before submission
      const validationResult = PersonalInfoSchema.safeParse(data);
      if (!validationResult.success) {
        toast.error('Please check all required fields and try again.');
        return;
      }

      // Additional business logic validation
      if (data.email && !data.email.includes('@')) {
        form.setError('email', { message: 'Please enter a valid email address' });
        return;
      }

      if (data.phoneNumber && data.phoneNumber.length < 10) {
        form.setError('phoneNumber', { message: 'Phone number must be at least 10 digits' });
        return;
      }

      onComplete(data);
    } catch (error) {
       console.error('Form submission error:', error);
       toast.error('Failed to save personal information. Please try again.');
     }
   };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <User className="h-5 w-5 text-blue-600" />
        <span className="text-sm font-medium text-blue-600">Personal Information</span>
      </div>
      
      <p className="text-sm text-gray-600 mb-6">
        Please review and complete your personal information. Some fields have been pre-filled from your national ID.
      </p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Basic Information</CardTitle>
              <CardDescription>Information from your national ID</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your full name"
                          disabled={parentLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="dateOfBirth"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Birth</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="DD/MM/YYYY"
                          disabled={parentLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={parentLoading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your phone number"
                          disabled={parentLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter your email address"
                        disabled={parentLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your complete address"
                        disabled={parentLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Additional Information
              </CardTitle>
              <CardDescription>Help us understand your banking needs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="occupation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Occupation</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={parentLoading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your occupation" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {OCCUPATION_OPTIONS.map((occupation) => (
                            <SelectItem key={occupation} value={occupation.toLowerCase()}>
                              {occupation}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="monthlyIncome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Income Range</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={parentLoading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select income range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {INCOME_RANGES.map((range) => (
                            <SelectItem key={range} value={range}>
                              {range}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="purposeOfAccount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purpose of Account</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={parentLoading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select the main purpose for this account" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ACCOUNT_PURPOSES.map((purpose) => (
                          <SelectItem key={purpose} value={purpose.toLowerCase()}>
                            {purpose}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex gap-3 pt-4">
            {onBack && (
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                disabled={parentLoading}
              >
                Back
              </Button>
            )}
            
            <Button
              type="submit"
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
        </form>
      </Form>
    </div>
  );
}