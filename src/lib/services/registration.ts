import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import type { RegistrationInput } from '@/lib/validations/registration';

/**
 * Temporarily locks a seat for a participant using a MySQL InnoDB row lock
 * (`SELECT ... FOR UPDATE`) to prevent concurrent double-selection.
 */
export async function lockSeatForUser(
  seatId: string,
  userId: string,
  ttlMinutes = 10
) {
  const safeTtl = Math.max(1, Math.min(ttlMinutes, 30));

  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<
      Array<{
        id: string;
        event_id: string;
        status: string;
        locked_by: string | null;
        locked_until: Date | null;
      }>
    >`
      SELECT id, event_id, status, locked_by, locked_until
      FROM seats
      WHERE id = ${seatId}
      FOR UPDATE
    `;

    const seat = rows[0];
    if (!seat) {
      throw new Error('Kursi tidak ditemukan.');
    }

    const isExpired =
      seat.status === 'locked' &&
      seat.locked_until !== null &&
      seat.locked_until < new Date();

    const effectiveStatus = isExpired ? 'available' : seat.status;
    const effectiveLockedBy = isExpired ? null : seat.locked_by;

    if (effectiveStatus === 'booked' || effectiveStatus === 'disabled') {
      throw new Error('Kursi sudah tidak tersedia.');
    }

    if (effectiveStatus === 'locked' && effectiveLockedBy !== userId) {
      throw new Error('Kursi sedang dikunci sementara oleh peserta lain.');
    }

    await tx.seat.updateMany({
      where: {
        eventId: seat.event_id,
        lockedById: userId,
        status: 'locked',
        id: { not: seatId },
      },
      data: {
        status: 'available',
        lockedById: null,
        lockedUntil: null,
      },
    });

    const lockedUntil = new Date(Date.now() + safeTtl * 60_000);
    return tx.seat.update({
      where: { id: seatId },
      data: {
        status: 'locked',
        lockedById: userId,
        lockedUntil,
      },
    });
  });
}

/**
 * Releases a temporary seat lock held by the user.
 */
export async function releaseSeatForUser(seatId: string, userId: string) {
  const result = await prisma.seat.updateMany({
    where: {
      id: seatId,
      status: 'locked',
      lockedById: userId,
    },
    data: {
      status: 'available',
      lockedById: null,
      lockedUntil: null,
    },
  });

  return result.count > 0;
}

/**
 * Atomically creates a registration inside a MySQL transaction with
 * row-level locking on event, ticket tier, and seat.
 */
