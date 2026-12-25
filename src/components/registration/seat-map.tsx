'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Armchair, Clock, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Skeleton } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

export interface SeatItem {
  id: string;
  zone: string;
  rowLabel: string;
  seatNumber: number;
  seatCode: string;
  status: 'available' | 'locked' | 'booked' | 'disabled';
  isMine: boolean;
  lockedUntil: string | null;
}

interface SeatMapProps {
  eventSlug: string;
  selectedSeatId: string | null;
  onSelectSeat: (seat: SeatItem | null) => void;
}

export function SeatMap({
  eventSlug,
  selectedSeatId,
  onSelectSeat,
}: SeatMapProps) {
  const queryClient = useQueryClient();
  const [lockingId, setLockingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const { data, isLoading, isFetching } = useQuery<{ seats: SeatItem[] }>({
    queryKey: ['event-seats', eventSlug],
    queryFn: async () => {
      const res = await fetch(`/api/events/${eventSlug}/seats`);
      if (!res.ok) throw new Error('Gagal memuat denah kursi');
      return res.json();
    },
    refetchInterval: 5000,
  });

  const seats = useMemo(() => data?.seats ?? [], [data?.seats]);
  const mineSeat = useMemo(() => seats.find((s) => s.isMine) ?? null, [seats]);

  // Sync currently locked seat belonging to user
  useEffect(() => {
    if (mineSeat && mineSeat.id !== selectedSeatId) {
      onSelectSeat(mineSeat);
    }
  }, [mineSeat, selectedSeatId, onSelectSeat]);

  // Countdown timer driven by interval callback (avoids synchronous setState in effect)
  useEffect(() => {
    if (!mineSeat?.lockedUntil) return;
    const targetMs = new Date(mineSeat.lockedUntil).getTime();

    const tick = () => {
      const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      setSecondsLeft(diff);
      if (diff === 0) {
        onSelectSeat(null);
        queryClient.invalidateQueries({ queryKey: ['event-seats', eventSlug] });
      }
    };

    const initialTimer = setTimeout(tick, 0);
    const interval = setInterval(tick, 1000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [mineSeat?.lockedUntil, onSelectSeat, eventSlug, queryClient]);

  const activeSecondsLeft = mineSeat?.lockedUntil ? secondsLeft : null;

  async function handleSeatClick(seat: SeatItem) {
    setErrorMsg(null);

    if (seat.isMine) {
      setLockingId(seat.id);
      try {
        await fetch('/api/seats/release', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seatId: seat.id }),
        });
        onSelectSeat(null);
        await queryClient.invalidateQueries({
          queryKey: ['event-seats', eventSlug],
        });
      } finally {
        setLockingId(null);
      }
      return;
    }

    if (seat.status !== 'available') return;

    setLockingId(seat.id);
    try {
      const res = await fetch('/api/seats/lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seatId: seat.id }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error ?? 'Kursi tidak dapat dipilih.');
        await queryClient.invalidateQueries({
          queryKey: ['event-seats', eventSlug],
        });
        return;
      }

      onSelectSeat({
        ...seat,
        status: 'locked',
        isMine: true,
        lockedUntil: json.seat.lockedUntil,
      });
      await queryClient.invalidateQueries({
        queryKey: ['event-seats', eventSlug],
      });
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan saat mengunci kursi.');
    } finally {
      setLockingId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (seats.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
        Denah kursi belum tersedia untuk event ini.
      </div>
    );
  }

  // Group by zone -> rowLabel
  const zones = Array.from(new Set(seats.map((s) => s.zone)));
  const selectedSeat = seats.find((s) => s.id === selectedSeatId);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Denah Kursi Interaktif
          </h3>
          <p className="text-xs text-slate-500">
            Kursi yang kamu pilih dikunci sementara selama 10 menit agar tidak
            bentrok.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <RefreshCw
            className={cn('h-3.5 w-3.5', isFetching && 'animate-spin text-indigo-600')}
          />
          <span>Sinkron otomatis</span>
        </div>
      </div>

      {/* Stage */}
      <div className="mt-5 rounded-xl bg-slate-900 py-2 text-center text-xs font-bold tracking-widest text-white uppercase">
        Panggung Utama / Layar
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      {selectedSeat && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs text-indigo-800">
          <span>
            Kursi dipilih: <strong>{selectedSeat.seatCode}</strong> (Zona{' '}
            {selectedSeat.zone})
          </span>
          {activeSecondsLeft !== null && (
            <span className="inline-flex items-center gap-1 font-mono font-semibold">
              <Clock className="h-3.5 w-3.5" />
              {Math.floor(activeSecondsLeft / 60)}:
              {String(activeSecondsLeft % 60).padStart(2, '0')}
            </span>
          )}
        </div>
      )}

      {/* Zones */}
      <div className="mt-5 space-y-6">
        {zones.map((zone) => {
          const zoneSeats = seats.filter((s) => s.zone === zone);
          const rows = Array.from(new Set(zoneSeats.map((s) => s.rowLabel)));

          return (
            <div key={zone}>
              <p className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Zona {zone}
              </p>
              <div className="space-y-2">
                {rows.map((row) => {
                  const rowSeats = zoneSeats.filter((s) => s.rowLabel === row);
                  return (
                    <div key={row} className="flex flex-wrap items-center gap-2">
                      <span className="w-6 text-center font-mono text-xs font-bold text-slate-400">
                        {row}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {rowSeats.map((seat) => {
                          const isMine = seat.isMine || seat.id === selectedSeatId;
                          const isBooked =
                            seat.status === 'booked' || seat.status === 'disabled';
                          const isOtherLocked =
                            seat.status === 'locked' && !isMine;
                          const isBusy = lockingId === seat.id;

                          return (
                            <button
                              key={seat.id}
                              type="button"
                              disabled={isBooked || isOtherLocked || isBusy}
                              onClick={() => handleSeatClick(seat)}
                              title={`${seat.seatCode} (${
                                isMine
                                  ? 'Dipilih olehmu'
                                  : isBooked
                                  ? 'Sudah terisi'
                                  : isOtherLocked
                                  ? 'Sedang dikunci peserta lain'
                                  : 'Tersedia'
                              })`}
                              aria-label={`Kursi ${seat.seatCode}`}
                              className={cn(
                                'flex h-9 min-w-[52px] items-center justify-center gap-1 rounded-lg border px-2 font-mono text-[11px] font-semibold transition-all',
                                isMine &&
                                  'border-indigo-600 bg-indigo-600 text-white shadow-sm cursor-pointer',
                                !isMine &&
                                  seat.status === 'available' &&
                                  'border-slate-300 bg-white text-slate-700 hover:border-indigo-500 hover:bg-indigo-50 cursor-pointer',
                                isOtherLocked &&
                                  'border-amber-200 bg-amber-50 text-amber-700 cursor-not-allowed opacity-80',
                                isBooked &&
                                  'border-slate-200 bg-slate-200 text-slate-400 cursor-not-allowed'
                              )}
                            >
                              <Armchair className="h-3 w-3 shrink-0" />
                              <span>{seat.rowLabel}{seat.seatNumber}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-white" />
          Tersedia
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-indigo-600" />
          Dipilih (Terkunci 10m)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-amber-200 bg-amber-50" />
          Dikunci peserta lain
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-slate-200" />
          Terisi
        </span>
      </div>
    </div>
  );
}
