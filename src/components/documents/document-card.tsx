'use client';

import React from 'react';
import { MedicalDocument, DocumentCategory } from '@/types';
import { COLORS } from '@/constants/theme';
import {
  FileText,
  Calendar,
  Building2,
  Lock,
  Tag,
  ChevronRight,
  Sparkles,
  FileCheck,
  Eye,
  Trash2,
  Edit3,
} from 'lucide-react';

interface DocumentCardProps {
  document: MedicalDocument;
  onClick: () => void;
  onEdit?: (doc: MedicalDocument) => void;
  onDelete?: (doc: MedicalDocument) => void;
}

export function DocumentCard({ document, onClick, onEdit, onDelete }: DocumentCardProps) {
  const categoryConfig = COLORS.categories[document.category] || COLORS.categories.OTHER;

  return (
    <div
      onClick={onClick}
      className="group relative bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 hover:border-teal-500/50 dark:hover:border-teal-500/50 shadow-sm hover:shadow-xl hover:shadow-teal-500/5 transition-all duration-200 cursor-pointer space-y-4"
    >
      {/* Top Header & Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="px-3 py-1 rounded-full text-xs font-black tracking-wide"
            style={{ backgroundColor: categoryConfig.bg, color: categoryConfig.color }}
          >
            {categoryConfig.label}
          </span>

          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-mono font-bold uppercase">
            {document.fileType}
          </span>

          {document.isEncrypted && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-full border border-teal-200/60 dark:border-teal-900/60"
              title="Зашифровано ключом AES-256 в локальном хранилище"
            >
              <Lock className="w-3 h-3" />
              <span>AES-256</span>
            </span>
          )}
        </div>

        {/* Quick Action Buttons (Edit & Delete) */}
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(document);
              }}
              className="p-1.5 rounded-xl text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/60 transition-colors"
              title="Редактировать документ"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(document);
              }}
              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
              title="Удалить документ"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Document Title & Doctor/Clinic */}
      <div className="space-y-1">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors leading-snug">
          {document.title}
        </h3>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
          {document.doctorOrClinic ? (
            <div className="flex items-center gap-1.5 truncate max-w-[200px]">
              <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="truncate">{document.doctorOrClinic}</span>
            </div>
          ) : (
            <span className="text-slate-400 text-[11px]">Медицинский центр не указан</span>
          )}

          <div className="flex items-center gap-1 text-xs font-bold text-slate-400 flex-shrink-0">
            <Calendar className="w-3.5 h-3.5" />
            <span>{document.documentDate}</span>
          </div>
        </div>
      </div>

      {/* OCR Extract preview snippet if available */}
      {document.ocrRawText && (
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 font-medium line-clamp-2 leading-relaxed">
          <span className="font-bold text-teal-600 dark:text-teal-400 mr-1">OCR Текст:</span>
          {document.ocrRawText}
        </div>
      )}

      {/* Bottom Tags and View Action */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 flex-wrap">
          {document.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg"
            >
              #{tag}
            </span>
          ))}
          {document.tags.length > 3 && (
            <span className="text-[10px] text-slate-400 font-bold">
              +{document.tags.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-teal-600 dark:text-teal-400 group-hover:translate-x-1 transition-transform">
          <span>Просмотр</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
