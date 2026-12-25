import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { checkInTicketAtomic } from '@/lib/services/registration';
import { checkInSchema } from '@/lib/validations/registration';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'organizer') {
    return NextResponse.json(
      { error: 'Hanya panitia yang dapat melakukan check-in.' },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = checkInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' },
      { status: 400 }
    );
  }

  try {
    const result = await checkInTicketAtomic(
      parsed.data.event_id,
      parsed.data.qr_token,
      user.id
    );
    return NextResponse.json({ result });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gagal memproses check-in.';
    return NextResponse.json({ error: message }, { status: 403 });
  }
}
