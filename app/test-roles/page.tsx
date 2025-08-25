'use client';

import { useSession, getBestPortal, ROLES } from '@/hooks/useSession';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';

export default function TestRolesPage() {
  const { user, isLoading, error } = useSession();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading user session...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="text-red-600">Authentication Error</CardTitle>
            <CardDescription>Please log in to test role-based redirection</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/login')} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const bestPortal = getBestPortal(user.roles);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle>Role-Based Redirection Test</CardTitle>
            <CardDescription>Testing user roles and portal assignments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Current User</h3>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p><strong>ID:</strong> {user.id}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Full Name:</strong> {user.fullName}</p>
                <p><strong>Status:</strong> {user.status}</p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">User Roles</h3>
              <div className="flex flex-wrap gap-2">
                {user.roles.map((role: string) => (
                  <Badge key={role} variant="secondary">
                    {role}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Portal Assignment</h3>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p><strong>Best Portal:</strong> <code>{bestPortal}</code></p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Available Roles</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {Object.entries(ROLES).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span>{key}:</span>
                    <code>{value}</code>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <Button onClick={() => router.push(bestPortal)} className="flex-1">
                Go to My Portal
              </Button>
              <Button onClick={() => router.push('/login')} variant="outline" className="flex-1">
                Test Different User
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}