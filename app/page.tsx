'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to portal page which will handle authentication and routing
    router.replace('/portal');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-red-900" />
        <p className="text-gray-600">Redirecting to DSCF Virtual Banking...</p>
      </div>
    </div>
  );
}
