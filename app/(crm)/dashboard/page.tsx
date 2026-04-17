'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, TrendingUp, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { MetricCard } from '@/components/metric-card';
import { ActivityItem } from '@/components/activity-item';
import { useCRM } from '@/lib/context';
import { AddContactModal } from '@/components/modals/add-contact-modal';
import { AddDealModal } from '@/components/modals/add-deal-modal';
import { AddTaskModal } from '@/components/modals/add-task-modal';
import { ActivityFormModal } from '@/components/modals/activity-form-modal';
import { SalesChart } from './components/sales-chart';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Activity } from '@/lib/types';

export default function DashboardPage() {
  const router = useRouter();
  const { deals, activities, contacts, tasks, salesChart, currentUser, can, deleteActivity } =
    useCRM();
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('30d');
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [addDealOpen, setAddDealOpen] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [activityEdit, setActivityEdit] = useState<Activity | null>(null);
  const [activityDelete, setActivityDelete] = useState<Activity | null>(null);

  // Calculate metrics directly without useMemo to avoid hook ordering issues
  const totalRevenue = deals.reduce((sum, deal) => sum + deal.value, 0);
  const newLeads = contacts.filter(c => c.status === 'lead').length;
  const dealsClosed = deals.filter(d => d.status === 'closing').length;
  const activeSalesReps = 3; // Mock data

  const metrics = {
    totalRevenue,
    newLeads,
    dealsClosed,
    activeSalesReps,
  };

  // Get recent activities
  const recentActivities = activities.slice(0, 4);

  // Get top deals
  const topDeals = deals
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  return (
    <AppLayout>
      <div className="space-y-8 p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Dashboard overview
            </h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Welcome back, {currentUser.name}. Here is your pipeline and activity at a glance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={timeRange === '7d' ? 'default' : 'outline'}
              onClick={() => setTimeRange('7d')}
              size="sm"
              className="rounded-lg"
            >
              Last 7 days
            </Button>
            <Button
              variant={timeRange === '30d' ? 'default' : 'outline'}
              onClick={() => setTimeRange('30d')}
              size="sm"
              className="rounded-lg"
            >
              Last 30 days
            </Button>
            <Button
              className="gap-2 rounded-lg bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/15"
              onClick={() => router.push('/reports')}
            >
              <BarChart3 className="size-4" />
              Reports
            </Button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            label="Total Revenue"
            value={`$${(metrics.totalRevenue / 1000).toFixed(1)}K`}
            change={-12}
            changeLabel="vs last month"
            icon={<TrendingUp className="w-6 h-6" />}
            subtext="75% of monthly target reached"
          />
          <MetricCard
            label="New Leads"
            value={metrics.newLeads}
            change={-8}
            changeLabel="vs last week"
            icon={<Users className="w-6 h-6" />}
            subtext="Consistent growth over last 7 days"
          />
          <MetricCard
            label="Deals Closed"
            value={metrics.dealsClosed}
            change={0}
            changeLabel="no change"
            icon={<Zap className="w-6 h-6" />}
            subtext={`${metrics.activeSalesReps} active sales representatives`}
          />
          <MetricCard
            label="Pipeline Value"
            value={`$${((metrics.totalRevenue * 1.5) / 1000).toFixed(0)}K`}
            change={15}
            changeLabel="vs last month"
            icon={<BarChart3 className="w-6 h-6" />}
            subtext="Strong momentum this quarter"
          />
        </div>

        {/* Charts and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Performance Chart */}
          <Card className="border-border/60 bg-card p-6 lg:col-span-2">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Sales performance</h2>
              <p className="text-sm text-muted-foreground">Revenue trajectory by vertical</p>
            </div>
            <SalesChart data={salesChart} />
          </Card>

          {/* Recent Activity */}
          <Card className="border-border/60 bg-card p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Recent activity</h2>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Live updates
              </p>
            </div>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <ActivityItem
                  key={activity.id}
                  activity={activity}
                  canEdit={can('activities', 'update')}
                  canDelete={can('activities', 'delete')}
                  onEdit={(a) => setActivityEdit(a)}
                  onDelete={(a) => setActivityDelete(a)}
                />
              ))}
            </div>
          </Card>
        </div>

        {/* Top Deals */}
        <Card className="border-border/60 bg-card p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Top deals</h2>
            <p className="text-sm text-muted-foreground">Highest value active negotiations</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border/50">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 bg-muted/40">
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Company</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Value</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Probability</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {topDeals.map((deal) => (
                  <tr
                    key={deal.id}
                    className="border-b border-border/40 transition-colors last:border-b-0 hover:bg-muted/40"
                  >
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-foreground">{deal.company}</p>
                        <p className="text-xs text-muted-foreground">{deal.title}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-medium text-foreground">
                      ${deal.value.toLocaleString()}
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-16 bg-muted rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-primary h-full rounded-full"
                          style={{ width: `${deal.probability}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{deal.probability}%</p>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          deal.status === 'closing'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : deal.status === 'negotiation'
                              ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                              : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                        }`}
                      >
                        {deal.status.charAt(0).toUpperCase() + deal.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <AddContactModal open={addContactOpen} onOpenChange={setAddContactOpen} />
      <AddDealModal open={addDealOpen} onOpenChange={setAddDealOpen} />
      <AddTaskModal open={addTaskOpen} onOpenChange={setAddTaskOpen} />
      <ActivityFormModal
        open={!!activityEdit}
        onOpenChange={(o) => {
          if (!o) setActivityEdit(null);
        }}
        activity={activityEdit}
      />
      <AlertDialog open={!!activityDelete} onOpenChange={(o) => !o && setActivityDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete activity?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove this entry from the activity feed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => {
                if (activityDelete) await deleteActivity(activityDelete.id);
                setActivityDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
