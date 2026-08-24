'use client';

import React from 'react';
import { Heart, MapPin, Navigation, Phone, ShieldAlert } from 'lucide-react';

interface UrgentCareCardProps {
  patientName?: string;
  clinicName?: string;
  address?: string;
  phone?: string;
  onOpenEmergency?: () => void;
}

export function UrgentCareCard({
  patientName = 'Oxana Krupetsky (A+)',
  clinicName = 'Tiburon Medical Center',
  address = '1550 Tiburon Blvd, Tiburon, CA 94920',
  phone = '112',
  onOpenEmergency,
}: UrgentCareCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-[0_10px_35px_rgba(14,165,233,0.06)] border border-slate-100/90 dark:border-slate-800 space-y-4">
      {/* Header Info */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-500 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">
              {patientName} • Medical ID
            </h4>
            <p className="text-[11px] text-slate-400">
              Экстренная карта • Нет аллергии на пенициллин
            </p>
          </div>
        </div>

        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white shadow-sm shadow-rose-500/30">
          Moderate
        </span>
      </div>

      {/* Styled Clean Map Preview Box with Doctor Pin */}
      <div className="relative w-full h-32 rounded-2xl bg-gradient-to-tr from-emerald-100 via-sky-100 to-amber-50 dark:from-slate-800 dark:to-slate-700 overflow-hidden border border-slate-200/80 dark:border-slate-700 flex items-center justify-center">
        {/* Subtle Map roads/topography vector */}
        <svg className="absolute inset-0 w-full h-full opacity-40 text-slate-300 dark:text-slate-600" viewBox="0 0 300 120" preserveAspectRatio="none">
          <path d="M0,40 Q100,10 200,60 T300,30" fill="none" stroke="currentColor" strokeWidth="4" />
          <path d="M0,90 Q80,100 160,70 T300,100" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M70,0 Q90,60 120,120" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="3 3" />
        </svg>

        {/* Center Doctor / Hospital Avatar Pin */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-white p-1 shadow-lg ring-4 ring-sky-400/40 flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-sky-400 to-teal-500 flex items-center justify-center text-white text-base font-bold">
              🏥
            </div>
          </div>
          <span className="mt-1 px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-[9px] font-black text-slate-800 dark:text-slate-200 shadow-sm border border-slate-200/50">
            {clinicName}
          </span>
        </div>
      </div>

      {/* Address Text */}
      <div className="space-y-0.5">
        <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100">
          {clinicName}
        </h5>
        <p className="text-[11px] text-slate-400 truncate">
          {address}
        </p>
      </div>

      {/* Action Buttons: Call Hospital & Get Direction (Matching reference) */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <a
          href={`tel:${phone}`}
          className="py-2.5 px-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-95 text-center"
        >
          <Phone className="w-3.5 h-3.5 text-slate-500" />
          <span>Call Hospital</span>
        </a>

        <button
          type="button"
          onClick={onOpenEmergency}
          className="py-2.5 px-3 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white text-xs font-extrabold shadow-md shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 text-center cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Get Direction</span>
        </button>
      </div>
    </div>
  );
}
