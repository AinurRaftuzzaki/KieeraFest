import Link from 'next/link';
import { CheckCircle2, Ticket } from 'lucide-react';
import {
  QrTicketCard,
  type MyTicketItem,
} from '@/components/tickets/qr-ticket-card';
import { Button } from '@/components/ui/primitives';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Tiket Saya',
  description: 'Daftar tiket QR digital dan riwayat pendaftaran event.',
};

export default async function MyTicketsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const newTicketCode = typeof sp.new === 'string' ? sp.new : null;

  const registrations = await prisma.registration.findMany({
    where: { participantId: user.id },
    include: {
      event: {
        select: {
          slug: true,
          title: true,
          venueName: true,
          city: true,
          startDate: true,
        },
      },
      ticketTier: {
        select: { name: true },
      },
      seat: {
        select: { seatCode: true, zone: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const tickets: MyTicketItem[] = registrations.map((r) => ({
    id: r.id,
    ticketCode: r.ticketCode,
    qrToken: r.qrToken,
    attendeeName: r.attendeeName,
    attendeeEmail: r.attendeeEmail,
    totalPaidIdr: r.totalPaidIdr,
    status: r.status,
    checkedInAt: r.checkedInAt ? r.checkedInAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
    event: {
      slug: r.event.slug,
      title: r.event.title,
      venueName: r.event.venueName,
      city: r.event.city,
      startDate: r.event.startDate.toISOString(),
    },
    ticketTier: { name: r.ticketTier.name },
    seat: r.seat ? { seatCode: r.seat.seatCode, zone: r.seat.zone } : null,
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
            Tiket Saya
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Simpan atau cetak kode QR untuk check-in di lokasi acara.
          </p>
        </div>
        <Link href="/events" className="print:hidden">
          <Button variant="outline" size="sm">
            Jelajahi Event Lain
          </Button>
        </Link>
      </div>

      {newTicketCode && (
        <div
          role="status"
          className="mt-6 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-800 print:hidden"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            Pendaftaran berhasil! Tiket digital{' '}
            <strong className="font-mono">{newTicketCode}</strong> sudah siap
            digunakan.
          </span>
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Ticket className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            Belum ada tiket terdaftar
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Temukan konferensi atau workshop menarik dan amankan kursimu
            sekarang.
          </p>
          <Link href="/events" className="mt-5">
            <Button>Cari Event Sekarang</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {tickets.map((t) => (
            <QrTicketCard
              key={t.id}
              ticket={t}
              highlight={t.ticketCode === newTicketCode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
