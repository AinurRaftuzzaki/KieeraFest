import Image from 'next/image';
import Link from 'next/link';
import { Calendar, MapPin, Users } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { CATEGORY_LABELS } from '@/lib/queries/events';
import { formatCurrencyIDR, formatDateID } from '@/lib/utils';
import type { EventCategory } from '@prisma/client';

export interface EventCardData {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: EventCategory;
  isFeatured: boolean;
  coverImageUrl: string | null;
  venueName: string;
  city: string;
  startDate: Date;
  endDate: Date;
  totalQuota: number;
  registeredCount: number;
  ticketTiers: Array<{ priceIdr: number }>;
  organizer: {
    fullName: string;
    organization: string | null;
  };
}

export function EventCard({ event }: { event: EventCardData }) {
  const lowestPrice = event.ticketTiers[0]?.priceIdr ?? 0;
  const remainingQuota = Math.max(0, event.totalQuota - event.registeredCount);
  const isAlmostFull = remainingQuota > 0 && remainingQuota <= 10;
  const now = new Date();
  const isOngoing =
    new Date(event.startDate) <= now && new Date(event.endDate) >= now;

  return (
    <Link href={`/events/${event.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
          {event.coverImageUrl ? (
            <Image
              src={event.coverImageUrl}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-600 text-white/80">
              <Calendar className="h-10 w-10" />
            </div>
          )}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <Badge variant="slate">
              {CATEGORY_LABELS[event.category] ?? event.category}
            </Badge>
            {isOngoing && <Badge variant="emerald">Sedang Berlangsung</Badge>}
            {event.isFeatured && <Badge variant="indigo">Unggulan</Badge>}
          </div>
          <div className="absolute right-3 bottom-3">
            <Badge
              variant={lowestPrice === 0 ? 'emerald' : 'default'}
              className="bg-white/95 backdrop-blur-sm"
            >
              {lowestPrice === 0
                ? 'Gratis'
                : `Mulai ${formatCurrencyIDR(lowestPrice)}`}
            </Badge>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-600">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDateID(event.startDate)}</span>
          </div>

          <h3 className="mt-2 line-clamp-2 text-lg font-bold tracking-tight text-slate-900 group-hover:text-indigo-600">
            {event.title}
          </h3>

          {event.subtitle && (
            <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
              {event.subtitle}
            </p>
          )}

          <div className="mt-auto space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">
                {event.venueName}, {event.city}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {remainingQuota === 0 ? (
                  <span className="font-semibold text-rose-600">Kuota penuh</span>
                ) : (
                  <span>
                    Sisa <strong className="text-slate-900">{remainingQuota}</strong>{' '}
                    kursi
                  </span>
                )}
              </span>
              {isAlmostFull && (
                <Badge variant="amber">Hampir habis</Badge>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
