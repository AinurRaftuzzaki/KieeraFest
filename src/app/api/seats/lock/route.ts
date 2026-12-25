import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { lockSeatForUser } from '@/lib/services/registration';

const lockBodySchema = z.object({
  seatId: z.string().uuid('ID kursi tidak valid'),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = lockBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' },
      { status: 400 }
    );
  }

  try {
    const seat = await lockSeatForUser(parsed.data.seatId, user.id, 10);
    return NextResponse.json({ seat });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengunci kursi.';
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
