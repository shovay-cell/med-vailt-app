'use client';

import React from 'react';
import { Heart, AlertCircle, Trophy, Bell, Check, Sparkles } from 'lucide-react';

export function CarePulseNotificationsCard() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(14,165,233,0.06)] border border-slate-100/90 dark:border-slate-800 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-500 flex items-center justify-center">
            <Heart className="w-4 h-4 fill-sky-500 text-sky-500" />
          </div>
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
            CarePulse Notification
          </h3>
        </div>

        {/* Counter Badge */}
        <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow-sm shadow-rose-500/40">
          2
        </span>
      </div>

      {/* Notification Items */}
      <div className="space-y-3">
        {/* Notification 1: Normal/High Alert */}
        <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-100/80 dark:border-rose-900/60">
          <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-rose-500/30">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="font-black text-xs text-rose-900 dark:text-rose-200 block">
              Glucose Level Normal: 4.8 mmol/L
            </span>
            <span className="text-[10px] text-rose-600 dark:text-rose-400 font-medium">
              12:48 AM • Контроль натощак
            </span>
          </div>
        </div>

        {/* Notification 2: Goal Reached */}
        <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100/80 dark:border-sky-900/60">
          <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-sky-500/30">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="font-black text-xs text-sky-900 dark:text-sky-200 block">
              You reached daily activity goal!
            </span>
            <span className="text-[10px] text-sky-600 dark:text-sky-400 font-medium">
              7:51 AM • Дневная норма выполнена
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
