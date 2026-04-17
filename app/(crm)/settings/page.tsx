'use client';

import { useEffect, useState } from 'react';
import { Bell, Lock, Users, Palette, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { AppLayout } from '@/components/app-layout';
import { useCRM } from '@/lib/context';
import { formatRoleLabel } from '@/lib/rbac';
import { logoutApi } from '@/lib/api-client';
import { useRouter } from 'next/navigation';
import type { UserPreferences } from '@/lib/types';

const NOTIFICATION_ITEMS: {
  key: keyof UserPreferences['notifications'];
  label: string;
  description: string;
}[] = [
  { key: 'dealUpdates', label: 'Deal Updates', description: 'Get notified when deals change status' },
  { key: 'taskReminders', label: 'Task Reminders', description: 'Receive reminders for upcoming tasks' },
  { key: 'contactChanges', label: 'Contact Changes', description: 'Be notified of contact updates' },
  { key: 'teamActivity', label: 'Team Activity', description: 'See what your team is working on' },
  { key: 'weeklySummary', label: 'Weekly Summary', description: 'Receive a weekly performance summary' },
];

const LANGUAGES: { code: string; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
];

export default function SettingsPage() {
  const {
    currentUser,
    preferences,
    team,
    updateProfileName,
    updatePreferences,
    changePassword,
  } = useCRM();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'team' | 'appearance'>(
    'account'
  );

  const [name, setName] = useState(currentUser.name);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [savingNotif, setSavingNotif] = useState(false);
  const [savingAppearance, setSavingAppearance] = useState(false);

  useEffect(() => {
    setName(currentUser.name);
  }, [currentUser.name]);

  const settings = [
    { id: 'account' as const, label: 'Account', icon: Lock },
    { id: 'notifications' as const, label: 'Notifications', icon: Bell },
    { id: 'team' as const, label: 'Team', icon: Users },
    { id: 'appearance' as const, label: 'Appearance', icon: Palette },
  ];

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="space-y-1">
              {settings.map((setting) => {
                const Icon = setting.icon;
                const isActive = activeTab === setting.id;
                return (
                  <button
                    key={setting.id}
                    type="button"
                    onClick={() => setActiveTab(setting.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{setting.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            {activeTab === 'account' && (
              <Card className="p-8 bg-card border border-border shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6">Account Settings</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <input
                      type="email"
                      readOnly
                      value={currentUser.email}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-muted/50 text-foreground"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Email is tied to your login and cannot be changed here.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Role (RBAC)</label>
                    <input
                      type="text"
                      readOnly
                      value={formatRoleLabel(currentUser.role)}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-muted/50 text-foreground"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Permissions are enforced on the server. Contact an administrator to change your role.
                    </p>
                  </div>

                  <div className="pt-4 flex flex-wrap gap-3">
                    <Button
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      disabled={savingProfile || name.trim() === currentUser.name}
                      onClick={async () => {
                        setSavingProfile(true);
                        try {
                          await updateProfileName(name.trim());
                          toast.success('Profile updated');
                        } catch (e) {
                          toast.error(e instanceof Error ? e.message : 'Could not save profile');
                        } finally {
                          setSavingProfile(false);
                        }
                      }}
                    >
                      {savingProfile ? 'Saving…' : 'Save Changes'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setName(currentUser.name)}
                      disabled={savingProfile}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-border">
                  <h3 className="text-lg font-bold text-foreground mb-6">Password</h3>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={currentPw}
                        onChange={(e) => setCurrentPw(e.target.value)}
                        autoComplete="current-password"
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">New Password</label>
                      <input
                        type="password"
                        value={newPw}
                        onChange={(e) => setNewPw(e.target.value)}
                        autoComplete="new-password"
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="At least 8 characters"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPw}
                        onChange={(e) => setConfirmPw(e.target.value)}
                        autoComplete="new-password"
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="••••••••"
                      />
                    </div>
                    <Button
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      disabled={savingPw}
                      onClick={async () => {
                        if (newPw !== confirmPw) {
                          toast.error('New passwords do not match');
                          return;
                        }
                        if (newPw.length < 8) {
                          toast.error('New password must be at least 8 characters');
                          return;
                        }
                        setSavingPw(true);
                        try {
                          await changePassword(currentPw, newPw);
                          toast.success('Password updated');
                          setCurrentPw('');
                          setNewPw('');
                          setConfirmPw('');
                        } catch (e) {
                          toast.error(e instanceof Error ? e.message : 'Could not update password');
                        } finally {
                          setSavingPw(false);
                        }
                      }}
                    >
                      {savingPw ? 'Updating…' : 'Update Password'}
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'notifications' && (
              <Card className="p-8 bg-card border border-border shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-2">Notification Preferences</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Stored for your account and used for in-app defaults.
                </p>
                <div className="space-y-4">
                  {NOTIFICATION_ITEMS.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 p-4 border border-border rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-foreground">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                      <Switch
                        checked={preferences.notifications[item.key]}
                        onCheckedChange={async (checked) => {
                          setSavingNotif(true);
                          try {
                            await updatePreferences({
                              notifications: { [item.key]: checked },
                            });
                            toast.success('Notification preference saved');
                          } catch (e) {
                            toast.error(e instanceof Error ? e.message : 'Could not save');
                          } finally {
                            setSavingNotif(false);
                          }
                        }}
                        disabled={savingNotif}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {activeTab === 'team' && (
              <Card className="p-8 bg-card border border-border shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-2">Team Members</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Users in your workspace (read-only directory).
                </p>
                <div className="space-y-4">
                  {team.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{member.name}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {formatRoleLabel(member.role)} · {member.email}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {activeTab === 'appearance' && (
              <Card className="p-8 bg-card border border-border shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6">Appearance</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-4">Theme</label>
                    <div className="flex flex-wrap gap-3">
                      {(
                        [
                          { id: 'light' as const, label: 'Light' },
                          { id: 'dark' as const, label: 'Dark' },
                          { id: 'system' as const, label: 'System' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={savingAppearance}
                          onClick={async () => {
                            setSavingAppearance(true);
                            try {
                              await updatePreferences({ theme: opt.id });
                              toast.success('Theme saved');
                            } catch (e) {
                              toast.error(e instanceof Error ? e.message : 'Could not save theme');
                            } finally {
                              setSavingAppearance(false);
                            }
                          }}
                          className={`px-4 py-2 rounded-lg border transition-colors ${
                            preferences.theme === opt.id
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-border hover:border-primary bg-background'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Language</label>
                    <select
                      value={preferences.language}
                      disabled={savingAppearance}
                      onChange={async (e) => {
                        setSavingAppearance(true);
                        try {
                          await updatePreferences({ language: e.target.value });
                          toast.success('Language preference saved');
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : 'Could not save');
                        } finally {
                          setSavingAppearance(false);
                        }
                      }}
                      className="w-full max-w-md px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground mt-2">
                      UI copy remains English; this preference is stored for your profile.
                    </p>
                  </div>
                </div>
              </Card>
            )}

            <Card className="p-8 bg-muted/40 border border-border">
              <h3 className="text-lg font-bold text-foreground mb-2">Session</h3>
              <p className="text-sm text-muted-foreground mb-4">Sign out on this device.</p>
              <Button
                variant="outline"
                className="gap-2"
                onClick={async () => {
                  await logoutApi();
                  router.push('/login');
                  router.refresh();
                }}
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
