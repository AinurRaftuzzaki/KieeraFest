import { EventCategory, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export interface EventFilterParams {
  q?: string;
  category?: string;
  city?: string;
  price?: 'all' | 'free' | 'paid';
  dateRange?: 'all' | 'ongoing' | 'upcoming' | 'this_month' | 'next_30_days';
  sort?: 'soonest' | 'popular' | 'price_asc' | 'price_desc';
}

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  Technology: 'Teknologi',
  Design: 'Desain',
  Business: 'Bisnis',
  MusicAndArts: 'Musik & Seni',
  Workshop: 'Workshop',
};

export async function getFeaturedEvents() {
  return prisma.event.findMany({
    where: {
      status: 'published',
      isFeatured: true,
    },
    include: {
      ticketTiers: {
        orderBy: { priceIdr: 'asc' },
      },
      organizer: {
        select: { fullName: true, organization: true },
      },
    },
    orderBy: { startDate: 'asc' },
    take: 6,
  });
}

export async function getPublishedEvents(filters: EventFilterParams = {}) {
  const where: Prisma.EventWhereInput = {
    status: 'published',
  };

  if (filters.q?.trim()) {
    const query = filters.q.trim();
    where.OR = [
      { title: { contains: query } },
      { subtitle: { contains: query } },
      { city: { contains: query } },
      { venueName: { contains: query } },
    ];
  }

  if (
    filters.category &&
    Object.values(EventCategory).includes(filters.category as EventCategory)
  ) {
    where.category = filters.category as EventCategory;
  }

  if (filters.city && filters.city !== 'all') {
    where.city = filters.city;
  }

  if (filters.price === 'free') {
    where.ticketTiers = { some: { priceIdr: 0 } };
  } else if (filters.price === 'paid') {
    where.ticketTiers = { some: { priceIdr: { gt: 0 } } };
  }

  const now = new Date();
  if (filters.dateRange === 'ongoing') {
    where.startDate = { lte: now };
    where.endDate = { gte: now };
  } else if (filters.dateRange === 'upcoming') {
    where.endDate = { gte: now };
  } else if (filters.dateRange === 'this_month') {
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    where.startDate = { gte: now, lte: endOfMonth };
  } else if (filters.dateRange === 'next_30_days') {
    const next30 = new Date(now.getTime() + 30 * 86400_000);
    where.startDate = { gte: now, lte: next30 };
  }

  const events = await prisma.event.findMany({
    where,
    include: {
      ticketTiers: {
        orderBy: { priceIdr: 'asc' },
      },
      organizer: {
        select: { fullName: true, organization: true },
      },
    },
    orderBy:
      filters.sort === 'popular'
        ? { registeredCount: 'desc' }
        : { startDate: 'asc' },
  });

  if (filters.sort === 'price_asc' || filters.sort === 'price_desc') {
    return [...events].sort((a, b) => {
      const minA = a.ticketTiers[0]?.priceIdr ?? 0;
      const minB = b.ticketTiers[0]?.priceIdr ?? 0;
      return filters.sort === 'price_asc' ? minA - minB : minB - minA;
    });
  }

  return events;
}

export async function getPublishedCities(): Promise<string[]> {
  const rows = await prisma.event.findMany({
    where: { status: 'published' },
    select: { city: true },
    distinct: ['city'],
    orderBy: { city: 'asc' },
  });
  return rows.map((r) => r.city);
}

export async function getEventBySlug(slug: string) {
  return prisma.event.findFirst({
    where: {
      slug,
      status: 'published',
    },
    include: {
      organizer: {
        select: { id: true, fullName: true, organization: true },
      },
      speakers: {
        orderBy: { sortOrder: 'asc' },
      },
      sessions: {
        include: {
          speaker: {
            select: { id: true, name: true, roleTitle: true, company: true },
          },
        },
        orderBy: [{ dayNumber: 'asc' }, { startTime: 'asc' }],
      },
      ticketTiers: {
        orderBy: { sortOrder: 'asc' },
      },
    },
  });
}
