'use client';

import React from 'react';
import { Shield, AlertCircle, Lock, Search, HeartPulse, Sparkles } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenEmergency: () => void;
  isVaultLocked: boolean;
  onToggleLock: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  onOpenEmergency,
  isVaultLocked,
  onToggleLock,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-700 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-teal-700/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-slate-900 dark:text-slate-50">
                  MedVault
                </span>
                <span className="text-[10px] uppercase font-black tracking-widest px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                  AES-256
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 -mt-0.5">
                Personal Health & Medical Records
              </p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Поиск по анализам, врачам, диагнозам или OCR..."
                className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Emergency Medical ID Quick Badge */}
            <button
              type="button"
              onClick={onOpenEmergency}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-900 text-xs font-extrabold shadow-sm active:scale-95 transition-all"
              title="Экстренная медицинская карта (Medical ID)"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
              </span>
              <HeartPulse className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span className="hidden sm:inline">Medical ID</span>
            </button>

            {/* Biometric Vault Lock Button */}
            <button
              type="button"
              onClick={onToggleLock}
              className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700 text-xs font-bold transition-all shadow-sm active:scale-95"
              title={isVaultLocked ? 'Хранилище заблокировано' : 'Заблокировать хранилище'}
            >
              <Lock className={`w-4 h-4 ${isVaultLocked ? 'text-teal-600 dark:text-teal-400' : 'text-slate-500'}`} />
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Поиск по документам и биомаркерам..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>
    </header>
  );
}
