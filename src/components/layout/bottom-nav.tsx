'use client';

import React from 'react';
import {
  FolderArchive,
  Activity,
  Calendar,
  UserCheck,
  Plus,
  FileText,
} from 'lucide-react';

export type ActiveTab = 'documents' | 'biomarkers' | 'care' | 'profile';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
}

export function BottomNav({ activeTab, onTabChange, onOpenUpload }: BottomNavProps) {
  const tabs = [
    {
      id: 'documents' as ActiveTab,
      label: 'Архив',
      icon: (active: boolean) => (
        <FolderArchive className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} />
      ),
    },
    {
      id: 'biomarkers' as ActiveTab,
      label: 'Анализы',
      icon: (active: boolean) => (
        <Activity className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} />
      ),
    },
    {
      id: 'care' as ActiveTab,
      label: 'Визиты',
      icon: (active: boolean) => (
        <Calendar className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} />
      ),
    },
    {
      id: 'profile' as ActiveTab,
      label: 'Профиль',
      icon: (active: boolean) => (
        <UserCheck className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} />
      ),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 shadow-[0_-10px_30px_rgba(14,165,233,0.06)] pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between relative">
        {/* First 2 tabs (Архив & Анализы) */}
        <div className="flex items-center justify-around flex-1 pr-6">
          {tabs.slice(0, 2).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
                  isActive
                    ? 'text-sky-600 dark:text-sky-400 font-extrabold scale-105'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium'
                }`}
              >
                {tab.icon(isActive)}
                <span className="text-[10px] tracking-tight font-sans">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center Floating Action Button (Add / Upload Document) */}
        <div className="absolute left-1/2 -top-5 -translate-x-1/2 flex flex-col items-center">
          <button
            type="button"
            onClick={onOpenUpload}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-sky-500 via-cyan-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-sky-500/35 hover:scale-110 active:scale-95 transition-all border-3 border-white dark:border-slate-900 group cursor-pointer"
            title="Добавить документ (Камера или Загрузка)"
          >
            <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform stroke-[2.5]" />
          </button>
        </div>

        {/* Last 2 tabs (Визиты & Профиль) */}
        <div className="flex items-center justify-around flex-1 pl-6">
          {tabs.slice(2, 4).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
                  isActive
                    ? 'text-sky-600 dark:text-sky-400 font-extrabold scale-105'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium'
                }`}
              >
                {tab.icon(isActive)}
                <span className="text-[10px] tracking-tight font-sans">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
