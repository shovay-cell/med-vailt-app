'use client';

import React from 'react';
import { ChevronRight, Smartphone, Activity, CheckCircle2, Shield } from 'lucide-react';

export function ConnectedDevicesCard() {
  return (
    <div className="space-y-2">
      <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 px-1">
        Connected devices • Подключенные приборы
      </h3>

      <div className="bg-white dark:bg-slate-900 rounded-[24px] p-4 shadow-[0_8px_30px_rgba(14,165,233,0.04)] border border-slate-100/90 dark:border-slate-800 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors cursor-pointer group">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-5 h-5 text-sky-500" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <span>Blood Pressure Device</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            </h4>
            <p className="text-[11px] text-slate-400">
              Omron Evolv • Автосинхронизация активна
            </p>
          </div>
        </div>

        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-500 transition-colors" />
      </div>
    </div>
  );
}
