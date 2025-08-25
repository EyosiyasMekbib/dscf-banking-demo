'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Menu,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Shield,
  Building2,
  UserCheck,
  Wallet,
  CreditCard,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';

import { useSession } from '@/hooks/useSession';
import { ROLES, getBestPortal } from '@/types';
import { Sidebar } from './Sidebar';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';

interface PortalOption {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  role: string;
  description: string;
}

const PORTAL_OPTIONS: PortalOption[] = [
  {
    name: 'Admin Portal',
    href: '/portals/admin',
    icon: Shield,
    role: ROLES.ADMIN,
    description: 'System administration and configuration',
  },
  {
    name: 'Branch Manager',
    href: '/portals/manager',
    icon: Building2,
    role: ROLES.BRANCH_MANAGER,
    description: 'Account activation and branch oversight',
  },
  {
    name: 'KYC Officer',
    href: '/portals/kyc',
    icon: UserCheck,
    role: ROLES.KYC_OFFICER,
    description: 'Customer onboarding and verification',
  },
  {
    name: 'Teller',
    href: '/portals/teller',
    icon: Wallet,
    role: ROLES.TELLER,
    description: 'Transaction processing and approvals',
  },
  {
    name: 'Customer Portal',
    href: '/app',
    icon: CreditCard,
    role: ROLES.CUSTOMER,
    description: 'Personal banking and account management',
  },
];

export function Topbar() {
  const { user, logout } = useSession();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userRoles = user?.roles || [];
  
  // Get available portals for the user
  const availablePortals = PORTAL_OPTIONS.filter(portal => 
    userRoles.includes(portal.role)
  );

  // Get current portal info
  const currentPortal = availablePortals.find(portal => 
    window.location.pathname.startsWith(portal.href)
  ) || availablePortals[0];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handlePortalSwitch = (href: string) => {
    router.push(href);
  };

  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side - Mobile menu + Title */}
        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64">
              <Sidebar />
            </SheetContent>
          </Sheet>

          {/* Portal Title */}
          <div className="flex items-center gap-3">
            {currentPortal && (
              <>
                <currentPortal.icon className="h-6 w-6 text-blue-600" />
                <div>
                  <h1 className="font-semibold text-gray-900">
                    {currentPortal.name}
                  </h1>
                  <p className="text-xs text-gray-500 hidden sm:block">
                    {currentPortal.description}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right side - Portal switcher + Notifications + User menu */}
        <div className="flex items-center gap-3">
          {/* Portal Switcher */}
          {availablePortals.length > 1 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="hidden sm:flex">
                  Switch Portal
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Available Portals</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {availablePortals.map((portal) => {
                  const Icon = portal.icon;
                  const isCurrent = currentPortal?.href === portal.href;
                  
                  return (
                    <DropdownMenuItem
                      key={portal.href}
                      onClick={() => handlePortalSwitch(portal.href)}
                      className={isCurrent ? 'bg-blue-50' : ''}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <Icon className="h-4 w-4" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{portal.name}</p>
                          <p className="text-xs text-gray-500">
                            {portal.description}
                          </p>
                        </div>
                        {isCurrent && (
                          <Badge variant="secondary" className="text-xs">
                            Current
                          </Badge>
                        )}
                      </div>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Notifications */}
          <NotificationCenter />

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-700">
                    {user?.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.fullName || user?.email}
                  </p>
                  <p className="text-xs text-gray-500">
                    {userRoles.join(', ')}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div>
                  <p className="font-medium">{user?.fullName || user?.email}</p>
                  <p className="text-xs text-gray-500 font-normal">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}