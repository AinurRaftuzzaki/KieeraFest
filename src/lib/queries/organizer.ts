import { Prisma, RegistrationStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function getOrganizerDashboardData(organizerId: string) {
  const events = await prisma.event.findMany({
    where: { organizerId },
    include: {
      registrations: {
        where: { status: { not: 'cancelled' } },
        select: {
          id: true,
          status: true,
          totalPaidIdr: true,
          createdAt: true,
        },
      },
      seats: {
        select: { status: true },
      },
    },
    orderBy: { startDate: 'asc' },
  });

  let totalRegistrations = 0;
  let totalCheckedIn = 0;
  let totalRevenueIdr = 0;
  let totalQuota = 0;

  // Build last 10 days bucket
  const dailyMap = new Map<string, number>();
  for (let i = 9; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, 0);
  }

  const eventOccupancy = events.map((ev) => {
    const activeRegs = ev.registrations.length;
    const checkedIn = ev.registrations.filter(
      (r) => r.status === 'checked_in'
    ).length;
    const revenue = ev.registrations.reduce((acc, r) => acc + r.totalPaidIdr, 0);

    totalRegistrations += activeRegs;
    totalCheckedIn += checkedIn;
    totalRevenueIdr += revenue;
    totalQuota += ev.totalQuota;

    for (const r of ev.registrations) {
      const dayKey = r.createdAt.toISOString().slice(0, 10);
      if (dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, (dailyMap.get(dayKey) ?? 0) + 1);
      }
    }

    const totalSeats = ev.seats.length;
    const bookedSeats = ev.seats.filter((s) => s.status === 'booked').length;

    return {
      id: ev.id,
      slug: ev.slug,
      title: ev.title,
      status: ev.status,
      totalQuota: ev.totalQuota,
      registeredCount: ev.registeredCount,
      checkedInCount: checkedIn,
      occupancyPct:
        ev.totalQuota > 0
          ? Math.min(100, Math.round((ev.registeredCount / ev.totalQuota) * 100))
          : 0,
      totalSeats,
      bookedSeats,
    };
  });

  const dailyRegistrations = Array.from(dailyMap.entries()).map(
    ([date, count]) => ({
      date,
      label: new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
      }).format(new Date(date)),
      count,
    })
  );

  const overallOccupancyPct =
    totalQuota > 0 ? Math.min(100, Math.round((totalRegistrations / totalQuota) * 100)) : 0;

  return {
    totalEvents: events.length,
    totalRegistrations,
    totalCheckedIn,
    totalRevenueIdr,
    overallOccupancyPct,
    dailyRegistrations,
    eventOccupancy,
  };
}

export async function getOrganizerEvents(organizerId: string) {
  return prisma.event.findMany({
    where: { organizerId },
    include: {
      ticketTiers: { orderBy: { priceIdr: 'asc' } },
      _count: {
        select: { sessions: true, speakers: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getOrganizerEventById(eventId: string, organizerId: string) {
  return prisma.event.findFirst({
    where: { id: eventId, organizerId },
    include: {
      ticketTiers: { orderBy: { sortOrder: 'asc' } },
      sessions: { orderBy: [{ dayNumber: 'asc' }, { startTime: 'asc' }] },
    },
  });
}

export interface AttendeeFilterParams {
  q?: string;
  eventId?: string;
  status?: string;
}

export async function getOrganizerAttendees(
  organizerId: string,
  filters: AttendeeFilterParams = {}
) {
  const where: Prisma.RegistrationWhereInput = {
    event: { organizerId },
  };

  if (filters.eventId && filters.eventId !== 'all') {
    where.eventId = filters.eventId;
  }

  if (
    filters.status &&
    filters.status !== 'all' &&
    Object.values(RegistrationStatus).includes(filters.status as RegistrationStatus)
  ) {
    where.status = filters.status as RegistrationStatus;
  }

  if (filters.q?.trim()) {
    const query = filters.q.trim();
    where.OR = [
      { attendeeName: { contains: query } },
      { attendeeEmail: { contains: query } },
      { ticketCode: { contains: query } },
      { attendeeOrg: { contains: query } },
    ];
  }

  return prisma.registration.findMany({
    where,
    include: {
      event: { select: { id: true, title: true, slug: true } },
      ticketTier: { select: { name: true } },
      seat: { select: { seatCode: true, zone: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}