export async function createRegistrationAtomic(
  userId: string,
  input: RegistrationInput
) {
  return prisma.$transaction(async (tx) => {
    const events = await tx.$queryRaw<
      Array<{
        id: string;
        status: string;
        total_quota: number;
        registered_count: number;
        has_seat_map: number | boolean;
      }>
    >`
      SELECT id, status, total_quota, registered_count, has_seat_map
      FROM events
      WHERE id = ${input.event_id}
      FOR UPDATE
    `;

    const event = events[0];
    if (!event || event.status !== 'published') {
      throw new Error('Event tidak tersedia untuk pendaftaran.');
    }

    if (event.registered_count >= event.total_quota) {
      throw new Error('Kuota event sudah penuh.');
    }

    const existingActive = await tx.registration.findFirst({
      where: {
        eventId: input.event_id,
        participantId: userId,
        status: { not: 'cancelled' },
      },
      select: { id: true },
    });

    if (existingActive) {
      throw new Error('Anda sudah terdaftar pada event ini.');
    }

    const tiers = await tx.$queryRaw<
      Array<{
        id: string;
        event_id: string;
        price_idr: number;
        quota: number;
        sold_count: number;
      }>
    >`
      SELECT id, event_id, price_idr, quota, sold_count
      FROM ticket_tiers
      WHERE id = ${input.ticket_tier_id}
        AND event_id = ${input.event_id}
      FOR UPDATE
    `;

    const tier = tiers[0];
    if (!tier) {
      throw new Error('Kategori tiket tidak ditemukan.');
    }

    if (tier.sold_count >= tier.quota) {
      throw new Error('Kategori tiket yang dipilih sudah habis.');
    }

    if (Boolean(event.has_seat_map) && !input.seat_id) {
      throw new Error('Pemilihan kursi wajib dilakukan untuk event ini.');
    }

    if (input.seat_id) {
      const seats = await tx.$queryRaw<
        Array<{
          id: string;
          status: string;
          locked_by: string | null;
          locked_until: Date | null;
        }>
      >`
        SELECT id, status, locked_by, locked_until
        FROM seats
        WHERE id = ${input.seat_id}
          AND event_id = ${input.event_id}
        FOR UPDATE
      `;

      const seat = seats[0];
      if (!seat) {
        throw new Error('Kursi tidak ditemukan pada event ini.');
      }

      const isExpired =
        seat.status === 'locked' &&
        seat.locked_until !== null &&
        seat.locked_until < new Date();

      const effectiveStatus = isExpired ? 'available' : seat.status;
      const effectiveLockedBy = isExpired ? null : seat.locked_by;

      if (effectiveStatus === 'booked' || effectiveStatus === 'disabled') {
        throw new Error('Kursi sudah dipesan peserta lain.');
      }

      if (effectiveStatus === 'locked' && effectiveLockedBy !== userId) {
        throw new Error('Kursi sedang dikunci sementara oleh peserta lain.');
      }

      await tx.seat.update({
        where: { id: input.seat_id },
        data: {
          status: 'booked',
          lockedById: null,
          lockedUntil: null,
        },
      });
    }

    await tx.event.update({
      where: { id: input.event_id },
      data: { registeredCount: { increment: 1 } },
    });

    await tx.ticketTier.update({
      where: { id: input.ticket_tier_id },
      data: { soldCount: { increment: 1 } },
    });

    const now = new Date();
    const yymm = `${String(now.getFullYear()).slice(-2)}${String(
      now.getMonth() + 1
    ).padStart(2, '0')}`;
    const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const ticketCode = `KF-${yymm}-${randomCode}`;
    const qrToken = crypto.randomBytes(24).toString('hex');

    return tx.registration.create({
      data: {
        eventId: input.event_id,
        participantId: userId,
        ticketTierId: input.ticket_tier_id,
        seatId: input.seat_id ?? null,
        ticketCode,
        qrToken,
        attendeeName: input.attendee_name,
        attendeeEmail: input.attendee_email,
        attendeePhone: input.attendee_phone || null,
        attendeeOrg: input.attendee_org || null,
        selectedSessionIds: input.selected_session_ids,
        totalPaidIdr: tier.price_idr,
        status: 'confirmed',
      },
    });
  });
}

/**
 * Atomically cancels a participant's registration, restoring event/tier quotas
 * and releasing any assigned seat.
 */
export async function cancelRegistrationAtomic(
  registrationId: string,
  userId: string
) {
  return prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findUnique({
      where: { id: registrationId },
    });

    if (!reg) {
      throw new Error('Pendaftaran tidak ditemukan.');
    }

    if (reg.participantId !== userId) {
      throw new Error('Anda hanya dapat membatalkan tiket milik sendiri.');
    }

    if (reg.status === 'checked_in') {
      throw new Error('Tiket yang sudah check-in tidak dapat dibatalkan.');
    }

    if (reg.status === 'cancelled') {
      throw new Error('Pendaftaran sudah dibatalkan sebelumnya.');
    }

    const updated = await tx.registration.update({
      where: { id: registrationId },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
        seatId: null,
      },
    });

    if (reg.seatId) {
      await tx.seat.update({
        where: { id: reg.seatId },
        data: {
          status: 'available',
          lockedById: null,
          lockedUntil: null,
        },
      });
    }

    await tx.event.update({
      where: { id: reg.eventId },
      data: { registeredCount: { decrement: 1 } },
    });

    await tx.ticketTier.update({
      where: { id: reg.ticketTierId },
      data: { soldCount: { decrement: 1 } },
    });

    return updated;
  });
}

