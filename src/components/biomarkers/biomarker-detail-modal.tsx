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
  FileText,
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
              {biomarker.category} • {biomarker.code}
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50">
              {biomarker.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Reference corridor box */}
          <div className="p-5 rounded-3xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-900/60 space-y-2">
            <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300 font-extrabold text-sm">
              <Info className="w-4 h-4 text-teal-600" />
              <span>Клинические нормы и оптимальные диапазоны</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {biomarker.description || 'Регулярный мониторинг данного маркера помогает оценить ключевые метаболические показатели.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-bold">
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-teal-100 dark:border-teal-900">
                <span className="text-slate-400 block text-[10px] uppercase">Стандартный референс</span>
                <span className="text-slate-900 dark:text-slate-100 font-black">
                  {biomarker.refMin} — {biomarker.refMax} {biomarker.unit}
                </span>
              </div>
              {biomarker.optimalMin && biomarker.optimalMax && (
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900">
                  <span className="text-emerald-700 dark:text-emerald-400 block text-[10px] uppercase">Оптимум (Превентивная норма)</span>
                  <span className="text-emerald-800 dark:text-emerald-300 font-black">
                    {biomarker.optimalMin} — {biomarker.optimalMax} {biomarker.unit}
                  </span>
                </div>
              )}
            </div>
          </div>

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
                    className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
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
                    className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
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
                className="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 transition-all"
              >
                Сохранить измерение в историю
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="w-full py-3 rounded-2xl border-2 border-dashed border-teal-500/40 hover:border-teal-500 text-teal-700 dark:text-teal-400 font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-teal-50/50 dark:hover:bg-teal-950/30 transition-all"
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
            className="px-6 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 transition-colors"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}
