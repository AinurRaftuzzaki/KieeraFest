import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createEventSchema } from '@/lib/validations/event';

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'organizer') {
    return NextResponse.json(
      { error: 'Hanya panitia yang dapat membuat event.' },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Data event tidak valid.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = slugify(data.title);

  const event = await prisma.$transaction(async (tx) => {
    const created = await tx.event.create({
      data: {
        organizerId: user.id,
        slug,
        title: data.title,
        subtitle: data.subtitle || null,
        description: data.description,
        category: data.category,
        status: data.status,
        isFeatured: data.is_featured,
        coverImageUrl: data.cover_image_url || null,
        venueName: data.venue_name,
        venueAddress: data.venue_address,
        city: data.city,
        startDate: new Date(data.start_date),
        endDate: new Date(data.end_date),
        totalQuota: data.total_quota,
        hasSeatMap: data.has_seat_map,
      },
    });

    await tx.ticketTier.createMany({
      data: data.tiers.map((tier, idx) => ({
        eventId: created.id,
        name: tier.name,
        description: tier.description || null,
        priceIdr: tier.price_idr,
        quota: tier.quota,
        benefits: tier.benefits,
        sortOrder: idx + 1,
      })),
    });

    if (data.sessions.length > 0) {
      await tx.eventSession.createMany({
        data: data.sessions.map((s) => ({
          eventId: created.id,
          dayNumber: s.day_number,
          sessionDate: new Date(s.session_date),
          startTime: s.start_time,
          endTime: s.end_time,
          title: s.title,
          description: s.description || null,
          room: s.room || null,
          track: s.track || null,
        })),
      });
    }

    if (data.has_seat_map) {
      const seatCount = Math.min(data.total_quota, 40);
      const seatsToCreate: Array<{
        eventId: string;
        zone: string;
        rowLabel: string;
        seatNumber: number;
        seatCode: string;
      }> = [];
      const rowLabels = ['A', 'B', 'C', 'D', 'E'];
      let createdCount = 0;

      for (const row of rowLabels) {
        const zone = row === 'A' ? 'VIP' : 'Regular';
        for (let num = 1; num <= 8 && createdCount < seatCount; num++) {
          seatsToCreate.push({
            eventId: created.id,
            zone,
            rowLabel: row,
            seatNumber: num,
            seatCode: `${zone === 'VIP' ? 'VIP' : 'REG'}-${row}${num}`,
          });
          createdCount++;
        }
      }

      if (seatsToCreate.length > 0) {
        await tx.seat.createMany({ data: seatsToCreate });
      }
    }

    return created;
  });

  return NextResponse.json({ event }, { status: 201 });
}
