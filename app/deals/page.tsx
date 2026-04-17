'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, Plus, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { useCRM } from '@/lib/context';
import { DealListSkeleton } from '@/components/skeletons';
import { AddDealModal } from '@/components/modals/add-deal-modal';

export default function DealsPage() {
  const { deals } = useCRM();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'discovery' | 'negotiation' | 'closing'>(
    'all'
  );
  const [addDealOpen, setAddDealOpen] = useState(false);

  // Filter and sort deals
  const filteredDeals = deals
    .filter((deal) => {
      const matchesSearch =
        deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.company.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || deal.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => b.value - a.value);

  const getTotalPipelineValue = () => {
    return filteredDeals.reduce((sum, deal) => sum + deal.value, 0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'discovery':
        return 'bg-purple-100 text-purple-700';
      case 'negotiation':
        return 'bg-blue-100 text-blue-700';
      case 'closing':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 75) return 'text-green-600';
    if (probability >= 50) return 'text-blue-600';
    if (probability >= 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDealDate = (date: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  return (
    <AppLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Deals</h1>
            <p className="text-muted-foreground mt-2">Track and manage your sales pipeline</p>
          </div>
          <Button
            onClick={() => setAddDealOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Deal
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-white border-none shadow-sm">
            <p className="text-sm text-muted-foreground">Total Pipeline Value</p>
            <p className="text-2xl font-bold text-foreground mt-2">
              ${(getTotalPipelineValue() / 1000).toFixed(0)}K
            </p>
          </Card>
          <Card className="p-4 bg-white border-none shadow-sm">
            <p className="text-sm text-muted-foreground">Total Deals</p>
            <p className="text-2xl font-bold text-foreground mt-2">{filteredDeals.length}</p>
          </Card>
          <Card className="p-4 bg-white border-none shadow-sm">
            <p className="text-sm text-muted-foreground">Average Probability</p>
            <p className="text-2xl font-bold text-foreground mt-2">
              {(
                filteredDeals.reduce((sum, d) => sum + d.probability, 0) / filteredDeals.length ||
                0
              ).toFixed(0)}
              %
            </p>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-xs relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search deals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-border text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Status Filter Buttons */}
        <div className="flex gap-2 flex-wrap">
          {[
            { value: 'all' as const, label: 'All Deals' },
            { value: 'discovery' as const, label: 'Discovery' },
            { value: 'negotiation' as const, label: 'Negotiation' },
            { value: 'closing' as const, label: 'Closing' },
          ].map((option) => (
            <Button
              key={option.value}
              variant={statusFilter === option.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>

        {/* Deals List */}
        <div className="space-y-4">
          {filteredDeals.map((deal) => (
            <Card
              key={deal.id}
              className="p-6 bg-white border-none shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {deal.company.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-foreground">{deal.title}</h3>
                      <p className="text-sm text-muted-foreground">{deal.company}</p>
                    </div>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="text-2xl font-bold text-foreground">
                    ${deal.value.toLocaleString()}
                  </p>
                  <span
                    className={`inline-block text-xs px-3 py-1 rounded-full font-medium mt-2 ${getStatusColor(
                      deal.status
                    )}`}
                  >
                    {deal.status.charAt(0).toUpperCase() + deal.status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-muted-foreground">Probability</p>
                    <p className={`text-sm font-bold ${getProbabilityColor(deal.probability)}`}>
                      {deal.probability}%
                    </p>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full"
                      style={{ width: `${deal.probability}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <p>Created {formatDealDate(deal.createdAt)}</p>
                  <p>Due {formatDealDate(deal.dueDate)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredDeals.length === 0 && (
          <Card className="p-12 bg-white border-none shadow-sm text-center">
            <p className="text-muted-foreground text-lg">No deals found</p>
          </Card>
        )}

        <AddDealModal open={addDealOpen} onOpenChange={setAddDealOpen} />
      </div>
    </AppLayout>
  );
}
