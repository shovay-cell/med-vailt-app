'use client';

import React, { useState } from 'react';
import { Activity, Heart, Info, ArrowUpRight, TrendingUp } from 'lucide-react';

interface BloodPressureChartCardProps {
  onOpenDetails?: () => void;
}

export function BloodPressureChartCard({ onOpenDetails }: BloodPressureChartCardProps) {
  const [activeDayIndex, setActiveDayIndex] = useState<number | null>(4); // Default Friday

  const days = [
    { day: 'Mn', short: 'Пн', systole: 145, diastole: 78, time: '12:30' },
    { day: 'Tu', short: 'Вт', systole: 192, diastole: 98, time: '14:15' },
    { day: 'Wed', short: 'Ср', systole: 135, diastole: 96, time: '09:00' },
    { day: 'Thu', short: 'Чт', systole: 165, diastole: 108, time: '18:45' },
    { day: 'Fri', short: 'Пт', systole: 138, diastole: 92, time: '11:20' },
    { day: 'Sat', short: 'Сб', systole: 182, diastole: 84, time: '10:00' },
    { day: 'Sun', short: 'Вс', systole: 156, diastole: 128, time: '16:30' },
  ];

  // SVG Chart Dimensions
  const width = 340;
  const height = 160;
  const paddingX = 25;
  const paddingY = 20;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // Min/Max for chart scaling (0 to 200)
  const maxVal = 200;
  const minVal = 0;

  const getY = (val: number) => {
    return height - paddingY - ((val - minVal) / (maxVal - minVal)) * chartHeight;
  };

  const getX = (index: number) => {
    return paddingX + (index / (days.length - 1)) * chartWidth;
  };

  // Build SVG path with smooth bezier curves
  const buildSmoothPath = (values: number[]) => {
    const points = values.map((val, i) => ({ x: getX(i), y: getY(val) }));
    if (points.length === 0) return '';

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const systolePath = buildSmoothPath(days.map((d) => d.systole));
  const diastolePath = buildSmoothPath(days.map((d) => d.diastole));

  const currentReading = activeDayIndex !== null ? days[activeDayIndex] : days[days.length - 1];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(14,165,233,0.06)] border border-slate-100/90 dark:border-slate-800 space-y-4">
      {/* Card Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center shadow-sm">
            <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
              Давление • Blood Pressure
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Динамика за 7 дней (Систола / Диастола)
            </p>
          </div>
        </div>

        {/* Current Active Value Badge */}
        <div className="text-right">
          <div className="text-lg font-black text-slate-800 dark:text-slate-100">
            <span className="text-rose-500">{currentReading.systole}</span>
            <span className="text-slate-400 mx-0.5">/</span>
            <span className="text-sky-500">{currentReading.diastole}</span>
            <span className="text-[10px] text-slate-400 font-bold ml-1">mmHg</span>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold">
            {currentReading.short} • {currentReading.time}
          </span>
        </div>
      </div>

      {/* SVG Interactive Chart Box */}
      <div className="relative pt-2 pb-1">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          <defs>
            {/* Grid Line Gradient */}
            <linearGradient id="gridGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Y Axis Grid Lines (0, 40, 80, 120, 160, 200) */}
          {[200, 160, 120, 80, 40, 0].map((val) => (
            <g key={val}>
              <line
                x1={paddingX}
                y1={getY(val)}
                x2={width - paddingX}
                y2={getY(val)}
                stroke="#F1F5F9"
                strokeWidth="1.2"
                strokeDasharray={val === 0 ? 'none' : '3 3'}
              />
              <text
                x={paddingX - 6}
                y={getY(val) + 3}
                fill="#94A3B8"
                fontSize="9"
                fontWeight="600"
                textAnchor="end"
                fontFamily="sans-serif"
              >
                {val}
              </text>
            </g>
          ))}

          {/* Diastole Smooth Cyan Curve */}
          <path
            d={diastolePath}
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Systole Smooth Pink Curve */}
          <path
            d={systolePath}
            fill="none"
            stroke="#F43F5E"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Interactive Data Dots & Hover Area */}
          {days.map((item, i) => {
            const x = getX(i);
            const ySystole = getY(item.systole);
            const yDiastole = getY(item.diastole);
            const isActive = activeDayIndex === i;

            return (
              <g
                key={i}
                className="cursor-pointer group"
                onClick={() => setActiveDayIndex(i)}
              >
                {/* Active vertical guideline */}
                {isActive && (
                  <line
                    x1={x}
                    y1={paddingY}
                    x2={x}
                    y2={height - paddingY}
                    stroke="#0284C7"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                    opacity="0.5"
                  />
                )}

                {/* Diastole Point */}
                <circle
                  cx={x}
                  cy={yDiastole}
                  r={isActive ? 6 : 4}
                  fill="#FFFFFF"
                  stroke="#0EA5E9"
                  strokeWidth={isActive ? 3 : 2.5}
                  className="transition-all"
                />

                {/* Systole Point */}
                <circle
                  cx={x}
                  cy={ySystole}
                  r={isActive ? 6 : 4}
                  fill="#FFFFFF"
                  stroke="#F43F5E"
                  strokeWidth={isActive ? 3 : 2.5}
                  className="transition-all"
                />

                {/* Invisible wide hit target */}
                <rect
                  x={x - 18}
                  y={0}
                  width={36}
                  height={height}
                  fill="transparent"
                />
              </g>
            );
          })}
        </svg>

        {/* X Axis Days Labels */}
        <div className="flex justify-between px-6 pt-1 text-[11px] font-bold text-slate-400">
          {days.map((d, i) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setActiveDayIndex(i)}
              className={`transition-colors py-0.5 px-1.5 rounded-lg ${
                activeDayIndex === i
                  ? 'text-slate-900 dark:text-slate-100 bg-sky-100/60 dark:bg-sky-950 font-black scale-105'
                  : 'hover:text-slate-600'
              }`}
            >
              {d.day}
            </button>
          ))}
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-4 ring-rose-100 dark:ring-rose-950"></span>
            <span className="font-bold text-slate-600 dark:text-slate-300 text-[11px]">Systole</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 ring-4 ring-sky-100 dark:ring-sky-950"></span>
            <span className="font-bold text-slate-600 dark:text-slate-300 text-[11px]">Diastole</span>
          </div>
        </div>

        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
          Норма 120/80
        </span>
      </div>
    </div>
  );
}
