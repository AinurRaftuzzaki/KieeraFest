'use client';

import { motion } from 'framer-motion';

interface DailyPoint {
  date: string;
  label: string;
  count: number;
}

export function DailyRegistrationsChart({ data }: { data: DailyPoint[] }) {
  const maxCount = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="mt-6">
      <div className="flex h-48 items-end gap-2 sm:gap-3">
        {data.map((point, idx) => {
          const heightPct = Math.max(
            point.count > 0 ? 12 : 4,
            Math.round((point.count / maxCount) * 100)
          );
          return (
            <div
              key={point.date}
              className="group flex flex-1 flex-col items-center gap-2"
            >
              <span className="text-[11px] font-bold text-slate-600 opacity-80 group-hover:text-indigo-600 group-hover:opacity-100">
                {point.count}
              </span>
              <div className="flex h-36 w-full items-end rounded-lg bg-slate-100/80 p-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.45, delay: idx * 0.03 }}
                  className="w-full rounded-md bg-gradient-to-t from-indigo-600 to-violet-500 transition-opacity group-hover:opacity-90"
                  title={`${point.label}: ${point.count} pendaftar`}
                />
              </div>
              <span className="truncate text-[10px] font-medium text-slate-500">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
