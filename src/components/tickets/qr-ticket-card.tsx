'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import {
  Armchair,
  Calendar,
  Download,
  MapPin,
  Printer,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { formatCurrencyIDR, formatDateID } from '@/lib/utils';

export interface MyTicketItem {
  id: string;
  ticketCode: string;
  qrToken: string;
  attendeeName: string;
  attendeeEmail: string;
  totalPaidIdr: number;
  status: 'confirmed' | 'checked_in' | 'cancelled';
  checkedInAt: string | null;
  createdAt: string;
  event: {
    slug: string;
    title: string;
    venueName: string;
    city: string;
    startDate: string;
  };
  ticketTier: {
    name: string;
  };
  seat: {
    seatCode: string;
    zone: string;
  } | null;
}

export function QrTicketCard({
  ticket,
  highlight = false,
}: {
  ticket: MyTicketItem;
  highlight?: boolean;
}) {
  const router = useRouter();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [cancelling, setCancelling] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(ticket.qrToken, {
      width: 240,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [ticket.qrToken]);

  async function handleCancel() {
    if (
      !window.confirm(
        `Yakin ingin membatalkan tiket ${ticket.ticketCode} untuk ${ticket.event.title}? Kursi akan dilepas kembali.`
      )
    ) {
      return;
    }

    setErrorMsg(null);
    setCancelling(true);
    try {
      const res = await fetch(`/api/registrations/${ticket.id}/cancel`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error ?? 'Gagal membatalkan tiket.');
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan.');
    } finally {
      setCancelling(false);
    }
  }

  const statusBadge =
    ticket.status === 'checked_in' ? (
      <Badge variant="emerald">Sudah Check-in</Badge>
    ) : ticket.status === 'cancelled' ? (
      <Badge variant="rose">Dibatalkan</Badge>
    ) : (
      <Badge variant="indigo">Aktif • Terkonfirmasi</Badge>
    );

  return (
    <Card
      className={`overflow-hidden transition-shadow ${
        highlight ? 'ring-2 ring-indigo-500 shadow-lg' : ''
      }`}
    >
      <div className="grid md:grid-cols-[1fr_240px]">
        {/* Left Details */}
        <div className="flex flex-col justify-between p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {statusBadge}
              <span className="font-mono text-xs font-bold text-slate-500">
                {ticket.ticketCode}
              </span>
            </div>

            <Link
              href={`/events/${ticket.event.slug}`}
              className="mt-3 block text-xl font-extrabold text-slate-950 hover:text-indigo-600"
            >
              {ticket.event.title}
            </Link>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                {formatDateID(ticket.event.startDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                {ticket.event.venueName}, {ticket.event.city}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-500">Peserta</p>
                <p className="font-semibold text-slate-900">
                  {ticket.attendeeName}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Kategori Tiket</p>
                <p className="font-semibold text-slate-900">
                  {ticket.ticketTier.name}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Kursi / Biaya</p>
                <p className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  {ticket.seat ? (
                    <>
                      <Armchair className="h-3.5 w-3.5 text-indigo-600" />
                      {ticket.seat.seatCode}
                    </>
                  ) : (
                    formatCurrencyIDR(ticket.totalPaidIdr)
                  )}
                </p>
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="mt-3 text-xs font-medium text-rose-600">{errorMsg}</p>
          )}

          {/* Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 print:hidden">
            {qrDataUrl && ticket.status !== 'cancelled' && (
              <a
                href={qrDataUrl}
                download={`tiket-${ticket.ticketCode}.png`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Simpan QR
              </a>
            )}
            {ticket.status !== 'cancelled' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak
              </Button>
            )}
            {ticket.status === 'confirmed' && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={cancelling}
                onClick={handleCancel}
                className="ml-auto text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {cancelling ? 'Membatalkan...' : 'Batalkan'}
              </Button>
            )}
          </div>
        </div>

        {/* Right QR Code Panel */}
        <div className="flex flex-col items-center justify-center border-t border-dashed border-slate-200 bg-slate-50/70 p-6 md:border-t-0 md:border-l">
          {ticket.status === 'cancelled' ? (
            <div className="text-center text-xs text-slate-400">
              <p className="font-semibold">QR Tidak Aktif</p>
              <p className="mt-1">Tiket telah dibatalkan</p>
            </div>
          ) : qrDataUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`QR Code Tiket ${ticket.ticketCode}`}
                className="h-40 w-40 rounded-xl border border-slate-200 bg-white p-2 shadow-xs"
              />
              <p className="mt-2.5 text-center font-mono text-[11px] font-semibold text-slate-600">
                {ticket.ticketCode}
              </p>
              <p className="mt-0.5 text-center text-[10px] text-slate-400">
                Tunjukkan saat check-in
              </p>
            </>
          ) : (
            <div className="h-40 w-40 animate-pulse rounded-xl bg-slate-200" />
          )}
        </div>
      </div>
    </Card>
  );
}
