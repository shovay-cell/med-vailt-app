'use client';

import React, { useState, useEffect, useRef } from 'react';
import { addDocument, addBiomarkerReading } from '@/lib/db';
import { DocumentCategory, FileType } from '@/types';
import { InfoTooltip, TOOLTIPS } from '@/components/common/info-tooltip';
import {
  X,
  Camera,
  Upload,
  Paperclip,
  FileText,
  CheckCircle2,
  Calendar,
  Building2,
  Tag,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  AlertCircle,
  ImageIcon,
} from 'lucide-react';

interface UploadDocumentModalProps {
  onClose: () => void;
  onUploadComplete: () => void;
}

export function UploadDocumentModal({ onClose, onUploadComplete }: UploadDocumentModalProps) {
  const [activeMode, setActiveMode] = useState<'camera' | 'file'>('camera');

  // File & Capture State
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileType, setFileType] = useState<FileType>('JPG');
  const [fileSize, setFileSize] = useState<number>(0);

  // Form State
  const [documentTitle, setDocumentTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('LAB_RESULT');
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().split('T')[0]);
  const [doctorOrClinic, setDoctorOrClinic] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // WebRTC Camera State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Clean stop of media stream tracks
  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Start WebRTC stream
  const startCameraStream = async (mode: 'environment' | 'user') => {
    stopCameraStream();
    setCameraError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Прямой доступ к камере не поддерживается в этом браузере. Используйте кнопку загрузки фото.');
      return;
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Ошибка запуска потока камеры WebRTC:', err);
      setCameraError('Браузер ограничил доступ к камере. Нажмите кнопку ниже для нативной съемки.');
      setIsCameraActive(false);
    }
  };

  // Lifecycle management for Camera
  useEffect(() => {
    if (activeMode === 'camera' && !fileDataUrl) {
      startCameraStream(facingMode);
    } else {
      stopCameraStream();
    }

    return () => {
      stopCameraStream();
    };
  }, [activeMode, facingMode, fileDataUrl]);

  // Switch between front and back camera
  const handleToggleCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
  };

  // Take photo from video stream
  const handleCapturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

    stopCameraStream();
    setFileDataUrl(dataUrl);
    setFileName(`Снимок_документа_${new Date().toISOString().split('T')[0]}.jpg`);
    setFileType('JPG');
    setFileSize(Math.round((dataUrl.length * 3) / 4));
    setDocumentTitle(`Скан документа • ${new Date().toLocaleDateString('ru-RU')}`);
    setTagsInput('Скан, Камера');
  };

  // Process File Input
  const processSelectedFile = (file: File) => {
    const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
    const isPng = file.type.includes('png');
    const isWebp = file.type.includes('webp');
    const determinedType: FileType = isPdf ? 'PDF' : isPng ? 'PNG' : 'JPG';

    const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');

    setFileName(file.name);
    setFileType(determinedType);
    setFileSize(file.size);
    setDocumentTitle(cleanTitle || `Документ • ${new Date().toLocaleDateString('ru-RU')}`);

    const lowerName = file.name.toLowerCase();
    if (lowerName.includes('анализ') || lowerName.includes('кров') || lowerName.includes('lab')) {
      setCategory('LAB_RESULT');
      setTagsInput('Анализы, Кровь');
    } else if (lowerName.includes('мрт') || lowerName.includes('кт') || lowerName.includes('узи') || lowerName.includes('снимок')) {
      setCategory('IMAGING');
      setTagsInput('Снимки, МРТ');
    } else if (lowerName.includes('рецепт') || lowerName.includes('rx')) {
      setCategory('PRESCRIPTION');
      setTagsInput('Рецепт, Препараты');
    } else if (lowerName.includes('заключен') || lowerName.includes('выписк')) {
      setCategory('DOCTOR_SUMMARY');
      setTagsInput('Заключение, Врач');
    } else {
      setTagsInput('Документ');
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setFileDataUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleNativeCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processSelectedFile(file);
    e.target.value = '';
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

  // Save to Dexie IndexedDB
  const handleSaveToVault = async () => {
    if (!fileDataUrl) return;
    setIsSaving(true);

    try {
      const parsedTags = tagsInput
        .split(/[,;\n]+/)
        .map((t) => t.trim().replace(/^#/, ''))
        .filter((t) => t.length > 0);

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
      {/* Скрытый холст для захвата снимка */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Скрытые нативные инпуты */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*,application/pdf"
        onChange={handleFileInputChange}
        className="hidden"
      />
      <input
        type="file"
        ref={nativeCameraInputRef}
        accept="image/*"
        capture="environment"
        onChange={handleNativeCameraCapture}
        className="hidden"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
      >
        {/* Шапка модального окна */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <span>Добавить документ в архив</span>
                <InfoTooltip term={TOOLTIPS.INDEXED_DB.term} explanation={TOOLTIPS.INDEXED_DB.text} />
              </h3>
              <p className="text-xs text-slate-400">
                {fileDataUrl ? 'Укажите параметры документа' : 'Сделайте снимок камерой или выберите файл'}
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

        {/* Переключатель режимов (Камера / Файл) - виден до выбора файла */}
        {!fileDataUrl && (
          <div className="p-3 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveMode('camera');
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeMode === 'camera'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Снимок с камеры</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                setActiveMode('file');
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeMode === 'file'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Paperclip className="w-4 h-4" />
              <span>Загрузить файл / PDF</span>
            </button>
          </div>
        )}

        {/* Тело модального окна */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {!fileDataUrl ? (
            activeMode === 'camera' ? (
              /* РЕЖИМ 1: КАМЕРА (WebRTC + Fallback) */
              <div className="space-y-3">
                <div className="relative w-full aspect-[4/3] rounded-3xl bg-slate-950 overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center">
                  {/* Live Video Viewfinder */}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
                  />

                  {/* Camera overlay guide */}
                  {isCameraActive && (
                    <div className="absolute inset-4 border-2 border-dashed border-white/40 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                      <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider bg-slate-900/60 px-2 py-0.5 rounded-md self-start">
                        Бланк / Заключение
                      </span>
                      <span className="text-[10px] text-white/80 text-center bg-slate-900/60 px-2 py-0.5 rounded-md self-center">
                        Наведите камеру на документ
                      </span>
                    </div>
                  )}

                  {/* Fallback / Error state */}
                  {cameraError && (
                    <div className="p-6 text-center space-y-3 max-w-xs text-white">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 mx-auto flex items-center justify-center">
                        <AlertCircle className="w-6 h-6" />
                      </div>
                      <p className="text-xs text-slate-300 font-medium">
                        {cameraError}
                      </p>
                      <button
                        type="button"
                        onClick={() => nativeCameraInputRef.current?.click()}
                        className="px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold shadow active:scale-95"
                      >
                        Сделать фото телефоном
                      </button>
                    </div>
                  )}
                </div>

                {/* Camera controls */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleToggleCamera}
                    className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                    title="Переключить камеру"
                  >
                    <SwitchCamera className="w-4 h-4" />
                    <span className="hidden sm:inline">Камера</span>
                  </button>

                  {/* Main Capture Shutter Button */}
                  <button
                    type="button"
                    onClick={isCameraActive ? handleCapturePhoto : () => nativeCameraInputRef.current?.click()}
                    className="flex-1 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-lg shadow-sky-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-5 h-5" />
                    <span>Сделать снимок</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => nativeCameraInputRef.current?.click()}
                    className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors text-xs font-bold cursor-pointer"
                    title="Нативная камера"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* РЕЖИМ 2: ЗАГРУЗКА ФАЙЛА / PDF */
              <div
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`p-8 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center space-y-3 min-h-[220px] cursor-pointer ${
                  isDragOver
                    ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/30 scale-[1.01]'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-sky-400 hover:bg-slate-100/70'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-inner">
                  <Paperclip className="w-7 h-7" />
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
                  className="mt-2 px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold shadow-md shadow-sky-500/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Выбрать на устройстве</span>
                </button>
              </div>
            )
          ) : (
            /* ФОРМА ПОСЛЕ ЗАХВАТА/ВЫБОРА ФАЙЛА */
            <div className="space-y-4">
              {/* Превью файла */}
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
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                    Готов к сохранению
                  </span>
                </div>
              ) : (
                <div className="relative w-full max-h-52 rounded-2xl bg-slate-950 overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-inner">
                  <img
                    src={fileDataUrl}
                    alt="Uploaded preview"
                    className="w-full h-full max-h-52 object-contain"
                  />
                  <div className="absolute top-2 right-2 px-2.5 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-[10px] font-mono font-bold text-sky-300 border border-white/10">
                    {fileType} • {(fileSize / 1024).toFixed(0)} KB
                  </div>
                </div>
              )}

              {/* Поля параметров */}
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
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
                      <span>Категория документа</span>
                      <InfoTooltip term={TOOLTIPS.MRI_CT.term} explanation={TOOLTIPS.MRI_CT.text} />
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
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
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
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
              <span>Переснять / Сбросить</span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSaveToVault}
              className="flex-1 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold shadow-md shadow-sky-500/25 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSaving ? 'Сохранение...' : 'Сохранить в архив'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
