'use client';

import { useState } from 'react';
import { Clock, MapPin, Mic2 } from 'lucide-react';
import { Badge } from '@/components/ui/primitives';
import { cn, formatDateID } from '@/lib/utils';

export interface SessionItem {
  id: string;
  dayNumber: number;
  sessionDate: Date;
  startTime: string;
  endTime: string;
  title: string;
  description: string | null;
  room: string | null;
  track: string | null;
  speaker: {
    id: string;
    name: string;
    roleTitle: string;
    company: string | null;
  } | null;
}

export function SessionScheduleTabs({
  sessions,
}: {
  sessions: SessionItem[];
}) {
  const days = Array.from(new Set(sessions.map((s) => s.dayNumber))).sort(
    (a, b) => a - b
  );
  const [activeDay, setActiveDay] = useState<number>(days[0] ?? 1);

  if (sessions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
        Jadwal sesi akan segera diumumkan oleh panitia.
      </div>
    );
  }

  const daySessions = sessions.filter((s) => s.dayNumber === activeDay);

  return (
    <div>
      {/* Day Tabs */}
      <div
        role="tablist"
        aria-label="Jadwal sesi per hari"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {days.map((day) => {
          const firstSession = sessions.find((s) => s.dayNumber === day);
          const isActive = day === activeDay;
          return (
            <button
              key={day}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveDay(day)}
              className={cn(
                'rounded-xl px-4 py-2 text-left text-sm font-semibold transition-all cursor-pointer',
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              )}
            >
              <span>Hari {day}</span>
              {firstSession && (
                <span
                  className={cn(
                    'ml-2 text-xs font-normal',
                    isActive ? 'text-indigo-100' : 'text-slate-500'
                  )}
                >
                  {formatDateID(firstSession.sessionDate)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Session List */}
      <div className="mt-5 space-y-4">
        {daySessions.map((session) => (
          <div
            key={session.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-indigo-600">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {session.startTime} – {session.endTime} WIB
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {session.track && <Badge variant="indigo">{session.track}</Badge>}
                {session.room && (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3" />
                    {session.room}
                  </span>
                )}
              </div>
            </div>

            <h4 className="mt-2.5 text-base font-bold text-slate-900">
              {session.title}
            </h4>

            {session.description && (
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {session.description}
              </p>
            )}

            {session.speaker && (
              <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
                <Mic2 className="h-3.5 w-3.5 text-indigo-500" />
                <span className="font-semibold">{session.speaker.name}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-500">
                  {session.speaker.roleTitle}
                  {session.speaker.company ? `, ${session.speaker.company}` : ''}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
