import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter')
    .max(100, 'Nama lengkap maksimal 100 karakter'),
  email: z.string().trim().email('Masukkan alamat email yang valid'),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter')
    .max(72, 'Password maksimal 72 karakter'),
  role: z.enum(['participant', 'organizer'], {
    message: 'Pilih peran pengguna yang valid',
  }),
  organization: z.string().trim().max(120).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
