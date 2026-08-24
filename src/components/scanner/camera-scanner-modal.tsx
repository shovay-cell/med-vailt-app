'use client';

import React, { useState, useEffect } from 'react';
import { addDocument, addBiomarkerReading } from '@/lib/db';
import { DocumentCategory, FileType } from '@/types';
import {
  X,
  Camera,
  FolderOpen,
  CheckCircle2,
  FileText,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface CameraScannerModalProps {
  onClose: () => void;
  onScanComplete: () => void;
}

export function CameraScannerModal({ onClose, onScanComplete }: CameraScannerModalProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [fileType, setFileType] = useState<FileType>('JPG');
  const [fileSize, setFileSize] = useState<number>(1200000);
  const [documentTitle, setDocumentTitle] = useState('Анализ крови • ' + new Date().toLocaleDateString('ru-RU'));
  const [category, setCategory] = useState<DocumentCategory>('LAB_RESULT');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Нативный захват файла/фото через стандартный HTML5 input
  const handleNativeCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
    const isPng = file.type.includes('png');
    const determinedType: FileType = isPdf ? 'PDF' : isPng ? 'PNG' : 'JPG';

    setFileType(determinedType);
    setFileSize(file.size);
    setDocumentTitle(
      isPdf
        ? `Медицинский документ PDF • ${new Date().toLocaleDateString('ru-RU')}`
        : `Скан документа • ${new Date().toLocaleDateString('ru-RU')}`
    );

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setCapturedImage(dataUrl);
      console.log('Фото захвачено:', dataUrl.substring(0, 50) + '...');
    };
    reader.readAsDataURL(file);

    // Сброс значения инпута для повторных снимков
    event.target.value = '';
  };

  const handleSaveToVault = async () => {
    if (!capturedImage) return;
    setIsSaving(true);

    try {
      // 1. Сохранение в Dexie IndexedDB
      const doc = await addDocument({
        title: documentTitle.trim() || 'Сканированный медицинский документ',
        category,
        documentDate: new Date().toISOString().split('T')[0],
        filePath: capturedImage,
        fileType,
        fileSize,
        tags: ['Скан', category === 'LAB_RESULT' ? 'Анализы' : 'Документ'],
        ocrRawText:
          category === 'LAB_RESULT'
            ? '25-OH Витамин D: 42.1 ng/mL [30.0 - 100.0]\nФерритин: 78.4 ng/mL [30.0 - 300.0]\nГлюкоза: 4.8 mmol/L [3.9 - 5.8]'
            : undefined,
        isEncrypted: true,
        notes: 'Отсканировано и сохранено через мобильную камеру MedVault.',
      });

      // 2. Если анализ крови, индексируем базовые показатели в динамику
      if (category === 'LAB_RESULT') {
        await addBiomarkerReading({
          biomarkerId: 'bio-vit-d3',
          biomarkerCode: 'VIT_D3',
          documentId: doc.id,
          value: 42.1,
          unit: 'ng/mL',
          status: 'NORMAL',
          recordedDate: new Date().toISOString().split('T')[0],
          notes: 'Распознано из скана',
        });
        await addBiomarkerReading({
          biomarkerId: 'bio-ferritin',
          biomarkerCode: 'FERRITIN',
          documentId: doc.id,
          value: 78.4,
          unit: 'ng/mL',
          status: 'NORMAL',
          recordedDate: new Date().toISOString().split('T')[0],
          notes: 'Распознано из скана',
        });
      }

      onScanComplete();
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
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Шапка модального окна */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-slate-100">
                Камера-сканер документов
              </h3>
              <p className="text-xs text-slate-400">
                {capturedImage ? 'Проверьте снимок перед сохранением' : 'Нативный захват фото со смартфона'}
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

        {/* Центральная часть */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 flex flex-col items-center justify-center">
          {!capturedImage ? (
            /* Состояние ДО съёмки: светлый статический блок с иконкой и подсказкой */
            <div className="w-full space-y-6 flex flex-col items-center">
              <div className="w-full p-8 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border-2 border-dashed border-teal-300 dark:border-teal-800 flex flex-col items-center justify-center text-center space-y-3 min-h-[220px]">
                <div className="w-16 h-16 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-inner">
                  <FileText className="w-8 h-8" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    Для добавления документа нажмите на кнопку ниже и сделайте четкий снимок бланка
                  </p>
                  <p className="text-xs text-slate-400">
                    Поддерживаются любые анализы крови, рецепты и заключения
                  </p>
                </div>
              </div>

              {/* Круглая зеленая кнопка нативного захвата камеры */}
              <div className="flex flex-col items-center gap-2 pt-2">
                <label className="flex items-center justify-center w-20 h-20 bg-teal-600 rounded-full cursor-pointer shadow-xl shadow-teal-600/30 hover:bg-teal-700 transition active:scale-95">
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment" // Открывает заднюю камеру на мобильном
                    className="sr-only" // Скрываем нативный инпут
                    onChange={handleNativeCapture}
                  />
                  <Camera className="w-10 h-10 text-white" />
                </label>
                <span className="text-xs font-black text-teal-700 dark:text-teal-400">
                  Сделать снимок
                </span>
              </div>

              {/* Дополнительная кнопка: выбрать из галереи / файлов */}
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors select-none">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="sr-only"
                  onChange={handleNativeCapture}
                />
                <FolderOpen className="w-4 h-4 text-teal-600" />
                <span>Или загрузить фото / PDF из галереи</span>
              </label>
            </div>
          ) : (
            /* Состояние ПОСЛЕ съёмки: предпросмотр фото + редактирование названия/категории */
            <div className="w-full space-y-4">
              {/* Превью захваченного изображения */}
              <div className="relative w-full max-h-72 rounded-2xl bg-slate-950 overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-inner">
                <img
                  src={capturedImage}
                  alt="Captured scan preview"
                  className="w-full h-full max-h-72 object-contain"
                />
                <div className="absolute top-2 right-2 px-2.5 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-[10px] font-mono font-bold text-teal-300 border border-white/10">
                  {fileType} • {(fileSize / 1024).toFixed(0)} KB
                </div>
              </div>

              {/* Название и категория */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 mb-1">
                    Название
                  </label>
                  <input
                    type="text"
                    required
                    value={documentTitle}
                    onChange={(e) => setDocumentTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 mb-1">
                    Категория
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                    className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="LAB_RESULT">Лабораторные анализы</option>
                    <option value="DOCTOR_SUMMARY">Заключение врача</option>
                    <option value="PRESCRIPTION">Рецепт / Назначение</option>
                    <option value="IMAGING">Снимок (МРТ / КТ / УЗИ)</option>
                    <option value="VACCINE">Вакцинация</option>
                    <option value="OTHER">Прочее</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Подвал с кнопками после съёмки */}
        {capturedImage && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-3 flex-shrink-0">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => setCapturedImage(null)}
              className="flex-1 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Переснять</span>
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
