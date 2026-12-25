import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'organizer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const eventId = searchParams.get('eventId');
  if (!eventId) {
    return NextResponse.json({ logs: [] });
  }

  const event = await prisma.event.findFirst({
    where: { id: eventId, organizerId: user.id },
    select: { id: true },
  });

  if (!event) {
    return NextResponse.json({ error: 'Event tidak ditemukan.' }, { status: 404 });
  }

  const logs = await prisma.checkInLog.findMany({
    where: { eventId },
    include: {
      registration: {
        select: { ticketCode: true, attendeeName: true },
      },
    },
    orderBy: { scannedAt: 'desc' },
    take: 20,
  });

  return NextResponse.json({ logs });
}
