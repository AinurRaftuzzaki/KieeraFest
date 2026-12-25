import Link from 'next/link';
import { CalendarHeart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-bold text-slate-900"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <CalendarHeart className="h-4 w-4" />
              </span>
              <span className="text-base">
                Kieera<span className="text-indigo-600">Fest</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Platform manajemen event dan konferensi modern. Temukan acara
              terbaik, pilih kursi secara langsung, dan nikmati check-in instan
              dengan tiket QR digital.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
              Peserta
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/events" className="hover:text-indigo-600">
                  Jelajahi Event
                </Link>
              </li>
              <li>
                <Link href="/my-tickets" className="hover:text-indigo-600">
                  Tiket Saya
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-indigo-600">
                  Buat Akun Peserta
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
              Panitia
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/organizer" className="hover:text-indigo-600">
                  Dashboard Panitia
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-indigo-600">
                  Daftar Sebagai Panitia
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} KieeraFest. Dibangun dengan Next.js, Tailwind & MySQL.</p>
          <p>Portofolio Platform Event & Konferensi</p>
        </div>
      </div>
    </footer>
  );
}
