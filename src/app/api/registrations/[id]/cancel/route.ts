import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { cancelRegistrationAtomic } from '@/lib/services/registration';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const registration = await cancelRegistrationAtomic(id, user.id);
    return NextResponse.json({ registration });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gagal membatalkan pendaftaran.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
