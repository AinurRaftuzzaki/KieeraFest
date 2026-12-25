import { getCurrentUser } from '@/lib/auth';
import { getOrganizerAttendees } from '@/lib/queries/organizer';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  // Guard against CSV formula injection
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'organizer') {
    return new Response('Forbidden', { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const attendees = await getOrganizerAttendees(user.id, {
    q: searchParams.get('q') ?? undefined,
    eventId: searchParams.get('eventId') ?? undefined,
    status: searchParams.get('status') ?? undefined,
  });

  const headers = [
    'Kode Tiket',
    'Nama Peserta',
    'Email',
    'No HP',
    'Instansi',
    'Event',
    'Kategori Tiket',
    'Kursi',
    'Total Bayar (IDR)',
    'Status',
    'Waktu Daftar',
    'Waktu Check-in',
  ];

  const rows = attendees.map((a) => [
    a.ticketCode,
    a.attendeeName,
    a.attendeeEmail,
    a.attendeePhone ?? '',
    a.attendeeOrg ?? '',
    a.event.title,
    a.ticketTier.name,
    a.seat?.seatCode ?? '-',
    a.totalPaidIdr,
    a.status,
    a.createdAt.toISOString(),
    a.checkedInAt ? a.checkedInAt.toISOString() : '',
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];

  // UTF-8 BOM for clean Excel opening
  const csvBody = '\uFEFF' + csvLines.join('\r\n');

  return new Response(csvBody, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="peserta-kieerafest-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
