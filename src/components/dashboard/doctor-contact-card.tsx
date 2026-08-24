'use client';

import React from 'react';
import { Phone, MoreVertical, ShieldCheck, User } from 'lucide-react';

interface DoctorContactCardProps {
  doctorName?: string;
  specialty?: string;
  phone?: string;
  onCall?: () => void;
}

export function DoctorContactCard({
  doctorName = 'Dr. McKinney',
  specialty = 'Therapist • Лечащий врач',
  phone = '+7 (999) 765-43-21',
  onCall,
}: DoctorContactCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-[28px] p-4 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100/90 dark:border-slate-800 flex items-center justify-between gap-3">
      {/* Doctor Avatar with Online Status */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-200 to-rose-200 overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm flex items-center justify-center text-slate-700 font-black text-sm">
            <span className="text-base">👩‍⚕️</span>
          </div>
          {/* Online green indicator */}
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
        </div>

        <div className="min-w-0">
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate">
            {doctorName}
          </h4>
          <p className="text-xs text-slate-400 font-medium truncate">
            {specialty}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <a
          href={`tel:${phone}`}
          className="px-4 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>Call</span>
        </a>

        <button
          type="button"
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
