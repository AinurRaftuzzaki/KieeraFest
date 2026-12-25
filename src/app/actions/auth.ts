'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { clearSessionCookie, setSessionCookie } from '@/lib/auth-jwt';
import { loginSchema, registerSchema } from '@/lib/validations/auth';

export interface AuthActionResult {
  error?: string;
  success?: string;
}

export async function loginAction(formData: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Input tidak valid' };
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return { error: 'Email atau password salah.' };
  }

  const passwordValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!passwordValid) {
    return { error: 'Email atau password salah.' };
  }

  await setSessionCookie({
    sub: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
  });

  revalidatePath('/', 'layout');
  return { success: 'Berhasil masuk.' };
}

export async function registerAction(formData: unknown): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Input tidak valid' };
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: 'Email sudah terdaftar.' };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName: parsed.data.full_name,
      role: parsed.data.role,
      organization: parsed.data.organization ?? null,
    },
  });

  await setSessionCookie({
    sub: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
  });

  revalidatePath('/', 'layout');
  return { success: 'Akun berhasil dibuat.' };
}

export async function logoutAction() {
  await clearSessionCookie();
  revalidatePath('/', 'layout');
  redirect('/');
}
