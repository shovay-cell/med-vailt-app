'use client';

import React, { useState } from 'react';
import { EmergencyProfile, BloodType, EmergencyContact } from '@/types';
import { saveEmergencyProfile, updatePinCode, saveSecuritySettings } from '@/lib/db';
import { authenticateGoogleDrive, getGoogleDriveState, disconnectGoogleDrive } from '@/services/backup/google-drive';
import {
  Shield,
  Lock,
  Cloud,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertOctagon,
  Phone,
  Sparkles,
  Mail,
  LogIn,
  LogOut,
  Loader2,
} from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: () => void;
}

const BLOOD_TYPES: BloodType[] = ['UNKNOWN', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Step 1: Security — Google Sign-In (required) + PIN (optional)
  const [googleEmail, setGoogleEmail] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);
  const [securityError, setSecurityError] = useState<string | null>(null);

  const [pinCode, setPinCode] = useState('');
  const [confirmPinCode, setConfirmPinCode] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [isPinSet, setIsPinSet] = useState(false);

  // Step 2: Personal Data (Clean empty defaults)
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [bloodType, setBloodType] = useState<BloodType>('UNKNOWN');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [allergiesInput, setAllergiesInput] = useState('');
  const [chronicConditionsInput, setChronicConditionsInput] = useState('');
  const [medicationsInput, setMedicationsInput] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactRelation, setContactRelation] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const handleGoogleSignIn = async () => {
    setIsAuthenticating(true);
    setGoogleAuthError(null);
    try {
      const result = await authenticateGoogleDrive();
      if (result.success) {
        const state = getGoogleDriveState();
        setGoogleEmail(state.userEmail || 'Google аккаунт подключен');
        setSecurityError(null);
      } else {
        setGoogleAuthError(result.error || 'Не удалось войти через Google');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGoogleSignOut = () => {
    disconnectGoogleDrive();
    setGoogleEmail('');
  };

  // Handle Step 1 (Security) -> Step 2 (Personal Data)
  const handleNextFromSecurity = () => {
    if (!googleEmail) {
      setSecurityError('Пожалуйста, войдите через Google, чтобы продолжить');
      return;
    }

    if (pinCode.length > 0) {
      if (pinCode.length !== 4 || !/^\d{4}$/.test(pinCode)) {
        setPinError('PIN-код должен состоять ровно из 4 цифр');
        return;
      }
      if (pinCode !== confirmPinCode) {
        setPinError('Введенные PIN-коды не совпадают');
        return;
      }
      setIsPinSet(true);
      setPinError(null);
    } else {
      setIsPinSet(false);
    }

    setSecurityError(null);
    setCurrentStep(2);
  };

  const handleSkipPin = () => {
    setPinCode('');
    setConfirmPinCode('');
    setIsPinSet(false);
    setPinError(null);
  };

  // Handle Step 2 -> Step 3
  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      alert('Пожалуйста, укажите ваше имя и фамилию');
      return;
    }
    setCurrentStep(3);
  };

  // Final Complete
  const handleFinishOnboarding = async () => {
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
            id: `cnt-${Date.now()}`,
            name: contactName.trim(),
            relationship: contactRelation.trim() || 'Экстренный контакт',
            phoneNumber: contactPhone.trim(),
            isPrimary: true,
          },
        ]
      : [];

    const newProfile: EmergencyProfile = {
      id: 'emergency-owner',
      fullName: fullName.trim() || 'Владелец карты',
      dateOfBirth,
      bloodType,
      heightCm: heightCm ? parseFloat(heightCm) : undefined,
      weightKg: weightKg ? parseFloat(weightKg) : undefined,
      allergies: parsedAllergies,
      chronicConditions: parsedConditions,
      activeMedications: parsedMeds,
      emergencyContacts: contacts,
      isOrganDonor: false,
      isOnboarded: true,
      updatedAt: new Date().toISOString(),
    };

    await saveEmergencyProfile(newProfile);
    await saveSecuritySettings({ authorizedEmail: googleEmail || undefined });

    if (isPinSet && pinCode.length === 4) {
      await updatePinCode(pinCode);
    } else {
      await updatePinCode(null);
    }

    onComplete();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 flex items-center justify-center p-4 sm:p-6 text-slate-100">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Step Progress Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-500 text-white space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full">
                MedVault Setup
              </span>
            </div>

            <span className="text-xs font-bold text-sky-100">
              Шаг {currentStep} из 3
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {currentStep === 1 && 'Безопасность и вход'}
              {currentStep === 2 && 'Личные медицинские данные'}
              {currentStep === 3 && 'Резервное копирование'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 font-medium mt-1">
              {currentStep === 1 && 'Войдите через Google и установите PIN-код для защиты доступа'}
              {currentStep === 2 && 'Заполните начальные данные для формирования персональной карты'}
              {currentStep === 3 && 'Автономное хранение и возможность облачной синхронизации'}
            </p>
          </div>

          {/* Stepper Dots */}
          <div className="flex items-center gap-2 pt-1">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentStep === step
                    ? 'w-8 bg-white'
                    : currentStep > step
                    ? 'w-4 bg-sky-200/80'
                    : 'w-4 bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ШАГ 1: БЕЗОПАСНОСТЬ (GOOGLE ВХОД + PIN-КОД)                              */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Google Sign-In */}
            <div className="max-w-md mx-auto space-y-3">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-3xl bg-sky-50 dark:bg-sky-950 text-sky-500 flex items-center justify-center mx-auto shadow-sm">
                  <Mail className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                  Войдите через Google
                </h3>
                <p className="text-xs text-slate-400">
                  Подтвердите доступ через ваш Google-аккаунт. Это также подключит резервное копирование в Google Drive.
                </p>
              </div>

              {googleEmail ? (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 truncate">
                      {googleEmail}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleSignOut}
                    className="p-1.5 text-emerald-700 hover:text-rose-600 transition-colors flex-shrink-0 cursor-pointer"
                    title="Выйти"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isAuthenticating}
                  className="w-full py-3 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-sky-400 text-slate-800 dark:text-slate-100 font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isAuthenticating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Подключение...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4 text-sky-500" />
                      <span>Войти через Google</span>
                    </>
                  )}
                </button>
              )}

              {googleAuthError && (
                <p className="text-xs font-bold text-rose-500 text-center">{googleAuthError}</p>
              )}
            </div>

            {/* PIN Code */}
            <div className="max-w-xs mx-auto space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-3xl bg-sky-50 dark:bg-sky-950 text-sky-500 flex items-center justify-center mx-auto shadow-sm">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-slate-100">
                  Установите 4-значный PIN-код
                </h4>
                <p className="text-[11px] text-slate-400">
                  Дополнительно защитит вход в приложение на этом устройстве. Можно пропустить.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 text-center">
                  Введите 4 цифры PIN-кода
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={pinCode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setPinCode(val);
                    setPinError(null);
                  }}
                  placeholder="••••"
                  className="w-full text-center text-3xl font-mono tracking-widest py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              {pinCode.length === 4 && (
                <div className="animate-in fade-in duration-150">
                  <label className="block text-xs font-bold text-slate-500 mb-1 text-center">
                    Подтвердите ввод PIN-кода
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={confirmPinCode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setConfirmPinCode(val);
                      setPinError(null);
                    }}
                    placeholder="••••"
                    className="w-full text-center text-3xl font-mono tracking-widest py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
              )}

              {pinError && (
                <p className="text-xs font-bold text-rose-500 text-center animate-pulse">
                  {pinError}
                </p>
              )}

              {pinCode.length > 0 && (
                <button
                  type="button"
                  onClick={handleSkipPin}
                  className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  Очистить / Пропустить PIN
                </button>
              )}
            </div>

            {securityError && (
              <p className="text-xs font-bold text-rose-500 text-center">{securityError}</p>
            )}

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={handleNextFromSecurity}
                className="px-8 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm shadow-xl shadow-sky-500/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Далее: Личные данные</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* ШАГ 2: ЛИЧНЫЕ ДАННЫЕ                                                     */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <form onSubmit={handleNextFromStep2} className="p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Имя и Фамилия <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Например: Иван Иванов"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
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
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Группа крови и резус-фактор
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
                    <label className="block text-xs font-bold text-slate-500 mb-1">Рост (см)</label>
                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      placeholder="175"
                      className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Вес (кг)</label>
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
            </div>

            {/* Аллергии и особенности */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 flex items-center gap-1">
                  <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />
                  <span>Аллергии на препараты или пищу (через запятую)</span>
                </label>
                <input
                  type="text"
                  value={allergiesInput}
                  onChange={(e) => setAllergiesInput(e.target.value)}
                  placeholder="Пенициллин, Аспирин, Орехи (или оставьте пустым)..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Хронические заболевания / Особенности
                </label>
                <input
                  type="text"
                  value={chronicConditionsInput}
                  onChange={(e) => setChronicConditionsInput(e.target.value)}
                  placeholder="Гипертония, Астма (или оставьте пустым)..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            {/* Экстренный контакт */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-500 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-sky-500" />
                <span>Экстренный контакт (для карточки Medical ID)</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Имя контакта"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                />
                <input
                  type="text"
                  value={contactRelation}
                  onChange={(e) => setContactRelation(e.target.value)}
                  placeholder="Кем приходится (Муж, Мама...)"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                />
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+7 (999) 000-00-00"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>

              <button
                type="submit"
                className="px-8 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm shadow-xl shadow-sky-500/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Далее: Резервное копирование</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* ШАГ 3: РЕЗЕРВНОЕ КОПИРОВАНИЕ                                              */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-3 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-3xl bg-teal-50 dark:bg-teal-950 text-teal-500 flex items-center justify-center mx-auto shadow-sm">
                <Cloud className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-slate-100">
                Ваши данные в полной безопасности
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                MedVault работает полностью автономно: все ваши анализы, сканы и медицинские записи сохраняются исключительно в локальной базе данных вашего устройства.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/60 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-sky-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <span className="font-extrabold text-sky-900 dark:text-sky-200 block">
                  Облачное резервное копирование Google Drive
                </span>
                {googleEmail ? (
                  <p className="text-sky-700/80 dark:text-sky-300 font-medium leading-relaxed">
                    Аккаунт <strong>{googleEmail}</strong> уже подключен. Выгрузка бэкапа доступна в разделе «Профиль & Настройки».
                  </p>
                ) : (
                  <p className="text-sky-700/80 dark:text-sky-300 font-medium leading-relaxed">
                    Для сохранности данных вы в любой момент можете подключить резервное копирование в Google Drive в разделе «Профиль & Настройки».
                  </p>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>

              <button
                type="button"
                onClick={handleFinishOnboarding}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-400 hover:opacity-95 text-white font-black text-sm shadow-xl shadow-sky-500/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Начать использование MedVault</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
