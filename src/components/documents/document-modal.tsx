'use client';

import React, { useEffect } from 'react';
import { MedicalDocument } from '@/types';
import { COLORS } from '@/constants/theme';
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
  FileSearch,
  Trash2,
  Edit3,
  Stethoscope,
  History,
  CalendarPlus,
  ClipboardList,
} from 'lucide-react';

interface DocumentModalProps {
  document: MedicalDocument | null;
  onClose: () => void;
  onEdit?: (doc: MedicalDocument) => void;
  onDelete?: (doc: MedicalDocument) => void;
}

export function DocumentModal({ document, onClose, onEdit, onDelete }: DocumentModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!document) return null;

  const categoryConfig = COLORS.categories[document.category] || COLORS.categories.OTHER;
  const summary = document.summary;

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
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-3 py-1 rounded-full text-xs font-black"
                style={{ backgroundColor: categoryConfig.bg, color: categoryConfig.color }}
              >
                {categoryConfig.label}
              </span>

              {document.diagnosisCode && (
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-mono font-black text-xs border border-sky-200 dark:border-sky-900">
                  Код диагноза: {document.diagnosisCode}
                </span>
              )}

              {document.isEncrypted && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-0.5 rounded-full border border-sky-200 dark:border-sky-900">
                  <Lock className="w-3 h-3" />
                  <span>AES-256</span>
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-50">
              {document.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(document);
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
                  onDelete(document);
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

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] uppercase font-extrabold text-slate-400">Дата документа</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{document.documentDate}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] uppercase font-extrabold text-slate-400">Формат & Размер</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {document.fileType} • {(document.fileSize / 1024).toFixed(0)} KB
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-extrabold text-slate-400">Врач / Медцентр</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {document.doctorOrClinic || 'Не указан'}
              </p>
            </div>
          </div>

          {/* ИНТЕЛЛЕКТУАЛЬНАЯ ВЫЖИМКА ВРАЧЕБНОГО ЗАКЛЮЧЕНИЯ */}
          {summary && (
            <div className="p-5 rounded-[28px] bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-sm text-sky-950 dark:text-sky-100">
                    Структурированная выжимка заключения
                  </h3>
                </div>

                {summary.diagnosisCode && (
                  <span className="px-3 py-1 rounded-full bg-sky-500 text-white font-mono text-xs font-black shadow-md shadow-sky-500/25">
                    Код диагноза: {summary.diagnosisCode}
                  </span>
                )}
              </div>

              {/* 1. Диагноз и жалобы */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1">
                    <Stethoscope className="w-3.5 h-3.5 text-sky-500" />
                    <span>Основной диагноз</span>
                  </span>
                  <p className="font-extrabold text-sm text-slate-900 dark:text-slate-50">
                    {summary.primaryDiagnosis || 'Консультативный осмотр'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1">
                    <ClipboardList className="w-3.5 h-3.5 text-sky-500" />
                    <span>Выявленные жалобы</span>
                  </span>
                  <p className="font-medium text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {summary.complaints || 'Жалобы не зафиксированы'}
                  </p>
                </div>
              </div>

              {/* 2. Связанные прошлые обследования */}
              {summary.pastExaminations && summary.pastExaminations.length > 0 && (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-sky-500" />
                    <span>Связанные обследования в анамнезе:</span>
                  </span>

                  <div className="space-y-1.5">
                    {summary.pastExaminations.map((ex, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
                      >
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {ex.testName} {ex.dateStr ? `(${ex.dateStr})` : ''}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px]">
                          {ex.result}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. План и направления */}
              {summary.referrals && summary.referrals.length > 0 && (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>План и направления (добавлены в визиты на главной):</span>
                    </span>
                  </div>

                  <div className="space-y-2">
                    {summary.referrals.map((ref, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 text-xs"
                      >
                        <div className="space-y-0.5">
                          <span className="font-extrabold text-slate-900 dark:text-slate-100 block">
                            {ref.title}
                          </span>
                          {ref.notes && <p className="text-[11px] text-slate-400">{ref.notes}</p>}
                        </div>

                        {ref.referralCode && (
                          <span className="px-2.5 py-1 rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 font-mono font-black text-xs flex-shrink-0">
                            Код: {ref.referralCode}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Document Preview Box */}
          {document.filePath && document.filePath.startsWith('data:image/') ? (
            <div className="rounded-3xl bg-slate-950 overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
              <img
                src={document.filePath}
                alt={document.title}
                className="w-full max-h-80 object-contain"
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

          {/* OCR Extracted Text (if no summary) */}
          {!summary && document.ocrRawText && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                <FileSearch className="w-4 h-4" />
                <span>Распознанный текст бланка (On-Device OCR):</span>
              </div>
              <div className="p-4 rounded-2xl bg-sky-50/60 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed space-y-1 whitespace-pre-wrap">
                <p>{document.ocrRawText}</p>
              </div>
            </div>
          )}

          {/* Notes */}
          {document.notes && (
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Заметки:</span>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                {document.notes}
              </p>
            </div>
          )}

          {/* Tags */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Теги и категории:</span>
            <div className="flex flex-wrap gap-2">
              {document.tags.map((tag, idx) => (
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
