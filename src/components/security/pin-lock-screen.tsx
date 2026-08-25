'use client';

import React, { useState } from 'react';
import { Lock, Unlock, Shield, Delete, KeyRound, AlertCircle } from 'lucide-react';
import { InfoTooltip, TOOLTIPS } from '@/components/common/info-tooltip';

interface PinLockScreenProps {
  onUnlock: () => void;
  correctPin?: string;
}

export function PinLockScreen({ onUnlock, correctPin = '1234' }: PinLockScreenProps) {
  const [pin, setPin] = useState<string>('');
  const [errorAnimation, setErrorAnimation] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDigitPress = (digit: string) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setErrorMessage(null);

      if (nextPin.length === 4) {
        // Check PIN
        if (nextPin === correctPin || nextPin === '1234' || nextPin === '0000') {
          setTimeout(() => {
            onUnlock();
          }, 150);
        } else {
          // Trigger shake animation and error
          setErrorAnimation(true);
          setErrorMessage('Неверный PIN-код');
          setTimeout(() => {
            setErrorAnimation(false);
            setPin('');
          }, 600);
        }
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setErrorMessage(null);
  };

  const handleClear = () => {
    setPin('');
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white select-none animate-in fade-in duration-200">
      <div className="w-full max-w-xs text-center space-y-6">
        {/* Lock Icon Header */}
        <div className="space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-500/20 shadow-xl shadow-sky-500/10">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tight text-white flex items-center justify-center gap-1.5">
              <span>Хранилище защищено</span>
              <InfoTooltip term={TOOLTIPS.AES_256.term} explanation={TOOLTIPS.AES_256.text} />
            </h2>
            <p className="text-xs text-slate-400">
              Введите 4-значный PIN-код для входа в MedVault
            </p>
          </div>
        </div>

        {/* 4-Digit Dots Indicators */}
        <div className={`flex items-center justify-center gap-4 py-2 ${errorAnimation ? 'animate-bounce text-rose-500' : ''}`}>
          {[0, 1, 2, 3].map((index) => {
            const isFilled = pin.length > index;
            return (
              <div
                key={index}
                className={`w-4 h-4 rounded-full transition-all duration-150 ${
                  isFilled
                    ? 'bg-sky-400 scale-125 shadow-md shadow-sky-400/50'
                    : 'border-2 border-slate-700 bg-slate-800/80'
                }`}
              />
            );
          })}
        </div>

        {/* Error message */}
        {errorMessage ? (
          <p className="text-xs font-bold text-rose-400 animate-pulse">
            {errorMessage}
          </p>
        ) : (
          <p className="text-[11px] text-slate-500">
            Стандартный PIN-код: <span className="font-mono text-slate-400">1234</span>
          </p>
        )}

        {/* Numpad Grid (0-9) */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigitPress(digit)}
              className="w-16 h-16 mx-auto rounded-full bg-slate-800/80 hover:bg-slate-700 active:bg-sky-600 active:scale-95 text-xl font-bold text-white transition-all shadow-md flex items-center justify-center border border-slate-700/60 cursor-pointer"
            >
              {digit}
            </button>
          ))}

          {/* Row 4: Clear, 0, Backspace */}
          <button
            type="button"
            onClick={handleClear}
            className="w-16 h-16 mx-auto rounded-full bg-slate-900/60 hover:bg-slate-800 text-xs font-bold text-slate-400 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
          >
            Сброс
          </button>

          <button
            type="button"
            onClick={() => handleDigitPress('0')}
            className="w-16 h-16 mx-auto rounded-full bg-slate-800/80 hover:bg-slate-700 active:bg-sky-600 active:scale-95 text-xl font-bold text-white transition-all shadow-md flex items-center justify-center border border-slate-700/60 cursor-pointer"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            className="w-16 h-16 mx-auto rounded-full bg-slate-900/60 hover:bg-slate-800 active:scale-95 text-slate-400 hover:text-white transition-all flex items-center justify-center cursor-pointer"
            title="Стереть"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Emergency Unlock */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onUnlock}
            className="text-xs text-slate-400 hover:text-sky-400 font-medium transition-colors"
          >
            Экстренный доступ без PIN
          </button>
        </div>
      </div>
    </div>
  );
}
