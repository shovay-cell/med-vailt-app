'use client';

import React, { useState } from 'react';
import { HelpCircle, Info, X } from 'lucide-react';

interface InfoTooltipProps {
  term: string;
  explanation: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function InfoTooltip({
  term,
  explanation,
  size = 'sm',
  className = '',
}: InfoTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <span className={`relative inline-flex items-center align-middle ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="p-0.5 rounded-full text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition-colors cursor-pointer inline-flex items-center justify-center focus:outline-none"
        title={`Справка: ${term}`}
        aria-label={`Подробнее о ${term}`}
      >
        <HelpCircle className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      </button>

      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-64 p-3 rounded-2xl bg-slate-900/95 dark:bg-slate-800/95 text-white text-xs shadow-2xl backdrop-blur-md border border-slate-700/80 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-start justify-between gap-1.5 pb-1 border-b border-slate-700/60 mb-1.5">
            <span className="font-extrabold text-sky-400 text-[11px] uppercase tracking-wider">
              {term}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-200 font-normal">
            {explanation}
          </p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900/95 dark:border-t-slate-800/95"></div>
        </div>
      )}
    </span>
  );
}

export const TOOLTIPS = {
  MRI_CT: {
    term: 'МРТ / КТ / УЗИ',
    text: 'Магнитно-резонансная и компьютерная томография, ультразвуковые исследования — послойная визуализация внутренних органов, суставов и сосудов.',
  },
  OCR: {
    term: 'OCR (Распознавание)',
    text: 'Optical Character Recognition — алгоритм автоматического считывания и распознавания текста и показателей на бланках медицинских анализов.',
  },
  INDEXED_DB: {
    term: 'IndexedDB (Локальная база)',
    text: 'Защищенное встроенное хранилище браузера. Ваши медицинские документы и профиль сохраняются локально на этом устройстве.',
  },
  PWA: {
    term: 'PWA (Установка на телефон)',
    text: 'Progressive Web App — возможность добавить MedVault на экран смартфона как нативное приложение с мгновенной загрузкой и офлайн-доступом.',
  },
  AES_256: {
    term: 'AES-256 (Шифрование)',
    text: 'Симметричный алгоритм шифрования банковского уровня. Доступ к вашим записям возможен только через ваш личный PIN-код.',
  },
};
