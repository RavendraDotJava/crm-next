'use client';

import { useState } from 'react';
import { BarChart3, TrendingUp, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { MetricCard } from '@/components/metric-card';
import { ActivityItem } from '@/components/activity-item';
import { useCRM } from '@/lib/context';
import { DashboardSkeleton } from '@/components/skeletons';
import { AddContactModal } from '@/components/modals/add-contact-modal';
import { AddDealModal } from '@/components/modals/add-deal-modal';
import { AddTaskModal } from '@/components/modals/add-task-modal';
import { SalesChart } from './components/sales-chart';

export default function DashboardPage() {
  const { deals, activities, contacts, tasks } = useCRM();
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('30d');
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [addDealOpen, setAddDealOpen] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);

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
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Dashboard Overview</h1>
            <p className="text-muted-foreground mt-2">Welcome back, Alex. Your curated performance for Q3.</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={timeRange === '7d' ? 'default' : 'outline'}
              onClick={() => setTimeRange('7d')}
              size="sm"
            >
              Last 7 Days
            </Button>
            <Button
              variant={timeRange === '30d' ? 'default' : 'outline'}
              onClick={() => setTimeRange('30d')}
              size="sm"
            >
              Last 30 Days
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
              <BarChart3 className="w-4 h-4" />
              Export Report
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
          <Card className="lg:col-span-2 p-6 bg-white border-none shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-foreground">Sales Performance</h2>
              <p className="text-sm text-muted-foreground">Revenue trajectory by vertical</p>
            </div>
            <SalesChart />
          </Card>

          {/* Recent Activity */}
          <Card className="p-6 bg-white border-none shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-foreground">Recent Activity</h2>
              <p className="text-sm text-muted-foreground uppercase tracking-wide mt-1">Live Updates</p>
            </div>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          </Card>
        </div>

        {/* Top Deals */}
        <Card className="p-6 bg-white border-none shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-foreground">Top Deals</h2>
            <p className="text-sm text-muted-foreground">Highest value active negotiations</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Company</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Value</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Probability</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {topDeals.map((deal) => (
                  <tr key={deal.id} className="border-b border-border last:border-b-0">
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
                        className={`text-xs px-3 py-1 rounded-full font-medium ${
                          deal.status === 'closing'
                            ? 'bg-green-100 text-green-700'
                            : deal.status === 'negotiation'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-purple-100 text-purple-700'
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

      {/* Modals */}
      <AddContactModal open={addContactOpen} onOpenChange={setAddContactOpen} />
      <AddDealModal open={addDealOpen} onOpenChange={setAddDealOpen} />
      <AddTaskModal open={addTaskOpen} onOpenChange={setAddTaskOpen} />
    </AppLayout>
  );
}
