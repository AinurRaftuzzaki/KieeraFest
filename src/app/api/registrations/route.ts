import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createRegistrationAtomic } from '@/lib/services/registration';
import { registrationSchema } from '@/lib/validations/registration';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Silakan login terlebih dahulu.' },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Data pendaftaran tidak valid.' },
      { status: 400 }
    );
  }

  try {
    const registration = await createRegistrationAtomic(user.id, parsed.data);
    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gagal membuat pendaftaran.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
