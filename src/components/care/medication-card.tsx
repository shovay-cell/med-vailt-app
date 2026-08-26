'use client';

import React from 'react';
import { Medication } from '@/types';
import { Pill, Clock, Building2, CheckCircle2, RotateCcw, Trash2, Sparkles, Bell, Edit3 } from 'lucide-react';

interface MedicationCardProps {
  medication: Medication;
  onToggleActive: (medication: Medication) => void;
  onDelete: (medication: Medication) => void;
  onEdit: (medication: Medication) => void;
}

export function MedicationCard({ medication, onToggleActive, onDelete, onEdit }: MedicationCardProps) {
  return (
    <div
      className={`p-4 rounded-3xl bg-white dark:bg-slate-900 border shadow-sm space-y-2 ${
        medication.isActive
          ? 'border-slate-100 dark:border-slate-800'
          : 'border-slate-100 dark:border-slate-800 opacity-60'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Pill className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
          <span className="text-xs font-black text-slate-800 dark:text-slate-100 truncate">
            {medication.name}
          </span>
        </div>
        {medication.dosage && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex-shrink-0 whitespace-nowrap">
            {medication.dosage}
          </span>
        )}
      </div>

      {medication.frequency && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1">
          <Clock className="w-3 h-3 mt-0.5 flex-shrink-0 text-slate-400" />
          <span>{medication.frequency}</span>
        </p>
      )}

      {medication.prescribedBy && (
        <p className="text-[10px] text-slate-400 flex items-center gap-1">
          <Building2 className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{medication.prescribedBy}</span>
        </p>
      )}

      {medication.reminderTimes && medication.reminderTimes.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Bell className="w-3 h-3 text-sky-500 flex-shrink-0" />
          {medication.reminderTimes.map((time) => (
            <span
              key={time}
              className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
            >
              {time}
            </span>
          ))}
        </div>
      )}

      {medication.linkedDocumentId && (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-600 dark:text-sky-400">
          <Sparkles className="w-3 h-3" />
          <span>Распознано из документа</span>
        </span>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onToggleActive(medication)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400 transition-colors cursor-pointer"
        >
          {medication.isActive ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Завершить приём</span>
            </>
          ) : (
            <>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Возобновить</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(medication)}
            className="p-1 text-slate-400 hover:text-sky-600 transition-colors cursor-pointer"
            title="Редактировать / Напоминания"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(medication)}
            className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
            title="Удалить"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
