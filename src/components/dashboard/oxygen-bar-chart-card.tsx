'use client';

import React, { useState } from 'react';
import { Wind, Activity, CheckCircle2 } from 'lucide-react';

interface OxygenBarChartCardProps {
  onOpenDetails?: () => void;
}

export function OxygenBarChartCard({ onOpenDetails }: OxygenBarChartCardProps) {
  const [activeDay, setActiveDay] = useState<number>(6); // Default Sunday

  const days = [
    { label: 'M', full: 'Пн', value: 97, heightPercent: 88 },
    { label: 'T', full: 'Вт', value: 96, heightPercent: 75 },
    { label: 'W', full: 'Ср', value: 98, heightPercent: 82 },
    { label: 'T', full: 'Чт', value: 99, heightPercent: 84 },
    { label: 'F', full: 'Пт', value: 97, heightPercent: 90 },
    { label: 'S', full: 'Сб', value: 98, heightPercent: 95 },
    { label: 'S', full: 'Вс', value: 89, heightPercent: 65, isLow: true },
  ];

  const current = days[activeDay];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(14,165,233,0.06)] border border-slate-100/90 dark:border-slate-800 space-y-4">
      {/* Top Capsule Bar Visualization (Matching reference mockup) */}
      <div className="bg-sky-50/80 dark:bg-slate-800/60 rounded-3xl p-5 border border-sky-100/60 dark:border-slate-700/60">
        <div className="flex items-end justify-between gap-2 h-28 px-2">
          {days.map((d, index) => {
            const isActive = activeDay === index;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setActiveDay(index)}
                className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
              >
                {/* Active day top dot / ring */}
                <div className="h-4 flex items-center justify-center">
                  {isActive && (
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-sky-500 bg-white flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                    </span>
                  )}
                </div>

                {/* Vertical Pill Capsule Bar */}
                <div className="w-full max-w-[22px] bg-sky-200/50 dark:bg-slate-700 rounded-full h-20 overflow-hidden flex flex-col justify-end p-0.5">
                  <div
                    style={{ height: `${d.heightPercent}%` }}
                    className={`w-full rounded-full transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-t from-sky-600 via-sky-500 to-cyan-400 shadow-sm shadow-sky-500/40 ring-2 ring-white dark:ring-slate-900'
                        : 'bg-sky-400/80 hover:bg-sky-500'
                    }`}
                  />
                </div>

                {/* Day Letter */}
                <span
                  className={`text-[11px] font-extrabold ${
                    isActive
                      ? 'text-sky-600 dark:text-sky-400 scale-110'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                >
                  {d.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metric Bottom Info */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Кислород • Oxygen
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            {/* Lungs Icon */}
            <div className="w-9 h-9 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-500 flex items-center justify-center">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3v8a4 4 0 0 0 4 4h0" />
                <path d="M18 3v8a4 4 0 0 1-4 4h0" />
                <path d="M12 3v13a4 4 0 0 0 4 4h1a3 3 0 0 0 3-3V11a7 7 0 0 0-7-7" />
                <path d="M12 3v13a4 4 0 0 1-4 4H7a3 3 0 0 1-3-3V11a7 7 0 0 1 7-7" />
              </svg>
            </div>
            <span className="text-3xl font-black text-slate-800 dark:text-slate-100">
              {current.value}%
            </span>
          </div>
        </div>

        <div className="text-right">
          <span
            className={`text-xs font-black px-3 py-1.5 rounded-full inline-block ${
              current.value >= 95
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
            }`}
          >
            {current.value >= 95 ? 'Норма SpO₂ (95-100%)' : 'Ниже нормы'}
          </span>
          <span className="block text-[10px] text-slate-400 font-semibold mt-1">
            {current.full} • Пульсоксиметр
          </span>
        </div>
      </div>
    </div>
  );
}
