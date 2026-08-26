'use client';

import React from 'react';
import { Shield, Lock, Unlock, Search, HeartPulse, Sparkles, X } from 'lucide-react';
import { InfoTooltip, TOOLTIPS } from '@/components/common/info-tooltip';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenEmergency: () => void;
  isVaultLocked: boolean;
  onToggleLock: () => void;
  ownerName?: string;
}

export function Header({
  searchQuery,
  onSearchChange,
  onOpenEmergency,
  isVaultLocked,
  onToggleLock,
  ownerName = 'Оксана Крупецкая',
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full bg-gradient-to-b from-sky-100/90 via-sky-50/80 to-transparent backdrop-blur-md pb-2 pt-3">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-3">
        {/* Top Row: Title, Badges, Medical ID & Lock */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/25">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50 font-sans">
                  MedVault
                </h1>
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-sky-200/70 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                  Архив
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Тест
                </span>
                <InfoTooltip
                  term="Тестовое приложение"
                  explanation="MedVault — учебный/тестовый проект, а не сертифицированный медицинский продукт. Не используйте его как единственный источник для медицинских решений и не полагайтесь на него как на единственное место хранения важных документов."
                />
                <InfoTooltip term={TOOLTIPS.INDEXED_DB.term} explanation={TOOLTIPS.INDEXED_DB.text} />
              </div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Защищенное хранилище медицинских документов
              </p>
              {process.env.NEXT_PUBLIC_APP_VERSION && (
                <p className="text-[9px] font-mono text-slate-400/70 dark:text-slate-600 mt-0.5">
                  {process.env.NEXT_PUBLIC_APP_VERSION}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Medical ID Button */}
            <button
              type="button"
              onClick={onOpenEmergency}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-900 shadow-sm active:scale-95 transition-all text-xs font-extrabold cursor-pointer"
              title="Экстренная медицинская карта (Medical ID)"
            >
              <HeartPulse className="w-4 h-4 text-rose-500 animate-pulse" />
              <span className="hidden sm:inline">Medical ID</span>
            </button>

            {/* Quick PIN Lock Button */}
            <button
              type="button"
              onClick={onToggleLock}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:bg-slate-50 active:scale-95 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
              title={isVaultLocked ? 'Хранилище заблокировано' : 'Заблокировать хранилище PIN-кодом'}
            >
              <Lock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск по названию, врачу, клинике, диагнозу или OCR..."
            className="w-full pl-11 pr-10 py-3 rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-[0_4px_20px_rgba(14,165,233,0.04)] text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
