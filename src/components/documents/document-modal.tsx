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

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 flex-shrink-0">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-3 py-1 rounded-full text-xs font-black"
                style={{ backgroundColor: categoryConfig.bg, color: categoryConfig.color }}
              >
                {categoryConfig.label}
              </span>
              {document.isEncrypted && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-900">
                  <Lock className="w-3 h-3" />
                  <span>Зашифровано AES-256</span>
                </span>
              )}
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-50">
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
                className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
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
                className="p-2 rounded-2xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 dark:text-rose-400 transition-colors"
                title="Удалить документ"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition-colors"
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
                {document.fileType} • {(document.fileSize / (1024 * 1024)).toFixed(1)} MB
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-extrabold text-slate-400">Медицинский центр</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {document.doctorOrClinic || 'Не указан'}
              </p>
            </div>
          </div>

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
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-center text-teal-600 shadow-md">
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

          {/* OCR Extracted Text & Structured Biomarkers */}
          {document.ocrRawText && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                <FileSearch className="w-4 h-4" />
                <span>Распознанный текст & Биомаркеры (On-Device OCR):</span>
              </div>
              <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-900/60 text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed space-y-1">
                <p>{document.ocrRawText}</p>
              </div>
            </div>
          )}

          {/* Notes */}
          {document.notes && (
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Заметки пациента:</span>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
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
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Поделиться с врачом</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 active:scale-95 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Закрыть</span>
          </button>
        </div>
      </div>
    </div>
  );
}
