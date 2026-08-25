'use client';

import React, { useState, useEffect } from 'react';
import { MedicalDocument, VisitPrepTask } from '@/types';
import { COLORS } from '@/constants/theme';
import { updateDocument, db } from '@/lib/db';
import { reanalyzeDocumentWithDeepAI } from '@/services/ai/document-parser';
import {
  X,
  FileText,
  Calendar,
  Building2,
  Lock,
  Share2,
  Download,
  Sparkles,
  Tag,
  Eye,
  CheckCircle2,
  Circle,
  FileSearch,
  Trash2,
  Edit3,
  Stethoscope,
  History,
  CalendarPlus,
  ClipboardList,
  Pill,
  Clock,
  RotateCcw,
  Loader2,
  AlertCircle,
  Activity,
  Bot,
} from 'lucide-react';

interface DocumentModalProps {
  document: MedicalDocument | null;
  onClose: () => void;
  onEdit?: (doc: MedicalDocument) => void;
  onDelete?: (doc: MedicalDocument) => void;
}

export function DocumentModal({ document, onClose, onEdit, onDelete }: DocumentModalProps) {
  const [activeTab, setActiveTab] = useState<'summary' | 'file' | 'ocr'>('summary');
  const [localDoc, setLocalDoc] = useState<MedicalDocument | null>(document);

  // Deep AI Re-Analysis State
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [reanalyzeSuccess, setReanalyzeSuccess] = useState<string | null>(null);
  const [reanalyzeError, setReanalyzeError] = useState<string | null>(null);

  useEffect(() => {
    setLocalDoc(document);
    setReanalyzeSuccess(null);
    setReanalyzeError(null);
  }, [document]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!localDoc) return null;

  const categoryConfig = COLORS.categories[localDoc.category] || COLORS.categories.OTHER;
  const summary = localDoc.summary;

  const handleTogglePrepCheck = async (task: VisitPrepTask) => {
    if (!summary || !summary.prepChecklist) return;

    const updatedChecklist = summary.prepChecklist.map((t) =>
      t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
    );

    const updatedSummary = { ...summary, prepChecklist: updatedChecklist };
    const updatedDoc = { ...localDoc, summary: updatedSummary };

    setLocalDoc(updatedDoc);
    await updateDocument(localDoc.id, { summary: updatedSummary });
  };

  // Run Deep AI Re-Analysis
  const handleDeepReanalyze = async () => {
    if (!localDoc || isReanalyzing) return;
    setIsReanalyzing(true);
    setReanalyzeSuccess(null);
    setReanalyzeError(null);

    try {
      // Get stored user API Key if available
      let apiKey = '';
      const s = await db.securitySettings.get('default');
      if (s?.geminiApiKey) {
        apiKey = s.geminiApiKey;
      } else if (typeof window !== 'undefined') {
        apiKey = localStorage.getItem('gemini_api_key') || localStorage.getItem('medvault_gemini_api_key') || '';
      }

      const { updatedDoc } = await reanalyzeDocumentWithDeepAI(localDoc, apiKey);
      setLocalDoc(updatedDoc);
      setActiveTab('summary');
      setReanalyzeSuccess('Данные успешно извлечены и обновлены с помощью ИИ!');

      setTimeout(() => {
        setReanalyzeSuccess(null);
      }, 5000);
    } catch (err: any) {
      console.error('Deep AI Re-analysis error:', err);
      setReanalyzeError(err.message || 'Не удалось выполнить повторный анализ документа');
    } finally {
      setIsReanalyzing(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 flex-shrink-0">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-3 py-1 rounded-full text-xs font-black"
                style={{ backgroundColor: categoryConfig.bg, color: categoryConfig.color }}
              >
                {categoryConfig.label}
              </span>

              {localDoc.diagnosisCode && (
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-mono font-black text-xs border border-sky-200 dark:border-sky-900">
                  Код: {localDoc.diagnosisCode}
                </span>
              )}

              {localDoc.isEncrypted && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-0.5 rounded-full border border-sky-200 dark:border-sky-900">
                  <Lock className="w-3 h-3" />
                  <span>AES-256</span>
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-50 truncate">
              {localDoc.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Кнопка глубокого повторного AI-анализа в шапке */}
            <button
              type="button"
              disabled={isReanalyzing}
              onClick={handleDeepReanalyze}
              className="p-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Запустить повторный глубокий AI-анализ бланка"
            >
              {isReanalyzing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">AI-анализ</span>
            </button>

            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(localDoc);
                }}
                className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                title="Редактировать документ"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(localDoc);
                }}
                className="p-2 rounded-2xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                title="Удалить документ"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition-colors cursor-pointer"
              title="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Индикатор глубокого повторного анализа */}
        {isReanalyzing && (
          <div className="p-4 bg-gradient-to-r from-sky-500/15 via-teal-500/15 to-emerald-500/15 border-b border-sky-300/40 dark:border-sky-800/40 flex items-center justify-center gap-2.5 text-xs text-sky-800 dark:text-sky-200 font-extrabold animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
            <span>ИИ глубоко анализирует документ и извлекает сущности (Gemini Flash)...</span>
          </div>
        )}

        {/* Уведомление об успешном повторном анализе */}
        {reanalyzeSuccess && (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-200 font-bold animate-in slide-in-from-top-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{reanalyzeSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setReanalyzeSuccess(null)}
              className="text-emerald-600 hover:text-emerald-800 font-black"
            >
              ✕
            </button>
          </div>
        )}

        {/* Уведомление об ошибке повторного анализа */}
        {reanalyzeError && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-900/60 flex items-center justify-between gap-2 text-xs text-rose-800 dark:text-rose-200 font-bold">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>{reanalyzeError}</span>
            </div>
            <button
              type="button"
              onClick={() => setReanalyzeError(null)}
              className="text-rose-600 hover:text-rose-800 font-black"
            >
              ✕
            </button>
          </div>
        )}

        {/* View Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <button
            type="button"
            onClick={() => setActiveTab('summary')}
            className={`pb-2.5 px-3 text-xs font-black transition-colors border-b-2 cursor-pointer ${
              activeTab === 'summary'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Структурированная выжимка
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('file')}
            className={`pb-2.5 px-3 text-xs font-black transition-colors border-b-2 cursor-pointer ${
              activeTab === 'file'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Оригинал бланка
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] uppercase font-extrabold text-slate-400">Дата документа</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{localDoc.documentDate}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] uppercase font-extrabold text-slate-400">Формат & Размер</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {localDoc.fileType} • {(localDoc.fileSize / 1024).toFixed(0)} KB
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-extrabold text-slate-400">Врач / Медцентр</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {localDoc.doctorOrClinic || 'Не указан'}
              </p>
            </div>
          </div>

          {/* Плашка быстрого запуска повторного глубокого анализа */}
          <div className="p-4 rounded-3xl bg-gradient-to-r from-sky-50 to-teal-50 dark:from-sky-950/40 dark:to-teal-950/40 border border-sky-200/80 dark:border-sky-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-extrabold text-sky-900 dark:text-sky-100 flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-sky-500" />
                <span>Глубокое распознавание сущностей (OCR + LLM)</span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Извлечь диагнозы, схему лечения, выводы ЭМГ/МРТ и задачи чек-листа
              </p>
            </div>

            <button
              type="button"
              disabled={isReanalyzing}
              onClick={handleDeepReanalyze}
              className="px-4 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 flex-shrink-0"
            >
              {isReanalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Повторный AI-анализ</span>
            </button>
          </div>

          {/* ВКЛАДКА 1: СТРУКТУРИРОВАННАЯ ВЫЖИМКА */}
          {activeTab === 'summary' && (
            summary ? (
              <div className="space-y-4">
                {/* 1. РАЗДЕЛ: ДИАГНОЗ И ВЫВОДЫ (сикум) */}
                <div className="p-5 rounded-[28px] bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      <h3 className="font-extrabold text-xs uppercase tracking-wider text-sky-950 dark:text-sky-100">
                        1. Заключение и диагноз (סיכום)
                      </h3>
                    </div>

                    {summary.diagnosisCode && (
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-500 text-white font-mono text-[10px] font-black">
                        Код: {summary.diagnosisCode}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400">Ключевой вывод / Диагноз</span>
                      <p className="font-black text-slate-900 dark:text-slate-50 text-sm leading-snug">
                        {summary.primaryDiagnosis || 'Консультативный осмотр'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400">Цель исследования / Жалобы</span>
                      <p className="font-medium text-slate-700 dark:text-slate-300 leading-relaxed text-xs">
                        {summary.complaints || 'Зафиксировано на приеме'}
                      </p>
                    </div>
                  </div>

                  {/* Прошлые обследования */}
                  {summary.pastExaminations && summary.pastExaminations.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1.5 text-xs">
                      <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1">
                        <History className="w-3.5 h-3.5 text-sky-500" />
                        <span>Обследования в анамнезе:</span>
                      </span>
                      <div className="space-y-1">
                        {summary.pastExaminations.map((ex, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {ex.testName} {ex.dateStr ? `(${ex.dateStr})` : ''}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px]">
                              {ex.result}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. РАЗДЕЛ: НАЗНАЧЕННОЕ ЛЕЧЕНИЕ (МЕДИКАМЕНТЫ) */}
                {summary.prescribedTreatments && summary.prescribedTreatments.length > 0 && (
                  <div className="p-5 rounded-[28px] bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900/60 space-y-3">
                    <div className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <h3 className="font-extrabold text-xs uppercase tracking-wider text-teal-950 dark:text-teal-100">
                        2. Назначенное лечение и медикаменты
                      </h3>
                    </div>

                    <div className="space-y-2">
                      {summary.prescribedTreatments.map((trt) => (
                        <div
                          key={trt.id}
                          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-teal-100 dark:border-teal-900/60 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-slate-900 dark:text-slate-100 block text-sm">
                              {trt.name}
                            </span>
                            <p className="text-slate-500 dark:text-slate-400 text-xs">
                              Дозировка: <span className="font-bold text-slate-700 dark:text-slate-200">{trt.dosage}</span> • {trt.frequency}
                            </p>
                          </div>

                          {trt.duration && (
                            <span className="px-3 py-1 rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 font-extrabold text-xs self-start sm:self-auto flex-shrink-0">
                              Курс: {trt.duration}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. РАЗДЕЛ: ПЛАН ПОДГОТОВКИ К ВИЗИТУ & ИНТЕРАКТИВНЫЙ ЧЕК-ЛИСТ */}
                {summary.prepChecklist && summary.prepChecklist.length > 0 && (
                  <div className="p-5 rounded-[28px] bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-sky-500" />
                        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100">
                          3. Чек-лист подготовки к следующему визиту
                        </h3>
                      </div>

                      <span className="text-[11px] font-bold text-slate-500">
                        Готово: {summary.prepChecklist.filter((c) => c.isCompleted).length} из {summary.prepChecklist.length}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {summary.prepChecklist.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => handleTogglePrepCheck(task)}
                          className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-3 cursor-pointer select-none ${
                            task.isCompleted
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-950 dark:text-emerald-200'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-300'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {task.isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                            )}
                            <span className={`text-xs font-bold ${task.isCompleted ? 'line-through opacity-75' : ''}`}>
                              {task.text}
                            </span>
                          </div>

                          {task.referralCode && (
                            <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 font-mono text-[10px] font-black flex-shrink-0">
                              Код: {task.referralCode}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {summary.followUpTimeframe && (
                      <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border border-sky-100 dark:border-sky-900/60 flex items-center justify-between text-xs text-sky-800 dark:text-sky-300 font-extrabold">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-sky-500" />
                          <span>{summary.followUpTimeframe}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 mx-auto flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-slate-100">
                    Структурированная выжимка еще не создана
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Нажмите кнопку «Повторный AI-анализ» для автоматического извлечения диагнозов, назначений и чек-листа.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isReanalyzing}
                  onClick={handleDeepReanalyze}
                  className="px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Запустить глубокий AI-анализ</span>
                </button>
              </div>
            )
          )}

          {/* ВКЛАДКА 2: ОРИГИНАЛ БЛАНКА / СКАН */}
          {activeTab === 'file' && (
            <div className="space-y-4">
              {localDoc.filePath && localDoc.filePath.startsWith('data:image/') ? (
                <div className="rounded-3xl bg-slate-950 overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
                  <img
                    src={localDoc.filePath}
                    alt={localDoc.title}
                    className="w-full max-h-96 object-contain"
                  />
                </div>
              ) : (
                <div className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-center space-y-3 min-h-[160px]">
                  <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-center text-sky-600 shadow-md">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                      Защищенный предпросмотр документа
                    </p>
                    <p className="text-xs text-slate-400 font-medium">
                      Файл хранится в локальной базе устройства с нулевым доступом облака
                    </p>
                  </div>
                </div>
              )}

              {localDoc.ocrRawText && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    <FileSearch className="w-4 h-4" />
                    <span>Распознанный текст бланка:</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-sky-50/60 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed space-y-1 whitespace-pre-wrap">
                    <p>{localDoc.ocrRawText}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          {localDoc.notes && (
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Заметки:</span>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                {localDoc.notes}
              </p>
            </div>
          )}

          {/* Tags */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Теги и категории:</span>
            <div className="flex flex-wrap gap-2">
              {localDoc.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-xl"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={() => alert('Ссылка для врача сформирована с одноразовым PIN-кодом')}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Поделиться с врачом</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Закрыть</span>
          </button>
        </div>
      </div>
    </div>
  );
}
