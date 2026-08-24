'use client';

import React from 'react';
import {
  Droplets,
  Heart,
  Moon,
  Pill,
  ClipboardList,
  Calendar,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

interface MetricItem {
  id: string;
  title: string;
  subtitle?: string;
  value?: string;
  statusText?: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

interface HealthMetricsGridProps {
  onSelectMetric: (metricId: string) => void;
}

export function HealthMetricsGrid({ onSelectMetric }: HealthMetricsGridProps) {
  const metrics: MetricItem[] = [
    {
      id: 'blood-pressure',
      title: 'Blood Pressure',
      subtitle: 'Давление',
      value: '120/80',
      statusText: 'В норме',
      iconBg: 'bg-cyan-50 dark:bg-cyan-950/60',
      iconColor: 'text-cyan-500',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      ),
    },
    {
      id: 'oxygen',
      title: 'Oxygen (SpO₂)',
      subtitle: 'Кислород',
      value: '98%',
      statusText: 'Оптимально',
      iconBg: 'bg-sky-50 dark:bg-sky-950/60',
      iconColor: 'text-sky-500',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3v8a4 4 0 0 0 4 4h0" />
          <path d="M18 3v8a4 4 0 0 1-4 4h0" />
          <path d="M12 3v13a4 4 0 0 0 4 4h1a3 3 0 0 0 3-3V11a7 7 0 0 0-7-7" />
          <path d="M12 3v13a4 4 0 0 1-4 4H7a3 3 0 0 1-3-3V11a7 7 0 0 1 7-7" />
        </svg>
      ),
    },
    {
      id: 'glucose',
      title: 'Glucose',
      subtitle: 'Глюкоза',
      value: '4.8 mmol/L',
      statusText: 'Натощак',
      iconBg: 'bg-teal-50 dark:bg-teal-950/60',
      iconColor: 'text-teal-500',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m10 15 5-3-5-3v6Z" />
        </svg>
      ),
    },
    {
      id: 'heart-rate',
      title: 'Heart Rate',
      subtitle: 'Пульс',
      value: '72 bpm',
      statusText: 'В покое',
      iconBg: 'bg-rose-50 dark:bg-rose-950/60',
      iconColor: 'text-rose-500',
      icon: <Heart className="w-6 h-6 fill-rose-500 text-rose-500" />,
    },
    {
      id: 'sleep',
      title: 'Sleep',
      subtitle: 'Сон & Отдых',
      value: '7h 45m',
      statusText: 'Глубокий',
      iconBg: 'bg-indigo-50 dark:bg-indigo-950/60',
      iconColor: 'text-indigo-500',
      icon: <Moon className="w-6 h-6 text-indigo-500" />,
    },
    {
      id: 'medication',
      title: 'Medication',
      subtitle: 'Препараты & БАД',
      value: '3 активных',
      statusText: 'График 14:00',
      iconBg: 'bg-amber-50 dark:bg-amber-950/60',
      iconColor: 'text-amber-500',
      icon: <Pill className="w-6 h-6 text-amber-500" />,
    },
    {
      id: 'symptoms',
      title: 'Symptoms',
      subtitle: 'Самочувствие',
      value: 'В норме',
      statusText: 'Чек-лист',
      iconBg: 'bg-emerald-50 dark:bg-emerald-950/60',
      iconColor: 'text-emerald-500',
      icon: <ClipboardList className="w-6 h-6 text-emerald-500" />,
    },
    {
      id: 'other-data',
      title: 'Other Data',
      subtitle: 'Анализы & Врачи',
      value: 'История',
      statusText: 'Вся карта',
      iconBg: 'bg-blue-50 dark:bg-blue-950/60',
      iconColor: 'text-blue-500',
      icon: <Calendar className="w-6 h-6 text-blue-500" />,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
          My metrics • Метрики здоровья
        </h3>
        <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
          8 показателей
        </span>
      </div>

      {/* 2-Columns grid on mobile, 4-Columns on desktop (matching reference) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
        {metrics.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectMetric(m.id)}
            className="bg-white dark:bg-slate-900 rounded-[28px] p-5 shadow-[0_8px_30px_rgba(14,165,233,0.05)] hover:shadow-[0_12px_35px_rgba(14,165,233,0.12)] border border-slate-100/90 dark:border-slate-800 text-center flex flex-col items-center justify-center space-y-2.5 transition-all duration-200 hover:scale-[1.02] active:scale-95 group cursor-pointer"
          >
            {/* Soft Pastel Icon Container */}
            <div
              className={`w-14 h-14 rounded-2xl ${m.iconBg} ${m.iconColor} flex items-center justify-center shadow-sm group-hover:rotate-6 transition-transform`}
            >
              {m.icon}
            </div>

            {/* Title & Subtitle */}
            <div className="space-y-0.5">
              <span className="font-bold text-sm text-slate-800 dark:text-slate-100 block">
                {m.title}
              </span>
              <span className="text-[11px] font-semibold text-slate-400 block">
                {m.value}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
