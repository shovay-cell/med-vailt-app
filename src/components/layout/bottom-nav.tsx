'use client';

import React from 'react';
import {
  LayoutDashboard,
  HeartPulse,
  Stethoscope,
  FolderLock,
  Plus,
  FileText,
  Activity,
  Calendar,
  UserCheck,
} from 'lucide-react';

export type ActiveTab = 'dashboard' | 'biomarkers' | 'care' | 'documents' | 'profile';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
}

export function BottomNav({ activeTab, onTabChange, onOpenUpload }: BottomNavProps) {
  const tabs = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Dashboard',
      icon: (active: boolean) => (
        <svg className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      ),
    },
    {
      id: 'biomarkers' as ActiveTab,
      label: 'My Health',
      icon: (active: boolean) => (
        <HeartPulse className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} />
      ),
    },
    {
      id: 'care' as ActiveTab,
      label: 'Care',
      icon: (active: boolean) => (
        <svg className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          <path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08v0c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.18 0l2.57 2.36" />
        </svg>
      ),
    },
    {
      id: 'documents' as ActiveTab,
      label: 'Browse',
      icon: (active: boolean) => (
        <svg className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <rect width="7" height="7" x="3" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="14" rx="1" />
          <rect width="7" height="7" x="3" y="14" rx="1" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 shadow-[0_-10px_30px_rgba(14,165,233,0.06)] pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between relative">
        {/* First 2 tabs (Dashboard & My Health) */}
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
            title="Загрузить документ или результат анализа"
          >
            <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform stroke-[2.5]" />
          </button>
        </div>

        {/* Last 2 tabs (Care & Browse) */}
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
