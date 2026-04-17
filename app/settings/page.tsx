'use client';

import { useState, useEffect } from 'react';
import { Bell, Lock, Users, Palette, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { useCRM } from '@/lib/context';

export default function SettingsPage() {
  const { currentUser } = useCRM();
  const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'team' | 'appearance'>(
    'account'
  );

  const settings = [
    { id: 'account', label: 'Account', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ] as const;

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <div className="space-y-1">
              {settings.map((setting) => {
                const Icon = setting.icon;
                const isActive = activeTab === setting.id;
                return (
                  <button
                    key={setting.id}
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

          {/* Settings Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Account Settings */}
            {activeTab === 'account' && (
              <Card className="p-8 bg-white border-none shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6">Account Settings</h2>

                {/* Profile Information */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      defaultValue={currentUser.name}
                      className="w-full px-4 py-2 rounded-lg border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      defaultValue={currentUser.email}
                      className="w-full px-4 py-2 rounded-lg border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Role</label>
                    <input
                      type="text"
                      defaultValue={currentUser.role}
                      className="w-full px-4 py-2 rounded-lg border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="pt-4 flex gap-3">
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      Save Changes
                    </Button>
                    <Button variant="outline">Cancel</Button>
                  </div>
                </div>

                {/* Password Section */}
                <div className="mt-8 pt-8 border-t border-border">
                  <h3 className="text-lg font-bold text-foreground mb-6">Password</h3>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2 rounded-lg border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2 rounded-lg border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="••••••••"
                      />
                    </div>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      Update Password
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Notifications Settings */}
            {activeTab === 'notifications' && (
              <Card className="p-8 bg-white border-none shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6">Notification Preferences</h2>
                <div className="space-y-4">
                  {[
                    { label: 'Deal Updates', description: 'Get notified when deals change status' },
                    {
                      label: 'Task Reminders',
                      description: 'Receive reminders for upcoming tasks',
                    },
                    { label: 'Contact Changes', description: 'Be notified of contact updates' },
                    { label: 'Team Activity', description: 'See what your team is working on' },
                    {
                      label: 'Weekly Summary',
                      description: 'Receive a weekly performance summary',
                    },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-5 h-5" />
                    </div>
                  ))}
                </div>
                <Button className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90">
                  Save Preferences
                </Button>
              </Card>
            )}

            {/* Team Settings */}
            {activeTab === 'team' && (
              <Card className="p-8 bg-white border-none shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6">Team Members</h2>
                <div className="space-y-4">
                  {[
                    { name: 'Alex Rivera', role: 'Sales Director', email: 'alex@company.com' },
                    { name: 'Sarah Chen', role: 'Account Manager', email: 'sarah@company.com' },
                    { name: 'Mark Thompson', role: 'Sales Rep', email: 'mark@company.com' },
                  ].map((member) => (
                    <div
                      key={member.email}
                      className="flex items-center justify-between p-4 border border-border rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-foreground">{member.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {member.role} • {member.email}
                        </p>
                      </div>
                      <button className="px-3 py-1 text-sm border border-border rounded-lg hover:bg-muted transition-colors">
                        Manage
                      </button>
                    </div>
                  ))}
                </div>
                <Button className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  <span>+</span> Add Team Member
                </Button>
              </Card>
            )}

            {/* Appearance Settings */}
            {activeTab === 'appearance' && (
              <Card className="p-8 bg-white border-none shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6">Appearance</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-4">
                      Theme
                    </label>
                    <div className="flex gap-4">
                      {['Light', 'Dark', 'Auto'].map((theme) => (
                        <button
                          key={theme}
                          className={`px-4 py-2 rounded-lg border transition-colors ${
                            theme === 'Light'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-border hover:border-primary'
                          }`}
                        >
                          {theme}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-4">
                      Language
                    </label>
                    <select className="w-full px-4 py-2 rounded-lg border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20">
                      <option>English</option>
                      <option>Spanish</option>
                      <option>French</option>
                      <option>German</option>
                    </select>
                  </div>

                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Save Preferences
                  </Button>
                </div>
              </Card>
            )}

            {/* Danger Zone */}
            <Card className="p-8 bg-red-50 border border-red-200">
              <h3 className="text-lg font-bold text-red-900 mb-4">Danger Zone</h3>
              <p className="text-sm text-red-700 mb-4">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <Button className="bg-red-600 text-white hover:bg-red-700 gap-2">
                <LogOut className="w-4 h-4" />
                Delete Account
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
