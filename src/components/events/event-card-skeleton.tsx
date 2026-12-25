import { Card, Skeleton } from '@/components/ui/primitives';

export function EventCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <div className="border-t border-slate-100 pt-4">
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      </div>
    </Card>
  );
}
