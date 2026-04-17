'use client';

import { useMemo, useState, useEffect } from 'react';
import { Download, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { useCRM } from '@/lib/context';
import { DashboardSkeleton } from '@/components/skeletons';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function ReportsPage() {
  const { deals, tasks, contacts } = useCRM();

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalRevenue = deals.reduce((sum, deal) => sum + deal.value, 0);
    const averageDealValue = deals.length > 0 ? totalRevenue / deals.length : 0;

    const dealsByStatus = {
      discovery: deals.filter((d) => d.status === 'discovery').length,
      negotiation: deals.filter((d) => d.status === 'negotiation').length,
      closing: deals.filter((d) => d.status === 'closing').length,
    };

    const tasksByPriority = {
      high: tasks.filter((t) => t.priority === 'high').length,
      medium: tasks.filter((t) => t.priority === 'medium').length,
      low: tasks.filter((t) => t.priority === 'low').length,
    };

    const contactsByStatus = {
      lead: contacts.filter((c) => c.status === 'lead').length,
      active: contacts.filter((c) => c.status === 'active').length,
      inactive: contacts.filter((c) => c.status === 'inactive').length,
    };

    const completionRate =
      tasks.length > 0
        ? Math.round(
            (tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100
          )
        : 0;

    return {
      totalRevenue,
      averageDealValue,
      dealsByStatus,
      tasksByPriority,
      contactsByStatus,
      completionRate,
    };
  }, [deals, tasks, contacts]);

  const dealStatusData = [
    { name: 'Discovery', value: metrics.dealsByStatus.discovery, fill: '#c084fc' },
    { name: 'Negotiation', value: metrics.dealsByStatus.negotiation, fill: '#3b82f6' },
    { name: 'Closing', value: metrics.dealsByStatus.closing, fill: '#10b981' },
  ];

  const taskPriorityData = [
    { name: 'High', value: metrics.tasksByPriority.high, fill: '#ef4444' },
    { name: 'Medium', value: metrics.tasksByPriority.medium, fill: '#f59e0b' },
    { name: 'Low', value: metrics.tasksByPriority.low, fill: '#10b981' },
  ];

  const contactStatusData = [
    { name: 'Leads', value: metrics.contactsByStatus.lead, fill: '#8b5cf6' },
    { name: 'Active', value: metrics.contactsByStatus.active, fill: '#10b981' },
    { name: 'Inactive', value: metrics.contactsByStatus.inactive, fill: '#d1d5db' },
  ];

  const monthlyData = [
    { month: 'Jan', revenue: 12000, deals: 3 },
    { month: 'Feb', revenue: 15000, deals: 4 },
    { month: 'Mar', revenue: 18000, deals: 5 },
    { month: 'Apr', revenue: 22000, deals: 6 },
    { month: 'May', revenue: 19000, deals: 5 },
    { month: 'Jun', revenue: 25000, deals: 7 },
  ];

  return (
    <AppLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Reports</h1>
            <p className="text-muted-foreground mt-2">Analyze your sales performance and metrics</p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 bg-white border-none shadow-sm">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="text-3xl font-bold text-foreground mt-2">
              ${(metrics.totalRevenue / 1000).toFixed(0)}K
            </p>
          </Card>
          <Card className="p-6 bg-white border-none shadow-sm">
            <p className="text-sm text-muted-foreground">Average Deal Value</p>
            <p className="text-3xl font-bold text-foreground mt-2">
              ${(metrics.averageDealValue / 1000).toFixed(1)}K
            </p>
          </Card>
          <Card className="p-6 bg-white border-none shadow-sm">
            <p className="text-sm text-muted-foreground">Task Completion Rate</p>
            <p className="text-3xl font-bold text-foreground mt-2">{metrics.completionRate}%</p>
          </Card>
          <Card className="p-6 bg-white border-none shadow-sm">
            <p className="text-sm text-muted-foreground">Total Contacts</p>
            <p className="text-3xl font-bold text-foreground mt-2">{contacts.length}</p>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Deal Status Distribution */}
          <Card className="p-6 bg-white border-none shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Deals by Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dealStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dealStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          {/* Task Priority Distribution */}
          <Card className="p-6 bg-white border-none shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Tasks by Priority</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={taskPriorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {taskPriorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          {/* Contact Status Distribution */}
          <Card className="p-6 bg-white border-none shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Contacts by Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={contactStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {contactStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          {/* Monthly Revenue & Deals */}
          <Card className="p-6 bg-white border-none shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Monthly Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#999" />
                <YAxis stroke="#999" />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#3b82f6" name="Revenue ($)" />
                <Bar dataKey="deals" fill="#10b981" name="Deals" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
