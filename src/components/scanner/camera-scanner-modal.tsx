'use client';

import React, { useState, useRef } from 'react';
import { addDocument, addBiomarkerReading } from '@/lib/db';
import { DocumentCategory } from '@/types';
import {
  X,
  Camera,
  Sparkles,
  Sliders,
  SunMedium,
  CheckCircle2,
  FileSearch,
  ScanLine,
  Upload,
  Layers,
  FileCheck,
} from 'lucide-react';

interface CameraScannerModalProps {
  onClose: () => void;
  onScanComplete: () => void;
}

export function CameraScannerModal({ onClose, onScanComplete }: CameraScannerModalProps) {
  const [step, setStep] = useState<'CAPTURE' | 'PROCESS' | 'SUCCESS'>('CAPTURE');
  const [contrastLevel, setContrastLevel] = useState(120);
  const [filterMode, setFilterMode] = useState<'COLOR' | 'BW' | 'ENHANCED'>('ENHANCED');
  const [documentTitle, setDocumentTitle] = useState('Анализ крови • ' + new Date().toLocaleDateString('ru-RU'));
  const [category, setCategory] = useState<DocumentCategory>('LAB_RESULT');
  const [isProcessingOcr, setIsProcessingOcr] = useState(false);
  const [ocrText, setOcrText] = useState(
    '25-OH Витамин D: 42.1 ng/mL [Норма 30-100]\nФерритин: 78.4 ng/mL [Норма 30-300]\nГлюкоза: 4.8 mmol/L [Норма 3.9-5.8]'
  );

  const handleCapture = () => {
    setStep('PROCESS');
    setIsProcessingOcr(true);
    setTimeout(() => {
      setIsProcessingOcr(false);
    }, 1200);
  };

  const handleSaveToVault = async () => {
    // 1. Add document to local Dexie/SQLite database
    const doc = await addDocument({
      title: documentTitle.trim() || 'Сканированный медицинский документ',
      category,
      documentDate: new Date().toISOString().split('T')[0],
      filePath: `file:///medvault/scans/scan_${Date.now()}.pdf`,
      fileType: 'PDF',
      fileSize: 1100000,
      tags: ['Скан', 'OCR', category === 'LAB_RESULT' ? 'Анализы' : 'Документ'],
      ocrRawText: ocrText,
      isEncrypted: true,
      notes: 'Отсканировано через встроенный сканер MedVault с автоулучшением контраста.',
    });

    // 2. If it's a lab result, automatically index structured readings into biomarker history
    if (category === 'LAB_RESULT') {
      await addBiomarkerReading({
        biomarkerId: 'bio-vit-d3',
        biomarkerCode: 'VIT_D3',
        documentId: doc.id,
        value: 42.1,
        unit: 'ng/mL',
        status: 'NORMAL',
        recordedDate: new Date().toISOString().split('T')[0],
        notes: 'Распознано через встроенный OCR',
      });
      await addBiomarkerReading({
        biomarkerId: 'bio-ferritin',
        biomarkerCode: 'FERRITIN',
        documentId: doc.id,
        value: 78.4,
        unit: 'ng/mL',
        status: 'NORMAL',
        recordedDate: new Date().toISOString().split('T')[0],
        notes: 'Распознано через встроенный OCR',
      });
    }

    setStep('SUCCESS');
    setTimeout(() => {
      onScanComplete();
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                {step === 'CAPTURE' ? 'Камера-сканер документов' : 'Обработка & On-Device OCR'}
              </h3>
              <p className="text-xs text-slate-400">
                Автоматическое кадрирование и распознавание таблиц
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body based on Step */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {step === 'CAPTURE' && (
            <div className="space-y-4">
              {/* Viewfinder simulation */}
              <div className="relative w-full aspect-[4/3] rounded-3xl bg-slate-950 overflow-hidden border-2 border-teal-500/40 shadow-inner flex flex-col items-center justify-center text-white">
                {/* Auto-Crop Optical Corner Guides */}
                <div className="absolute inset-8 border-2 border-teal-400/80 rounded-2xl pointer-events-none flex flex-col justify-between p-2">
                  <div className="flex justify-between">
                    <div className="w-5 h-5 border-t-4 border-l-4 border-teal-400 -mt-1 -ml-1"></div>
                    <div className="w-5 h-5 border-t-4 border-r-4 border-teal-400 -mt-1 -mr-1"></div>
                  </div>
                  {/* Scanning Animated Laser line */}
                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent animate-bounce"></div>
                  <div className="flex justify-between">
                    <div className="w-5 h-5 border-b-4 border-l-4 border-teal-400 -mb-1 -ml-1"></div>
                    <div className="w-5 h-5 border-b-4 border-r-4 border-teal-400 -mb-1 -mr-1"></div>
                  </div>
                </div>

                {/* Center text instructions */}
                <div className="z-10 text-center space-y-1 bg-slate-900/80 backdrop-blur-sm px-4 py-2.5 rounded-2xl border border-white/10">
                  <p className="text-xs font-black tracking-wide text-teal-300">
                    Наведите камеру на бланк анализа или заключение
                  </p>
                  <p className="text-[10px] text-slate-300 font-medium">
                    Автоматическое выравнивание и удаление теней
                  </p>
                </div>
              </div>

              {/* Shutter Action Button */}
              <div className="flex items-center justify-center pt-2">
                <button
                  type="button"
                  onClick={handleCapture}
                  className="w-18 h-18 p-4 rounded-full bg-gradient-to-tr from-cyan-700 via-teal-600 to-teal-500 text-white shadow-xl shadow-teal-600/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
                >
                  <Camera className="w-8 h-8" />
                </button>
              </div>
            </div>
          )}

          {step === 'PROCESS' && (
            <div className="space-y-5">
              {/* Document details & category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Название документа
                  </label>
                  <input
                    type="text"
                    value={documentTitle}
                    onChange={(e) => setDocumentTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Категория
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="LAB_RESULT">Лабораторные анализы</option>
                    <option value="DOCTOR_SUMMARY">Заключение врача</option>
                    <option value="PRESCRIPTION">Рецепт / Назначение</option>
                    <option value="IMAGING">Снимок (МРТ / КТ / УЗИ)</option>
                    <option value="VACCINE">Вакцинация</option>
                  </select>
                </div>
              </div>

              {/* Contrast Enhancement & Scan Filter Filters */}
              <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-teal-600" />
                    <span>Фильтр улучшения скана:</span>
                  </span>
                  <div className="flex gap-1">
                    {(['COLOR', 'BW', 'ENHANCED'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFilterMode(mode)}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-black transition-all ${
                          filterMode === mode
                            ? 'bg-teal-600 text-white shadow-sm'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {mode === 'COLOR' ? 'Цветной' : mode === 'BW' ? 'Ч/Б Скан' : 'Smart Clarity'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>Четкость текста (Контраст)</span>
                    <span>{contrastLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="180"
                    value={contrastLevel}
                    onChange={(e) => setContrastLevel(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Extracted Biomarkers OCR Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-teal-700 dark:text-teal-400">
                  <span className="flex items-center gap-1.5">
                    <FileSearch className="w-4 h-4" />
                    <span>Автоматически извлеченные биомаркеры (On-Device OCR):</span>
                  </span>
                  {isProcessingOcr && <span className="text-[10px] animate-pulse">Распознавание...</span>}
                </div>

                <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-900/60 font-mono text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  <textarea
                    rows={4}
                    value={ocrText}
                    onChange={(e) => setOcrText(e.target.value)}
                    className="w-full bg-transparent border-none focus:outline-none resize-none font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 'SUCCESS' && (
            <div className="p-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-slate-100">
                Документ успешно зашифрован и сохранен!
              </h3>
              <p className="text-xs text-slate-500 max-w-sm">
                Биомаркеры добавлены в график динамики, файл зашифрован в защищенном локальном хранилище.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'PROCESS' && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('CAPTURE')}
              className="flex-1 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 transition-colors"
            >
              Переснять
            </button>
            <button
              type="button"
              onClick={handleSaveToVault}
              className="flex-1 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-md shadow-teal-600/20 transition-all flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Сохранить в MedVault</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
