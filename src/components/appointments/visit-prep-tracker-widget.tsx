'use client';

import React from 'react';
import { Appointment, PreVisitChecklistItem } from '@/types';
import { updateAppointmentChecklist, updateAppointment } from '@/lib/db';
import {
  ClipboardCheck,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  ArrowRight,
  AlertCircle,
  Stethoscope,
  Sparkles,
  ChevronRight,
  Plus,
} from 'lucide-react';

interface VisitPrepTrackerWidgetProps {
  appointments: Appointment[];
  onOpenUpload?: () => void;
  onOpenAddAppointment?: () => void;
}

export function VisitPrepTrackerWidget({
  appointments,
  onOpenUpload,
  onOpenAddAppointment,
}: VisitPrepTrackerWidgetProps) {
  // Find appointments that have checklists and are scheduled
  const activeAppointmentsWithChecklists = appointments.filter(
    (a) => a.status === 'SCHEDULED' && a.checklist && a.checklist.length > 0
  );

  if (activeAppointmentsWithChecklists.length === 0) return null;

  const handleToggleCheck = async (aptId: string, item: PreVisitChecklistItem) => {
    await updateAppointmentChecklist(aptId, item.id, !item.isCompleted);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.06)] border border-slate-100 dark:border-slate-800 space-y-5">
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 via-cyan-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-sky-500/20 flex-shrink-0">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
              <span>План действий и подготовка к визитам</span>
            </h3>
            <p className="text-xs text-slate-400">
              Чек-лист назначенных анализов и обследований перед приемом
            </p>
          </div>
        </div>

        {onOpenUpload && (
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 hover:bg-sky-100 font-extrabold text-xs transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Прикрепить результат анализа</span>
          </button>
        )}
      </div>

      {/* Appointment Cards with Interactive Prep Checklists */}
      <div className="space-y-4">
        {activeAppointmentsWithChecklists.map((apt) => {
          const totalItems = apt.checklist.length;
          const completedItems = apt.checklist.filter((c) => c.isCompleted).length;
          const progressPercent = Math.round((completedItems / totalItems) * 100);

          return (
            <div
              key={apt.id}
              className="p-5 rounded-3xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 space-y-4"
            >
              {/* Top appointment info & readiness bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[11px] font-black">
                      {apt.specialty}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                      {apt.doctorName}
                    </h4>
                  </div>
                  {apt.reasonForVisit && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                      {apt.reasonForVisit}
                    </p>
                  )}
                </div>

                {/* Readiness Score Badge */}
                <div className="flex items-center gap-3 self-start sm:self-auto">
                  <div className="text-right">
                    <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 block">
                      Готовность: {completedItems} из {totalItems} ({progressPercent}%)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {progressPercent === 100 ? '✅ Всё готово к приёму' : 'Требуются анализы/выписки'}
                    </span>
                  </div>

                  <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-mono font-black text-xs text-sky-600 dark:text-sky-400 shadow-sm">
                    {progressPercent}%
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-slate-200/70 dark:bg-slate-700/70 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    progressPercent === 100
                      ? 'bg-emerald-500'
                      : progressPercent >= 50
                      ? 'bg-sky-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Checklist Items */}
              <div className="space-y-2 pt-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block px-1">
                  Назначенные обследования и подготовка:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {apt.checklist.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleToggleCheck(apt.id, item)}
                      className={`p-3 rounded-2xl border transition-all flex items-start gap-2.5 cursor-pointer select-none ${
                        item.isCompleted
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-950 dark:text-emerald-200'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700/70 text-slate-800 dark:text-slate-200 hover:border-sky-300'
                      }`}
                    >
                      {item.isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                      )}

                      <div className="flex-1 min-w-0">
                        <span
                          className={`text-xs font-bold block ${
                            item.isCompleted ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {item.text}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
