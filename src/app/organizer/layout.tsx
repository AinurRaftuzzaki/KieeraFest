import Link from 'next/link';
import {
  CalendarPlus,
  LayoutDashboard,
  ListChecks,
  QrCode,
  Users,
} from 'lucide-react';
import { requireRole } from '@/lib/auth';

export default async function OrganizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole('organizer');

  const tabs = [
    { href: '/organizer', label: 'Ringkasan', icon: LayoutDashboard },
    { href: '/organizer/events', label: 'Kelola Event', icon: ListChecks },
    { href: '/organizer/events/new', label: 'Buat Event', icon: CalendarPlus },
    { href: '/organizer/attendees', label: 'Daftar Peserta', icon: Users },
    { href: '/organizer/check-in', label: 'Check-in QR', icon: QrCode },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Panel Panitia
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">
            KieeraFest Organizer Studio
          </h1>
        </div>
        <nav
          aria-label="Navigasi panitia"
          className="flex flex-wrap gap-1.5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
      {children}
    </div>
  );
}
