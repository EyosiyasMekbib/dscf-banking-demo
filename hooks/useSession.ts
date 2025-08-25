'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api, clearAuthToken } from '@/lib/apiClient';
import { mockGetCurrentUser } from '@/lib/mocks';
import { useRouter } from 'next/navigation';
import { ROLES, getBestPortal } from '@/types';

// User Schema
const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  fullName: z.string().optional(),
  roles: z.array(z.string()),
  status: z.string(),
  createdAt: z.string().optional(),
});

export type User = z.infer<typeof UserSchema>;

// Session Hook
export function useSession() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['session', 'me'],
    queryFn: async () => {
      const enableMocks = process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true';
      
      if (enableMocks) {
        const result = await mockGetCurrentUser();
        if (result.success) {
          return result.data;
        }
        throw new Error('Failed to get current user');
      } else {
        return api.get('/api/v1/auth/me', { schema: UserSchema });
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const logout = () => {
    clearAuthToken();
    queryClient.clear();
    router.push('/login');
  };

  const hasRole = (role: string): boolean => {
    return user?.roles?.includes(role) ?? false;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return roles.some(role => hasRole(role));
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    error,
    refetch,
    logout,
    hasRole,
    hasAnyRole,
  };
}

// Re-export for convenience
export { ROLES, getBestPortal } from '@/types';