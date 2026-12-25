import { QrScannerPanel } from '@/components/organizer/qr-scanner-panel';
import { requireRole } from '@/lib/auth';
import { getOrganizerEvents } from '@/lib/queries/organizer';

export const dynamic = 'force-dynamic';

export default async function OrganizerCheckInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireRole('organizer');
  const sp = await searchParams;
  const initialEventId =
    typeof sp.eventId === 'string' ? sp.eventId : undefined;
  const events = await getOrganizerEvents(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-950">
          Check-in Peserta (Pemindai QR)
        </h2>
        <p className="text-sm text-slate-600">
          Pindai kode QR peserta menggunakan kamera atau masukkan kode tiket.
          Tiket ganda, dibatalkan, atau event lain akan ditolak otomatis.
        </p>
      </div>

      <QrScannerPanel
        initialEventId={initialEventId}
        events={events.map((e) => ({
          id: e.id,
          title: e.title,
          status: e.status,
        }))}
      />
    </div>
  );
}
