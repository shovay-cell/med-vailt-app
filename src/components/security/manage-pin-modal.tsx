'use client';

import React, { useState, useEffect } from 'react';
import { updatePinCode, saveSecuritySettings } from '@/lib/db';
import { SecuritySettings } from '@/types';
import { Lock, Unlock, X, CheckCircle2, Shield, AlertCircle } from 'lucide-react';

interface ManagePinModalProps {
  securitySettings: SecuritySettings | null;
  onClose: () => void;
  onUpdated?: () => void;
}

export function ManagePinModal({ securitySettings, onClose, onUpdated }: ManagePinModalProps) {
  const isPinCurrentlyEnabled = securitySettings?.pinEnabled && !!securitySettings.pinCode;

  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSaveNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // If currently enabled, verify current PIN
    if (isPinCurrentlyEnabled) {
      if (currentPinInput !== securitySettings.pinCode) {
        setError('Неверный текущий PIN-код');
        return;
      }
    }

    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setError('Новый PIN-код должен состоять ровно из 4 цифр');
      return;
    }

    if (newPin !== confirmPin) {
      setError('Новые PIN-коды не совпадают');
      return;
    }

    await updatePinCode(newPin);
    setIsSuccess(true);
    setTimeout(() => {
      if (onUpdated) onUpdated();
      onClose();
    }, 800);
  };

  const handleDisablePin = async () => {
    if (isPinCurrentlyEnabled) {
      if (currentPinInput !== securitySettings.pinCode) {
        setError('Введите текущий PIN-код для отключения защиты');
        return;
      }
    }

    await updatePinCode(null);
    setIsSuccess(true);
    setTimeout(() => {
      if (onUpdated) onUpdated();
      onClose();
    }, 800);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                Управление PIN-кодом
              </h3>
              <p className="text-xs text-slate-400">
                {isPinCurrentlyEnabled ? 'Защита PIN-кодом включена' : 'Защита PIN-кодом не установлена'}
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

        {/* Form */}
        <form onSubmit={handleSaveNewPin} className="p-6 space-y-4">
          {isSuccess ? (
            <div className="p-6 text-center space-y-2 text-emerald-600 dark:text-emerald-400 animate-in zoom-in-95">
              <CheckCircle2 className="w-12 h-12 mx-auto" />
              <h4 className="font-bold text-sm">Настройки безопасности сохранены!</h4>
            </div>
          ) : (
            <>
              {isPinCurrentlyEnabled && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Текущий PIN-код
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    required
                    value={currentPinInput}
                    onChange={(e) => {
                      setCurrentPinInput(e.target.value.replace(/\D/g, ''));
                      setError(null);
                    }}
                    placeholder="••••"
                    className="w-full text-center text-2xl font-mono py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  {isPinCurrentlyEnabled ? 'Новый 4-значный PIN-код' : 'Установить 4-значный PIN-код'}
                </label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  value={newPin}
                  onChange={(e) => {
                    setNewPin(e.target.value.replace(/\D/g, ''));
                    setError(null);
                  }}
                  placeholder="••••"
                  className="w-full text-center text-2xl font-mono py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Подтвердите новый PIN-код
                </label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  value={confirmPin}
                  onChange={(e) => {
                    setConfirmPin(e.target.value.replace(/\D/g, ''));
                    setError(null);
                  }}
                  placeholder="••••"
                  className="w-full text-center text-2xl font-mono py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              {error && (
                <p className="text-xs font-bold text-rose-500 text-center animate-pulse">
                  {error}
                </p>
              )}

              <div className="pt-3 space-y-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Сохранить PIN-код</span>
                </button>

                {isPinCurrentlyEnabled && (
                  <button
                    type="button"
                    onClick={handleDisablePin}
                    className="w-full py-2.5 rounded-2xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Отключить защиту PIN-кодом
                  </button>
                )}
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
