'use client';

import { useCallback, useMemo } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { useCRM } from '@/lib/context';
import { formatUsd } from '@/lib/format-currency';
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

function csvEscape(cell: string | number): string {
  const s = String(cell);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const text = rows.map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { deals, tasks, contacts, monthlyPerformance } = useCRM();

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

  const exportReport = useCallback(() => {
    const generated = new Date().toISOString().slice(0, 10);
    const rows: (string | number)[][] = [
      ['CRM Report', generated],
      [],
      ['KPI', 'Value'],
      ['Total revenue', metrics.totalRevenue],
      ['Average deal value', metrics.averageDealValue],
      ['Task completion %', metrics.completionRate],
      ['Contact count', contacts.length],
      [],
      ['Deals', 'Title', 'Company', 'Value', 'Probability', 'Status'],
      ...deals.map((d) => [
        d.id,
        d.title,
        d.company,
        d.value,
        d.probability,
        d.status,
      ]),
      [],
      ['Tasks', 'Title', 'Priority', 'Status', 'Due'],
      ...tasks.map((t) => [
        t.id,
        t.title,
        t.priority,
        t.status,
        t.dueDate instanceof Date ? t.dueDate.toISOString() : String(t.dueDate),
      ]),
      [],
      ['Contacts', 'Name', 'Email', 'Company', 'Status'],
      ...contacts.map((c) => [c.id, c.name, c.email, c.company, c.status]),
      [],
      ['Month', 'Revenue', 'Deals'],
      ...monthlyPerformance.map((m) => [m.month, m.revenue, m.deals]),
    ];
    downloadCsv(`crm-report-${generated}.csv`, rows);
    toast.success('Report downloaded');
  }, [contacts.length, contacts, deals, metrics, monthlyPerformance, tasks]);

  const pieSum = (data: { value: number }[]) => data.reduce((a, d) => a + d.value, 0);

  return (
    <AppLayout>
      <div className="p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Reports</h1>
            <p className="text-muted-foreground mt-2">Analyze your sales performance and metrics</p>
          </div>
          <Button
            type="button"
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 shrink-0"
            onClick={exportReport}
          >
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 bg-card border border-border shadow-sm">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="text-3xl font-bold text-foreground mt-2">{formatUsd(metrics.totalRevenue)}</p>
          </Card>
          <Card className="p-6 bg-card border border-border shadow-sm">
            <p className="text-sm text-muted-foreground">Average Deal Value</p>
            <p className="text-3xl font-bold text-foreground mt-2">
              {formatUsd(metrics.averageDealValue)}
            </p>
          </Card>
          <Card className="p-6 bg-card border border-border shadow-sm">
            <p className="text-sm text-muted-foreground">Task Completion Rate</p>
            <p className="text-3xl font-bold text-foreground mt-2">{metrics.completionRate}%</p>
          </Card>
          <Card className="p-6 bg-card border border-border shadow-sm">
            <p className="text-sm text-muted-foreground">Total Contacts</p>
            <p className="text-3xl font-bold text-foreground mt-2">{contacts.length}</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-card border border-border shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Deals by Status</h3>
            {pieSum(dealStatusData) === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                No deals yet — counts will appear when you add deals.
              </div>
            ) : (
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
            )}
          </Card>

          <Card className="p-6 bg-card border border-border shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Tasks by Priority</h3>
            {pieSum(taskPriorityData) === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                No tasks yet — add tasks to see this chart.
              </div>
            ) : (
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
            )}
          </Card>

          <Card className="p-6 bg-card border border-border shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Contacts by Status</h3>
            {pieSum(contactStatusData) === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                No contacts yet — add contacts to see this chart.
              </div>
            ) : (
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
            )}
          </Card>

          <Card className="p-6 bg-card border border-border shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-6">Monthly Performance</h3>
            {monthlyPerformance.length === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                No monthly performance data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Revenue ($)" />
                  <Bar dataKey="deals" fill="#10b981" name="Deals" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
