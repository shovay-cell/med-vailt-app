'use client';

import React, { useState, useEffect } from 'react';
import { EmergencyProfile, BloodType, EmergencyContact } from '@/types';
import { db, saveEmergencyProfile, saveSecuritySettings } from '@/lib/db';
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

const BLOOD_TYPES: BloodType[] = ['UNKNOWN', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function EditProfileModal({ profile, onClose, onSaved }: EditProfileModalProps) {
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [dateOfBirth, setDateOfBirth] = useState(profile?.dateOfBirth || '');
  const [bloodType, setBloodType] = useState<BloodType>(profile?.bloodType || 'UNKNOWN');
  const [heightCm, setHeightCm] = useState(profile?.heightCm?.toString() || '');
  const [weightKg, setWeightKg] = useState(profile?.weightKg?.toString() || '');

  const [allergiesInput, setAllergiesInput] = useState(profile?.allergies?.join(', ') || '');
  const [chronicConditionsInput, setChronicConditionsInput] = useState(
    profile?.chronicConditions?.join(', ') || ''
  );
  const [medicationsInput, setMedicationsInput] = useState(
    profile?.activeMedications?.join(', ') || ''
  );

  const [contacts, setContacts] = useState<EmergencyContact[]>(
    profile?.emergencyContacts && profile.emergencyContacts.length > 0
      ? profile.emergencyContacts
      : [
          {
            id: `cnt-${Date.now()}`,
            name: '',
            relationship: 'Экстренный контакт',
            phoneNumber: '+7 ',
            isPrimary: true,
          },
        ]
  );

  const [insuranceProvider, setInsuranceProvider] = useState(profile?.insuranceProvider || '');
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState(
    profile?.insurancePolicyNumber || ''
  );
  const [isOrganDonor, setIsOrganDonor] = useState(profile?.isOrganDonor ?? false);
  const [notes, setNotes] = useState(profile?.additionalMedicalNotes || '');
  const [geminiApiKey, setGeminiApiKey] = useState('');

  // Load Gemini API Key
  useEffect(() => {
    async function loadSettings() {
      try {
        const s = await db.securitySettings.get('default');
        if (s?.geminiApiKey) {
          setGeminiApiKey(s.geminiApiKey);
        } else if (typeof window !== 'undefined') {
          setGeminiApiKey(localStorage.getItem('medvault_gemini_api_key') || '');
        }
      } catch (e) {
        // ignore
      }
    }
    loadSettings();
  }, []);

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
      fullName: fullName.trim() || 'Владелец карты',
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

    // Save Gemini API Key in Dexie and LocalStorage
    try {
      if (typeof window !== 'undefined') {
        if (geminiApiKey.trim()) {
          localStorage.setItem('medvault_gemini_api_key', geminiApiKey.trim());
        } else {
          localStorage.removeItem('medvault_gemini_api_key');
        }
      }
      await saveSecuritySettings({ geminiApiKey: geminiApiKey.trim() });
    } catch (e) {
      // ignore
    }

    if (onSaved) onSaved();
    onClose();
  };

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
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Профиль владельца & Medical ID
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-50">
                Редактирование личных данных
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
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
                Имя и Фамилия
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Иван Иванов"
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Дата рождения
              </label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Группа крови & Резус-фактор
              </label>
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value as BloodType)}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
              >
                <option value="UNKNOWN">Не указано / Не знаю</option>
                <option value="O+">O(I) Rh+ (1 положительная)</option>
                <option value="O-">O(I) Rh- (1 отрицательная)</option>
                <option value="A+">A(II) Rh+ (2 положительная)</option>
                <option value="A-">A(II) Rh- (2 отрицательная)</option>
                <option value="B+">B(III) Rh+ (3 положительная)</option>
                <option value="B-">B(III) Rh- (3 отрицательная)</option>
                <option value="AB+">AB(IV) Rh+ (4 положительная)</option>
                <option value="AB-">AB(IV) Rh- (4 отрицательная)</option>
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
                  placeholder="175"
                  className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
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
                  placeholder="70"
                  className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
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
                placeholder="Пенициллин, Аспирин, Орехи (или оставьте пустым)..."
                className="w-full px-4 py-2.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Хронические диагнозы и особенности
              </label>
              <input
                type="text"
                value={chronicConditionsInput}
                onChange={(e) => setChronicConditionsInput(e.target.value)}
                placeholder="Гипертония, Астма (или оставьте пустым)..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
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
                placeholder="Витамин D3, Омега-3..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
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
                placeholder="Название страховой..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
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
                placeholder="Номер полиса..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>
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
                className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 hover:text-sky-700 cursor-pointer"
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

          {/* Gemini API Key Section for Multimodal OCR */}
          <div className="p-4 rounded-3xl bg-gradient-to-r from-sky-50 to-teal-50 dark:from-sky-950/40 dark:to-teal-950/40 border border-sky-200/80 dark:border-sky-900/60 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-black uppercase tracking-wide text-sky-900 dark:text-sky-200">
                Ключ Google Gemini API (для ИИ-парсинга документов)
              </label>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                {geminiApiKey ? '✅ Ключ задан' : 'По умолчанию: системный ключ'}
              </span>
            </div>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="Введите персональный ключ API (опционально)..."
              className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Используется для точного распознавания таблиц анализов, диагнозов, медикаментов и направлений через Gemini 2.0 Flash Multimodal.
            </p>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Сохранить данные</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
