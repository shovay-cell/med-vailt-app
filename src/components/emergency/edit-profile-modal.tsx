'use client';

import React, { useState, useEffect } from 'react';
import { EmergencyProfile, BloodType, EmergencyContact } from '@/types';
import { saveEmergencyProfile } from '@/lib/db';
import {
  X,
  User,
  HeartPulse,
  Droplet,
  AlertOctagon,
  Pill,
  Shield,
  Phone,
  Plus,
  Trash2,
  CheckCircle2,
  HeartHandshake,
} from 'lucide-react';

interface EditProfileModalProps {
  profile: EmergencyProfile | null;
  onClose: () => void;
  onSaved?: () => void;
}

const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'UNKNOWN'];

export function EditProfileModal({ profile, onClose, onSaved }: EditProfileModalProps) {
  const [fullName, setFullName] = useState(profile?.fullName || 'Оксана Крупецкая (Oxana Krupetsky)');
  const [dateOfBirth, setDateOfBirth] = useState(profile?.dateOfBirth || '1994-08-12');
  const [bloodType, setBloodType] = useState<BloodType>(profile?.bloodType || 'A+');
  const [heightCm, setHeightCm] = useState(profile?.heightCm?.toString() || '168');
  const [weightKg, setWeightKg] = useState(profile?.weightKg?.toString() || '58');

  const [allergiesInput, setAllergiesInput] = useState(profile?.allergies.join(', ') || 'Пенициллин (Penicillin)');
  const [chronicConditionsInput, setChronicConditionsInput] = useState(
    profile?.chronicConditions.join(', ') || 'Не выявлены'
  );
  const [medicationsInput, setMedicationsInput] = useState(
    profile?.activeMedications.join(', ') || 'Витамин D3 (2000 МЕ), Омега-3 (1000 мг)'
  );

  const [contacts, setContacts] = useState<EmergencyContact[]>(
    profile?.emergencyContacts && profile.emergencyContacts.length > 0
      ? profile.emergencyContacts
      : [
          {
            id: 'cnt-1',
            name: 'Станислав Крупецкий',
            relationship: 'Муж',
            phoneNumber: '+7 (999) 765-43-21',
            isPrimary: true,
          },
        ]
  );

  const [insuranceProvider, setInsuranceProvider] = useState(profile?.insuranceProvider || 'АльфаСтрахование ДМС');
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState(
    profile?.insurancePolicyNumber || 'DMS-9482-2026-OK'
  );
  const [isOrganDonor, setIsOrganDonor] = useState(profile?.isOrganDonor ?? true);
  const [notes, setNotes] = useState(profile?.additionalMedicalNotes || '');

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAddContact = () => {
    setContacts([
      ...contacts,
      {
        id: `cnt-${Date.now()}`,
        name: '',
        relationship: 'Родственник',
        phoneNumber: '+7 ',
        isPrimary: false,
      },
    ]);
  };

  const handleRemoveContact = (index: number) => {
    setContacts(contacts.filter((_, i) => i !== index));
  };

  const handleUpdateContact = (index: number, field: keyof EmergencyContact, value: any) => {
    const updated = [...contacts];
    updated[index] = { ...updated[index], [field]: value };
    setContacts(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedAllergies = allergiesInput
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const parsedConditions = chronicConditionsInput
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const parsedMeds = medicationsInput
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const updatedProfile: EmergencyProfile = {
      id: 'emergency-owner',
      fullName: fullName.trim() || 'Оксана Крупецкая',
      dateOfBirth,
      bloodType,
      heightCm: heightCm ? parseFloat(heightCm) : undefined,
      weightKg: weightKg ? parseFloat(weightKg) : undefined,
      allergies: parsedAllergies,
      chronicConditions: parsedConditions,
      activeMedications: parsedMeds,
      emergencyContacts: contacts.filter((c) => c.name.trim().length > 0),
      insuranceProvider: insuranceProvider.trim() || undefined,
      insurancePolicyNumber: insurancePolicyNumber.trim() || undefined,
      isOrganDonor,
      isOnboarded: true,
      additionalMedicalNotes: notes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    await saveEmergencyProfile(updatedProfile);
    if (onSaved) onSaved();
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
                Профиль владельца & Medical ID
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-50">
                Редактирование медицинской карты
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Main Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Имя и Фамилия владельца
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Оксана Крупецкая"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Дата рождения
              </label>
              <input
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Группа крови & Резус-фактор
              </label>
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value as BloodType)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt === 'UNKNOWN' ? 'Неизвестно' : `${bt} (${bt.startsWith('O') ? '1 группа' : bt.startsWith('A+') || bt.startsWith('A-') ? '2 группа' : bt.startsWith('B') ? '3 группа' : '4 группа'})`}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                  Рост (см)
                </label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="168"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                  Вес (кг)
                </label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="58"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Allergies & Diagnostics */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-black uppercase text-rose-600 dark:text-rose-400 mb-1.5">
                Известные аллергии & Непереносимость (через запятую)
              </label>
              <input
                type="text"
                value={allergiesInput}
                onChange={(e) => setAllergiesInput(e.target.value)}
                placeholder="Пенициллин, Амоксициллин, Орехи..."
                className="w-full px-4 py-3 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Хронические диагнозы и состояния
              </label>
              <input
                type="text"
                value={chronicConditionsInput}
                onChange={(e) => setChronicConditionsInput(e.target.value)}
                placeholder="Не выявлены, Астма, Гипертония..."
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Принимаемые препараты и витамины
              </label>
              <input
                type="text"
                value={medicationsInput}
                onChange={(e) => setMedicationsInput(e.target.value)}
                placeholder="Витамин D3 (2000 МЕ), Омега-3..."
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Insurance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Страховая компания (ДМС / ОМС)
              </label>
              <input
                type="text"
                value={insuranceProvider}
                onChange={(e) => setInsuranceProvider(e.target.value)}
                placeholder="АльфаСтрахование ДМС"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Номер полиса
              </label>
              <input
                type="text"
                value={insurancePolicyNumber}
                onChange={(e) => setInsurancePolicyNumber(e.target.value)}
                placeholder="DMS-9482-2026-OK"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Organ Donor & Organ Consent */}
          <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <HeartHandshake className="w-5 h-5 text-teal-600" />
              <div>
                <span className="text-xs font-black text-slate-900 dark:text-slate-100 block">
                  Согласие на донорство органов
                </span>
                <span className="text-[11px] text-slate-500">
                  Отображается в экстренной медицинской карте
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isOrganDonor}
              onChange={(e) => setIsOrganDonor(e.target.checked)}
              className="w-5 h-5 rounded-lg text-teal-600 accent-teal-600 cursor-pointer"
            />
          </div>

          {/* Emergency Contacts */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                Экстренные контакты для связи:
              </span>
              <button
                type="button"
                onClick={handleAddContact}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-teal-600 hover:text-teal-700"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Добавить контакт</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {contacts.map((c, idx) => (
                <div
                  key={c.id || idx}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-2 items-center"
                >
                  <input
                    type="text"
                    required
                    value={c.name}
                    onChange={(e) => handleUpdateContact(idx, 'name', e.target.value)}
                    placeholder="ФИО контакта"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={c.relationship}
                    onChange={(e) => handleUpdateContact(idx, 'relationship', e.target.value)}
                    placeholder="Родство (Муж, Мама...)"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={c.phoneNumber}
                      onChange={(e) => handleUpdateContact(idx, 'phoneNumber', e.target.value)}
                      placeholder="+7 999 000-00-00"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold"
                    />
                    {contacts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveContact(idx)}
                        className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 active:scale-95 transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Сохранить профиль</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
