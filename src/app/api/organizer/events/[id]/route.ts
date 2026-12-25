import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createEventSchema, eventStatusEnum } from '@/lib/validations/event';

const quickStatusSchema = z.object({
  status: eventStatusEnum,
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'organizer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.event.findFirst({
    where: { id, organizerId: user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Event tidak ditemukan.' }, { status: 404 });
  }

  const body = await req.json().catch(() => null);

  // Quick status toggle (e.g., draft <-> published)
  if (body && Object.keys(body).length === 1 && 'status' in body) {
    const parsedStatus = quickStatusSchema.safeParse(body);
    if (!parsedStatus.success) {
      return NextResponse.json({ error: 'Status tidak valid.' }, { status: 400 });
    }
    const updated = await prisma.event.update({
      where: { id },
      data: { status: parsedStatus.data.status },
    });
    return NextResponse.json({ event: updated });
  }

  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Data event tidak valid.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.total_quota < existing.registeredCount) {
    return NextResponse.json(
      {
        error: `Kuota tidak boleh lebih kecil dari jumlah pendaftar aktif (${existing.registeredCount}).`,
      },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const ev = await tx.event.update({
      where: { id },
      data: {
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

    // Update or create tiers (preserve existing tiers that have registrations)
    for (let i = 0; i < data.tiers.length; i++) {
      const t = data.tiers[i];
      if (t.id) {
        await tx.ticketTier.updateMany({
          where: { id: t.id, eventId: id },
          data: {
            name: t.name,
            description: t.description || null,
            priceIdr: t.price_idr,
            quota: t.quota,
            benefits: t.benefits,
            sortOrder: i + 1,
          },
        });
      } else {
        await tx.ticketTier.create({
          data: {
            eventId: id,
            name: t.name,
            description: t.description || null,
            priceIdr: t.price_idr,
            quota: t.quota,
            benefits: t.benefits,
            sortOrder: i + 1,
          },
        });
      }
    }

    // Replace sessions cleanly
    await tx.eventSession.deleteMany({ where: { eventId: id } });
    if (data.sessions.length > 0) {
      await tx.eventSession.createMany({
        data: data.sessions.map((s) => ({
          eventId: id,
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

    return ev;
  });

  return NextResponse.json({ event: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'organizer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await context.params;
  const deleted = await prisma.event.deleteMany({
    where: { id, organizerId: user.id },
  });

  if (deleted.count === 0) {
    return NextResponse.json({ error: 'Event tidak ditemukan.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
