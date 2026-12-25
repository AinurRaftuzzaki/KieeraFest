'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  ScanLine,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';

interface CheckInResponse {
  status: 'success' | 'duplicate' | 'invalid' | 'cancelled' | 'wrong_event';
  message: string;
  ticketCode?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  checkedInAt?: string;
}

interface LogItem {
  id: string;
  scannedToken: string;
  result: string;
  scannedAt: string;
  registration: {
    ticketCode: string;
    attendeeName: string;
  } | null;
}

export function QrScannerPanel({
  events,
  initialEventId,
}: {
  events: Array<{ id: string; title: string; status: string }>;
  initialEventId?: string;
}) {
  const queryClient = useQueryClient();
  const [selectedEventId, setSelectedEventId] = useState(
    initialEventId && events.some((e) => e.id === initialEventId)
      ? initialEventId
      : (events[0]?.id ?? '')
  );
  const [manualCode, setManualCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<CheckInResponse | null>(null);

  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(
    null
  );
  const lastScannedRef = useRef<{ token: string; at: number } | null>(null);

  const { data: logsData } = useQuery<{ logs: LogItem[] }>({
    queryKey: ['checkin-logs', selectedEventId],
    queryFn: async () => {
      if (!selectedEventId) return { logs: [] };
      const res = await fetch(
        `/api/organizer/check-in/logs?eventId=${encodeURIComponent(
          selectedEventId
        )}`
      );
      if (!res.ok) return { logs: [] };
      return res.json();
    },
    enabled: Boolean(selectedEventId),
  });

  const submitToken = useCallback(
    async (token: string) => {
      if (!selectedEventId || !token.trim()) return;

      // Debounce identical consecutive camera reads within 2.5 seconds
      const now = Date.now();
      if (
        lastScannedRef.current &&
        lastScannedRef.current.token === token &&
        now - lastScannedRef.current.at < 2500
      ) {
        return;
      }
      lastScannedRef.current = { token, at: now };

      setSubmitting(true);
      try {
        const res = await fetch('/api/organizer/check-in', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_id: selectedEventId,
            qr_token: token.trim(),
          }),
        });
        const json = await res.json();
        if (json.result) {
          setLastResult(json.result);
          await queryClient.invalidateQueries({
            queryKey: ['checkin-logs', selectedEventId],
          });
        } else {
          setLastResult({
            status: 'invalid',
            message: json.error ?? 'Gagal memverifikasi tiket.',
          });
        }
      } catch {
        setLastResult({
          status: 'invalid',
          message: 'Kesalahan jaringan saat memverifikasi tiket.',
        });
      } finally {
        setSubmitting(false);
      }
    },
    [selectedEventId, queryClient]
  );

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore stop errors if already stopped
      }
      scannerRef.current = null;
    }
    setScanning(false);
  }, []);

  async function startCamera() {
    setCameraError(null);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const instance = new Html5Qrcode('qr-reader-region');
      scannerRef.current = instance;
      setScanning(true);

      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          submitToken(decodedText);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
    } catch {
      setScanning(false);
      setCameraError(
        'Kamera tidak dapat diakses atau izin ditolak. Gunakan input kode tiket manual di bawah.'
      );
    }
  }

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    await submitToken(manualCode);
    setManualCode('');
  }

  if (events.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-slate-600">
        Belum ada event yang kamu kelola. Buat event terlebih dahulu untuk
        membuka halaman check-in.
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Left: Scanner + Manual Input */}
      <div className="space-y-5 lg:col-span-3">
        <Card className="p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <label
                htmlFor="checkin-event"
                className="mb-1 block text-xs font-semibold text-slate-500 uppercase"
              >
                Pilih Event Check-in
              </label>
              <Select
                id="checkin-event"
                value={selectedEventId}
                onChange={(e) => {
                  setSelectedEventId(e.target.value);
                  setLastResult(null);
                }}
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({ev.status})
                  </option>
                ))}
              </Select>
            </div>

            <div className="pt-4 sm:pt-5">
              {scanning ? (
                <Button
                  type="button"
                  variant="danger"
                  onClick={stopCamera}
                >
                  <CameraOff className="h-4 w-4" />
                  Hentikan Kamera
                </Button>
              ) : (
                <Button type="button" onClick={startCamera}>
                  <Camera className="h-4 w-4" />
                  Mulai Pindai Kamera
                </Button>
              )}
            </div>
          </div>

          {/* Camera Viewport */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
            <div id="qr-reader-region" className="min-h-[260px] w-full" />
            {!scanning && (
              <div className="flex flex-col items-center justify-center px-4 py-10 text-center text-slate-400">
                <ScanLine className="h-10 w-10 text-indigo-400" />
                <p className="mt-2 text-xs">
                  Klik &ldquo;Mulai Pindai Kamera&rdquo; untuk membaca kode QR
                  peserta secara langsung.
                </p>
              </div>
            )}
          </div>

          {cameraError && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800"
            >
              {cameraError}
            </div>
          )}

          {/* Manual Fallback */}
          <form onSubmit={handleManualSubmit} className="mt-5 flex gap-2">
            <div className="relative flex-1">
              <QrCode className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Atau ketik kode tiket / token (misal: KF-2612-0001A)"
                aria-label="Kode tiket manual"
                className="pl-10 font-mono"
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Memeriksa...' : 'Verifikasi'}
            </Button>
          </form>
        </Card>

        {/* Scan Result Banner */}
        {lastResult && (
          <motion.div
            key={`${lastResult.status}-${lastResult.ticketCode ?? lastResult.message}`}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            role="status"
            className={`rounded-2xl border p-5 ${
              lastResult.status === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : lastResult.status === 'duplicate'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-3">
              {lastResult.status === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              ) : lastResult.status === 'duplicate' ? (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              )}
              <div>
                <h3 className="text-base font-bold">{lastResult.message}</h3>
                {lastResult.attendeeName && (
                  <p className="mt-1 text-sm font-medium">
                    Peserta: {lastResult.attendeeName}
                  </p>
                )}
                {lastResult.ticketCode && (
                  <p className="mt-0.5 font-mono text-xs opacity-80">
                    Kode: {lastResult.ticketCode}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Right: Recent Scan History */}
      <Card className="p-6 lg:col-span-2">
        <h2 className="text-base font-bold text-slate-900">
          Riwayat Pemindaian Terbaru
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Log audit otomatis setiap percobaan check-in
        </p>

        <div className="mt-4 space-y-3">
          {(logsData?.logs ?? []).length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Belum ada aktivitas pemindaian untuk event ini.
            </p>
          ) : (
            (logsData?.logs ?? []).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {log.registration?.attendeeName ?? 'Tiket Tidak Dikenal'}
                  </p>
                  <p className="truncate font-mono text-[11px] text-slate-500">
                    {log.registration?.ticketCode ?? log.scannedToken}
                  </p>
                </div>
                <Badge
                  variant={
                    log.result === 'success'
                      ? 'emerald'
                      : log.result === 'duplicate'
                      ? 'amber'
                      : 'rose'
                  }
                >
                  {log.result}
                </Badge>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
