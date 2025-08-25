import ky, { HTTPError } from 'ky';
import { z } from 'zod';

// In-memory token storage
let authToken: string | null = null;

// API Response Envelope Schema
const EnvelopeSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z.string().optional(),
  message: z.string().optional(),
});

type Envelope = z.infer<typeof EnvelopeSchema>;

// API Client Configuration
const apiClient = ky.create({
  prefixUrl: process.env.NEXT_PUBLIC_API || 'http://localhost:3000',
  timeout: 30000,
  retry: {
    limit: 2,
    methods: ['get'],
  },
  hooks: {
    beforeRequest: [
      (request) => {
        // Add Authorization header if token exists
        if (authToken) {
          request.headers.set('Authorization', `Bearer ${authToken}`);
        }
        
        // Add Content-Type for non-GET requests
        if (request.method !== 'GET') {
          request.headers.set('Content-Type', 'application/json');
        }
      },
    ],
    afterResponse: [
      async (request, options, response) => {
        // Handle 401 Unauthorized - clear token and redirect to login
        if (response.status === 401) {
          authToken = null;
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return response;
      },
    ],
  },
});

// Token Management
export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export function clearAuthToken() {
  authToken = null;
}

// Generic Request Function with Envelope Validation
export async function request<T = unknown>(
  path: string,
  options: {
    schema?: z.ZodSchema<T>;
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    searchParams?: Record<string, string | number | boolean>;
  } = {}
): Promise<T> {
  const { schema, method = 'GET', body, searchParams } = options;

  try {
    const response = await apiClient(path, {
      method,
      json: body,
      searchParams,
    });

    const rawData = await response.json();
    
    // Validate envelope structure
    const envelope = EnvelopeSchema.parse(rawData);
    
    // Check if request was successful
    if (!envelope.success) {
      throw new Error(envelope.error || 'Request failed');
    }

    // Validate and return data if schema provided
    if (schema) {
      return schema.parse(envelope.data);
    }

    return envelope.data as T;
  } catch (error) {
    if (error instanceof HTTPError) {
      const errorResponse = await error.response.json().catch(() => ({}));
      const envelope = EnvelopeSchema.safeParse(errorResponse);
      
      if (envelope.success && envelope.data.error) {
        throw new Error(envelope.data.error);
      }
      
      throw new Error(`HTTP ${error.response.status}: ${error.response.statusText}`);
    }
    
    if (error instanceof z.ZodError) {
      throw new Error('Invalid response format from server');
    }
    
    throw error;
  }
}

// Convenience methods
export const api = {
  get: <T>(path: string, options?: { schema?: z.ZodSchema<T>; searchParams?: Record<string, string | number | boolean> }) =>
    request(path, { ...options, method: 'GET' }),
    
  post: <T>(path: string, options?: { schema?: z.ZodSchema<T>; body?: unknown }) =>
    request(path, { ...options, method: 'POST' }),
    
  put: <T>(path: string, options?: { schema?: z.ZodSchema<T>; body?: unknown }) =>
    request(path, { ...options, method: 'PUT' }),
    
  patch: <T>(path: string, options?: { schema?: z.ZodSchema<T>; body?: unknown }) =>
    request(path, { ...options, method: 'PATCH' }),
    
  delete: <T>(path: string, options?: { schema?: z.ZodSchema<T> }) =>
    request(path, { ...options, method: 'DELETE' }),
};