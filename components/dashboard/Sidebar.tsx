'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Settings,
  UserCheck,
  Building2,
  Wallet,
  BarChart3,
  Shield,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  HelpCircle,
  LogOut,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSession } from '@/hooks/useSession';
import { ROLES } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
  children?: NavItem[];
}

const navigation: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/portals',
    icon: LayoutDashboard,
    roles: [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.KYC_OFFICER, ROLES.TELLER, ROLES.CUSTOMER],
  },
  {
    title: 'KYC Management',
    href: '/portals/kyc',
    icon: UserCheck,
    roles: [ROLES.KYC_OFFICER, ROLES.ADMIN],
    children: [
      {
        title: 'Applications',
        href: '/portals/kyc/applications',
        icon: FileText,
        roles: [ROLES.KYC_OFFICER, ROLES.ADMIN],
      },
      {
        title: 'Queue',
        href: '/portals/kyc',
        icon: LayoutDashboard,
        roles: [ROLES.KYC_OFFICER, ROLES.ADMIN],
      },
    ],
  },
  {
    title: 'Branch Management',
    href: '/portals/manager',
    icon: Building2,
    roles: [ROLES.BRANCH_MANAGER, ROLES.ADMIN],
    children: [
      {
        title: 'Activations',
        href: '/portals/manager/activations',
        icon: CreditCard,
        roles: [ROLES.BRANCH_MANAGER, ROLES.ADMIN],
      },
      {
        title: 'Overview',
        href: '/portals/manager',
        icon: BarChart3,
        roles: [ROLES.BRANCH_MANAGER, ROLES.ADMIN],
      },
    ],
  },
  {
    title: 'Teller Operations',
    href: '/portals/teller',
    icon: Wallet,
    roles: [ROLES.TELLER, ROLES.ADMIN],
  },
  {
    title: 'Administration',
    href: '/portals/admin',
    icon: Shield,
    roles: [ROLES.ADMIN],
    children: [
      {
        title: 'Users & Roles',
        href: '/portals/admin/users',
        icon: Users,
        roles: [ROLES.ADMIN],
      },
      {
        title: 'Configuration',
        href: '/portals/admin/config',
        icon: Settings,
        roles: [ROLES.ADMIN],
      },
    ],
  },
  {
    title: 'My Account',
    href: '/app',
    icon: CreditCard,
    roles: [ROLES.CUSTOMER],
  },
];

interface SidebarItemProps {
  item: NavItem;
  userRoles: string[];
  pathname: string;
  level?: number;
}

function SidebarItem({ item, userRoles, pathname, level = 0 }: SidebarItemProps) {
  const [isExpanded, setIsExpanded] = useState(
    item.children?.some(child => pathname.startsWith(child.href)) || false
  );

  // Check if user has permission to see this item
  const hasPermission = item.roles.some(role => userRoles.includes(role));
  
  if (!hasPermission) {
    return null;
  }

  const isActive = pathname === item.href || (item.children && pathname.startsWith(item.href));
  const Icon = item.icon;

  if (item.children && item.children.length > 0) {
    return (
      <div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            'w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200',
            level > 0 ? 'ml-6' : '',
            isActive
              ? 'bg-primary/10 text-primary border border-primary/20'
              : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
          )}
        >
          <div className="flex items-center gap-3">
            <Icon className="h-5 w-5 flex-shrink-0" />
            <span className="truncate">{item.title}</span>
          </div>
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 flex-shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 flex-shrink-0" />
          )}
        </button>
        
        {isExpanded && (
          <div className="mt-2 space-y-1">
            {item.children.map((child) => (
              <SidebarItem
                key={child.href}
                item={child}
                userRoles={userRoles}
                pathname={pathname}
                level={level + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200',
        level > 0 ? 'ml-6' : '',
        isActive
          ? 'bg-primary/10 text-primary border border-primary/20'
          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
      )}
    >
      <Icon className="h-5 w-5 flex-shrink-0" />
      <span className="truncate">{item.title}</span>
    </Link>
  );
}

export function Sidebar() {
  const { user } = useSession();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  
  const userRoles = user?.roles || [];
  const notifications = 3; // Mock notification count

  const filteredNavigation = navigation.filter(item => 
    searchQuery === '' || 
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">D</span>
        </div>
        <div>
          <h1 className="font-bold text-gray-900 text-lg">DSCF Banking</h1>
          <p className="text-xs text-gray-500">Virtual Account System</p>
        </div>
      </div>

      {/* Search */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search navigation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 text-sm border-gray-300 focus:border-primary"
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">Notifications</span>
            {notifications > 0 && (
              <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                {notifications}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-6 py-4 space-y-1 overflow-y-auto">
        {filteredNavigation.map((item) => (
          <SidebarItem
            key={item.href}
            item={item}
            userRoles={userRoles}
            pathname={pathname}
          />
        ))}
        {filteredNavigation.length === 0 && searchQuery && (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">No navigation items found</p>
            <p className="text-xs mt-1">Try a different search term</p>
          </div>
        )}
      </nav>

      {/* Quick Actions */}
      <div className="px-6 py-4 border-t border-gray-200">
        <div className="space-y-1">
          <Button variant="ghost" size="sm" className="w-full justify-start h-9 text-gray-600 hover:text-gray-900 hover:bg-gray-100">
            <HelpCircle className="h-4 w-4 mr-3" />
            Help & Support
          </Button>
          <Button variant="ghost" size="sm" className="w-full justify-start h-9 text-gray-600 hover:text-gray-900 hover:bg-gray-100">
            <Settings className="h-4 w-4 mr-3" />
            Settings
          </Button>
        </div>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.fullName || user?.email}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {userRoles.join(', ') || 'User'}
            </p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-start h-9 text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4 mr-3" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}