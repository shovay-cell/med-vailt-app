'use client';

import React, { useState } from 'react';
import { BiomarkerReading, BiomarkerDefinition } from '@/types';
import { analyzeBiomarkerCorrelations } from '@/services/ai/biomarker-correlation';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Info,
  ShieldAlert,
  ArrowRight,
  HeartPulse,
  Activity,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface CorrelationInsightsCardProps {
  readings: BiomarkerReading[];
  biomarkers: BiomarkerDefinition[];
  onOpenUpload?: () => void;
}

const CLINICAL_SYSTEMS = [
  {
    id: 'LIPIDS',
    title: 'Липидный профиль & Кардиориск',
    codes: ['CHOLESTEROL_TOTAL', 'CHOLESTEROL_LDL', 'CHOLESTEROL_HDL', 'TRIGLYCERIDES'],
    desc: 'Оценка риска атеросклероза, сосудистого тонуса и баланса липопротеинов',
  },
  {
    id: 'ANEMIA',
    title: 'Обмен железа & Анемия',
    codes: ['HEMOGLOBIN', 'FERRITIN', 'IRON_SERUM', 'VIT_B12', 'RBC'],
    desc: 'Транспорт кислорода, тканевое дыхание и запасы депо железа',
  },
  {
    id: 'THYROID',
    title: 'Функция щитовидной железы',
    codes: ['TSH', 'FT4', 'FT3'],
    desc: 'Гормональный регулятор основного обмена веществ и энергии',
  },
  {
    id: 'GLUCOSE',
    title: 'Углеводный обмен & Диабет',
    codes: ['GLUCOSE_FASTING', 'HBA1C'],
    desc: 'Чувствительность к инсулину и долгосрочный контроль гликемии',
  },
  {
    id: 'LIVER_INFLAMMATION',
    title: 'Печень & Системное воспаление',
    codes: ['ALT', 'AST', 'BILIRUBIN_TOTAL', 'CRP_HIGH_SENS', 'VIT_D3'],
    desc: 'Детоксикация, печеночный цитолиз и маркеры воспалительного ответа',
  },
];

export function CorrelationInsightsCard({
  readings,
  biomarkers,
  onOpenUpload,
}: CorrelationInsightsCardProps) {
  if (readings.length === 0) return null;

  const analysis = analyzeBiomarkerCorrelations(readings, biomarkers);
  const { overallStatus, insights, recentChanges, disclaimer } = analysis;
  const [activeTab, setActiveTab] = useState<'insights' | 'systems'>('insights');

  // Map latest values for quick preview
  const latestByCode: Record<string, BiomarkerReading> = {};
  for (const r of readings) {
    if (!latestByCode[r.biomarkerCode] || new Date(r.recordedDate) > new Date(latestByCode[r.biomarkerCode].recordedDate)) {
      latestByCode[r.biomarkerCode] = r;
    }
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.06)] border border-slate-100 dark:border-slate-800 space-y-6">
      {/* Header with Health Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 via-cyan-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-sky-500/20 flex-shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
              <span>Взаимосвязь показателей & Корреляции</span>
            </h3>
            <p className="text-xs text-slate-400">
              Кросс-анализ лабораторных показателей и оценка динамики здоровья
            </p>
          </div>
        </div>

        {/* Overall Status Badge */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/80 p-2 rounded-2xl border border-slate-100 dark:border-slate-700/60 self-start sm:self-auto">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-black flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{overallStatus.normalCount} в норме</span>
          </div>

          {overallStatus.outOfRangeCount > 0 && (
            <div className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 text-xs font-black flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{overallStatus.outOfRangeCount} внимания</span>
            </div>
          )}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('insights')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'insights'
              ? 'bg-sky-500 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Клинические наблюдения ({insights.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('systems')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'systems'
              ? 'bg-sky-500 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Группы систем и профили
        </button>
      </div>

      {/* 1. Clinical Correlation Insights Tab */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          {insights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between space-y-2.5 transition-all ${
                    insight.severity === 'ALERT'
                      ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-950 dark:text-rose-100'
                      : insight.severity === 'WARNING'
                      ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-100'
                      : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-950 dark:text-emerald-100'
                  }`}
                >
                  <div className="space-y-1">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full inline-block ${
                        insight.severity === 'ALERT'
                          ? 'bg-rose-200 text-rose-800 dark:bg-rose-900 dark:text-rose-200'
                          : insight.severity === 'WARNING'
                          ? 'bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                          : 'bg-emerald-200 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                      }`}
                    >
                      {insight.title}
                    </span>

                    <p className="text-xs font-medium leading-relaxed mt-1">
                      {insight.summary}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 text-[11px] font-semibold flex items-start gap-1.5 opacity-90">
                    <span className="font-extrabold flex-shrink-0">Совет:</span>
                    <span>{insight.recommendation}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-400">
              Загрузите больше анализов для автоматического выявления межаналитических корреляций.
            </div>
          )}
        </div>
      )}

      {/* 2. System Profiles Tab */}
      {activeTab === 'systems' && (
        <div className="space-y-3">
          {CLINICAL_SYSTEMS.map((sys) => {
            const sysReadings = sys.codes
              .map((c) => latestByCode[c])
              .filter(Boolean);

            return (
              <div
                key={sys.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <h5 className="text-xs font-black text-slate-900 dark:text-slate-100">
                      {sys.title}
                    </h5>
                    <p className="text-[10px] text-slate-400">{sys.desc}</p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">
                    {sysReadings.length} из {sys.codes.length} отслежено
                  </span>
                </div>

                {sysReadings.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {sysReadings.map((r) => {
                      const bio = biomarkers.find((b) => b.code === r.biomarkerCode);
                      return (
                        <div
                          key={r.id}
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] flex items-center gap-2"
                        >
                          <span className="font-bold text-slate-700 dark:text-slate-200">
                            {bio?.name || r.biomarkerCode}:
                          </span>
                          <span className="font-mono font-black text-slate-900 dark:text-slate-100">
                            {r.value} {r.unit}
                          </span>
                          {r.status === 'NORMAL' ? (
                            <span className="w-2 h-2 rounded-full bg-emerald-500" title="Норма" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-rose-500" title="Вне нормы" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-400 italic block">
                    Показатели данной группы ещё не добавлены
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Recent Changes between previous & current test */}
      {recentChanges.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 px-1">
            Последние изменения показателей (Тренд):
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentChanges.map((change) => (
              <div
                key={change.code}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/70 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                    {change.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {change.previousValue} ➔ {change.currentValue} {change.unit}
                  </span>
                </div>

                <div
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1 flex-shrink-0 ${
                    change.isImprovement
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {change.direction === 'UP' ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  <span>{change.diff > 0 ? `+${change.diff}` : `${change.diff}`}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Mandatory Medical Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-start gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
        <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed font-medium">
          {disclaimer}
        </p>
      </div>
    </div>
  );
}
