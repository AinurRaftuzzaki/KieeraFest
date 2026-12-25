'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Ticket,
  UserCheck,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { SeatMap, type SeatItem } from '@/components/registration/seat-map';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { cn, formatCurrencyIDR } from '@/lib/utils';
import {
  registrationSchema,
  type RegistrationInput,
} from '@/lib/validations/registration';

interface TierOption {
  id: string;
  name: string;
  description: string | null;
  priceIdr: number;
  quota: number;
  soldCount: number;
}

interface SessionOption {
  id: string;
  dayNumber: number;
  startTime: string;
  endTime: string;
  title: string;
}

interface RegistrationWizardProps {
  event: {
    id: string;
    slug: string;
    title: string;
    venueName: string;
    city: string;
    hasSeatMap: boolean;
  };
  user: {
    fullName: string;
    email: string;
    phone: string | null;
    organization: string | null;
  };
  tiers: TierOption[];
  sessions: SessionOption[];
}

const STEPS = [
  { id: 1, label: 'Data Diri' },
  { id: 2, label: 'Tiket & Kursi' },
  { id: 3, label: 'Konfirmasi' },
];

export function RegistrationWizard({
  event,
  user,
  tiers,
  sessions,
}: RegistrationWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedSeat, setSelectedSeat] = useState<SeatItem | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const firstAvailableTier = tiers.find((t) => t.soldCount < t.quota);

  const {
    register,
    trigger,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      event_id: event.id,
      ticket_tier_id: firstAvailableTier?.id ?? '',
      seat_id: null,
      attendee_name: user.fullName,
      attendee_email: user.email,
      attendee_phone: user.phone ?? '',
      attendee_org: user.organization ?? '',
      selected_session_ids: [],
    },
  });

  const watchedTierId = watch('ticket_tier_id');
  const watchedSessions = watch('selected_session_ids');
  const selectedTier = tiers.find((t) => t.id === watchedTierId);

  function toggleSession(sessionId: string) {
    const current = getValues('selected_session_ids') ?? [];
    if (current.includes(sessionId)) {
      setValue(
        'selected_session_ids',
        current.filter((id) => id !== sessionId)
      );
    } else {
      setValue('selected_session_ids', [...current, sessionId]);
    }
  }

  async function goNextFromStep1() {
    const ok = await trigger([
      'attendee_name',
      'attendee_email',
      'attendee_phone',
      'attendee_org',
    ]);
    if (ok) setStep(2);
  }

  async function goNextFromStep2() {
    setSubmitError(null);
    const ok = await trigger(['ticket_tier_id']);
    if (!ok) return;

    if (event.hasSeatMap && !selectedSeat) {
      setSubmitError('Silakan pilih salah satu kursi yang tersedia di denah.');
      return;
    }
    setValue('seat_id', selectedSeat?.id ?? null);
    setStep(3);
  }

  async function handleFinalSubmit() {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const payload: RegistrationInput = {
        ...getValues(),
        seat_id: selectedSeat?.id ?? null,
      };
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.error ?? 'Pendaftaran gagal diproses.');
        return;
      }
      router.push(`/my-tickets?new=${encodeURIComponent(json.registration.ticketCode)}`);
      router.refresh();
    } catch {
      setSubmitError('Terjadi kesalahan jaringan. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <nav aria-label="Langkah pendaftaran" className="grid grid-cols-3 gap-2">
        {STEPS.map((s) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <div
              key={s.id}
              className={cn(
                'flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold sm:text-sm',
                active && 'border-indigo-600 bg-indigo-50 text-indigo-700',
                done && 'border-emerald-200 bg-emerald-50 text-emerald-700',
                !active && !done && 'border-slate-200 bg-white text-slate-500'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs',
                  active && 'bg-indigo-600 text-white',
                  done && 'bg-emerald-600 text-white',
                  !active && !done && 'bg-slate-100 text-slate-600'
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : s.id}
              </span>
              <span className="truncate">{s.label}</span>
            </div>
          );
        })}
      </nav>

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {submitError}
        </div>
      )}

      {/* Step 1: Data Diri */}
      {step === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Langkah 1: Data Diri Peserta
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Data ini akan dicetak pada tiket QR digital dan daftar hadir.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="att-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Nama Lengkap *
                </label>
                <Input id="att-name" {...register('attendee_name')} />
                {errors.attendee_name && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.attendee_name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="att-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email *
                </label>
                <Input
                  id="att-email"
                  type="email"
                  {...register('attendee_email')}
                />
                {errors.attendee_email && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.attendee_email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="att-phone"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Nomor WhatsApp / HP
                </label>
                <Input
                  id="att-phone"
                  placeholder="0812xxxxxxxx"
                  {...register('attendee_phone')}
                />
                {errors.attendee_phone && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.attendee_phone.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="att-org"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Perusahaan / Universitas / Komunitas
                </label>
                <Input
                  id="att-org"
                  placeholder="Opsional"
                  {...register('attendee_org')}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button type="button" size="lg" onClick={goNextFromStep1}>
                Lanjut Pilih Tiket
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Step 2: Tiket, Sesi & Kursi */}
      {step === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card className="p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Langkah 2: Pilih Kategori Tiket
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {tiers.map((tier) => {
                const left = Math.max(0, tier.quota - tier.soldCount);
                const selected = watchedTierId === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={left === 0}
                    onClick={() => setValue('ticket_tier_id', tier.id)}
                    className={cn(
                      'rounded-2xl border p-4 text-left transition-all',
                      selected
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 bg-white hover:border-indigo-300',
                      left === 0 && 'cursor-not-allowed opacity-50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {tier.name}
                      </span>
                      <Badge variant={tier.priceIdr === 0 ? 'emerald' : 'indigo'}>
                        {formatCurrencyIDR(tier.priceIdr)}
                      </Badge>
                    </div>
                    {tier.description && (
                      <p className="mt-1.5 text-xs text-slate-600">
                        {tier.description}
                      </p>
                    )}
                    <p className="mt-3 text-[11px] font-medium text-slate-500">
                      {left === 0 ? 'Habis' : `Tersisa ${left} tiket`}
                    </p>
                  </button>
                );
              })}
            </div>
            {errors.ticket_tier_id && (
              <p className="mt-2 text-xs text-rose-600">
                {errors.ticket_tier_id.message}
              </p>
            )}
          </Card>

          {sessions.length > 0 && (
            <Card className="p-6">
              <h3 className="text-sm font-bold text-slate-900">
                Pilih Sesi yang Ingin Diikuti (Opsional)
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {sessions.map((s) => {
                  const checked = watchedSessions?.includes(s.id) ?? false;
                  return (
                    <label
                      key={s.id}
                      className={cn(
                        'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors',
                        checked
                          ? 'border-indigo-500 bg-indigo-50/60'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSession(s.id)}
                        className="mt-0.5 rounded border-slate-300 text-indigo-600"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{s.title}</p>
                        <p className="text-slate-500">
                          Hari {s.dayNumber} • {s.startTime}–{s.endTime}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </Card>
          )}

          {event.hasSeatMap && (
            <SeatMap
              eventSlug={event.slug}
              selectedSeatId={selectedSeat?.id ?? null}
              onSelectSeat={setSelectedSeat}
            />
          )}

          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(1)}
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Button>
            <Button type="button" size="lg" onClick={goNextFromStep2}>
              Tinjau Konfirmasi
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {/* Step 3: Konfirmasi */}
      {step === 3 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-6">
            <div className="flex items-center gap-2.5 text-indigo-600">
              <UserCheck className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Langkah 3: Konfirmasi Pendaftaran
              </h2>
            </div>

            <div className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/60 px-5 text-sm">
              <div className="flex justify-between py-3">
                <span className="text-slate-500">Event</span>
                <span className="font-semibold text-slate-900">
                  {event.title}
                </span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-slate-500">Nama Peserta</span>
                <span className="font-semibold text-slate-900">
                  {getValues('attendee_name')}
                </span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-slate-500">Email</span>
                <span className="font-medium text-slate-800">
                  {getValues('attendee_email')}
                </span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-slate-500">Kategori Tiket</span>
                <span className="font-semibold text-slate-900">
                  {selectedTier?.name}
                </span>
              </div>
              {selectedSeat && (
                <div className="flex justify-between py-3">
                  <span className="text-slate-500">Kursi Dipilih</span>
                  <Badge variant="indigo">
                    {selectedSeat.seatCode} ({selectedSeat.zone})
                  </Badge>
                </div>
              )}
              <div className="flex justify-between py-3.5 text-base">
                <span className="font-bold text-slate-900">Total Bayar</span>
                <span className="font-extrabold text-indigo-600">
                  {formatCurrencyIDR(selectedTier?.priceIdr ?? 0)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Tiket QR digital unik akan langsung diterbitkan setelah kamu
                menekan tombol konfirmasi.
              </span>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(2)}
                disabled={isSubmitting}
              >
                <ArrowLeft className="h-4 w-4" />
                Ubah Pilihan
              </Button>
              <Button
                type="button"
                size="lg"
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
              >
                <Ticket className="h-4 w-4" />
                {isSubmitting ? 'Menerbitkan Tiket...' : 'Konfirmasi Pendaftaran'}
              </Button>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
