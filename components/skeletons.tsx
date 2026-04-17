import { Card } from '@/components/ui/card';

export function MetricSkeleton() {
  return (
    <Card className="p-6 bg-white border-none shadow-sm">
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
        <div className="h-8 bg-gray-200 rounded w-32 animate-pulse" />
        <div className="h-4 bg-gray-200 rounded w-full animate-pulse" />
      </div>
    </Card>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="p-8 space-y-8">
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-10 bg-gray-200 rounded w-64 animate-pulse" />
        <div className="h-4 bg-gray-200 rounded w-96 animate-pulse" />
      </div>

      {/* Metrics grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <MetricSkeleton key={i} />
        ))}
      </div>

      {/* Charts skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6 bg-white border-none shadow-sm">
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse mb-4" />
          <div className="h-64 bg-gray-200 rounded animate-pulse" />
        </Card>
        <Card className="p-6 bg-white border-none shadow-sm">
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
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
        <Card key={i} className="p-4 bg-white border-none shadow-sm">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 bg-gray-200 rounded-full animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-48 animate-pulse" />
              <div className="h-3 bg-gray-200 rounded w-64 animate-pulse" />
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
        <Card key={i} className="p-4 bg-white border-none shadow-sm">
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-56 animate-pulse" />
            <div className="h-2 bg-gray-200 rounded w-full animate-pulse" />
            <div className="flex justify-between">
              <div className="h-3 bg-gray-200 rounded w-24 animate-pulse" />
              <div className="h-3 bg-gray-200 rounded w-16 animate-pulse" />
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
        <div key={i} className="flex items-center gap-3 p-3 bg-gray-100 rounded-lg animate-pulse">
          <div className="h-5 w-5 bg-gray-200 rounded" />
          <div className="flex-1 space-y-1">
            <div className="h-3 bg-gray-200 rounded w-48" />
            <div className="h-2 bg-gray-200 rounded w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}
