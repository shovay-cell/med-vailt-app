'use client';

import React, { useState, useEffect } from 'react';
import { addMedication, updateMedication } from '@/lib/db';
import { Medication } from '@/types';
import { requestNotificationPermission, getNotificationPermission } from '@/services/notifications/medication-reminders';
import { X, Pill, Clock, Tag, Building2, CheckCircle2, Bell, BellOff, Plus, Trash2 } from 'lucide-react';

interface AddMedicationModalProps {
  medication?: Medication | null;
  onClose: () => void;
  onAdded?: () => void;
}

export function AddMedicationModal({ medication, onClose, onAdded }: AddMedicationModalProps) {
  const isEditMode = !!medication;

  const [name, setName] = useState(medication?.name || '');
  const [dosage, setDosage] = useState(medication?.dosage && medication.dosage !== '—' ? medication.dosage : '');
  const [frequency, setFrequency] = useState(
    medication?.frequency && medication.frequency !== 'По назначению врача' ? medication.frequency : ''
  );
  const [prescribedBy, setPrescribedBy] = useState(medication?.prescribedBy || '');
  const [reminderTimes, setReminderTimes] = useState<string[]>(medication?.reminderTimes || []);
  const [newReminderTime, setNewReminderTime] = useState('08:00');
  const [notificationWarning, setNotificationWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAddReminderTime = async () => {
    if (!newReminderTime || reminderTimes.includes(newReminderTime)) return;

    const permission = getNotificationPermission();
    if (permission === 'unsupported') {
      setNotificationWarning('Этот браузер не поддерживает уведомления — время приёма сохранится, но напоминание не придёт.');
    } else if (permission === 'default') {
      const result = await requestNotificationPermission();
      if (result !== 'granted') {
        setNotificationWarning('Уведомления не разрешены — время приёма сохранится, но напоминание не придёт, пока вы не разрешите уведомления в браузере.');
      } else {
        setNotificationWarning(null);
      }
    } else if (permission === 'denied') {
      setNotificationWarning('Уведомления заблокированы в браузере — разрешите их в настройках сайта, чтобы получать напоминания.');
    }

    setReminderTimes([...reminderTimes, newReminderTime].sort());
  };

  const handleRemoveReminderTime = (time: string) => {
    setReminderTimes(reminderTimes.filter((t) => t !== time));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        dosage: dosage.trim() || '—',
        frequency: frequency.trim() || 'По назначению врача',
        prescribedBy: prescribedBy.trim() || undefined,
        reminderTimes: reminderTimes.length > 0 ? reminderTimes : undefined,
      };

      if (isEditMode && medication) {
        await updateMedication(medication.id, payload);
      } else {
        await addMedication({
          ...payload,
          startDate: new Date().toISOString().split('T')[0],
          isActive: true,
        });
      }

      if (onAdded) onAdded();
      onClose();
    } catch (err) {
      console.error('Ошибка сохранения препарата:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                {isEditMode ? 'Редактировать препарат' : 'Добавить препарат вручную'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEditMode ? 'Измените данные и напоминания о приёме' : 'Витамины, БАДы или лекарства без сопроводительного документа'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1">
              Название препарата
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: Магний Хелат"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
                <Tag className="w-3 h-3 text-slate-400" />
                <span>Дозировка</span>
              </label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="400 мг"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>Частота приёма</span>
              </label>
              <input
                type="text"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder="2 капсулы вечером"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-slate-400" />
              <span>Назначил (опционально)</span>
            </label>
            <input
              type="text"
              value={prescribedBy}
              onChange={(e) => setPrescribedBy(e.target.value)}
              placeholder="Др. Иванов А. С."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
            />
          </div>

          {/* Напоминания о приёме */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-black uppercase text-slate-400 flex items-center gap-1">
              <Bell className="w-3.5 h-3.5 text-sky-500" />
              <span>Напоминания о приёме (сколько раз и когда)</span>
            </label>

            {reminderTimes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {reminderTimes.map((time) => (
                  <span
                    key={time}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-900 text-xs font-bold text-sky-800 dark:text-sky-300"
                  >
                    <Clock className="w-3 h-3" />
                    <span>{time}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveReminderTime(time)}
                      className="text-sky-500 hover:text-rose-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newReminderTime}
                onChange={(e) => setNewReminderTime(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddReminderTime}
                className="px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 hover:bg-sky-100 transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Добавить время</span>
              </button>
            </div>

            <p className="text-[10px] text-slate-400">
              Добавьте столько времён приёма, сколько раз в день нужно принимать препарат — уведомление придёт в каждое из них.
            </p>

            {notificationWarning && (
              <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-start gap-1.5">
                <BellOff className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{notificationWarning}</span>
              </p>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Сохранение...' : isEditMode ? 'Сохранить изменения' : 'Добавить препарат'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
