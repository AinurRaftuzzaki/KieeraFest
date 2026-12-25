import Link from 'next/link';
import { CalendarX2 } from 'lucide-react';
import { EventCard } from '@/components/events/event-card';
import { EventFilters } from '@/components/events/event-filters';
import { Button } from '@/components/ui/primitives';
import {
  getPublishedCities,
  getPublishedEvents,
  type EventFilterParams,
} from '@/lib/queries/events';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Jelajahi Event',
  description: 'Temukan konferensi, workshop, dan festival sesuai minatmu.',
};

interface EventsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const sp = await searchParams;
  const filters: EventFilterParams = {
    q: typeof sp.q === 'string' ? sp.q : undefined,
    category: typeof sp.category === 'string' ? sp.category : undefined,
    city: typeof sp.city === 'string' ? sp.city : undefined,
    price:
      sp.price === 'free' || sp.price === 'paid' ? sp.price : 'all',
    dateRange:
      sp.dateRange === 'ongoing' ||
      sp.dateRange === 'upcoming' ||
      sp.dateRange === 'this_month' ||
      sp.dateRange === 'next_30_days'
        ? sp.dateRange
        : 'all',
    sort:
      sp.sort === 'popular' ||
      sp.sort === 'price_asc' ||
      sp.sort === 'price_desc'
        ? sp.sort
        : 'soonest',
  };

  const [events, cities] = await Promise.all([
    getPublishedEvents(filters),
    getPublishedCities(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
          Jelajahi Event
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Filter berdasarkan kategori, lokasi, rentang waktu, dan harga tiket.
        </p>
      </div>

      <EventFilters cities={cities} />

      <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
        <p>
          Menampilkan <strong className="text-slate-900">{events.length}</strong>{' '}
          event tersedia
        </p>
      </div>

      {events.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <CalendarX2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            Tidak ada event yang cocok
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Coba ubah kata kunci pencarian atau reset filter untuk melihat semua
            event yang tersedia.
          </p>
          <Link href="/events" className="mt-5">
            <Button variant="outline">Tampilkan Semua Event</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
