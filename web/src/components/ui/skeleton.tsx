import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('mesophia-shimmer rounded-xl', className)} aria-hidden="true" />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2.5', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => (
        <Skeleton
          key={idx}
          className={cn(
            'h-3.5 rounded-lg',
            idx === 0 ? 'w-3/5 h-4' : idx === lines - 1 ? 'w-2/5' : 'w-full',
          )}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] p-5 space-y-4 shadow-sm shadow-[#0F3D2E]/[0.03]',
        className,
      )}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-9 rounded-xl" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <SkeletonText lines={2} />
      <Skeleton className="h-2 w-full rounded-full" />
    </div>
  );
}

export function SkeletonTable({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] divide-y divide-[#DDD5C5]/70 overflow-hidden',
        className,
      )}
      aria-hidden="true"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 p-4">
          <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2 rounded-lg" />
            <Skeleton className="h-3 w-1/3 rounded-lg" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}
