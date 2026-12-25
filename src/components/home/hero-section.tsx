'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/primitives';

const QUICK_CATEGORIES = [
  { key: 'Technology', label: 'Teknologi' },
  { key: 'Design', label: 'Desain' },
  { key: 'Business', label: 'Bisnis' },
  { key: 'MusicAndArts', label: 'Musik & Seni' },
  { key: 'Workshop', label: 'Workshop' },
];

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/events?q=${encodeURIComponent(trimmed)}` : '/events');
  }

  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 py-16 sm:py-24">
      {/* Subtle decorative backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[760px] -translate-x-1/2 rounded-full bg-indigo-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Platform Event & Konferensi Modern Indonesia
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="mt-6 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl"
        >
          Temukan Konferensi &{' '}
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Event Inspiratif
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
        >
          Jelajahi event teknologi, desain, bisnis, hingga festival kreatif.
          Pilih kursi interaktif secara real-time dan dapatkan tiket QR digital
          dalam hitungan detik.
        </motion.p>

        {/* Search Bar */}
        <motion.form
          onSubmit={handleSearch}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="mx-auto mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/50 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama event, kota, atau topik..."
              aria-label="Cari event"
              className="h-11 w-full rounded-xl bg-transparent pr-3 pl-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <Button type="submit" size="lg" className="h-11 shrink-0 rounded-xl px-6">
            Cari Event
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.form>

        {/* Category Quick Pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-2"
        >
          <span className="text-xs font-medium text-slate-500">Populer:</span>
          {QUICK_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => router.push(`/events?category=${cat.key}`)}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {cat.label}
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
