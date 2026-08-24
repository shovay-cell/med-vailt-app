'use client';

import React, { useEffect } from 'react';
import { EmergencyProfile } from '@/types';
import {
  X,
  HeartPulse,
  Phone,
  AlertOctagon,
  Pill,
  Shield,
  FileDown,
  Droplet,
  User,
  HeartHandshake,
  CheckCircle2,
  Edit3,
} from 'lucide-react';

interface EmergencyModalProps {
  profile: EmergencyProfile | null;
  onClose: () => void;
  onEdit?: () => void;
}

export function EmergencyModal({ profile, onClose, onEdit }: EmergencyModalProps) {
  // Listen for Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!profile) return null;

  const handleExportPdf = () => {
    window.print();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-rose-500/40 dark:border-rose-500/40 shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Top Emergency Header */}
        <div className="p-6 bg-gradient-to-r from-rose-600 to-red-600 text-white flex items-start justify-between gap-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <HeartPulse className="w-7 h-7 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/20">
                Medical ID • Emergency Card
              </span>
              <h2 className="text-2xl font-black tracking-tight mt-0.5">
                {profile.fullName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit();
                }}
                className="p-2 rounded-2xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                title="Редактировать данные карты"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-2xl bg-white/20 hover:bg-white/30 text-white transition-colors"
              title="Закрыть окно"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Critical Highlights (Blood Type & Allergies) */}
          <div className="grid grid-cols-2 gap-3">
            {/* Blood Type */}
            <div className="p-4 rounded-3xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-black text-lg">
                <Droplet className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Группа крови
                </span>
                <p className="text-2xl font-black text-rose-900 dark:text-rose-100">
                  {profile.bloodType}
                </p>
              </div>
            </div>

            {/* Organ Donor & Vitals */}
            <div className="p-4 rounded-3xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  Донор органов
                </span>
                <p className="text-sm font-black text-teal-900 dark:text-teal-100">
                  {profile.isOrganDonor ? 'Да (Согласие)' : 'Нет'}
                </p>
              </div>
            </div>
          </div>

          {/* Critical Allergies Box */}
          <div className="p-4 rounded-3xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-300 dark:border-amber-800 space-y-2">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-extrabold text-xs uppercase tracking-wider">
              <AlertOctagon className="w-4 h-4 text-amber-600" />
              <span>Аллергии & Непереносимость медикаментов:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.allergies && profile.allergies.length > 0 ? (
                profile.allergies.map((allergy, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-amber-200/80 dark:bg-amber-900/80 text-amber-950 dark:text-amber-100 font-black text-xs shadow-sm"
                  >
                    ⚠️ {allergy}
                  </span>
                ))
              ) : (
                <span className="text-xs font-semibold text-slate-500">Аллергии не указаны</span>
              )}
            </div>
          </div>

          {/* Chronic Conditions & Active Medications */}
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <AlertOctagon className="w-3.5 h-3.5 text-teal-600" />
                <span>Хронические диагнозы и особенности:</span>
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {profile.chronicConditions && profile.chronicConditions.length > 0
                  ? profile.chronicConditions.join(' • ')
                  : 'Отсутствуют / Не выявлены'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Pill className="w-3.5 h-3.5 text-teal-600" />
                <span>Принимаемые препараты и добавки:</span>
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {profile.activeMedications && profile.activeMedications.length > 0
                  ? profile.activeMedications.join(' • ')
                  : 'Нет назначений'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-teal-600" />
                <span>Медицинская страховка (Полис ДМС/ОМС):</span>
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {profile.insuranceProvider || 'Не указана'} {profile.insurancePolicyNumber ? `(${profile.insurancePolicyNumber})` : ''}
              </p>
            </div>
          </div>

          {/* Emergency Contacts */}
          <div className="space-y-2.5">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              Экстренные контакты для связи:
            </span>
            <div className="space-y-2">
              {profile.emergencyContacts && profile.emergencyContacts.length > 0 ? (
                profile.emergencyContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-xs font-black text-slate-900 dark:text-slate-100 block">
                        {contact.name} {contact.relationship ? `(${contact.relationship})` : ''}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {contact.phoneNumber}
                      </span>
                    </div>

                    <a
                      href={`tel:${contact.phoneNumber}`}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 transition-all"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Позвонить</span>
                    </a>
                  </div>
                ))
              ) : (
                <div className="text-xs font-semibold text-slate-400 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  Контакты не добавлены
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={handleExportPdf}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>Экспорт выписки (PDF)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md shadow-rose-600/20 active:scale-95 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Закрыть</span>
          </button>
        </div>
      </div>
    </div>
  );
}
