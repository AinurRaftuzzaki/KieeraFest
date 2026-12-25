import {
  AttendeeTable,
  type AttendeeRow,
} from '@/components/organizer/attendee-table';
import { requireRole } from '@/lib/auth';
import {
  getOrganizerAttendees,
  getOrganizerEvents,
} from '@/lib/queries/organizer';

export const dynamic = 'force-dynamic';

export default async function OrganizerAttendeesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireRole('organizer');
  const sp = await searchParams;

  const [attendees, events] = await Promise.all([
    getOrganizerAttendees(user.id, {
      q: typeof sp.q === 'string' ? sp.q : undefined,
      eventId: typeof sp.eventId === 'string' ? sp.eventId : undefined,
      status: typeof sp.status === 'string' ? sp.status : undefined,
    }),
    getOrganizerEvents(user.id),
  ]);

  const rows: AttendeeRow[] = attendees.map((a) => ({
    id: a.id,
    eventId: a.event.id,
    ticketCode: a.ticketCode,
    attendeeName: a.attendeeName,
    attendeeEmail: a.attendeeEmail,
    attendeeOrg: a.attendeeOrg,
    totalPaidIdr: a.totalPaidIdr,
    status: a.status,
    createdAt: a.createdAt.toISOString(),
    eventTitle: a.event.title,
    tierName: a.ticketTier.name,
    seatCode: a.seat?.seatCode ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-950">
          Daftar Peserta ({rows.length})
        </h2>
        <p className="text-sm text-slate-600">
          Cari peserta, filter per event atau status kehadiran, dan ekspor data
          ke format CSV.
        </p>
      </div>

      <AttendeeTable
        attendees={rows}
        events={events.map((e) => ({ id: e.id, title: e.title }))}
      />
    </div>
  );
}
