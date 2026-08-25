'use client';

import React from 'react';
import { MedicalDocument } from '@/types';
import { COLORS } from '@/constants/theme';
import { InfoTooltip, TOOLTIPS } from '@/components/common/info-tooltip';
import {
  FileText,
  Calendar,
  Building2,
  Lock,
  Tag,
  ChevronRight,
  Eye,
  Trash2,
  Edit3,
  FileCheck,
  Stethoscope,
  Activity,
} from 'lucide-react';

interface DocumentCardProps {
  document: MedicalDocument;
  onClick: () => void;
  onEdit?: (doc: MedicalDocument) => void;
  onDelete?: (doc: MedicalDocument) => void;
}

export function DocumentCard({ document, onClick, onEdit, onDelete }: DocumentCardProps) {
  const categoryConfig = COLORS.categories[document.category] || COLORS.categories.OTHER;
  const isImage = document.filePath && document.filePath.startsWith('data:image/');
  const code = document.diagnosisCode || document.summary?.diagnosisCode;

  return (
    <div
      onClick={onClick}
      className="group relative bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-100 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 shadow-[0_4px_20px_rgba(14,165,233,0.04)] hover:shadow-xl hover:shadow-sky-500/10 transition-all duration-200 cursor-pointer space-y-4 flex flex-col justify-between"
    >
      <div className="space-y-3.5">
        {/* Top Header & Badges */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide"
              style={{ backgroundColor: categoryConfig.bg, color: categoryConfig.color }}
            >
              {categoryConfig.label}
            </span>

            <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-mono font-bold uppercase">
              {document.fileType}
            </span>

            {/* Diagnosis Code Badge */}
            {code && (
              <span className="px-2.5 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900 font-mono font-black text-[10px]">
                {document.summary?.primaryDiagnosis ? `${code} • ${document.summary.primaryDiagnosis.split(' ')[0]}` : `Код: ${code}`}
              </span>
            )}

            {document.category === 'IMAGING' && (
              <InfoTooltip term={TOOLTIPS.MRI_CT.term} explanation={TOOLTIPS.MRI_CT.text} />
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
                className="p-1.5 rounded-xl text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition-colors cursor-pointer"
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
                className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                title="Удалить документ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Thumbnail Preview if Image or PDF Badge */}
        {isImage ? (
          <div className="relative w-full h-32 rounded-2xl bg-slate-950 overflow-hidden border border-slate-100 dark:border-slate-800 flex items-center justify-center">
            <img
              src={document.filePath}
              alt={document.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent"></div>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block truncate">
                {document.fileType === 'PDF' ? 'PDF Документ' : 'Медицинский скан'}
              </span>
              <span className="text-[10px] text-slate-400">
                {document.fileSize ? `${(document.fileSize / 1024).toFixed(0)} KB` : 'Локальный файл'}
              </span>
            </div>
          </div>
        )}

        {/* Document Title & Clinic */}
        <div className="space-y-1">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors leading-snug">
            {document.title}
          </h3>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            {document.doctorOrClinic ? (
              <div className="flex items-center gap-1.5 truncate max-w-[190px]">
                <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="truncate">{document.doctorOrClinic}</span>
              </div>
            ) : (
              <span className="text-slate-400 text-[11px]">Медцентр не указан</span>
            )}

            <div className="flex items-center gap-1 text-xs font-bold text-slate-400 flex-shrink-0">
              <Calendar className="w-3.5 h-3.5" />
              <span>{document.documentDate}</span>
            </div>
          </div>
        </div>

        {/* Summary Snippet for Consultations */}
        {document.summary && (
          <div className="p-2.5 rounded-2xl bg-sky-50/60 dark:bg-slate-800/60 border border-sky-100/60 dark:border-slate-800 text-[11px] space-y-1">
            <div className="flex items-center gap-1 text-sky-700 dark:text-sky-300 font-extrabold">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>{document.summary.primaryDiagnosis}</span>
            </div>
            {document.summary.complaints && (
              <p className="text-slate-600 dark:text-slate-400 line-clamp-1 font-normal">
                {document.summary.complaints}
              </p>
            )}
          </div>
        )}

        {/* OCR Raw Text Preview snippet if available (for labs) */}
        {!document.summary && document.ocrRawText && (
          <div className="p-2.5 rounded-2xl bg-sky-50/60 dark:bg-slate-800/60 border border-sky-100/60 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 font-medium line-clamp-2 leading-relaxed">
            <span className="font-extrabold text-sky-600 dark:text-sky-400 mr-1 flex items-center gap-1 inline-flex">
              <span>OCR:</span>
              <InfoTooltip term={TOOLTIPS.OCR.term} explanation={TOOLTIPS.OCR.text} size="sm" />
            </span>
            {document.ocrRawText}
          </div>
        )}
      </div>

      {/* Footer Tags & View Action */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 flex-wrap">
          {document.tags.slice(0, 2).map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg"
            >
              #{tag}
            </span>
          ))}
          {document.tags.length > 2 && (
            <span className="text-[10px] text-slate-400 font-bold">
              +{document.tags.length - 2}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 group-hover:translate-x-1 transition-transform">
          <span>Просмотр</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
