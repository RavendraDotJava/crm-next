'use client';

import { useState } from 'react';
import { Search, Filter, Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { useCRM } from '@/lib/context';
import { AddDealModal } from '@/components/modals/add-deal-modal';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import type { Deal } from '@/lib/types';

export default function DealsPage() {
  const { deals, can, deleteDeal } = useCRM();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'discovery' | 'negotiation' | 'closing'>(
    'all'
  );
  const [addOpen, setAddOpen] = useState(false);
  const [editDeal, setEditDeal] = useState<Deal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Deal | null>(null);

  const filteredDeals = deals
    .filter((deal) => {
      const matchesSearch =
        deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || deal.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => b.value - a.value);

  const getTotalPipelineValue = () => filteredDeals.reduce((sum, deal) => sum + deal.value, 0);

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

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteDeal(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <AppLayout>
      <div className="p-8 space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Deals</h1>
            <p className="text-muted-foreground mt-2">Track and manage your sales pipeline</p>
          </div>
          {can('deals', 'create') ? (
            <Button
              onClick={() => {
                setEditDeal(null);
                setAddOpen(true);
              }}
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Deal
            </Button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-border/60 bg-card p-4">
            <p className="text-sm text-muted-foreground">Total Pipeline Value</p>
            <p className="text-2xl font-bold text-foreground mt-2">
              ${(getTotalPipelineValue() / 1000).toFixed(0)}K
            </p>
          </Card>
          <Card className="border-border/60 bg-card p-4">
            <p className="text-sm text-muted-foreground">Total Deals</p>
            <p className="text-2xl font-bold text-foreground mt-2">{filteredDeals.length}</p>
          </Card>
          <Card className="border-border/60 bg-card p-4">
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

        <div className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-xs relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search deals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-border/60 bg-muted/50 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary/40 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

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

        <div className="space-y-4">
          {filteredDeals.map((deal) => (
            <Card
              key={deal.id}
              className="border-border/60 bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/[0.04] motion-reduce:hover:translate-y-0 dark:hover:shadow-black/20"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {deal.company.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-foreground">{deal.title}</h3>
                      <p className="text-sm text-muted-foreground">{deal.company}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-foreground">${deal.value.toLocaleString()}</p>
                    <span
                      className={`inline-block text-xs px-3 py-1 rounded-full font-medium mt-2 ${getStatusColor(
                        deal.status
                      )}`}
                    >
                      {deal.status.charAt(0).toUpperCase() + deal.status.slice(1)}
                    </span>
                  </div>
                  {can('deals', 'update') || can('deals', 'delete') ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="p-2 hover:bg-muted rounded-lg text-muted-foreground"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {can('deals', 'update') ? (
                          <DropdownMenuItem
                            onClick={() => {
                              setEditDeal(deal);
                            }}
                          >
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                        ) : null}
                        {can('deals', 'delete') ? (
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setDeleteTarget(deal)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        ) : null}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : null}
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
          <Card className="border-border/60 bg-card p-12 text-center">
            <p className="text-muted-foreground text-lg">No deals found</p>
          </Card>
        )}

        <AddDealModal
          open={addOpen || !!editDeal}
          onOpenChange={(o) => {
            if (!o) {
              setEditDeal(null);
              setAddOpen(false);
            }
          }}
          deal={editDeal}
        />

        <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete deal?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove &quot;{deleteTarget?.title}&quot; and unlink related tasks from this deal.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDelete}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
