import { redirect } from 'next/navigation';
import type { User, UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth-jwt';

export type SafeUser = Omit<User, 'passwordHash'>;

export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await getSessionFromCookies();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      email: true,
      fullName: true,
      avatarUrl: true,
      role: true,
      phone: true,
      organization: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user ?? null;
}

export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  return user;
}

export async function requireRole(role: UserRole): Promise<SafeUser> {
  const user = await requireUser();
  if (user.role !== role) {
    redirect('/');
  }
  return user;
}
