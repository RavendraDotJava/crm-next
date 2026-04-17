import { Card } from '@/components/ui/card';

export function MetricSkeleton() {
  return (
    <Card className="border-border/60 bg-card p-6">
      <div className="space-y-4">
        <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
        <div className="h-8 w-32 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-full animate-pulse rounded-md bg-muted" />
      </div>
    </Card>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8 p-8">
      <div className="space-y-2">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-muted" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <MetricSkeleton key={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="border-border/60 bg-card p-6 lg:col-span-2">
          <div className="mb-4 h-4 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </Card>
        <Card className="border-border/60 bg-card p-6">
          <div className="mb-4 h-4 w-48 animate-pulse rounded-md bg-muted" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function ContactListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="border-border/60 bg-card p-4">
          <div className="flex items-start gap-4">
            <div className="size-12 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 animate-pulse rounded-md bg-muted" />
              <div className="h-3 w-64 max-w-full animate-pulse rounded-md bg-muted" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function DealListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="border-border/60 bg-card p-4">
          <div className="space-y-3">
            <div className="h-4 w-56 animate-pulse rounded-md bg-muted" />
            <div className="h-2 w-full animate-pulse rounded-md bg-muted" />
            <div className="flex justify-between">
              <div className="h-3 w-24 animate-pulse rounded-md bg-muted" />
              <div className="h-3 w-16 animate-pulse rounded-md bg-muted" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function TaskListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-3 rounded-xl bg-muted/60 p-3"
        >
          <div className="size-5 rounded bg-muted" />
          <div className="flex-1 space-y-1">
            <div className="h-3 w-48 rounded bg-muted" />
            <div className="h-2 w-32 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
