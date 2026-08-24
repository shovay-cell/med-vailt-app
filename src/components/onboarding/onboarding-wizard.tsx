'use client';

import React, { useState } from 'react';
import { EmergencyProfile, BloodType, EmergencyContact } from '@/types';
import { saveEmergencyProfile } from '@/lib/db';
import {
  Shield,
  HeartPulse,
  User,
  Droplet,
  AlertOctagon,
  Pill,
  Phone,
  CheckCircle2,
  Sparkles,
  HeartHandshake,
  ArrowRight,
} from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: () => void;
}

const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'UNKNOWN'];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [fullName, setFullName] = useState('Оксана Крупецкая (Oxana Krupetsky)');
  const [dateOfBirth, setDateOfBirth] = useState('1994-08-12');
  const [bloodType, setBloodType] = useState<BloodType>('A+');
  const [heightCm, setHeightCm] = useState('168');
  const [weightKg, setWeightKg] = useState('58');
  const [allergiesInput, setAllergiesInput] = useState('Пенициллин (Penicillin)');
  const [chronicConditionsInput, setChronicConditionsInput] = useState('Не выявлены');
  const [medicationsInput, setMedicationsInput] = useState('Витамин D3 (2000 МЕ), Омега-3 (1000 мг)');

  const [contactName, setContactName] = useState('Станислав Крупецкий');
  const [contactRelation, setContactRelation] = useState('Муж');
  const [contactPhone, setContactPhone] = useState('+7 (999) 765-43-21');

  const [insuranceProvider, setInsuranceProvider] = useState('АльфаСтрахование ДМС');
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState('DMS-9482-2026-OK');
  const [isOrganDonor, setIsOrganDonor] = useState(true);

  const handleSave = async (e: React.FormEvent) => {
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

    const contacts: EmergencyContact[] = contactName.trim()
      ? [
          {
            id: 'cnt-1',
            name: contactName.trim(),
            relationship: contactRelation.trim() || 'Родственник',
            phoneNumber: contactPhone.trim(),
            isPrimary: true,
          },
        ]
      : [];

    const newProfile: EmergencyProfile = {
      id: 'emergency-owner',
      fullName: fullName.trim() || 'Оксана Крупецкая',
      dateOfBirth,
      bloodType,
      heightCm: heightCm ? parseFloat(heightCm) : undefined,
      weightKg: weightKg ? parseFloat(weightKg) : undefined,
      allergies: parsedAllergies,
      chronicConditions: parsedConditions,
      activeMedications: parsedMeds,
      emergencyContacts: contacts,
      insuranceProvider: insuranceProvider.trim() || undefined,
      insurancePolicyNumber: insurancePolicyNumber.trim() || undefined,
      isOrganDonor,
      isOnboarded: true,
      updatedAt: new Date().toISOString(),
    };

    await saveEmergencyProfile(newProfile);
    onComplete();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 flex items-center justify-center p-4 sm:p-6 text-slate-100">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Welcome Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-cyan-700 via-teal-600 to-teal-700 text-white space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full">
              MedVault Initial Setup
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Добро пожаловать в MedVault
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 font-medium">
            Персональная медицинская карта и защищенный трекер анализов для{' '}
            <strong className="underline underline-offset-2">Оксаны Крупецкой</strong>.
          </p>
        </div>

        {/* Setup Form */}
        <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-6">
          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
              <User className="w-4 h-4" />
              <span>1. Личные данные владельца карты</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">ФИО владельца</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Оксана Крупецкая"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Дата рождения</label>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Группа крови</label>
                <select
                  value={bloodType}
                  onChange={(e) => setBloodType(e.target.value as BloodType)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {BLOOD_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt === 'UNKNOWN' ? 'Неизвестно' : `${bt} (${bt.startsWith('A') ? '2 группа' : bt.startsWith('O') ? '1 группа' : bt.startsWith('B') ? '3 группа' : '4 группа'})`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Рост (см)</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="168"
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Вес (кг)</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="58"
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Allergies & Meds */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <AlertOctagon className="w-4 h-4" />
              <span>2. Аллергии & Медицинские особенности</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Известные аллергии на медикаменты или пищу (через запятую)
                </label>
                <input
                  type="text"
                  value={allergiesInput}
                  onChange={(e) => setAllergiesInput(e.target.value)}
                  placeholder="Пенициллин, Амоксициллин..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Хронические диагнозы
                </label>
                <input
                  type="text"
                  value={chronicConditionsInput}
                  onChange={(e) => setChronicConditionsInput(e.target.value)}
                  placeholder="Не выявлены"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Принимаемые витамины / препараты
                </label>
                <input
                  type="text"
                  value={medicationsInput}
                  onChange={(e) => setMedicationsInput(e.target.value)}
                  placeholder="Витамин D3 (2000 МЕ), Омега-3..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Emergency Contact & Insurance */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-black uppercase tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
              <Phone className="w-4 h-4" />
              <span>3. Экстренный контакт и Страховка</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">ФИО контакта</label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Станислав Крупецкий"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Степень родства</label>
                <input
                  type="text"
                  value={contactRelation}
                  onChange={(e) => setContactRelation(e.target.value)}
                  placeholder="Муж"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Номер телефона</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+7 (999) 765-43-21"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Страховая компания</label>
                <input
                  type="text"
                  value={insuranceProvider}
                  onChange={(e) => setInsuranceProvider(e.target.value)}
                  placeholder="АльфаСтрахование ДМС"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Номер полиса</label>
                <input
                  type="text"
                  value={insurancePolicyNumber}
                  onChange={(e) => setInsurancePolicyNumber(e.target.value)}
                  placeholder="DMS-9482-2026-OK"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-700 via-teal-600 to-teal-500 hover:from-cyan-800 hover:to-teal-600 text-white font-black text-sm shadow-xl shadow-teal-600/30 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Сохранить и начать использование</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
