'use client';

import React from 'react';
import { Appointment } from '@/types';
import { updateAppointment, deleteAppointment } from '@/lib/db';
import { buildGoogleCalendarUrl } from '@/lib/googleCalendarLink';
import {
  Calendar,
  Clock,
  Building2,
  User,
  Plus,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Stethoscope,
  Trash2,
  CalendarPlus,
} from 'lucide-react';

interface UpcomingVisitsWidgetProps {
  appointments: Appointment[];
  onOpenAddModal: () => void;
}

export function UpcomingVisitsWidget({ appointments, onOpenAddModal }: UpcomingVisitsWidgetProps) {
  // Sort by date ascending (soonest first)
  const scheduledVisits = appointments
    .filter((a) => a.status === 'SCHEDULED')
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime());

  const handleToggleCompleted = async (apt: Appointment, e: React.MouseEvent) => {
    e.stopPropagation();
    await updateAppointment(apt.id, {
      status: apt.status === 'COMPLETED' ? 'SCHEDULED' : 'COMPLETED',
    });
  };

  const handleDelete = async (aptId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteAppointment(aptId);
  };

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      weekday: 'short',
    });
  };

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span>Предстоящие визиты и проверки</span>
              {scheduledVisits.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                  {scheduledVisits.length}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Плановые консультации врачей, диагностика и чекапы
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span className="hidden sm:inline">Добавить визит</span>
          <span className="sm:hidden">Визит</span>
        </button>
      </div>

      {/* Visits List */}
      {scheduledVisits.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {scheduledVisits.map((apt) => (
            <div
              key={apt.id}
              className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-start justify-between gap-3 hover:border-sky-300 transition-colors"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-extrabold text-[11px]">
                    {apt.specialty}
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {apt.doctorName}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-sky-500" />
                    {formatDate(apt.appointmentDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-sky-500" />
                    {formatTime(apt.appointmentDate)}
                  </span>
                </div>

                {apt.clinicName && (
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                    <Building2 className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{apt.clinicName}</span>
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0 pt-0.5">
                <a
                  href={buildGoogleCalendarUrl(apt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 rounded-xl text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition-colors"
                  title="Добавить в Google Calendar"
                >
                  <CalendarPlus className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={(e) => handleToggleCompleted(apt, e)}
                  className="p-2 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors"
                  title="Отметить как пройденный"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => handleDelete(apt.id, e)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                  title="Удалить запись"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-sky-50/50 dark:bg-slate-800/40 border border-sky-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            <span>Нет запланированных визитов. Добавьте дату консультации или чек-апа.</span>
          </div>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="text-xs font-extrabold text-sky-600 hover:text-sky-700 whitespace-nowrap cursor-pointer"
          >
            + Запланировать
          </button>
        </div>
      )}
    </div>
  );
}
