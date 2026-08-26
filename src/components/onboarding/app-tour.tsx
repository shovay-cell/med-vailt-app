'use client';

import React, { useState } from 'react';
import { saveSecuritySettings } from '@/lib/db';
import {
  FolderArchive,
  Camera,
  Activity,
  Calendar,
  Pill,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';

interface AppTourProps {
  onComplete: () => void;
}

interface TourSlide {
  icon: React.ElementType;
  color: string;
  title: string;
  description: string;
}

const SLIDES: TourSlide[] = [
  {
    icon: Camera,
    color: 'bg-sky-500',
    title: 'Кнопка «Добавить» внизу экрана',
    description:
      'Синяя круглая кнопка в центре нижней панели — главное действие в приложении. Ей вы сканируете или загружаете документы: анализы, заключения врачей, рецепты, снимки МРТ/КТ. ИИ сам определит тип документа и распознает ключевые данные.',
  },
  {
    icon: FolderArchive,
    color: 'bg-sky-500',
    title: 'Вкладка «Архив»',
    description:
      'Главный экран — все загруженные документы в одном месте: фильтр по категориям, поиск по названию, врачу или диагнозу, сортировка по дате.',
  },
  {
    icon: Activity,
    color: 'bg-emerald-500',
    title: 'Вкладка «Анализы»',
    description:
      'Показатели из ваших лабораторных анализов складываются в графики динамики, с нормами и клиническими подсказками — видно, что улучшается, а что требует внимания.',
  },
  {
    icon: Calendar,
    color: 'bg-violet-500',
    title: 'Вкладка «Визиты»',
    description:
      'Здесь — запланированные визиты к врачам с чек-листом подготовки, а ниже — раздел «Текущие препараты»: лекарства распознаются автоматически из рецептов (доза и частота), либо добавляются вручную, с напоминаниями о приёме.',
  },
  {
    icon: ShieldCheck,
    color: 'bg-slate-700',
    title: 'Вкладка «Профиль»',
    description:
      'Управление PIN-кодом, подключённый Google-аккаунт, резервное копирование в Google Drive и полная очистка базы — всё в разделе «Профиль».',
  },
];

export function AppTour({ onComplete }: AppTourProps) {
  const [step, setStep] = useState(0);
  const isLast = step === SLIDES.length - 1;
  const slide = SLIDES[step];
  const Icon = slide.icon;

  const finish = async () => {
    await saveSecuritySettings({ hasSeenAppTour: true });
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-7 sm:p-8 space-y-5 text-center">
          <div
            className={`w-16 h-16 rounded-3xl ${slide.color} text-white flex items-center justify-center mx-auto shadow-xl`}
          >
            <Icon className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">
              {slide.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {slide.description}
            </p>
          </div>

          {/* Stepper Dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {SLIDES.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === step ? 'w-8 bg-sky-500' : 'w-1.5 bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Назад</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              className="px-4 py-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Пропустить тур
            </button>
          )}

          <button
            type="button"
            onClick={() => (isLast ? finish() : setStep(step + 1))}
            className="px-6 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>{isLast ? 'Начать пользоваться' : 'Далее'}</span>
            {isLast ? <CheckCircle2 className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
