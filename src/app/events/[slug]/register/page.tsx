import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, Ticket } from 'lucide-react';
import { RegistrationWizard } from '@/components/registration/registration-wizard';
import { Button, Card } from '@/components/ui/primitives';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getEventBySlug } from '@/lib/queries/events';

export const dynamic = 'force-dynamic';

export default async function EventRegisterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(`/events/${slug}/register`)}`);
  }

  const event = await getEventBySlug(slug);
  if (!event) {
    notFound();
  }

  const existing = await prisma.registration.findFirst({
    where: {
      eventId: event.id,
      participantId: user.id,
      status: { not: 'cancelled' },
    },
    select: { id: true, ticketCode: true },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={`/events/${event.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Detail Event
      </Link>

      <div className="mt-4 mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
          Pendaftaran: {event.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {event.venueName}, {event.city}
        </p>
      </div>

      {existing ? (
        <Card className="p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <Ticket className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Kamu sudah terdaftar di event ini
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Kode tiket aktifmu adalah{' '}
            <span className="font-mono font-bold text-indigo-700">
              {existing.ticketCode}
            </span>
            .
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/my-tickets">
              <Button>Lihat Tiket Saya</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <RegistrationWizard
          event={{
            id: event.id,
            slug: event.slug,
            title: event.title,
            venueName: event.venueName,
            city: event.city,
            hasSeatMap: event.hasSeatMap,
          }}
          user={{
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            organization: user.organization,
          }}
          tiers={event.ticketTiers}
          sessions={event.sessions}
        />
      )}
    </div>
  );
}
