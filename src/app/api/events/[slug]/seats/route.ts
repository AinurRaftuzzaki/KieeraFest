import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const user = await getCurrentUser();

  const event = await prisma.event.findFirst({
    where: { slug, status: 'published' },
    select: { id: true, hasSeatMap: true },
  });

  if (!event) {
    return NextResponse.json({ error: 'Event tidak ditemukan.' }, { status: 404 });
  }

  const seats = await prisma.seat.findMany({
    where: { eventId: event.id },
    orderBy: [{ zone: 'asc' }, { rowLabel: 'asc' }, { seatNumber: 'asc' }],
  });

  const now = new Date();
  const normalized = seats.map((seat) => {
    const isExpired =
      seat.status === 'locked' &&
      seat.lockedUntil !== null &&
      seat.lockedUntil < now;

    const effectiveStatus = isExpired ? 'available' : seat.status;
    const isMine =
      effectiveStatus === 'locked' && user !== null && seat.lockedById === user.id;

    return {
      id: seat.id,
      zone: seat.zone,
      rowLabel: seat.rowLabel,
      seatNumber: seat.seatNumber,
      seatCode: seat.seatCode,
      status: effectiveStatus,
      isMine,
      lockedUntil: isMine ? seat.lockedUntil : null,
    };
  });

  return NextResponse.json({ seats: normalized });
}
