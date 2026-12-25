import { EventCardSkeleton } from '@/components/events/event-card-skeleton';
import { Skeleton } from '@/components/ui/primitives';

export default function EventsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-36 w-full rounded-2xl" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <EventCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}
