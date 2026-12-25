import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { releaseSeatForUser } from '@/lib/services/registration';

const releaseBodySchema = z.object({
  seatId: z.string().uuid('ID kursi tidak valid'),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = releaseBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Input tidak valid.' }, { status: 400 });
  }

  await releaseSeatForUser(parsed.data.seatId, user.id);
  return NextResponse.json({ ok: true });
}