/**
 * Atomically checks in a ticket by QR token or ticket code.
 * Verifies organizer ownership and prevents duplicate check-in.
 */
export async function checkInTicketAtomic(
  eventId: string,
  qrTokenOrCode: string,
  organizerId: string
) {
  const token = qrTokenOrCode.trim();

  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { id: eventId },
      select: { id: true, organizerId: true },
    });

    if (!event || event.organizerId !== organizerId) {
      throw new Error('Hanya panitia pemilik event yang dapat melakukan check-in.');
    }

    const regs = await tx.$queryRaw<
      Array<{
        id: string;
        event_id: string;
        ticket_code: string;
        attendee_name: string;
        attendee_email: string;
        status: string;
        checked_in_at: Date | null;
      }>
    >`
      SELECT id, event_id, ticket_code, attendee_name, attendee_email, status, checked_in_at
      FROM registrations
      WHERE qr_token = ${token} OR ticket_code = ${token}
      FOR UPDATE
    `;

    const reg = regs[0];

    if (!reg) {
      await tx.checkInLog.create({
        data: {
          eventId,
          scannedById: organizerId,
          scannedToken: token,
          result: 'invalid',
          notes: 'Ticket token not found',
        },
      });
      return {
        status: 'invalid' as const,
        message: 'Tiket tidak ditemukan atau tidak valid.',
      };
    }

    if (reg.event_id !== eventId) {
      await tx.checkInLog.create({
        data: {
          eventId,
          registrationId: reg.id,
          scannedById: organizerId,
          scannedToken: token,
          result: 'wrong_event',
          notes: 'Ticket belongs to another event',
        },
      });
      return {
        status: 'wrong_event' as const,
        message: 'Tiket ini terdaftar untuk event lain.',
        ticketCode: reg.ticket_code,
      };
    }

    if (reg.status === 'cancelled') {
      await tx.checkInLog.create({
        data: {
          eventId,
          registrationId: reg.id,
          scannedById: organizerId,
          scannedToken: token,
          result: 'cancelled',
          notes: 'Ticket was cancelled',
        },
      });
      return {
        status: 'cancelled' as const,
        message: 'Tiket sudah dibatalkan oleh peserta.',
        ticketCode: reg.ticket_code,
        attendeeName: reg.attendee_name,
      };
    }

    if (reg.status === 'checked_in') {
      await tx.checkInLog.create({
        data: {
          eventId,
          registrationId: reg.id,
          scannedById: organizerId,
          scannedToken: token,
          result: 'duplicate',
          notes: 'Ticket already checked in',
        },
      });
      return {
        status: 'duplicate' as const,
        message: 'Tiket sudah pernah digunakan untuk check-in.',
        ticketCode: reg.ticket_code,
        attendeeName: reg.attendee_name,
        checkedInAt: reg.checked_in_at,
      };
    }

    const updated = await tx.registration.update({
      where: { id: reg.id },
      data: {
        status: 'checked_in',
        checkedInAt: new Date(),
        checkedInById: organizerId,
      },
    });

    await tx.checkInLog.create({
      data: {
        eventId,
        registrationId: reg.id,
        scannedById: organizerId,
        scannedToken: token,
        result: 'success',
        notes: 'Check-in successful',
      },
    });

    return {
      status: 'success' as const,
      message: 'Check-in berhasil!',
      registrationId: updated.id,
      ticketCode: updated.ticketCode,
      attendeeName: updated.attendeeName,
      attendeeEmail: updated.attendeeEmail,
      checkedInAt: updated.checkedInAt,
    };
  });
}
