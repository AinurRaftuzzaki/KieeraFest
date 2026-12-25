'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useState, useTransition } from 'react';
import { Button, Input, Select } from '@/components/ui/primitives';

export function EventFilters({ cities }: { cities: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [q, setQ] = useState(searchParams.get('q') ?? '');

  const category = searchParams.get('category') ?? 'all';
  const city = searchParams.get('city') ?? 'all';
  const price = searchParams.get('price') ?? 'all';
  const dateRange = searchParams.get('dateRange') ?? 'all';
  const sort = searchParams.get('sort') ?? 'soonest';

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === 'all') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    startTransition(() => {
      router.push(`/events?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam('q', q.trim());
  }

  function handleReset() {
    setQ('');
    startTransition(() => {
      router.push('/events');
    });
  }

  const hasActiveFilters =
    Boolean(searchParams.get('q')) ||
    category !== 'all' ||
    city !== 'all' ||
    price !== 'all' ||
    dateRange !== 'all' ||
    sort !== 'soonest';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari judul event, topik, atau tempat..."
                aria-label="Cari event"
                className="pl-10"
              />
            </div>
            <Button type="submit" disabled={isPending}>
              Cari
            </Button>
          </form>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="shrink-0 text-slate-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filter
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="filter-category"
              className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600"
            >
              <SlidersHorizontal className="h-3 w-3" />
              Kategori
            </label>
            <Select
              id="filter-category"
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
            >
              <option value="all">Semua Kategori</option>
              <option value="Technology">Teknologi</option>
              <option value="Design">Desain</option>
              <option value="Business">Bisnis</option>
              <option value="MusicAndArts">Musik & Seni</option>
              <option value="Workshop">Workshop</option>
            </Select>
          </div>

          <div>
            <label
              htmlFor="filter-city"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Lokasi / Kota
            </label>
            <Select
              id="filter-city"
              value={city}
              onChange={(e) => updateParam('city', e.target.value)}
            >
              <option value="all">Semua Kota</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label
              htmlFor="filter-price"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Harga Tiket
            </label>
            <Select
              id="filter-price"
              value={price}
              onChange={(e) => updateParam('price', e.target.value)}
            >
              <option value="all">Semua Harga</option>
              <option value="free">Gratis</option>
              <option value="paid">Berbayar</option>
            </Select>
          </div>

          <div>
            <label
              htmlFor="filter-date"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Waktu Pelaksanaan
            </label>
            <Select
              id="filter-date"
              value={dateRange}
              onChange={(e) => updateParam('dateRange', e.target.value)}
            >
              <option value="all">Semua Tanggal</option>
              <option value="ongoing">Sedang Berlangsung</option>
              <option value="upcoming">Akan Datang</option>
              <option value="this_month">Bulan Ini</option>
              <option value="next_30_days">30 Hari ke Depan</option>
            </Select>
          </div>

          <div>
            <label
              htmlFor="filter-sort"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Urutkan
            </label>
            <Select
              id="filter-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
            >
              <option value="soonest">Terdekat</option>
              <option value="popular">Paling Populer</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
