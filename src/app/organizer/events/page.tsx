import Link from 'next/link';
import { Calendar, MapPin, Plus, Users } from 'lucide-react';
import { OrganizerEventActions } from '@/components/organizer/event-actions';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { requireRole } from '@/lib/auth';
import { CATEGORY_LABELS } from '@/lib/queries/events';
import { getOrganizerEvents } from '@/lib/queries/organizer';
import { formatDateID } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function OrganizerEventsPage() {
  const user = await requireRole('organizer');
  const events = await getOrganizerEvents(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-950">
            Kelola Event ({events.length})
          </h2>
          <p className="text-sm text-slate-600">
            Atur status draft atau publish, perbarui jadwal, dan pantau kuota.
          </p>
        </div>
        <Link href="/organizer/events/new">
          <Button>
            <Plus className="h-4 w-4" />
            Buat Event Baru
          </Button>
        </Link>
      </div>

      {events.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-sm text-slate-600">
            Kamu belum memiliki event. Buat event pertamamu sekarang.
          </p>
          <Link href="/organizer/events/new" className="mt-4 inline-block">
            <Button>Buat Event Baru</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => (
            <Card key={ev.id} className="p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        ev.status === 'published'
                          ? 'emerald'
                          : ev.status === 'draft'
                          ? 'amber'
                          : 'rose'
                      }
                    >
                      {ev.status}
                    </Badge>
                    <Badge variant="default">
                      {CATEGORY_LABELS[ev.category] ?? ev.category}
                    </Badge>
                    {ev.isFeatured && <Badge variant="indigo">Unggulan</Badge>}
                  </div>

                  <h3 className="text-lg font-bold text-slate-950">
                    {ev.title}
                  </h3>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateID(ev.startDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {ev.venueName}, {ev.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {ev.registeredCount}/{ev.totalQuota} pendaftar
                    </span>
                  </div>
                </div>

                <OrganizerEventActions
                  eventId={ev.id}
                  eventTitle={ev.title}
                  status={ev.status}
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
