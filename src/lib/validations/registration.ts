import { z } from 'zod';

export const registrationSchema = z.object({
  event_id: z.string().uuid('ID event tidak valid'),
  ticket_tier_id: z.string().uuid('Pilih kategori tiket'),
  seat_id: z.string().uuid('ID kursi tidak valid').nullable().optional(),
  attendee_name: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter')
    .max(100),
  attendee_email: z.string().trim().email('Masukkan alamat email yang valid'),
  attendee_phone: z
    .string()
    .trim()
    .min(8, 'Nomor telepon minimal 8 digit')
    .max(20)
    .optional()
    .or(z.literal('')),
  attendee_org: z.string().trim().max(120).optional().or(z.literal('')),
  selected_session_ids: z.array(z.string().uuid()).default([]),
});

export const checkInSchema = z.object({
  event_id: z.string().uuid('ID event tidak valid'),
  qr_token: z.string().trim().min(4, 'Kode QR atau kode tiket wajib diisi'),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type CheckInInput = z.infer<typeof checkInSchema>;
