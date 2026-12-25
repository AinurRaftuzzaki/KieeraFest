'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Button, Card, Input, Select } from '@/components/ui/primitives';
import {
  createEventSchema,
  type CreateEventInput,
} from '@/lib/validations/event';

interface EventFormProps {
  mode: 'create' | 'edit';
  eventId?: string;
  defaultValues?: Partial<CreateEventInput>;
}

export function EventForm({ mode, eventId, defaultValues }: EventFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateEventInput>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      title: '',
      subtitle: '',
      description: '',
      category: 'Technology',
      status: 'draft',
      is_featured: false,
      cover_image_url: '',
      venue_name: '',
      venue_address: '',
      city: '',
      start_date: '',
      end_date: '',
      total_quota: 50,
      has_seat_map: true,
      tiers: [
        {
          name: 'Regular Pass',
          description: 'Akses penuh ke seluruh sesi acara.',
          price_idr: 0,
          quota: 50,
          benefits: ['Akses semua sesi'],
        },
      ],
      sessions: [],
      ...defaultValues,
    },
  });

  const tierFields = useFieldArray({ control, name: 'tiers' });
  const sessionFields = useFieldArray({ control, name: 'sessions' });

  async function onSubmit(data: CreateEventInput) {
    setServerError(null);
    const url =
      mode === 'create'
        ? '/api/organizer/events'
        : `/api/organizer/events/${eventId}`;
    const method = mode === 'create' ? 'POST' : 'PATCH';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setServerError(json.error ?? 'Gagal menyimpan event.');
      return;
    }

    router.push('/organizer/events');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      {/* Basic Info */}
      <Card className="p-6">
        <h2 className="text-lg font-bold text-slate-900">Informasi Utama</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Judul Event *
            </label>
            <Input
              placeholder="Contoh: Indonesia Frontend Conf 2027"
              {...register('title')}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Subjudul Singkat
            </label>
            <Input
              placeholder="Tagline atau ringkasan 1 baris"
              {...register('subtitle')}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Kategori *
            </label>
            <Select {...register('category')}>
              <option value="Technology">Teknologi</option>
              <option value="Design">Desain</option>
              <option value="Business">Bisnis</option>
              <option value="MusicAndArts">Musik & Seni</option>
              <option value="Workshop">Workshop</option>
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Status Publikasi *
            </label>
            <Select {...register('status')}>
              <option value="draft">Draft (Belum tampil di publik)</option>
              <option value="published">Published (Tampil & bisa daftar)</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              URL Gambar Cover (Opsional, contoh Unsplash)
            </label>
            <Input
              placeholder="https://images.unsplash.com/..."
              {...register('cover_image_url')}
            />
            {errors.cover_image_url && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.cover_image_url.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Deskripsi Lengkap *
            </label>
            <textarea
              rows={4}
              {...register('description')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="Jelaskan agenda, target peserta, dan highlight acara..."
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Location, Schedule, Quota */}
      <Card className="p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Lokasi, Waktu & Kuota
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Nama Venue *
            </label>
            <Input placeholder="Contoh: JCC Hall A" {...register('venue_name')} />
            {errors.venue_name && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.venue_name.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Kota *
            </label>
            <Input placeholder="Contoh: Jakarta" {...register('city')} />
            {errors.city && (
              <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Alamat Lengkap *
            </label>
            <Input
              placeholder="Jl. Gatot Subroto No.1..."
              {...register('venue_address')}
            />
            {errors.venue_address && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.venue_address.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Waktu Mulai *
            </label>
            <Input type="datetime-local" {...register('start_date')} />
            {errors.start_date && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.start_date.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Waktu Selesai *
            </label>
            <Input type="datetime-local" {...register('end_date')} />
            {errors.end_date && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.end_date.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Total Kuota Peserta *
            </label>
            <Input
              type="number"
              min={1}
              {...register('total_quota', { valueAsNumber: true })}
            />
            {errors.total_quota && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.total_quota.message}
              </p>
            )}
          </div>

          <div className="flex flex-col justify-end gap-2.5 pb-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                {...register('has_seat_map')}
                className="rounded border-slate-300 text-indigo-600"
              />
              Aktifkan pemilihan kursi interaktif
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                {...register('is_featured')}
                className="rounded border-slate-300 text-indigo-600"
              />
              Tampilkan sebagai Event Unggulan
            </label>
          </div>
        </div>
      </Card>

      {/* Ticket Tiers */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Kategori Tiket</h2>
            <p className="text-xs text-slate-500">
              Isi harga 0 untuk tiket gratis.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              tierFields.append({
                name: '',
                description: '',
                price_idr: 0,
                quota: 25,
                benefits: ['Akses acara'],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Tiket
          </Button>
        </div>

        <div className="mt-4 space-y-4">
          {tierFields.fields.map((field, index) => (
            <div
              key={field.id}
              className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4"
            >
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Nama Tiket *
                </label>
                <Input
                  placeholder="Contoh: VIP Pass"
                  {...register(`tiers.${index}.name`)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Harga (IDR) *
                </label>
                <Input
                  type="number"
                  min={0}
                  {...register(`tiers.${index}.price_idr`, {
                    valueAsNumber: true,
                  })}
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Kuota *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    {...register(`tiers.${index}.quota`, {
                      valueAsNumber: true,
                    })}
                  />
                </div>
                {tierFields.fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => tierFields.remove(index)}
                    aria-label="Hapus kategori tiket"
                    className="text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Sessions */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Jadwal Sesi (Opsional)
            </h2>
            <p className="text-xs text-slate-500">
              Tambahkan sesi per hari agar tampil di tab jadwal event.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              sessionFields.append({
                day_number: 1,
                session_date: new Date().toISOString().slice(0, 10),
                start_time: '09:00',
                end_time: '10:30',
                title: '',
                room: 'Main Hall',
                track: 'Umum',
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Sesi
          </Button>
        </div>

        {sessionFields.fields.length > 0 && (
          <div className="mt-4 space-y-4">
            {sessionFields.fields.map((field, index) => (
              <div
                key={field.id}
                className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-6"
              >
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Judul Sesi *
                  </label>
                  <Input
                    placeholder="Keynote Opening"
                    {...register(`sessions.${index}.title`)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Hari ke-
                  </label>
                  <Input
                    type="number"
                    min={1}
                    {...register(`sessions.${index}.day_number`, {
                      valueAsNumber: true,
                    })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Tanggal
                  </label>
                  <Input
                    type="date"
                    {...register(`sessions.${index}.session_date`)}
                  />
                </div>
                <div className="flex items-end justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => sessionFields.remove(index)}
                    className="text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    Hapus
                  </Button>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Mulai
                  </label>
                  <Input
                    type="time"
                    {...register(`sessions.${index}.start_time`)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Selesai
                  </label>
                  <Input
                    type="time"
                    {...register(`sessions.${index}.end_time`)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Ruangan
                  </label>
                  <Input
                    placeholder="Hall A"
                    {...register(`sessions.${index}.room`)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Track
                  </label>
                  <Input
                    placeholder="Engineering"
                    {...register(`sessions.${index}.track`)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/organizer/events')}
        >
          Batal
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          <Save className="h-4 w-4" />
          {isSubmitting
            ? 'Menyimpan...'
            : mode === 'create'
            ? 'Simpan Event'
            : 'Perbarui Event'}
        </Button>
      </div>
    </form>
  );
}
