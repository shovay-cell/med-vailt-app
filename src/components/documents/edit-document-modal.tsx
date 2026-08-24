'use client';

import React, { useState, useEffect } from 'react';
import { MedicalDocument, DocumentCategory } from '@/types';
import { updateDocument } from '@/lib/db';
import { COLORS } from '@/constants/theme';
import {
  X,
  FileText,
  Calendar,
  Building2,
  Tag,
  FileSearch,
  CheckCircle2,
  Edit3,
} from 'lucide-react';

interface EditDocumentModalProps {
  document: MedicalDocument | null;
  onClose: () => void;
  onSaved?: () => void;
}

const CATEGORIES: { id: DocumentCategory; label: string }[] = [
  { id: 'LAB_RESULT', label: 'Анализы / Лаборатория' },
  { id: 'DOCTOR_SUMMARY', label: 'Заключение врача' },
  { id: 'PRESCRIPTION', label: 'Рецепт / Назначение' },
  { id: 'IMAGING', label: 'Снимок (МРТ / КТ / УЗИ)' },
  { id: 'VACCINE', label: 'Вакцинация' },
  { id: 'INSURANCE', label: 'Страховка' },
  { id: 'OTHER', label: 'Прочее' },
];

export function EditDocumentModal({ document, onClose, onSaved }: EditDocumentModalProps) {
  const [title, setTitle] = useState(document?.title || '');
  const [category, setCategory] = useState<DocumentCategory>(document?.category || 'LAB_RESULT');
  const [doctorOrClinic, setDoctorOrClinic] = useState(document?.doctorOrClinic || '');
  const [documentDate, setDocumentDate] = useState(
    document?.documentDate || new Date().toISOString().split('T')[0]
  );
  const [tagsInput, setTagsInput] = useState(document?.tags.join(', ') || '');
  const [ocrRawText, setOcrRawText] = useState(document?.ocrRawText || '');
  const [notes, setNotes] = useState(document?.notes || '');

  useEffect(() => {
    if (document) {
      setTitle(document.title);
      setCategory(document.category);
      setDoctorOrClinic(document.doctorOrClinic || '');
      setDocumentDate(document.documentDate);
      setTagsInput(document.tags.join(', '));
      setOcrRawText(document.ocrRawText || '');
      setNotes(document.notes || '');
    }
  }, [document]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!document) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedTags = tagsInput
      .split(/[,;\n]+/)
      .map((t) => t.trim().replace(/^#/, ''))
      .filter((t) => t.length > 0);

    await updateDocument(document.id, {
      title: title.trim() || 'Медицинский документ',
      category,
      doctorOrClinic: doctorOrClinic.trim() || undefined,
      documentDate,
      tags: parsedTags,
      ocrRawText: ocrRawText.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    if (onSaved) onSaved();
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
                Редактирование документа
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-50">
                Изменить данные записи
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
              Название документа
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Биохимический анализ крови"
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Категория
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
                Дата документа
              </label>
              <input
                type="date"
                required
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
              Медицинский центр / Врач
            </label>
            <input
              type="text"
              value={doctorOrClinic}
              onChange={(e) => setDoctorOrClinic(e.target.value)}
              placeholder="Лаборатория Инвитро / Др. Иванов"
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
              Теги (через запятую)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Кровь, Витамины, ЭКГ"
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-teal-600 dark:text-teal-400 mb-1.5">
              Распознанный текст / Таблица OCR
            </label>
            <textarea
              rows={4}
              value={ocrRawText}
              onChange={(e) => setOcrRawText(e.target.value)}
              placeholder="Текст бланка анализа или выписки..."
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
              Заметки и комментарии
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Контроль через 3 месяца"
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 active:scale-95 transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Сохранить изменения</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
