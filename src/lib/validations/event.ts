import { z } from 'zod';

export const eventCategoryEnum = z.enum([
  'Technology',
  'Design',
  'Business',
  'Music & Arts',
  'Workshop',
]);

export const eventStatusEnum = z.enum(['draft', 'published', 'cancelled']);

export const ticketTierSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, 'Nama tiket minimal 2 karakter').max(80),
  description: z.string().trim().max(300).optional().nullable(),
  price_idr: z.number().int().min(0, 'Harga tidak boleh negatif'),
  quota: z.number().int().min(1, 'Kuota tiket minimal 1'),
  benefits: z.array(z.string().trim().min(1)).default([]),
});

export const eventSessionSchema = z
  .object({
    id: z.string().uuid().optional(),
    day_number: z.number().int().min(1),
    session_date: z.string().min(1, 'Tanggal sesi wajib diisi'),
    start_time: z.string().min(1, 'Waktu mulai wajib diisi'),
    end_time: z.string().min(1, 'Waktu selesai wajib diisi'),
    title: z.string().trim().min(3, 'Judul sesi minimal 3 karakter').max(140),
    description: z.string().trim().max(500).optional().nullable(),
    room: z.string().trim().max(80).optional().nullable(),
    track: z.string().trim().max(80).optional().nullable(),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'Waktu selesai harus lebih besar dari waktu mulai',
    path: ['end_time'],
  });

export const createEventSchema = z
  .object({
    title: z.string().trim().min(4, 'Judul event minimal 4 karakter').max(140),
    subtitle: z.string().trim().max(200).optional().nullable(),
    description: z.string().trim().min(20, 'Deskripsi minimal 20 karakter'),
    category: eventCategoryEnum,
    status: eventStatusEnum.default('draft'),
    is_featured: z.boolean().default(false),
    cover_image_url: z.string().url('URL gambar tidak valid').optional().nullable().or(z.literal('')),
    venue_name: z.string().trim().min(2, 'Nama lokasi wajib diisi').max(120),
    venue_address: z.string().trim().min(5, 'Alamat lengkap wajib diisi').max(250),
    city: z.string().trim().min(2, 'Kota wajib diisi').max(80),
    start_date: z.string().min(1, 'Tanggal mulai wajib diisi'),
    end_date: z.string().min(1, 'Tanggal selesai wajib diisi'),
    total_quota: z.number().int().min(1, 'Kuota minimal 1 peserta'),
    has_seat_map: z.boolean().default(true),
    tiers: z.array(ticketTierSchema).min(1, 'Minimal 1 kategori tiket'),
    sessions: z.array(eventSessionSchema).default([]),
  })
  .refine((data) => new Date(data.end_date) >= new Date(data.start_date), {
    message: 'Tanggal selesai tidak boleh sebelum tanggal mulai',
    path: ['end_date'],
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type TicketTierInput = z.infer<typeof ticketTierSchema>;
export type EventSessionInput = z.infer<typeof eventSessionSchema>;
