'use client';

import React, { useState } from 'react';
import { BiomarkerDefinition, BiomarkerReading, BiomarkerStatus } from '@/types';
import { addBiomarkerReading } from '@/lib/db';
import {
  X,
  Activity,
  Plus,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Info,
  TrendingUp,
  TrendingDown,
  FileText,
  Sparkles,
} from 'lucide-react';

interface BiomarkerDetailModalProps {
  biomarker: BiomarkerDefinition | null;
  readings: BiomarkerReading[];
  onClose: () => void;
  onReadingAdded?: () => void;
}

export function BiomarkerDetailModal({
  biomarker,
  readings,
  onClose,
  onReadingAdded,
}: BiomarkerDetailModalProps) {
  const [newValue, setNewValue] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newNotes, setNewNotes] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  if (!biomarker) return null;

  // Chronological ASC for chart
  const chronReadings = [...readings].sort(
    (a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime()
  );

  // Chronological DESC for history list
  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.recordedDate).getTime() - new Date(a.recordedDate).getTime()
  );

  const handleAddReading = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(newValue);
    if (isNaN(val)) return;

    let status: BiomarkerStatus = 'NORMAL';
    if (val < biomarker.refMin || val > biomarker.refMax) {
      status = 'OUT_OF_RANGE';
    } else if (
      (biomarker.optimalMin && val < biomarker.optimalMin) ||
      (biomarker.optimalMax && val > biomarker.optimalMax)
    ) {
      status = 'BORDERLINE';
    }

    await addBiomarkerReading({
      biomarkerId: biomarker.id,
      biomarkerCode: biomarker.code,
      value: val,
      unit: biomarker.unit,
      status,
      recordedDate: newDate,
      notes: newNotes.trim() || undefined,
    });

    setNewValue('');
    setNewNotes('');
    setIsAdding(false);
    if (onReadingAdded) onReadingAdded();
  };

  // SVG Chart Calculations
  const minValInReadings = chronReadings.length > 0 ? Math.min(...chronReadings.map((r) => r.value)) : biomarker.refMin;
  const maxValInReadings = chronReadings.length > 0 ? Math.max(...chronReadings.map((r) => r.value)) : biomarker.refMax;
  const graphMin = Math.min(minValInReadings, biomarker.refMin) * 0.85;
  const graphMax = Math.max(maxValInReadings, biomarker.refMax) * 1.15 || 1;
  const graphSpan = graphMax - graphMin || 1;

  const chartPoints = chronReadings.map((r, i) => {
    const x = chronReadings.length === 1 ? 50 : 15 + (i / (chronReadings.length - 1)) * 70;
    const y = 80 - ((r.value - graphMin) / graphSpan) * 60;
    return { x, y, value: r.value, date: r.recordedDate, status: r.status };
  });

  const polylineStr = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');

  // Reference corridor Y positions
  const refMinY = 80 - ((biomarker.refMin - graphMin) / graphSpan) * 60;
  const refMaxY = 80 - ((biomarker.refMax - graphMin) / graphSpan) * 60;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 flex-shrink-0">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
              {biomarker.category} • {biomarker.code}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-50">
              {biomarker.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Plain Russian explanation & Reference corridor */}
          <div className="p-5 rounded-3xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/60 space-y-3">
            <div className="flex items-center gap-2 text-sky-900 dark:text-sky-200 font-extrabold text-sm">
              <Info className="w-4 h-4 text-sky-600" />
              <span>О показателе и нормах лаборатории</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {biomarker.description || 'Регулярный мониторинг данного маркера помогает оценить ключевые метаболические показатели.'}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-bold">
              <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase">Референс лаборатории</span>
                <span className="text-slate-900 dark:text-slate-100 font-black">
                  {biomarker.refMin} — {biomarker.refMax} {biomarker.unit}
                </span>
              </div>
              {biomarker.optimalMin && biomarker.optimalMax && (
                <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 shadow-sm">
                  <span className="text-emerald-700 dark:text-emerald-400 block text-[10px] uppercase">Оптимум (Превентивная норма)</span>
                  <span className="text-emerald-800 dark:text-emerald-300 font-black">
                    {biomarker.optimalMin} — {biomarker.optimalMax} {biomarker.unit}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* DYNAMIC TREND CHART (when 2 or more readings exist) */}
          {chronReadings.length >= 2 && (
            <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-sky-500" />
                  <span>График динамики и референсный коридор</span>
                </h4>
                <span className="text-[10px] font-bold text-slate-400">
                  {chronReadings.length} измерений
                </span>
              </div>

              <div className="w-full h-44 relative bg-white dark:bg-slate-900 rounded-2xl p-2 border border-slate-100 dark:border-slate-800 overflow-hidden">
                <svg viewBox="0 0 100 90" className="w-full h-full">
                  {/* Normal corridor green background rect */}
                  <rect
                    x="0"
                    y={Math.min(refMaxY, refMinY)}
                    width="100"
                    height={Math.abs(refMinY - refMaxY)}
                    fill="rgba(16, 185, 129, 0.12)"
                  />

                  {/* Ref Min and Ref Max lines */}
                  <line
                    x1="0"
                    y1={refMaxY}
                    x2="100"
                    y2={refMaxY}
                    stroke="#10B981"
                    strokeDasharray="2 2"
                    strokeWidth="0.8"
                  />
                  <line
                    x1="0"
                    y1={refMinY}
                    x2="100"
                    y2={refMinY}
                    stroke="#10B981"
                    strokeDasharray="2 2"
                    strokeWidth="0.8"
                  />

                  {/* Trend line */}
                  <polyline
                    fill="none"
                    stroke="#0EA5E9"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylineStr}
                  />

                  {/* Points with status color */}
                  {chartPoints.map((p, i) => (
                    <g key={i}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="3.5"
                        className={`stroke-2 ${
                          p.status === 'NORMAL'
                            ? 'fill-white stroke-sky-500'
                            : p.status === 'BORDERLINE'
                            ? 'fill-amber-500 stroke-amber-200'
                            : 'fill-rose-500 stroke-rose-200'
                        }`}
                      />
                      <text
                        x={p.x}
                        y={p.y - 5}
                        fontSize="4"
                        textAnchor="middle"
                        className="font-bold fill-slate-700 dark:fill-slate-200"
                      >
                        {p.value}
                      </text>
                    </g>
                  ))}
                </svg>

                <div className="absolute bottom-1.5 left-3 right-3 flex items-center justify-between text-[9px] font-bold text-slate-400">
                  <span>{chronReadings[0].recordedDate}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                    Зеленая зона — норма ({biomarker.refMin}–{biomarker.refMax})
                  </span>
                  <span>{chronReadings[chronReadings.length - 1].recordedDate}</span>
                </div>
              </div>
            </div>
          )}

          {/* Add Reading Toggle / Form */}
          {isAdding ? (
            <form onSubmit={handleAddReading} className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                  Добавить новое измерение
                </h4>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  Отмена
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Значение ({biomarker.unit})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder={`Например, ${biomarker.optimalMin || biomarker.refMin}`}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Дата анализа
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Заметка (лаборатория / состояние)
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Например, Инвитро, натощак"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all cursor-pointer"
              >
                Сохранить измерение в историю
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="w-full py-3 rounded-2xl border-2 border-dashed border-sky-500/40 hover:border-sky-500 text-sky-600 dark:text-sky-400 font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-sky-50/50 dark:hover:bg-sky-950/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Добавить точку измерения вручную</span>
            </button>
          )}

          {/* Chronological History List */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              История анализов ({sortedReadings.length})
            </h4>

            {sortedReadings.map((reading) => (
              <div
                key={reading.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-slate-900 dark:text-slate-50">
                      {reading.value} <span className="text-xs text-slate-400 font-bold uppercase">{biomarker.unit}</span>
                    </span>
                    {reading.status === 'NORMAL' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Норма
                      </span>
                    )}
                    {reading.status === 'BORDERLINE' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Граница
                      </span>
                    )}
                    {reading.status === 'OUT_OF_RANGE' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                        Вне нормы
                      </span>
                    )}
                  </div>
                  {reading.notes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{reading.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{reading.recordedDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-colors cursor-pointer"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}
