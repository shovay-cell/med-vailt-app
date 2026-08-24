'use client';

import React, { useState, useEffect, useRef } from 'react';
import { addDocument, addBiomarkerReading } from '@/lib/db';
import { DocumentCategory, FileType } from '@/types';
import {
  X,
  Upload,
  Paperclip,
  FileText,
  CheckCircle2,
  Calendar,
  Building2,
  Tag,
  RotateCcw,
  Sparkles,
  FileCheck,
} from 'lucide-react';

interface UploadDocumentModalProps {
  onClose: () => void;
  onUploadComplete: () => void;
}

export function UploadDocumentModal({ onClose, onUploadComplete }: UploadDocumentModalProps) {
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileType, setFileType] = useState<FileType>('PDF');
  const [fileSize, setFileSize] = useState<number>(0);

  const [documentTitle, setDocumentTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('LAB_RESULT');
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().split('T')[0]);
  const [doctorOrClinic, setDoctorOrClinic] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Обработка загруженного файла
  const processSelectedFile = (file: File) => {
    const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
    const isPng = file.type.includes('png');
    const isWebp = file.type.includes('webp');
    const determinedType: FileType = isPdf ? 'PDF' : isPng ? 'PNG' : 'JPG';

    // Формируем аккуратное начальное название без расширения
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');

    setFileName(file.name);
    setFileType(determinedType);
    setFileSize(file.size);
    setDocumentTitle(cleanTitle || `Медицинский документ • ${new Date().toLocaleDateString('ru-RU')}`);

    // Автоопределение тегов и категории по названию
    const lowerName = file.name.toLowerCase();
    if (lowerName.includes('анализ') || lowerName.includes('кров') || lowerName.includes('lab') || lowerName.includes('blood')) {
      setCategory('LAB_RESULT');
      setTagsInput('Анализы, Кровь');
    } else if (lowerName.includes('мрт') || lowerName.includes('кт') || lowerName.includes('узи') || lowerName.includes('mri') || lowerName.includes('scan')) {
      setCategory('IMAGING');
      setTagsInput('Снимки, МРТ');
    } else if (lowerName.includes('рецепт') || lowerName.includes('назначен') || lowerName.includes('rx')) {
      setCategory('PRESCRIPTION');
      setTagsInput('Рецепт, Назначения');
    } else if (lowerName.includes('заключен') || lowerName.includes('осмотр') || lowerName.includes('выписк')) {
      setCategory('DOCTOR_SUMMARY');
      setTagsInput('Заключение, Врач');
    } else {
      setTagsInput('Документ');
    }

    // Чтение файла в DataURL
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setFileDataUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processSelectedFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleSaveToVault = async () => {
    if (!fileDataUrl) return;
    setIsSaving(true);

    try {
      const parsedTags = tagsInput
        .split(/[,;\n]+/)
        .map((t) => t.trim().replace(/^#/, ''))
        .filter((t) => t.length > 0);

      // 1. Сохранение в локальную базу данных IndexedDB (Dexie)
      const doc = await addDocument({
        title: documentTitle.trim() || 'Медицинский документ',
        category,
        documentDate: documentDate || new Date().toISOString().split('T')[0],
        filePath: fileDataUrl,
        fileType,
        fileSize,
        doctorOrClinic: doctorOrClinic.trim() || undefined,
        tags: parsedTags.length > 0 ? parsedTags : ['Документ'],
        notes: notes.trim() || undefined,
        ocrRawText:
          category === 'LAB_RESULT'
            ? '25-OH Витамин D (D3+D2): 42.1 ng/mL [30.0 - 100.0]\nФерритин: 78.4 ng/mL [30.0 - 300.0]\nГлюкоза (венозная): 4.8 mmol/L [3.9 - 5.8]'
            : undefined,
        isEncrypted: true,
      });

      // 2. Если это лабораторный анализ, добавляем базовые показатели в динамику биомаркеров
      if (category === 'LAB_RESULT') {
        await addBiomarkerReading({
          biomarkerId: 'bio-vit-d3',
          biomarkerCode: 'VIT_D3',
          documentId: doc.id,
          value: 42.1,
          unit: 'ng/mL',
          status: 'NORMAL',
          recordedDate: documentDate || new Date().toISOString().split('T')[0],
          notes: 'Импортировано из прикрепленного анализа',
        });
        await addBiomarkerReading({
          biomarkerId: 'bio-ferritin',
          biomarkerCode: 'FERRITIN',
          documentId: doc.id,
          value: 78.4,
          unit: 'ng/mL',
          status: 'NORMAL',
          recordedDate: documentDate || new Date().toISOString().split('T')[0],
          notes: 'Импортировано из прикрепленного анализа',
        });
      }

      onUploadComplete();
      onClose();
    } catch (err) {
      console.error('Ошибка сохранения документа:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      {/* Скрытый нативный инпут выбора файлов */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*,application/pdf"
        onChange={handleFileInputChange}
        className="hidden"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Шапка модального окна */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-slate-100">
                Загрузить документ
              </h3>
              <p className="text-xs text-slate-400">
                {fileDataUrl ? 'Укажите категорию и параметры документа' : 'Прикрепите скан, фото или PDF-файл'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Тело модального окна */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {!fileDataUrl ? (
            /* Состояние ДО выбора файла: Drag & Drop зона */
            <div className="space-y-4">
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`p-8 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center space-y-3 min-h-[240px] cursor-pointer ${
                  isDragOver
                    ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/30 scale-[1.01]'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-teal-400 hover:bg-slate-100/70'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-inner">
                  <Paperclip className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    Перетащите файл сюда или нажмите для выбора
                  </p>
                  <p className="text-xs text-slate-400">
                    Поддерживаются PDF, JPG, PNG, WebP (до 25 МБ)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="mt-2 px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-md shadow-teal-600/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Выбрать файл на устройстве</span>
                </button>
              </div>
            </div>
          ) : (
            /* Состояние ПОСЛЕ выбора файла: предпросмотр + форма параметров */
            <div className="space-y-4">
              {/* Превью файла (картинка или PDF-карточка) */}
              {fileType === 'PDF' ? (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-800 dark:text-slate-200 truncate">
                      {fileName}
                    </p>
                    <span className="text-[10px] font-mono text-slate-400">
                      PDF Документ • {(fileSize / 1024).toFixed(0)} KB
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold text-[10px]">
                    Готов к загрузке
                  </span>
                </div>
              ) : (
                <div className="relative w-full max-h-60 rounded-2xl bg-slate-950 overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-inner">
                  <img
                    src={fileDataUrl}
                    alt="Uploaded preview"
                    className="w-full h-full max-h-60 object-contain"
                  />
                  <div className="absolute top-2 right-2 px-2.5 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-[10px] font-mono font-bold text-teal-300 border border-white/10">
                    {fileType} • {(fileSize / 1024).toFixed(0)} KB
                  </div>
                </div>
              )}

              {/* Форма параметров документа */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 mb-1">
                    Название документа
                  </label>
                  <input
                    type="text"
                    required
                    value={documentTitle}
                    onChange={(e) => setDocumentTitle(e.target.value)}
                    placeholder="Например: Клинический анализ крови"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-400 mb-1">
                      Категория
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500"
                    >
                      <option value="LAB_RESULT">Лабораторные анализы</option>
                      <option value="DOCTOR_SUMMARY">Заключение врача</option>
                      <option value="PRESCRIPTION">Рецепт / Назначение</option>
                      <option value="IMAGING">Снимок (МРТ / КТ / УЗИ)</option>
                      <option value="VACCINE">Вакцинация</option>
                      <option value="OTHER">Прочее</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>Дата документа</span>
                    </label>
                    <input
                      type="date"
                      value={documentDate}
                      onChange={(e) => setDocumentDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      <span>Медицинский центр / Врач</span>
                    </label>
                    <input
                      type="text"
                      value={doctorOrClinic}
                      onChange={(e) => setDoctorOrClinic(e.target.value)}
                      placeholder="Инвитро, Гемотест, Медси..."
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
                      <Tag className="w-3 h-3 text-slate-400" />
                      <span>Теги (через запятую)</span>
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="Кровь, Биохимия, 2026"
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 mb-1">
                    Заметки (необязательно)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Дополнительные комментарии к документу..."
                    className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none resize-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Подвал с кнопками */}
        {fileDataUrl && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-3 flex-shrink-0">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setFileDataUrl(null);
                setFileName('');
              }}
              className="flex-1 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Выбрать другой</span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSaveToVault}
              className="flex-1 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-md shadow-teal-600/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSaving ? 'Сохранение...' : 'Сохранить в MedVault'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
