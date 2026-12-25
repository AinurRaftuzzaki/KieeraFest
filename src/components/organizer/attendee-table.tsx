'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Download, Search } from 'lucide-react';
import { useState, useTransition } from 'react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';
import { formatCurrencyIDR, formatDateID } from '@/lib/utils';
import type { RegistrationStatus } from '@prisma/client';

export interface AttendeeRow {
  id: string;
  eventId: string;
  ticketCode: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeOrg: string | null;
  totalPaidIdr: number;
  status: RegistrationStatus;
  createdAt: string;
  eventTitle: string;
  tierName: string;
  seatCode: string | null;
}

interface AttendeeTableProps {
  attendees: AttendeeRow[];
  events: Array<{ id: string; title: string }>;
}

export function AttendeeTable({ attendees, events }: AttendeeTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [checkingId, setCheckingId] = useState<string | null>(null);

  const eventId = searchParams.get('eventId') ?? 'all';
  const status = searchParams.get('status') ?? 'all';

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === 'all') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    startTransition(() => {
      router.push(`/organizer/attendees?${params.toString()}`);
    });
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    updateParam('q', q.trim());
  }

  async function handleManualCheckIn(row: AttendeeRow) {
    setCheckingId(row.id);
    try {
      await fetch('/api/organizer/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: row.eventId,
          qr_token: row.ticketCode,
        }),
      });
      router.refresh();
    } finally {
      setCheckingId(null);
    }
  }

  const exportParams = new URLSearchParams();
  if (q.trim()) exportParams.set('q', q.trim());
  if (eventId !== 'all') exportParams.set('eventId', eventId);
  if (status !== 'all') exportParams.set('status', status);

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={handleSearch} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari nama, email, kode tiket, atau instansi..."
                className="pl-10"
              />
            </div>
            <Button type="submit" disabled={isPending}>
              Cari
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            <Select
              value={eventId}
              onChange={(e) => updateParam('eventId', e.target.value)}
              className="w-full sm:w-52"
              aria-label="Filter berdasarkan event"
            >
              <option value="all">Semua Event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </Select>

            <Select
              value={status}
              onChange={(e) => updateParam('status', e.target.value)}
              className="w-full sm:w-44"
              aria-label="Filter berdasarkan status"
            >
              <option value="all">Semua Status</option>
              <option value="confirmed">Terkonfirmasi</option>
              <option value="checked_in">Sudah Check-in</option>
              <option value="cancelled">Dibatalkan</option>
            </Select>

            <a
              href={`/api/organizer/attendees/export?${exportParams.toString()}`}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Ekspor CSV
            </a>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3.5">Kode Tiket</th>
                <th className="px-4 py-3.5">Peserta</th>
                <th className="px-4 py-3.5">Event</th>
                <th className="px-4 py-3.5">Tiket & Kursi</th>
                <th className="px-4 py-3.5">Bayar</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Tanggal</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attendees.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    Tidak ada peserta yang sesuai dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                attendees.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-indigo-700">
                      {row.ticketCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {row.attendeeName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {row.attendeeEmail}
                        {row.attendeeOrg ? ` • ${row.attendeeOrg}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">
                      {row.eventTitle}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium">{row.tierName}</p>
                      {row.seatCode && (
                        <p className="font-mono text-[11px] text-slate-500">
                          Kursi: {row.seatCode}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-800">
                      {formatCurrencyIDR(row.totalPaidIdr)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          row.status === 'checked_in'
                            ? 'emerald'
                            : row.status === 'cancelled'
                            ? 'rose'
                            : 'indigo'
                        }
                      >
                        {row.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateID(row.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.status === 'confirmed' ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={checkingId === row.id}
                          onClick={() => handleManualCheckIn(row)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          {checkingId === row.id ? 'Proses...' : 'Tandai Hadir'}
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
