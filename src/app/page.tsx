import Link from 'next/link';
import { ArrowRight, QrCode, ShieldCheck, Ticket } from 'lucide-react';
import { HeroSection } from '@/components/home/hero-section';
import { EventCard } from '@/components/events/event-card';
import { Button } from '@/components/ui/primitives';
import { getFeaturedEvents, getPublishedEvents } from '@/lib/queries/events';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [featuredEvents, allEvents] = await Promise.all([
    getFeaturedEvents(),
    getPublishedEvents({ sort: 'soonest' }),
  ]);

  const displayedEvents =
    featuredEvents.length > 0 ? featuredEvents : allEvents.slice(0, 3);

  return (
    <div>
      <HeroSection />

      {/* Featured Events */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              Pilihan Editor
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Event Unggulan Mendatang
            </h2>
          </div>
          <Link href="/events">
            <Button variant="outline" size="sm">
              Lihat Semua Event
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {displayedEvents.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-sm font-medium text-slate-600">
              Belum ada event yang dipublikasikan. Jalankan seed data atau buat
              event baru dari dashboard panitia.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* Value Props */}
      <section className="border-t border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Ticket className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Pilih Kursi Interaktif
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Denah kursi per zona dengan penguncian sementara di database
                sehingga tidak pernah bentrok saat pendaftaran bersamaan.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <QrCode className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Tiket QR Digital Instan
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Setiap pendaftaran menghasilkan kode QR unik yang bisa disimpan,
                dicetak, dan dipindai langsung di lokasi acara.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Manajemen Panitia Terpadu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Pantau okupansi kursi, kelola jadwal pembicara, ekspor daftar
                peserta CSV, dan validasi check-in dalam satu dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
