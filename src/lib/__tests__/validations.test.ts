import { describe, expect, it } from 'vitest';
import { formatCurrencyIDR } from '@/lib/utils';
import { loginSchema, registerSchema } from '@/lib/validations/auth';
import { createEventSchema } from '@/lib/validations/event';
import { checkInSchema, registrationSchema } from '@/lib/validations/registration';

describe('formatCurrencyIDR', () => {
  it('returns Gratis for 0', () => {
    expect(formatCurrencyIDR(0)).toBe('Gratis');
  });

  it('formats positive IDR amounts', () => {
    expect(formatCurrencyIDR(450000)).toContain('450.000');
  });
});

describe('Auth Zod schemas', () => {
  it('validates login input', () => {
    const ok = loginSchema.safeParse({
      email: 'peserta01@example.com',
      password: 'KieeraDemo123!',
    });
    expect(ok.success).toBe(true);

    const bad = loginSchema.safeParse({ email: 'not-an-email', password: '123' });
    expect(bad.success).toBe(false);
  });

  it('validates registration role and password length', () => {
    const ok = registerSchema.safeParse({
      full_name: 'Nadia Larasati',
      email: 'nadia@kieerafest.id',
      password: 'StrongPassword123',
      role: 'organizer',
    });
    expect(ok.success).toBe(true);
  });
});

describe('Event & Registration Zod schemas', () => {
  it('rejects end_date earlier than start_date', () => {
    const res = createEventSchema.safeParse({
      title: 'Test Conference 2027',
      description: 'Deskripsi lengkap event konferensi minimal dua puluh karakter.',
      category: 'Technology',
      status: 'draft',
      is_featured: false,
      venue_name: 'Hall A',
      venue_address: 'Jl. Sudirman No 1',
      city: 'Jakarta',
      start_date: '2027-05-10T09:00',
      end_date: '2027-05-09T17:00',
      total_quota: 50,
      has_seat_map: true,
      tiers: [
        {
          name: 'Regular',
          price_idr: 0,
          quota: 50,
          benefits: ['Akses acara'],
        },
      ],
      sessions: [],
    });
    expect(res.success).toBe(false);
  });

  it('validates registration payload with UUIDs', () => {
    const res = registrationSchema.safeParse({
      event_id: '11111111-1111-4111-8111-111111111111',
      ticket_tier_id: '22222222-2222-4222-8222-222222222222',
      seat_id: null,
      attendee_name: 'Andi Pratama',
      attendee_email: 'andi@example.com',
      selected_session_ids: [],
    });
    expect(res.success).toBe(true);
  });

  it('validates check-in payload', () => {
    const res = checkInSchema.safeParse({
      event_id: '11111111-1111-4111-8111-111111111111',
      qr_token: 'KF-2612-0001A',
    });
    expect(res.success).toBe(true);
  });
});
