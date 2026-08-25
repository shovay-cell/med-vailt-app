'use client';

import React from 'react';
import { Appointment } from '@/types';
import { updateAppointmentChecklist } from '@/lib/db';
import { buildGoogleCalendarUrl } from '@/lib/googleCalendarLink';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Circle,
  Stethoscope,
  ChevronRight,
  AlertCircle,
  HelpCircle,
  Sparkles,
  CalendarPlus,
} from 'lucide-react';

interface AppointmentCardProps {
  appointment: Appointment;
  onUpdate?: () => void;
}

export function AppointmentCard({ appointment, onUpdate }: AppointmentCardProps) {
  const dateObj = new Date(appointment.appointmentDate);
  const formattedDate = dateObj.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = dateObj.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isPast = dateObj.getTime() < Date.now();

  const handleToggleCheck = async (itemId: string, currentState: boolean) => {
    await updateAppointmentChecklist(appointment.id, itemId, !currentState);
    if (onUpdate) onUpdate();
  };

  const completedCount = appointment.checklist.filter((i) => i.isCompleted).length;
  const totalChecklist = appointment.checklist.length;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-teal-500/5 transition-all space-y-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-sm">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
              {appointment.specialty}
            </span>
            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
              {appointment.doctorName}
            </h3>
            {appointment.clinicName && (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {appointment.clinicName}
              </p>
            )}
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 text-xs font-black">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>
          <div className="text-xs font-bold text-slate-400 mt-1">
            {formattedTime}
          </div>
        </div>
      </div>

      {/* Reason for visit */}
      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
        <span className="text-[10px] uppercase font-black text-slate-400 block mb-0.5">
          Цель консультации:
        </span>
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          {appointment.reasonForVisit}
        </p>
      </div>

      {/* Pre-Visit Checklist */}
      {appointment.checklist.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Чек-лист подготовки к приёму:</span>
            <span className="text-teal-600 dark:text-teal-400 font-black">
              {completedCount}/{totalChecklist} готово
            </span>
          </div>

          <div className="space-y-2">
            {appointment.checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToggleCheck(item.id, item.isCompleted)}
                className={`w-full p-3 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  item.isCompleted
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-slate-500 line-through'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-teal-400'
                }`}
              >
                {item.isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                )}
                <span className="text-xs font-bold leading-snug">{item.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Follow-up reminder if configured */}
      {appointment.followUpIntervalMonths && (
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Clock className="w-3.5 h-3.5 text-teal-600" />
          <span>Интервал повторного визита: каждые {appointment.followUpIntervalMonths} мес.</span>
        </div>
      )}

      {!isPast && (
        <a
          href={buildGoogleCalendarUrl(appointment)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-400 hover:text-teal-700 text-xs font-extrabold transition-all"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Добавить в Google Calendar</span>
        </a>
      )}
    </div>
  );
}
