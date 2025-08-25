'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Users, 
  CreditCard, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import Link from 'next/link';
import { mockGetDraftAccounts, mockGetAccountsByStatus } from '@/lib/mocks';

interface ManagerKPIs {
  pendingActivations: number;
  activatedToday: number;
  totalActiveAccounts: number;
  averageActivationTime: string;
  slaBreaches: number;
}

// Mock KPI data
const mockGetManagerKPIs = async (): Promise<{ success: boolean; data: ManagerKPIs }> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    success: true,
    data: {
      pendingActivations: 12,
      activatedToday: 8,
      totalActiveAccounts: 1247,
      averageActivationTime: '2.3 hours',
      slaBreaches: 2
    }
  };
};

export default function ManagerDashboard() {
  const { data: kpisData, isLoading: kpisLoading } = useQuery({
    queryKey: ['manager-kpis'],
    queryFn: mockGetManagerKPIs
  });

  const { data: draftAccountsData, isLoading: draftLoading } = useQuery({
    queryKey: ['draft-accounts', 'DRAFT'],
    queryFn: () => mockGetDraftAccounts({ status: 'DRAFT', limit: 5 })
  });

  const kpis = kpisData?.data;
  const recentDraftAccounts = draftAccountsData?.data?.accounts || [];

  if (kpisLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Branch Manager Dashboard</h1>
            <p className="text-muted-foreground">Manage account activations and oversight</p>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Branch Manager Dashboard</h1>
          <p className="text-muted-foreground">Manage account activations and oversight</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            <Activity className="h-3 w-3 mr-1" />
            Live Updates
          </Badge>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Activations</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis?.pendingActivations}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting your approval
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activated Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{kpis?.activatedToday}</div>
            <p className="text-xs text-muted-foreground">
              +12% from yesterday
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Active Accounts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis?.totalActiveAccounts?.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +5.2% this month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SLA Breaches</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{kpis?.slaBreaches}</div>
            <p className="text-xs text-muted-foreground">
              Avg time: {kpis?.averageActivationTime}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Activation Queue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {draftLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-8 w-16" />
                  </div>
                ))}
              </div>
            ) : recentDraftAccounts.length > 0 ? (
              <div className="space-y-3">
                {recentDraftAccounts.slice(0, 3).map((account) => (
                  <div key={account.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{account.personalInfo.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        Account: {account.accountNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Created: {new Date(account.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {account.status}
                    </Badge>
                  </div>
                ))}
                
                <Link href="/portals/manager/activations">
                  <Button variant="outline" className="w-full">
                    View All Activations
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <CreditCard className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No pending activations</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              SLA Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                <div className="space-y-1">
                  <p className="font-medium text-sm text-red-800">High Priority Account</p>
                  <p className="text-xs text-red-600">Overdue by 4 hours</p>
                </div>
                <Badge variant="destructive" className="text-xs">
                  URGENT
                </Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border border-yellow-200 rounded-lg bg-yellow-50">
                <div className="space-y-1">
                  <p className="font-medium text-sm text-yellow-800">Standard Account</p>
                  <p className="text-xs text-yellow-600">Due in 2 hours</p>
                </div>
                <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-700">
                  WARNING
                </Badge>
              </div>
              
              <Button variant="outline" className="w-full">
                View All Alerts
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}