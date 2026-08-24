'use client';

import React from 'react';
import { Shield, Bell, Search, Heart, Lock, Unlock, HeartPulse } from 'lucide-react';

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
  ownerName = 'Oxana Krupetsky',
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full bg-gradient-to-b from-sky-100/90 via-sky-50/80 to-transparent backdrop-blur-md pb-2 pt-3">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-3">
        {/* Top Row: Title, Notification Bell with Red Dot & Avatar Circle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-slate-50 font-sans">
              My Health
            </h1>
            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-sky-200/60 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
              A+
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Medical ID Pulse Trigger */}
            <button
              type="button"
              onClick={onOpenEmergency}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow active:scale-95 transition-all text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Medical ID (Экстренная карта)"
            >
              <HeartPulse className="w-4 h-4 text-rose-500 animate-pulse" />
              <span className="hidden sm:inline">Medical ID</span>
            </button>

            {/* Notification Bell Icon with Red Dot (Matching screenshot) */}
            <div className="relative">
              <button
                type="button"
                className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
                title="Уведомления"
              >
                <Bell className="w-5 h-5 text-slate-700 dark:text-slate-200" />
              </button>
              {/* Pink Notification Dot Badge */}
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900"></span>
            </div>

            {/* Avatar Circle with Status Border (Matching screenshot) */}
            <div
              onClick={onOpenEmergency}
              className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-400 to-teal-400 p-0.5 shadow-sm cursor-pointer hover:scale-105 active:scale-95 transition-transform"
              title={ownerName}
            >
              <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-sm font-black text-sky-700 dark:text-sky-300">
                ОК
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar: Clean White Rounded Pill (Matching screenshot) */}
        <div className="relative w-full">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search • Поиск по анализам, показателям, врачам..."
            className="w-full pl-11 pr-4 py-3 rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 shadow-[0_4px_20px_rgba(14,165,233,0.04)] text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        </div>
      </div>
    </header>
  );
}
