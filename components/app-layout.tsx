'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutGrid,
  Users,
  Briefcase,
  CheckSquare,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Bell,
  Grid2X2,
  User,
  Search,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCRM } from '@/lib/context';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/contacts', label: 'Contacts', icon: Users },
  { href: '/deals', label: 'Deals', icon: Briefcase },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser } = useCRM();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-56' : 'w-0'
        } transition-all duration-300 bg-sidebar border-r border-sidebar-border flex flex-col overflow-hidden`}
      >
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold">
              PC
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Precision</h1>
              <p className="text-xs text-muted-foreground">Curator</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? 'default' : 'ghost'}
                  className={`w-full justify-start gap-3 ${
                    isActive
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border space-y-3">
          <Button
            onClick={() => router.push('/contacts')}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Plus className="w-4 h-4" />
            New Lead
          </Button>
          <div className="pt-2 border-t border-sidebar-border">
            <div className="px-3 py-2">
              <p className="text-xs font-semibold text-sidebar-foreground uppercase">
                Account
              </p>
            </div>
            <button
              onClick={() => router.push('/settings')}
              className="w-full px-3 py-3 rounded-lg bg-sidebar-accent/50 hover:bg-sidebar-accent transition-colors text-left"
            >
              <p className="text-sm font-medium text-sidebar-foreground">
                {currentUser.name}
              </p>
              <p className="text-xs text-muted-foreground">{currentUser.role}</p>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-border px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            >
              <Grid2X2 className="w-5 h-5" />
            </button>
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search curated insights..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
              {showNotifications && (
                <Card className="absolute right-0 mt-2 w-72 bg-white shadow-lg z-50 p-0">
                  <div className="p-4 border-b border-border">
                    <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {[
                      { id: 1, message: 'New deal created: Nova Ventures', time: '2 hours ago' },
                      { id: 2, message: 'Task assigned to you: Follow up with client', time: '4 hours ago' },
                      { id: 3, message: 'Contract update: Apex Logic agreement signed', time: 'Yesterday' },
                    ].map((notification) => (
                      <div key={notification.id} className="px-4 py-3 border-b border-border last:border-b-0 hover:bg-muted transition-colors cursor-pointer">
                        <p className="text-sm text-foreground">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 border-t border-border text-center">
                    <button className="text-sm text-primary hover:underline font-medium">View all</button>
                  </div>
                </Card>
              )}
            </div>

            {/* Apps Grid */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(false) || true}
                className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground"
                title="Apps"
              >
                <Grid2X2 className="w-5 h-5" />
              </button>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1 hover:bg-muted rounded-lg transition-colors"
                title="Account menu"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </button>
              {showUserMenu && (
                <Card className="absolute right-0 mt-2 w-56 bg-white shadow-lg z-50 p-0">
                  <div className="p-4 border-b border-border">
                    <p className="text-sm font-semibold text-foreground">{currentUser.name}</p>
                    <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        router.push('/settings');
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      Account Settings
                    </button>
                  </div>
                  <div className="p-2 border-t border-border">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        router.push('/');
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
