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
  PanelLeft,
  User,
  Search,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCRM } from '@/lib/context';
import { logoutApi } from '@/lib/api-client';
import { cn } from '@/lib/utils';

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
  const { currentUser, can } = useCRM();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <aside
        className={cn(
          'relative flex flex-col overflow-hidden border-r border-sidebar-border/80 bg-sidebar/90 backdrop-blur-xl transition-[width] duration-300 ease-out motion-reduce:transition-none',
          sidebarOpen ? 'w-60' : 'w-0 border-r-0',
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-8 right-0 w-px bg-gradient-to-b from-transparent via-sidebar-primary/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <div className="shrink-0 border-b border-sidebar-border/60 px-5 py-5 motion-safe:animate-crm-fade-in">
          <div className="flex items-center gap-3">
            <div className="relative flex size-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary to-accent text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 ring-2 ring-background">
              PC
              <span className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-sidebar-foreground">
                Precision
              </h1>
              <p className="text-xs text-muted-foreground">Curator CRM</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
          {navItems.map((item, i) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className="block">
                <span
                  style={
                    sidebarOpen
                      ? { animationDelay: `${40 + i * 35}ms` }
                      : { animationDelay: '0ms' }
                  }
                  className={cn(
                    'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 motion-safe:animate-crm-fade-up',
                    isActive
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/20'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/90 hover:shadow-sm',
                  )}
                >
                  <Icon
                    className={cn(
                      'size-[1.125rem] shrink-0 transition-transform duration-200',
                      !isActive && 'group-hover:scale-110',
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive ? (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-primary-foreground/80 motion-safe:animate-crm-pulse-soft" />
                  ) : null}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 space-y-3 border-t border-sidebar-border/60 p-4">
          {can('contacts', 'create') ? (
            <Button
              onClick={() => router.push('/contacts')}
              className="w-full gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-md shadow-primary/20 transition-all duration-200 hover:shadow-lg hover:shadow-primary/25"
            >
              <Plus className="size-4" />
              New Lead
            </Button>
          ) : null}
          <div className="rounded-xl border border-sidebar-border/50 bg-sidebar-accent/30 p-1">
            <button
              type="button"
              onClick={() => router.push('/settings')}
              className="w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-sidebar-accent/80"
            >
              <p className="truncate text-sm font-medium text-sidebar-foreground">{currentUser.name}</p>
              <p className="text-xs capitalize text-muted-foreground">{currentUser.role}</p>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-40 flex shrink-0 items-center justify-between gap-4 border-b border-border/60 bg-background/80 px-5 py-3 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              <PanelLeft
                className={cn('size-5 transition-transform duration-200', !sidebarOpen && 'text-primary')}
              />
            </button>
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search contacts, deals, tasks…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-xl border border-border/60 bg-muted/50 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 focus:border-primary/40 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="Notifications"
              >
                <Bell className="size-5" />
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-background motion-safe:animate-crm-pulse-soft" />
              </button>
              {showNotifications ? (
                <Card className="animate-crm-scale-in absolute right-0 z-50 mt-2 w-80 overflow-hidden border-border/60 bg-popover/95 p-0 shadow-xl shadow-black/10 ring-1 ring-black/5 backdrop-blur-xl dark:ring-white/10">
                  <div className="border-b border-border/60 px-4 py-3">
                    <h3 className="text-sm font-semibold tracking-tight">Notifications</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {[
                      { id: 1, message: 'New deal created: Nova Ventures', time: '2 hours ago' },
                      { id: 2, message: 'Task assigned: Follow up with client', time: '4 hours ago' },
                      { id: 3, message: 'Contract update: Apex Logic signed', time: 'Yesterday' },
                    ].map((notification) => (
                      <div
                        key={notification.id}
                        className="cursor-pointer border-b border-border/40 px-4 py-3 transition-colors last:border-b-0 hover:bg-muted/60"
                      >
                        <p className="text-sm text-foreground">{notification.message}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{notification.time}</p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border/60 p-2 text-center">
                    <button
                      type="button"
                      className="text-sm font-medium text-primary transition-colors hover:underline"
                    >
                      View all
                    </button>
                  </div>
                </Card>
              ) : null}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 rounded-xl py-1.5 pl-1 pr-2 transition-colors hover:bg-muted"
                title="Account menu"
              >
                <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-primary-foreground shadow-md ring-2 ring-background">
                  {currentUser.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <ChevronDown
                  className={cn(
                    'size-4 text-muted-foreground transition-transform duration-200',
                    showUserMenu && 'rotate-180',
                  )}
                />
              </button>
              {showUserMenu ? (
                <Card className="animate-crm-scale-in absolute right-0 z-50 mt-2 w-56 overflow-hidden border-border/60 bg-popover/95 p-0 shadow-xl ring-1 ring-black/5 backdrop-blur-xl dark:ring-white/10">
                  <div className="border-b border-border/60 px-4 py-3">
                    <p className="text-sm font-semibold tracking-tight">{currentUser.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
                  </div>
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        router.push('/settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
                    >
                      <User className="size-4" />
                      Account Settings
                    </button>
                  </div>
                  <div className="border-t border-border/60 p-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setShowUserMenu(false);
                        await logoutApi();
                        router.push('/login');
                        router.refresh();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
                    >
                      <LogOut className="size-4" />
                      Log out
                    </button>
                  </div>
                </Card>
              ) : null}
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-auto">
          <div
            key={pathname}
            className="motion-safe:animate-crm-fade-up motion-reduce:animate-none min-h-full"
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
