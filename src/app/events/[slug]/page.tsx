import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import { SessionScheduleTabs } from '@/components/events/session-schedule-tabs';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { CATEGORY_LABELS, getEventBySlug } from '@/lib/queries/events';
import { formatCurrencyIDR, formatDateID } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface EventDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: EventDetailPageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: 'Event Tidak Ditemukan' };
  return {
    title: event.title,
    description: event.subtitle ?? event.description.slice(0, 140),
  };
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const remainingQuota = Math.max(0, event.totalQuota - event.registeredCount);
  const occupancyPct = Math.min(
    100,
    Math.round((event.registeredCount / event.totalQuota) * 100)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Event
      </Link>

      {/* Hero Banner */}
      <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative aspect-[21/9] w-full bg-slate-100">
          {event.coverImageUrl ? (
            <Image
              src={event.coverImageUrl}
              alt={event.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
              <Calendar className="h-14 w-14 opacity-70" />
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              {CATEGORY_LABELS[event.category] ?? event.category}
            </Badge>
            {event.isFeatured && <Badge variant="amber">Event Unggulan</Badge>}
            {event.hasSeatMap && (
              <Badge variant="default">Pemilihan Kursi Interaktif</Badge>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {event.title}
          </h1>
          {event.subtitle && (
            <p className="mt-2 text-lg text-slate-600">{event.subtitle}</p>
          )}

          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Tanggal
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {formatDateID(event.startDate)}
                  {formatDateID(event.startDate) !== formatDateID(event.endDate)
                    ? ` – ${formatDateID(event.endDate)}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Lokasi
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {event.venueName}
                </p>
                <p className="text-xs text-slate-500">
                  {event.venueAddress}, {event.city}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Penyelenggara
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {event.organizer.organization ?? event.organizer.fullName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left: Description, Speakers, Schedule */}
        <div className="space-y-10 lg:col-span-2">
          <section>
            <h2 className="text-xl font-bold text-slate-900">Tentang Event</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
              {event.description}
            </p>
          </section>

          {event.speakers.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900">
                Pembicara ({event.speakers.length})
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {event.speakers.map((speaker) => (
                  <Card key={speaker.id} className="p-5">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                        {speaker.name
                          .split(' ')
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">
                          {speaker.name}
                        </h3>
                        <p className="text-xs font-medium text-indigo-600">
                          {speaker.roleTitle}
                          {speaker.company ? ` @ ${speaker.company}` : ''}
                        </p>
                      </div>
                    </div>
                    {speaker.bio && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {speaker.bio}
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-4 text-xl font-bold text-slate-900">
              Jadwal Sesi
            </h2>
            <SessionScheduleTabs sessions={event.sessions} />
          </section>
        </div>

        {/* Right: Quota & Ticket Tiers */}
        <aside className="lg:col-span-1">
          <Card className="sticky top-24 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Pilih Tiket
              </h2>
              <Badge variant={remainingQuota === 0 ? 'rose' : 'emerald'}>
                {remainingQuota === 0
                  ? 'Habis'
                  : `Sisa ${remainingQuota} kuota`}
              </Badge>
            </div>

            {/* Quota Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-500">
                <span>{event.registeredCount} terdaftar</span>
                <span>Total {event.totalQuota}</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all"
                  style={{ width: `${occupancyPct}%` }}
                />
              </div>
            </div>

            {/* Tiers */}
            <div className="mt-6 space-y-3">
              {event.ticketTiers.map((tier) => {
                const tierLeft = Math.max(0, tier.quota - tier.soldCount);
                const benefits = Array.isArray(tier.benefits)
                  ? (tier.benefits as string[])
                  : [];

                return (
                  <div
                    key={tier.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900">{tier.name}</h3>
                        {tier.description && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {tier.description}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-sm font-extrabold text-indigo-700">
                        {formatCurrencyIDR(tier.priceIdr)}
                      </span>
                    </div>

                    {benefits.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {benefits.map((b, i) => (
                          <li
                            key={i}
                            className="flex items-center gap-1.5 text-xs text-slate-600"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <p className="mt-3 text-[11px] font-medium text-slate-500">
                      {tierLeft === 0
                        ? 'Kategori ini sudah habis'
                        : `Tersisa ${tierLeft} dari ${tier.quota} tiket`}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              {remainingQuota === 0 ? (
                <Button disabled className="w-full" size="lg">
                  Kuota Penuh
                </Button>
              ) : (
                <Link href={`/events/${event.slug}/register`} className="block">
                  <Button className="w-full" size="lg">
                    <Ticket className="h-4 w-4" />
                    Daftar Sekarang
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
