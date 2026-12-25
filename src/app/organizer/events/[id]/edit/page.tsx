import { notFound } from 'next/navigation';
import { EventForm } from '@/components/organizer/event-form';
import { requireRole } from '@/lib/auth';
import { getOrganizerEventById } from '@/lib/queries/organizer';

export const dynamic = 'force-dynamic';

function toDateTimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole('organizer');
  const { id } = await params;
  const event = await getOrganizerEventById(id, user.id);

  if (!event) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-950">
          Edit Event: {event.title}
        </h2>
        <p className="text-sm text-slate-600">
          Perbarui informasi event, kuota, tiket, dan jadwal sesi.
        </p>
      </div>
      <EventForm
        mode="edit"
        eventId={event.id}
        defaultValues={{
          title: event.title,
          subtitle: event.subtitle ?? '',
          description: event.description,
          category: event.category,
          status: event.status,
          is_featured: event.isFeatured,
          cover_image_url: event.coverImageUrl ?? '',
          venue_name: event.venueName,
          venue_address: event.venueAddress,
          city: event.city,
          start_date: toDateTimeLocal(event.startDate),
          end_date: toDateTimeLocal(event.endDate),
          total_quota: event.totalQuota,
          has_seat_map: event.hasSeatMap,
          tiers: event.ticketTiers.map((t) => ({
            id: t.id,
            name: t.name,
            description: t.description ?? '',
            price_idr: t.priceIdr,
            quota: t.quota,
            benefits: Array.isArray(t.benefits) ? (t.benefits as string[]) : [],
          })),
          sessions: event.sessions.map((s) => ({
            id: s.id,
            day_number: s.dayNumber,
            session_date: s.sessionDate.toISOString().slice(0, 10),
            start_time: s.startTime,
            end_time: s.endTime,
            title: s.title,
            description: s.description ?? '',
            room: s.room ?? '',
            track: s.track ?? '',
          })),
        }}
      />
    </div>
  );
}
