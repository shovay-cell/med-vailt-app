'use client';

import React, { useState, useEffect, useRef } from 'react';
import { addDocument, addBiomarkerReadings, addAppointment, upsertMedicationFromTreatment, db } from '@/lib/db';
import {
  DocumentCategory,
  FileType,
  ParsedBiomarkerRow,
  BiomarkerStatus,
  ConsultationSummary,
} from '@/types';
import { parseMedicalDocument, compressImageDataUrl } from '@/services/ai/document-parser';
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
  Plus,
  Trash2,
  Activity,
  Edit3,
  Loader2,
  Stethoscope,
  ClipboardList,
  History,
  CalendarPlus,
  KeyRound,
  Bot,
  FolderArchive,
  Flashlight,
  FlashlightOff,
} from 'lucide-react';

interface UploadDocumentModalProps {
  onClose: () => void;
  onUploadComplete: () => void;
}

export function UploadDocumentModal({ onClose, onUploadComplete }: UploadDocumentModalProps) {
  const [activeMode, setActiveMode] = useState<'file' | 'camera'>('file');

  // File & Capture State
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileType, setFileType] = useState<FileType>('JPG');
  const [fileSize, setFileSize] = useState<number>(0);
  const [isParsing, setIsParsing] = useState(false);
  const [isAiPowered, setIsAiPowered] = useState(false);

  // Gemini API Key State
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [showKeyConfig, setShowKeyConfig] = useState(false);

  // Form State
  const [documentTitle, setDocumentTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('DOCTOR_SUMMARY');
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().split('T')[0]);
  const [doctorOrClinic, setDoctorOrClinic] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [diagnosisCode, setDiagnosisCode] = useState('');
  const [notes, setNotes] = useState('');
  const [parsedBiomarkers, setParsedBiomarkers] = useState<ParsedBiomarkerRow[]>([]);
  const [consultationSummary, setConsultationSummary] = useState<ConsultationSummary | null>(null);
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
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const pendingPickerRef = useRef<HTMLInputElement | null>(null);

  // Load API key from settings
  useEffect(() => {
    async function loadKey() {
      try {
        const s = await db.securitySettings.get('default');
        if (s?.geminiApiKey) {
          setGeminiApiKey(s.geminiApiKey);
        } else if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('gemini_api_key') || localStorage.getItem('medvault_gemini_api_key');
          if (stored) setGeminiApiKey(stored);
        }
      } catch (e) {
        // ignore
      }
    }
    loadKey();
  }, []);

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
    setTorchSupported(false);
    setTorchOn(false);
  };

  // Toggle phone flashlight/torch on the active back camera, when supported
  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const nextState = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: nextState } as any] });
      setTorchOn(nextState);
    } catch (err) {
      console.warn('Torch toggle notice:', err);
    }
  };

  // Start WebRTC stream
  const startCameraStream = async (mode: 'environment' | 'user') => {
    stopCameraStream();
    setCameraError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Прямой доступ к видеопотоку ограничен. Нажмите кнопку ниже для нативной съемки.');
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

      const track = stream.getVideoTracks()[0];
      const capabilities = track?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
      setTorchSupported(!!capabilities?.torch && mode === 'environment');
    } catch (err: any) {
      console.warn('Camera WebRTC notice:', err);
      setCameraError('Браузер переключил захват на нативную камеру. Нажмите кнопку ниже для съемки.');
      setIsCameraActive(false);
    }
  };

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

  const handleToggleCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
  };

  // Step 1: Fast Category Classification & Metadata Triage Pipeline
  const runAiExtractionPipeline = async (file: File, dataUrl: string) => {
    setIsParsing(true);
    try {
      const parsed = await parseMedicalDocument(file, dataUrl, geminiApiKey);
      console.log('AI Triage Result:', parsed);

      setDocumentTitle(parsed.title);
      setCategory(parsed.category);
      setDocumentDate(parsed.documentDate);
      if (parsed.doctorOrClinic) setDoctorOrClinic(parsed.doctorOrClinic);
      if (parsed.tags && parsed.tags.length > 0) setTagsInput(parsed.tags.join(', '));
      if (parsed.diagnosisCode) setDiagnosisCode(parsed.diagnosisCode);
      setParsedBiomarkers(parsed.biomarkers || []);
      setConsultationSummary(parsed.summary || null);
      setIsAiPowered(!!parsed.isAiPowered);
    } catch (err) {
      console.error('AI Extraction error:', err);
    } finally {
      setIsParsing(false);
    }
  };

  // Capture Photo from Canvas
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

    const generatedFileName = `Снимок_документа_${new Date().toISOString().split('T')[0]}.jpg`;
    setFileName(generatedFileName);
    setFileType('JPG');
    setFileSize(Math.round((dataUrl.length * 3) / 4));

    const byteString = atob(dataUrl.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: 'image/jpeg' });
    const photoFile = new File([blob], generatedFileName, { type: 'image/jpeg' });

    runAiExtractionPipeline(photoFile, dataUrl);
  };

  // Safe file loader
  const processSelectedFile = (file: File) => {
    setFileError(null);

    if (file.size > 25 * 1024 * 1024) {
      setFileError(`Файл слишком большой (${(file.size / 1024 / 1024).toFixed(1)} МБ). Максимум 25 МБ.`);
      return;
    }

    const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
    const isPng = file.type.includes('png');
    const determinedType: FileType = isPdf ? 'PDF' : isPng ? 'PNG' : 'JPG';

    setFileName(file.name);
    setFileType(determinedType);
    setFileSize(file.size);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const rawDataUrl = e.target?.result as string;
      if (!rawDataUrl) {
        setFileError('Не удалось прочитать файл. Попробуйте выбрать другое фото.');
        return;
      }

      // Full-resolution phone camera photos (often 8-12MB as base64) held in memory for
      // every document thumbnail on the dashboard make the tab a prime target for the OS's
      // low-memory killer whenever a memory-heavy system picker (Gallery/Photos) is in the
      // foreground — which silently discards and reloads the page, losing the upload in
      // progress. Downscaling before it ever reaches state/IndexedDB avoids that.
      let dataUrl = rawDataUrl;
      if (!isPdf) {
        try {
          dataUrl = await compressImageDataUrl(rawDataUrl, 2000);
          setFileType('JPG');
          setFileSize(Math.round((dataUrl.length * 3) / 4));
        } catch (err) {
          console.error('[MedVault] stored-image compression failed, using original:', err);
        }
      }

      setFileDataUrl(dataUrl);
      runAiExtractionPipeline(file, dataUrl);
    };
    reader.onerror = () => {
      setFileError('Не удалось прочитать файл. Возможно, формат не поддерживается (например HEIC на iPhone) — попробуйте JPG/PNG/PDF.');
    };
    reader.readAsDataURL(file);
  };

  const handleNativeCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    processSelectedFile(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    processSelectedFile(file);
  };

  // Programmatically open a native file/camera picker, and remember which
  // input it was so we can recover the selection if the browser fails to
  // fire the input's change event on return (a known issue on some mobile
  // WebViews/PWAs when the OS file picker hands control back to the page).
  const triggerFilePicker = (input: HTMLInputElement | null) => {
    if (!input) return;
    pendingPickerRef.current = input;
    input.click();
  };

  useEffect(() => {
    // Recover a picked file that the input's own `change` event failed to
    // deliver. On installed Android PWAs especially, returning from the
    // system file/photo chooser doesn't reliably fire a `focus` DOM event
    // (that API is really for browser window focus, not app-resumed-from-
    // background) — `visibilitychange` is the API mobile browsers actually
    // fire when the app comes back from a backgrounding system Activity, so
    // it's the primary signal here; focus/pageshow are kept as a safety net
    // for browsers where visibilitychange behaves differently.
    const recoverPendingSelection = () => {
      const input = pendingPickerRef.current;
      if (!input) return;

      let attempts = 0;
      const maxAttempts = 10;
      const poll = () => {
        attempts += 1;
        const file = input.files?.[0];
        if (file) {
          pendingPickerRef.current = null;
          if (!fileDataUrl) {
            processSelectedFile(file);
          }
          input.value = '';
          return;
        }
        if (attempts < maxAttempts) {
          setTimeout(poll, 250);
        } else {
          pendingPickerRef.current = null;
          // The browser genuinely never attached a file to the input after
          // the picker closed (not just a delay) — a known Chrome-on-Android
          // issue in installed/standalone PWAs. Surface it instead of
          // staying silent so the user has something actionable to retry.
          if (!fileDataUrl) {
            setFileError(
              'Если вы выбирали файл и ничего не произошло — галерея, скорее всего, не передала его приложению (известная особенность установленных на Android PWA). Попробуйте: 1) открыть MedVault не с иконки, а прямо в Chrome по ссылке, 2) выбрать файл через «Файлы» вместо «Галереи», или 3) использовать «Снимок с камеры».'
            );
          }
        }
      };
      setTimeout(poll, 200);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') recoverPendingSelection();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', recoverPendingSelection);
    window.addEventListener('pageshow', recoverPendingSelection);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', recoverPendingSelection);
      window.removeEventListener('pageshow', recoverPendingSelection);
    };
  }, [fileDataUrl]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  // Biomarker Row Operations
  const handleUpdateBiomarkerRow = (index: number, field: keyof ParsedBiomarkerRow, val: any) => {
    const updated = [...parsedBiomarkers];
    const item = { ...updated[index], [field]: val };

    if (field === 'value' || field === 'refMin' || field === 'refMax') {
      const v = Number(item.value);
      const min = Number(item.refMin);
      const max = Number(item.refMax);
      if (!isNaN(v) && !isNaN(min) && !isNaN(max)) {
        if (v < min || v > max) item.status = 'OUT_OF_RANGE';
        else if (v <= min * 1.05 || v >= max * 0.95) item.status = 'BORDERLINE';
        else item.status = 'NORMAL';
      }
    }
    updated[index] = item;
    setParsedBiomarkers(updated);
  };

  const handleAddBiomarkerRow = () => {
    setParsedBiomarkers([
      ...parsedBiomarkers,
      {
        name: 'Новый показатель',
        code: `CUSTOM_${Date.now()}`,
        value: 5.0,
        unit: 'ммоль/л',
        refMin: 3.5,
        refMax: 6.0,
        status: 'NORMAL',
      },
    ]);
  };

  const handleRemoveBiomarkerRow = (index: number) => {
    setParsedBiomarkers(parsedBiomarkers.filter((_, i) => i !== index));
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

      const ocrSummary =
        consultationSummary
          ? `Диагноз / Заключение: ${consultationSummary.primaryDiagnosis} (Код: ${consultationSummary.diagnosisCode || '—'})\nЖалобы/Исследование: ${consultationSummary.complaints || '—'}`
          : parsedBiomarkers.length > 0
          ? parsedBiomarkers.map((b) => `${b.name}: ${b.value} ${b.unit} [${b.refMin} - ${b.refMax}]`).join('\n')
          : undefined;

      const doc = await addDocument({
        title: documentTitle.trim() || 'Медицинский документ',
        category,
        documentDate: documentDate || new Date().toISOString().split('T')[0],
        filePath: fileDataUrl,
        fileType,
        fileSize,
        doctorOrClinic: doctorOrClinic.trim() || undefined,
        tags: parsedTags.length > 0 ? parsedTags : ['Документ'],
        diagnosisCode: diagnosisCode.trim() || undefined,
        summary: consultationSummary || undefined,
        notes: notes.trim() || undefined,
        ocrRawText: ocrSummary,
        isEncrypted: true,
      });

      // 1. Save extracted biomarkers into db.biomarkerReadings if LAB_RESULT
      if (category === 'LAB_RESULT' && parsedBiomarkers.length > 0) {
        const readingsToInsert = parsedBiomarkers.map((b) => ({
          biomarkerId: `bio-${b.code.toLowerCase().replace(/_/g, '-')}`,
          biomarkerCode: b.code,
          documentId: doc.id,
          value: Number(b.value),
          unit: b.unit,
          status: b.status,
          recordedDate: documentDate || new Date().toISOString().split('T')[0],
          notes: `Автоматически распознано из документа: ${doc.title}`,
        }));

        await addBiomarkerReadings(readingsToInsert);

        for (const b of parsedBiomarkers) {
          const exists = await db.biomarkers.where('code').equals(b.code).first();
          if (!exists) {
            await db.biomarkers.put({
              id: `bio-${b.code.toLowerCase().replace(/_/g, '-')}`,
              code: b.code,
              name: b.name,
              category: 'OTHER',
              unit: b.unit,
              refMin: Number(b.refMin),
              refMax: Number(b.refMax),
              description: `Лабораторный показатель: ${b.name}`,
            });
          }
        }
      }

      // 2. Automatically create upcoming appointments from doctor summary & prep checklist
      if (consultationSummary) {
        if (consultationSummary.prepChecklist && consultationSummary.prepChecklist.length > 0) {
          await addAppointment({
            doctorName: `Повторный прием: ${consultationSummary.doctorName || 'Врач-специалист'}`,
            specialty: consultationSummary.specialty || 'Консультация',
            clinicName: consultationSummary.clinic || 'Медицинский центр',
            appointmentDate: consultationSummary.followUpDate
              ? new Date(consultationSummary.followUpDate).toISOString()
              : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'SCHEDULED',
            reasonForVisit: consultationSummary.followUpTimeframe || 'Повторный осмотр с результатами обследований',
            followUpIntervalMonths: 3,
            reminderEnabled: true,
            linkedDocumentIds: [doc.id],
            checklist: consultationSummary.prepChecklist.map((task) => ({
              id: task.id,
              text: task.text,
              isCompleted: task.isCompleted,
              category: task.category === 'TEST_TO_TAKE'
                ? 'FASTING_OR_TEST'
                : task.category === 'CONSULTATION'
                ? 'QUESTION_FOR_DOCTOR'
                : task.category === 'DOCUMENT_TO_BRING'
                ? 'DOCUMENT_TO_BRING'
                : 'OTHER',
            })),
          });
        }

        // 3. Automatically track prescribed medications with dosage & frequency
        if (consultationSummary.prescribedTreatments && consultationSummary.prescribedTreatments.length > 0) {
          for (const treatment of consultationSummary.prescribedTreatments) {
            await upsertMedicationFromTreatment(
              treatment,
              consultationSummary.doctorName || doctorOrClinic.trim() || undefined,
              doc.id
            );
          }
        }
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
      onClick={(e) => {
        // Only close on a genuine click on the backdrop itself. Calling .click() on the
        // hidden file inputs below (to open the native file/camera picker) synchronously
        // dispatches a 'click' event that bubbles up the DOM — since those inputs sit
        // outside the inner card's stopPropagation boundary, that bubbled click used to
        // reach this handler and close the whole modal before the OS picker even
        // returned, silently discarding the pending upload every time.
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
    >
      <canvas ref={canvasRef} className="hidden" />

      {/* Direct Global Native File Inputs */}
      <input
        id="medvault-file-upload-input"
        type="file"
        ref={fileInputRef}
        accept="image/*,application/pdf"
        onChange={handleFileInputChange}
        className="hidden"
      />
      <input
        id="medvault-camera-native-input"
        type="file"
        ref={nativeCameraInputRef}
        accept="image/*"
        capture="environment"
        onChange={handleNativeCameraCapture}
        className="hidden"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 cursor-default"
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
                <InfoTooltip term={TOOLTIPS.OCR.term} explanation={TOOLTIPS.OCR.text} />
              </h3>
              <p className="text-xs text-slate-400">
                {fileDataUrl ? 'Проверьте классификацию и сохраните в архив' : 'Выберите файл, PDF или сделайте снимок'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowKeyConfig(!showKeyConfig)}
              className="p-2 rounded-xl text-slate-400 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Настройка Gemini API Key"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Настройка Gemini API Key (выпадающая плашка) */}
        {showKeyConfig && (
          <div className="p-4 bg-sky-50 dark:bg-sky-950/60 border-b border-sky-100 dark:border-sky-900/60 space-y-2 animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-900 dark:text-sky-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                <span>Google Gemini API Key (для мультимодального OCR)</span>
              </span>
              <span className="text-[10px] text-slate-400">Сохраняется локально</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="Введите Gemini API Key..."
                className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-xs font-mono focus:outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  try {
                    if (typeof window !== 'undefined') {
                      if (geminiApiKey) {
                        localStorage.setItem('gemini_api_key', geminiApiKey);
                        localStorage.setItem('medvault_gemini_api_key', geminiApiKey);
                      } else {
                        localStorage.removeItem('gemini_api_key');
                        localStorage.removeItem('medvault_gemini_api_key');
                      }
                    }
                    await db.securitySettings.update('default', { geminiApiKey });
                  } catch (e) {}
                  setShowKeyConfig(false);
                }}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-sm"
              >
                Сохранить
              </button>
            </div>
          </div>
        )}

        {/* Переключатель режимов (Загрузить файл / Камера) */}
        {!fileDataUrl && (
          <div className="p-3 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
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

            <button
              type="button"
              onClick={() => setActiveMode('camera')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeMode === 'camera'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Снимок с камеры</span>
            </button>
          </div>
        )}

        {/* Тело модального окна */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {fileError && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{fileError}</span>
            </div>
          )}
          {!fileDataUrl ? (
            activeMode === 'file' ? (
              /* РЕЖИМ 1: ЗАГРУЗКА ФАЙЛА / PDF (ГЛАВНЫЙ И НАДЁЖНЫЙ) */
              <div
                role="button"
                tabIndex={0}
                onClick={() => triggerFilePicker(fileInputRef.current)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') triggerFilePicker(fileInputRef.current);
                }}
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                className={`p-8 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center space-y-3 min-h-[220px] cursor-pointer select-none ${
                  isDragOver
                    ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/30 scale-[1.01]'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-sky-400 hover:bg-slate-100/70'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-inner pointer-events-none">
                  <Paperclip className="w-7 h-7" />
                </div>
                <div className="space-y-1 pointer-events-none">
                  <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    Нажмите для выбора файла или перетащите сюда
                  </p>
                  <p className="text-xs text-slate-400">
                    Поддерживаются PDF, JPG, PNG, WebP (до 25 МБ)
                  </p>
                </div>

                <div className="mt-2 px-6 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold shadow-md shadow-sky-500/25 active:scale-95 transition-all flex items-center gap-2 pointer-events-none">
                  <Upload className="w-4 h-4" />
                  <span>Выбрать на устройстве</span>
                </div>
              </div>
            ) : (
              /* РЕЖИМ 2: КАМЕРА */
              <div className="space-y-3">
                <div className="relative w-full max-w-xs mx-auto aspect-[210/297] rounded-3xl bg-slate-950 overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
                  />

                  {isCameraActive && (
                    <div className="absolute inset-4 pointer-events-none flex flex-col justify-between p-1">
                      {/* A4 corner markers */}
                      <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-sky-400 rounded-tl-lg" />
                      <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-sky-400 rounded-tr-lg" />
                      <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-sky-400 rounded-bl-lg" />
                      <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-sky-400 rounded-br-lg" />

                      <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider bg-slate-900/60 px-2 py-0.5 rounded-md self-center mt-2">
                        Бланк A4 / Заключение
                      </span>
                      <span className="text-[10px] text-white/80 text-center bg-slate-900/60 px-2 py-0.5 rounded-md self-center mb-2">
                        Совместите лист с рамкой
                      </span>
                    </div>
                  )}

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
                        onClick={() => triggerFilePicker(nativeCameraInputRef.current)}
                        className="inline-block px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold shadow active:scale-95 cursor-pointer"
                      >
                        Сделать фото телефоном
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleCamera}
                      className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                      title="Переключить камеру"
                    >
                      <SwitchCamera className="w-4 h-4" />
                      <span className="hidden sm:inline">Камера</span>
                    </button>

                    {torchSupported && (
                      <button
                        type="button"
                        onClick={toggleTorch}
                        className={`p-3 rounded-2xl transition-colors flex items-center justify-center cursor-pointer ${
                          torchOn
                            ? 'bg-amber-400 text-white hover:bg-amber-500'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                        title="Вспышка"
                      >
                        {torchOn ? <Flashlight className="w-4 h-4" /> : <FlashlightOff className="w-4 h-4" />}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={isCameraActive ? handleCapturePhoto : () => triggerFilePicker(nativeCameraInputRef.current)}
                    className="flex-1 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-lg shadow-sky-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-5 h-5" />
                    <span>Сделать снимок</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerFilePicker(nativeCameraInputRef.current)}
                    className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors text-xs font-bold cursor-pointer inline-flex items-center justify-center"
                    title="Нативная камера"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          ) : (
            /* ФОРМА ПОСЛЕ ВЫБОРА ФАЙЛА / СНИМКА (ЭТАП 1: КЛАССИФИКАЦИЯ + СОХРАНЕНИЕ) */
            <div className="space-y-5">
              {/* Превью файла и ИИ статус */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                {fileType === 'PDF' ? (
                  <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                ) : (
                  <img
                    src={fileDataUrl}
                    alt="Preview"
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-slate-800 dark:text-slate-200 truncate">
                    {fileName}
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {fileType} • {(fileSize / 1024).toFixed(0)} KB
                  </span>
                </div>

                {isParsing ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-300 font-bold text-xs animate-pulse">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Классификация...</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                    <Sparkles className="w-3 h-3" />
                    <span>{isAiPowered ? 'AI-распознано' : 'Классифицировано'}</span>
                  </span>
                )}
              </div>

              {/* Индикатор работы ИИ во время парсинга */}
              {isParsing && (
                <div className="p-4 rounded-3xl bg-gradient-to-r from-sky-500/10 via-teal-500/10 to-emerald-500/10 border border-sky-300/50 dark:border-sky-800/50 space-y-2 text-center animate-pulse">
                  <div className="flex items-center justify-center gap-2 text-sky-700 dark:text-sky-300 font-black text-xs">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>ИИ выполняет первичное распознавание и классификацию документа...</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Определение типа (ЭМГ / Заключение / Анализы), клиники и диагноза
                  </p>
                </div>
              )}

              {/* СТРУКТУРИРОВАННАЯ ВЫЖИМКА ВРАЧЕБНОГО ЗАКЛЮЧЕНИЯ / ЭМГ */}
              {consultationSummary && (
                <div className="p-4 rounded-3xl bg-gradient-to-br from-sky-50 to-teal-50 dark:from-sky-950/40 dark:to-teal-950/40 border border-sky-200 dark:border-sky-900/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      <h4 className="text-xs font-black uppercase tracking-wider text-sky-900 dark:text-sky-200">
                        Выжимка из заключения (סיכום הבדיקה)
                      </h4>
                    </div>
                    {consultationSummary.specialty && (
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-extrabold shadow-sm">
                        {consultationSummary.specialty}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">
                        Ключевой вывод / Диагноз (סיכום)
                      </span>
                      <p className="font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                        {consultationSummary.primaryDiagnosis}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">
                        Клиника / Медцентр
                      </span>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        {consultationSummary.clinic || doctorOrClinic || 'Медицинский центр'}
                      </p>
                    </div>
                  </div>

                  {consultationSummary.complaints && (
                    <div className="p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-sky-100 dark:border-sky-900/60 text-xs space-y-0.5">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">
                        Цель исследования / Симптомы
                      </span>
                      <p className="font-medium text-slate-700 dark:text-slate-300">
                        {consultationSummary.complaints}
                      </p>
                    </div>
                  )}

                  {/* Ранее пройденные процедуры */}
                  {consultationSummary.pastExaminations && consultationSummary.pastExaminations.length > 0 && (
                    <div className="p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-sky-100 dark:border-sky-900/60 text-xs space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">
                        Результаты исследования:
                      </span>
                      <div className="space-y-1">
                        {consultationSummary.pastExaminations.map((exam, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[11px] p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{exam.testName}</span>
                            <span className="text-emerald-700 dark:text-emerald-300 font-bold">{exam.result}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Назначенное лечение */}
                  {consultationSummary.prescribedTreatments && consultationSummary.prescribedTreatments.length > 0 && (
                    <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 space-y-1.5 text-xs">
                      <span className="text-[10px] font-black uppercase text-teal-600 dark:text-teal-400 flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        <span>Назначенные медикаменты:</span>
                      </span>
                      <div className="space-y-1">
                        {consultationSummary.prescribedTreatments.map((trt, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[11px] p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {trt.name} ({trt.dosage})
                            </span>
                            <span className="text-slate-500 font-medium">
                              {trt.frequency}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Поля параметров документа */}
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
                    placeholder="Например: Результаты ЭМГ: תוצאות בדיקת אלקטרומיוגרפיה"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-400 mb-1">
                      Категория документа
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                    >
                      <option value="DOCTOR_SUMMARY">Врачебное заключение / Консультация</option>
                      <option value="LAB_RESULT">Лабораторные анализы</option>
                      <option value="IMAGING">Инструментальная диагностика (ЭМГ, МРТ, КТ, УЗИ)</option>
                      <option value="PRESCRIPTION">Рецепты и назначения</option>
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
                      <span>Врач / Клиника / Медцентр</span>
                    </label>
                    <input
                      type="text"
                      value={doctorOrClinic}
                      onChange={(e) => setDoctorOrClinic(e.target.value)}
                      placeholder="מרכז רפואי בני ברק - מור (MOR)..."
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-400 mb-1 flex items-center gap-1">
                      <Tag className="w-3 h-3 text-slate-400" />
                      <span>Теги / Коды</span>
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="ЭМГ, MOR, Заключение..."
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* ТАБЛИЦА РАСПОЗНАННЫХ БИОМАРКЕРОВ (только для лабораторных анализов) */}
              {category === 'LAB_RESULT' && (
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-sky-500" />
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-100">
                        Распознанные показатели анализов ({parsedBiomarkers.length})
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddBiomarkerRow}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 hover:text-sky-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Добавить строку</span>
                    </button>
                  </div>

                  {parsedBiomarkers.length > 0 ? (
                    <div className="space-y-2">
                      {parsedBiomarkers.map((row, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex-1 min-w-0">
                            <input
                              type="text"
                              value={row.name}
                              onChange={(e) => handleUpdateBiomarkerRow(idx, 'name', e.target.value)}
                              className="font-bold text-xs bg-transparent border-b border-transparent hover:border-slate-300 focus:border-sky-500 focus:outline-none w-full text-slate-900 dark:text-slate-100"
                            />
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                step="any"
                                value={row.value}
                                onChange={(e) => handleUpdateBiomarkerRow(idx, 'value', e.target.value)}
                                className="w-16 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-black text-center focus:outline-none"
                              />
                              <input
                                type="text"
                                value={row.unit}
                                onChange={(e) => handleUpdateBiomarkerRow(idx, 'unit', e.target.value)}
                                className="w-14 px-1 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] text-center font-mono focus:outline-none"
                              />
                            </div>

                            <div className="flex items-center gap-1 text-[10px] text-slate-400">
                              <span>[</span>
                              <input
                                type="number"
                                step="any"
                                value={row.refMin}
                                onChange={(e) => handleUpdateBiomarkerRow(idx, 'refMin', e.target.value)}
                                className="w-12 px-1 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center focus:outline-none"
                              />
                              <span>-</span>
                              <input
                                type="number"
                                step="any"
                                value={row.refMax}
                                onChange={(e) => handleUpdateBiomarkerRow(idx, 'refMax', e.target.value)}
                                className="w-12 px-1 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center focus:outline-none"
                              />
                              <span>]</span>
                            </div>

                            {row.status === 'NORMAL' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                Норма
                              </span>
                            ) : row.status === 'BORDERLINE' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                Граница
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                                Вне нормы
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveBiomarkerRow(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center space-y-1">
                      <p className="text-xs text-slate-400">Показатели не найдены на бланке.</p>
                      <button
                        type="button"
                        onClick={handleAddBiomarkerRow}
                        className="text-xs font-bold text-sky-600 hover:text-sky-700"
                      >
                        + Добавить показатель вручную
                      </button>
                    </div>
                  )}
                </div>
              )}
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
                setParsedBiomarkers([]);
                setConsultationSummary(null);
                setDiagnosisCode('');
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
