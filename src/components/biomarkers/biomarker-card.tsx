'use client';

import React from 'react';
import { BiomarkerDefinition, BiomarkerReading, BiomarkerStatus } from '@/types';
import { COLORS } from '@/constants/theme';
import { Activity, TrendingUp, TrendingDown, Minus, ChevronRight, HelpCircle, Info } from 'lucide-react';

interface BiomarkerCardProps {
  biomarker: BiomarkerDefinition;
  readings: BiomarkerReading[];
  onClick: () => void;
}

export function BiomarkerCard({ biomarker, readings, onClick }: BiomarkerCardProps) {
  const sortedReadings = [...readings].sort(
    (a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime()
  );
  const latestReading = sortedReadings[sortedReadings.length - 1];
  const previousReading = sortedReadings[sortedReadings.length - 2];

  const hasData = !!latestReading;
  const status = latestReading?.status || 'NORMAL';
  const value = latestReading ? latestReading.value : 0;

  // Calculate percentage within reference range for range indicator bar
  const rangeSpan = biomarker.refMax - biomarker.refMin;
  const clampedValue = Math.max(biomarker.refMin * 0.7, Math.min(biomarker.refMax * 1.3, value));
  const markerPercent = Math.max(0, Math.min(100, ((clampedValue - (biomarker.refMin * 0.7)) / (rangeSpan * 1.6)) * 100));

  // Determine trend direction
  let trendIcon = <Minus className="w-3.5 h-3.5 text-slate-400" />;
  let trendText = 'Стабильно';
  let trendColor = 'text-slate-500';

  if (latestReading && previousReading) {
    if (latestReading.value > previousReading.value) {
      trendIcon = <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
      trendText = `+${(latestReading.value - previousReading.value).toFixed(1)}`;
      trendColor = 'text-sky-600 dark:text-sky-400';
    } else if (latestReading.value < previousReading.value) {
      trendIcon = <TrendingDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      trendText = `-${(previousReading.value - latestReading.value).toFixed(1)}`;
      trendColor = 'text-amber-600 dark:text-amber-400';
    }
  }

  // Sparkline points
  const sparkPoints = sortedReadings.map((r, i) => {
    const x = sortedReadings.length === 1 ? 50 : (i / (sortedReadings.length - 1)) * 100;
    const minVal = Math.min(...sortedReadings.map((s) => s.value)) * 0.9;
    const maxVal = Math.max(...sortedReadings.map((s) => s.value)) * 1.1 || 1;
    const y = 35 - ((r.value - minVal) / (maxVal - minVal || 1)) * 25;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div
      onClick={onClick}
      className="group bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-100 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 shadow-[0_4px_20px_rgba(14,165,233,0.04)] hover:shadow-xl hover:shadow-sky-500/10 transition-all duration-200 cursor-pointer space-y-3.5 flex flex-col justify-between"
    >
      <div className="space-y-2.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {biomarker.code}
            </span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors leading-snug">
              {biomarker.name}
            </h3>
          </div>

          {/* Status Badge */}
          {hasData ? (
            status === 'NORMAL' ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1 flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Норма
              </span>
            ) : status === 'BORDERLINE' ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1 flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                Граница
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 flex items-center gap-1 flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                Вне нормы
              </span>
            )
          ) : (
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 flex-shrink-0">
              Нет записей
            </span>
          )}
        </div>

        {/* Clear Russian Description of Biomarker */}
        {biomarker.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal line-clamp-2">
            {biomarker.description}
          </p>
        )}
      </div>

      {/* Main Metric & Mini Sparkline Chart */}
      <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-slate-50">
                {latestReading ? latestReading.value : '—'}
              </span>
              <span className="text-xs font-bold text-slate-400 uppercase">
                {biomarker.unit}
              </span>
            </div>

            {latestReading && (
              <div className="flex items-center gap-1.5 mt-0.5 text-xs font-bold">
                {trendIcon}
                <span className={trendColor}>{trendText}</span>
                <span className="text-slate-400 font-medium ml-1">({latestReading.recordedDate})</span>
              </div>
            )}
          </div>

          {/* SVG Sparkline */}
          {sortedReadings.length > 1 && (
            <div className="w-24 h-10 flex-shrink-0">
              <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible">
                <polyline
                  fill="none"
                  stroke={status === 'NORMAL' ? '#0EA5E9' : status === 'BORDERLINE' ? '#F59E0B' : '#EF4444'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkPoints}
                />
                {sortedReadings.map((r, i) => {
                  const x = (i / (sortedReadings.length - 1)) * 100;
                  const minVal = Math.min(...sortedReadings.map((s) => s.value)) * 0.9;
                  const maxVal = Math.max(...sortedReadings.map((s) => s.value)) * 1.1 || 1;
                  const y = 35 - ((r.value - minVal) / (maxVal - minVal || 1)) * 25;
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="3.5"
                      className="fill-white dark:fill-slate-900 stroke-sky-600 stroke-[2]"
                    />
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Reference Range Indicator Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
            <span>{biomarker.refMin}</span>
            <span className="text-sky-600 dark:text-sky-400 font-extrabold">
              Референс: {biomarker.refMin} — {biomarker.refMax} {biomarker.unit}
            </span>
            <span>{biomarker.refMax}</span>
          </div>

          {/* Visual Bar */}
          <div className="relative h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            {/* Normal corridor */}
            <div className="absolute left-[20%] right-[20%] top-0 bottom-0 bg-emerald-200/80 dark:bg-emerald-950/80 rounded-full"></div>
            {/* Active pointer marker if data exists */}
            {hasData && (
              <div
                className="absolute top-0 bottom-0 w-2.5 rounded-full bg-sky-600 dark:bg-sky-400 shadow-md -ml-1 transition-all duration-300"
                style={{ left: `${markerPercent}%` }}
              ></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
