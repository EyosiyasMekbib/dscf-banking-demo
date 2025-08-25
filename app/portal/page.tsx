'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

import { useSession } from '@/hooks/useSession';
import { getBestPortal } from '@/hooks/useSession';

export default function PortalPage() {
  const router = useRouter();
  const { user, isLoading, error } = useSession();

  useEffect(() => {
    if (isLoading) return;

    if (error || !user) {
      // Redirect to login if not authenticated
      router.replace('/login');
      return;
    }

    // Determine the best portal based on user roles
    const bestPortal = getBestPortal(user.roles);
    
    if (bestPortal) {
      router.replace(bestPortal);
    } else {
      // Fallback to customer portal if no specific role is found
      router.replace('/app');
    }
  }, [user, isLoading, error, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your portal...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Authentication required</p>
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Redirecting to your portal...</p>
      </div>
    </div>
  );
}