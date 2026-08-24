'use client';

import React from 'react';
import {
  FileText,
  Activity,
  Calendar,
  UserCheck,
  Plus,
  Upload,
} from 'lucide-react';

export type ActiveTab = 'documents' | 'biomarkers' | 'appointments' | 'profile';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
}

export function BottomNav({ activeTab, onTabChange, onOpenUpload }: BottomNavProps) {
  const tabs = [
    { id: 'documents' as ActiveTab, label: 'Документы', icon: FileText },
    { id: 'biomarkers' as ActiveTab, label: 'Биомаркеры', icon: Activity },
    { id: 'appointments' as ActiveTab, label: 'Визиты & БАД', icon: Calendar },
    { id: 'profile' as ActiveTab, label: 'Профиль & ID', icon: UserCheck },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/90 dark:border-slate-800 shadow-2xl pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between relative">
        {/* First 2 tabs */}
        <div className="flex items-center justify-around flex-1 pr-6">
          {tabs.slice(0, 2).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
                  isActive
                    ? 'text-teal-600 dark:text-teal-400 font-extrabold scale-105'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                <span className="text-[10px] tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center Floating Action Button (Add / Upload Document) */}
        <div className="absolute left-1/2 -top-6 -translate-x-1/2 flex flex-col items-center">
          <button
            type="button"
            onClick={onOpenUpload}
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-700 via-teal-600 to-teal-500 text-white flex items-center justify-center shadow-xl shadow-teal-600/40 hover:scale-110 active:scale-95 transition-all border-4 border-slate-50 dark:border-slate-950 group cursor-pointer"
            title="Загрузить или прикрепить документ"
          >
            <Plus className="w-7 h-7 group-hover:rotate-90 transition-transform" />
          </button>
          <span className="text-[9px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-400 mt-1">
            Добавить
          </span>
        </div>

        {/* Last 2 tabs */}
        <div className="flex items-center justify-around flex-1 pl-6">
          {tabs.slice(2, 4).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
                  isActive
                    ? 'text-teal-600 dark:text-teal-400 font-extrabold scale-105'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                <span className="text-[10px] tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
