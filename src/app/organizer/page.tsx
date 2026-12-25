import Link from 'next/link';
import {
  Armchair,
  CalendarPlus,
  CheckCircle2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { DailyRegistrationsChart } from '@/components/organizer/daily-chart';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { requireRole } from '@/lib/auth';
import { getOrganizerDashboardData } from '@/lib/queries/organizer';
import { formatCurrencyIDR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function OrganizerDashboardPage() {
  const user = await requireRole('organizer');
  const stats = await getOrganizerDashboardData(user.id);

  const attendanceRate =
    stats.totalRegistrations > 0
      ? Math.round((stats.totalCheckedIn / stats.totalRegistrations) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Total Pendaftar
            </span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">
            {stats.totalRegistrations}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Dari {stats.totalEvents} event aktif
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Kehadiran (Check-in)
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">
            {stats.totalCheckedIn}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            {attendanceRate}% tingkat kehadiran
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Okupansi Kuota
            </span>
            <Armchair className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">
            {stats.overallOccupancyPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Rata-rata keterisian seluruh event
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Total Pendapatan
            </span>
            <Wallet className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-950">
            {formatCurrencyIDR(stats.totalRevenueIdr)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Dari tiket terkonfirmasi
          </p>
        </Card>
      </div>

      {/* Charts & Occupancy */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <TrendingUp className="h-4 w-4 text-indigo-600" />
                Grafik Pendaftaran (10 Hari Terakhir)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Jumlah pendaftaran baru per hari di seluruh event milikmu
              </p>
            </div>
          </div>
          <DailyRegistrationsChart data={stats.dailyRegistrations} />
        </Card>

        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Okupansi per Event
            </h2>
            <Link href="/organizer/events/new">
              <Button size="sm" variant="outline">
                <CalendarPlus className="h-3.5 w-3.5" />
                Baru
              </Button>
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {stats.eventOccupancy.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada event. Buat event pertamamu sekarang.
              </p>
            ) : (
              stats.eventOccupancy.map((ev) => (
                <div key={ev.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-slate-900">
                      {ev.title}
                    </span>
                    <Badge
                      variant={
                        ev.status === 'published'
                          ? 'emerald'
                          : ev.status === 'draft'
                          ? 'amber'
                          : 'rose'
                      }
                    >
                      {ev.status}
                    </Badge>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${ev.occupancyPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>
                      {ev.registeredCount}/{ev.totalQuota} peserta ({ev.occupancyPct}%)
                    </span>
                    <span>{ev.checkedInCount} hadir</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
