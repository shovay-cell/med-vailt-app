'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, initializeMedVaultDb, deleteDocument, clearAllVaultData, updateMedication, deleteMedication } from '@/lib/db';
import {
  MedicalDocument,
  DocumentCategory,
  BiomarkerDefinition,
  BiomarkerReading,
  Appointment,
  Medication,
  EmergencyProfile,
  SecuritySettings,
} from '@/types';
import { Header } from '@/components/layout/header';
import { BottomNav, ActiveTab } from '@/components/layout/bottom-nav';
import { UpcomingVisitsWidget } from '@/components/appointments/upcoming-visits-widget';
import { AddAppointmentModal } from '@/components/appointments/add-appointment-modal';
import { DocumentCard } from '@/components/documents/document-card';
import { DocumentModal } from '@/components/documents/document-modal';
import { EditDocumentModal } from '@/components/documents/edit-document-modal';
import { UploadDocumentModal } from '@/components/documents/upload-document-modal';
import { BiomarkerCard } from '@/components/biomarkers/biomarker-card';
import { BiomarkerDetailModal } from '@/components/biomarkers/biomarker-detail-modal';
import { AppointmentCard } from '@/components/appointments/appointment-card';
import { EmergencyModal } from '@/components/emergency/emergency-modal';
import { EditProfileModal } from '@/components/emergency/edit-profile-modal';
import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard';
import { AppTour } from '@/components/onboarding/app-tour';
import { ConfirmModal } from '@/components/common/confirm-modal';
import { CloudSyncCard } from '@/components/backup/cloud-sync-card';
import { PinLockScreen } from '@/components/security/pin-lock-screen';
import { ManagePinModal } from '@/components/security/manage-pin-modal';
import { CorrelationInsightsCard } from '@/components/biomarkers/correlation-insights-card';
import { VisitPrepTrackerWidget } from '@/components/appointments/visit-prep-tracker-widget';
import { MedicationCard } from '@/components/care/medication-card';
import { AddMedicationModal } from '@/components/care/add-medication-modal';
import { useMedicationReminders } from '@/hooks/useMedicationReminders';
import { InfoTooltip, TOOLTIPS } from '@/components/common/info-tooltip';
import {
  FolderArchive,
  FileText,
  Activity,
  Calendar,
  Shield,
  Plus,
  Lock,
  Unlock,
  KeyRound,
  Filter,
  CheckCircle2,
  Clock,
  Pill,
  HeartPulse,
  Share2,
  FileDown,
  Sparkles,
  Edit3,
  Trash2,
  AlertTriangle,
  RotateCcw,
  ArrowUpDown,
  Camera,
  Upload,
  UserCheck,
  User,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';

type SortOption = 'date_desc' | 'date_asc' | 'title_asc' | 'title_desc';

export default function MedVaultHomePage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('documents');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');

  // Vault Lock State
  const [isVaultLocked, setIsVaultLocked] = useState(false);
  const initialLockCheckRef = useRef(false);

  // Modals state
  const [selectedDoc, setSelectedDoc] = useState<MedicalDocument | null>(null);
  const [editingDoc, setEditingDoc] = useState<MedicalDocument | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<MedicalDocument | null>(null);
  const [isHardResetModalOpen, setIsHardResetModalOpen] = useState(false);
  const [isAddAppointmentModalOpen, setIsAddAppointmentModalOpen] = useState(false);
  const [isManagePinModalOpen, setIsManagePinModalOpen] = useState(false);
  const [isAddMedicationModalOpen, setIsAddMedicationModalOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [deletingMedication, setDeletingMedication] = useState<Medication | null>(null);

  const [selectedBiomarker, setSelectedBiomarker] = useState<BiomarkerDefinition | null>(null);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Live Queries from Local Dexie DB
  const documents = useLiveQuery(() => db.documents.toArray(), []) || [];
  const biomarkers = useLiveQuery(() => db.biomarkers.toArray(), []) || [];
  const readings = useLiveQuery(() => db.biomarkerReadings.toArray(), []) || [];
  const appointments = useLiveQuery(() => db.appointments.toArray(), []) || [];
  const medications = useLiveQuery(() => db.medications.toArray(), []) || [];
  const emergencyProfile = useLiveQuery(() => db.emergencyProfile.get('emergency-owner'), []) || null;
  const securitySettings = useLiveQuery(() => db.securitySettings.get('default'), []) || null;

  useMedicationReminders(medications);

  useEffect(() => {
    initializeMedVaultDb().then(() => setMounted(true));
  }, []);

  // Cold-start lock check: every fresh app launch (tab reopened, PWA relaunched
  // after being fully removed from memory) mounts this component from scratch,
  // so if a PIN is configured the vault must start locked rather than defaulting
  // to open — this must fire exactly once per mount, not every time
  // securitySettings changes (e.g. right after the user just sets a PIN).
  useEffect(() => {
    if (mounted && securitySettings && !initialLockCheckRef.current) {
      initialLockCheckRef.current = true;
      setIsVaultLocked(!!(securitySettings.pinEnabled && securitySettings.pinCode));
    }
  }, [mounted, securitySettings]);

  // Filtered and Sorted Documents
  const filteredAndSortedDocuments = documents
    .filter((doc) => {
      const matchesCategory = selectedCategory === 'ALL' || doc.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (doc.doctorOrClinic && doc.doctorOrClinic.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (doc.ocrRawText && doc.ocrRawText.toLowerCase().includes(searchQuery.toLowerCase())) ||
        doc.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'date_desc') {
        return new Date(b.documentDate).getTime() - new Date(a.documentDate).getTime();
      }
      if (sortBy === 'date_asc') {
        return new Date(a.documentDate).getTime() - new Date(b.documentDate).getTime();
      }
      if (sortBy === 'title_asc') {
        return a.title.localeCompare(b.title, 'ru');
      }
      if (sortBy === 'title_desc') {
        return b.title.localeCompare(a.title, 'ru');
      }
      return 0;
    });

  const categoryFilterOptions: { id: string; label: string }[] = [
    { id: 'ALL', label: 'Все документы' },
    { id: 'LAB_RESULT', label: 'Анализы' },
    { id: 'DOCTOR_SUMMARY', label: 'Заключения' },
    { id: 'PRESCRIPTION', label: 'Рецепты' },
    { id: 'IMAGING', label: 'МРТ / Снимки' },
    { id: 'VACCINE', label: 'Вакцинация' },
  ];

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-3xl bg-sky-500 flex items-center justify-center shadow-xl animate-pulse">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <p className="text-sm font-bold text-sky-200">Инициализация архива MedVault...</p>
        </div>
      </div>
    );
  }

  // 1. МАСТЕР ПЕРВОГО ЗАПУСКА: Если профиль еще не заполнен
  if (!emergencyProfile || emergencyProfile.isOnboarded === false) {
    return (
      <OnboardingWizard
        onComplete={() => {
          // Profile updates reactively via Dexie liveQuery
        }}
      />
    );
  }

  // 2. ЭКРАН БЛОКИРОВКИ PIN-КОДОМ
  if (isVaultLocked) {
    return (
      <PinLockScreen
        onUnlock={() => setIsVaultLocked(false)}
        correctPin={securitySettings?.pinCode || ''}
      />
    );
  }

  // 3. КОРОТКИЙ ТУР ПО ПРИЛОЖЕНИЮ (один раз, сразу после настройки безопасности)
  if (securitySettings && !securitySettings.hasSeenAppTour) {
    return <AppTour onComplete={() => {}} />;
  }

  return (
    <div className="min-h-screen flex flex-col safe-bottom">
      {/* Шапка архива */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenEmergency={() => setIsEmergencyModalOpen(true)}
        isVaultLocked={isVaultLocked}
        onToggleLock={() => setIsVaultLocked(!isVaultLocked)}
        ownerName={emergencyProfile?.fullName || 'Владелец карты'}
      />

      {/* Основной контент */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-2 pb-24 space-y-6">
        {/* ========================================================================= */}
        {/* ВКЛАДКА 1: АРХИВ ДОКУМЕНТОВ (ГЛАВНЫЙ ЭКРАН)                              */}
        {/* ========================================================================= */}
        {activeTab === 'documents' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* 1. Компактный блок предстоящих визитов */}
            <UpcomingVisitsWidget
              appointments={appointments}
              onOpenAddModal={() => setIsAddAppointmentModalOpen(true)}
            />

            {/* 2. План действий и подготовка к визитам (интерактивный чек-лист) */}
            <VisitPrepTrackerWidget
              appointments={appointments}
              onOpenUpload={() => setIsUploadModalOpen(true)}
              onOpenAddAppointment={() => setIsAddAppointmentModalOpen(true)}
            />

            {/* 3. Сводный клинический анализ & корреляции (если есть анализы) */}
            <CorrelationInsightsCard
              readings={readings}
              biomarkers={biomarkers}
              onOpenUpload={() => setIsUploadModalOpen(true)}
            />

            {/* 3. Центральная панель управления архивом */}
            <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800 space-y-4">
              {/* Верхняя строка: Заголовок и Главная кнопка Добавить */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
                      <FolderArchive className="w-6 h-6 text-sky-500" />
                      <span>Архив медицинских документов</span>
                    </h2>
                    <InfoTooltip term={TOOLTIPS.PWA.term} explanation={TOOLTIPS.PWA.text} />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Всего документов: <span className="font-bold text-slate-700 dark:text-slate-200">{documents.length}</span> • Локальное хранилище
                  </p>
                </div>

                {/* Крупная яркая кнопка Добавить документ */}
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-400 hover:opacity-95 active:scale-95 text-white font-black text-sm shadow-xl shadow-sky-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-5 h-5 stroke-[3]" />
                  <span>Добавить документ</span>
                </button>
              </div>

              {/* Фильтры категорий и Сортировка */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                {/* Категории */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                  {categoryFilterOptions.map((opt) => {
                    const isActive = selectedCategory === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedCategory(opt.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                          isActive
                            ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25 scale-105'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Сортировка */}
                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value="date_desc">Сначала новые</option>
                    <option value="date_asc">Сначала старые</option>
                    <option value="title_asc">По названию (А-Я)</option>
                    <option value="title_desc">По названию (Я-А)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Список / Сетка документов */}
            {filteredAndSortedDocuments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAndSortedDocuments.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    onClick={() => setSelectedDoc(doc)}
                    onEdit={(docToEdit) => setEditingDoc(docToEdit)}
                    onDelete={(docToDelete) => setDeletingDoc(docToDelete)}
                  />
                ))}
              </div>
            ) : (
              <div className="p-12 rounded-[32px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center space-y-4 shadow-[0_8px_30px_rgba(14,165,233,0.04)]">
                <div className="w-16 h-16 rounded-3xl bg-sky-50 dark:bg-sky-950 text-sky-500 mx-auto flex items-center justify-center">
                  <FileText className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                    {searchQuery || selectedCategory !== 'ALL'
                      ? 'Документы по запросу не найдены'
                      : 'В архиве пока нет документов'}
                  </h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    {searchQuery || selectedCategory !== 'ALL'
                      ? 'Попробуйте изменить параметры поиска или сбросить фильтр.'
                      : 'Сделайте четкий снимок бланка камерой или прикрепите PDF-файл выписки.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Добавить первый документ</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* ВКЛАДКА 2: АНАЛИЗЫ & БИОМАРКЕРЫ (ДИНАМИЧЕСКИЕ ДАННЫЕ)                     */}
        {/* ========================================================================= */}
        {activeTab === 'biomarkers' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
                  <Activity className="w-6 h-6 text-sky-500" />
                  <span>Биомаркеры & Динамика анализов</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Мониторинг показателей крови, коридоры нормы и лабораторные тренды
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsUploadModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Загрузить анализ</span>
              </button>
            </div>

            {/* Проверка наличия сохраненных анализов */}
            {readings.length > 0 ? (
              <div className="space-y-6">
                <CorrelationInsightsCard
                  readings={readings}
                  biomarkers={biomarkers}
                  onOpenUpload={() => setIsUploadModalOpen(true)}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {biomarkers
                    .map((bio) => ({ bio, bioReadings: readings.filter((r) => r.biomarkerCode === bio.code) }))
                    .filter(({ bioReadings }) => bioReadings.length > 0)
                    .map(({ bio, bioReadings }) => (
                      <BiomarkerCard
                        key={bio.id}
                        biomarker={bio}
                        readings={bioReadings}
                        onClick={() => setSelectedBiomarker(bio)}
                      />
                    ))}
                </div>
              </div>
            ) : (
              /* Пустое состояние (Empty State) по ТЗ */
              <div className="space-y-6">
                <div className="p-10 rounded-[32px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center space-y-4 shadow-[0_8px_30px_rgba(14,165,233,0.04)]">
                  <div className="w-16 h-16 rounded-3xl bg-sky-50 dark:bg-sky-950 text-sky-500 mx-auto flex items-center justify-center">
                    <Activity className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                      Анализы пока не добавлены
                    </h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Загрузите первый бланк с результатами анализов (кровь, гормоны, витамины), чтобы автоматически отслеживать показатели и динамику здоровья.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Загрузить первый анализ</span>
                  </button>
                </div>

                {/* Справочный каталог отслеживаемых биомаркеров с пояснениями на русском */}
                <div className="space-y-3">
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 px-1 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-sky-500" />
                    <span>Каталог отслеживаемых показателей лаборатории</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {biomarkers.map((bio) => (
                      <BiomarkerCard
                        key={bio.id}
                        biomarker={bio}
                        readings={[]}
                        onClick={() => setSelectedBiomarker(bio)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* ВКЛАДКА 3: ВИЗИТЫ К ВРАЧАМ & ПРЕПАРАТЫ                                   */}
        {/* ========================================================================= */}
        {activeTab === 'care' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-sky-500" />
                  <span>Визиты к врачам & Препараты</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Расписание консультаций, чек-листы подготовки и схема приёма препаратов
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddAppointmentModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Запланировать визит</span>
              </button>
            </div>

            {/* Запланированные визиты */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2 px-1">
                <Calendar className="w-4 h-4 text-sky-500" />
                <span>Запланированные визиты и процедуры</span>
              </h3>

              {appointments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {appointments.map((apt) => (
                    <AppointmentCard key={apt.id} appointment={apt} />
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center space-y-2">
                  <p className="text-xs text-slate-400">Нет запланированных консультаций.</p>
                  <button
                    type="button"
                    onClick={() => setIsAddAppointmentModalOpen(true)}
                    className="text-xs font-extrabold text-sky-600 hover:text-sky-700"
                  >
                    + Запланировать первый визит
                  </button>
                </div>
              )}
            </div>

            {/* Препараты */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between gap-2 px-1">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Pill className="w-4 h-4 text-sky-500" />
                  <span>Текущие препараты и витамины</span>
                  <InfoTooltip
                    term="Как это работает"
                    explanation="Дозировка и частота приёма распознаются автоматически ИИ из загруженных рецептов и заключений врачей. Также можно добавить препарат вручную."
                  />
                </h3>

                <button
                  type="button"
                  onClick={() => setIsAddMedicationModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 hover:text-sky-700 cursor-pointer flex-shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить</span>
                </button>
              </div>

              {medications.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[...medications]
                    .sort((a, b) => Number(b.isActive) - Number(a.isActive))
                    .map((med) => (
                      <MedicationCard
                        key={med.id}
                        medication={med}
                        onToggleActive={(m) =>
                          updateMedication(m.id, {
                            isActive: !m.isActive,
                            endDate: !m.isActive ? undefined : new Date().toISOString().split('T')[0],
                          })
                        }
                        onDelete={(m) => setDeletingMedication(m)}
                        onEdit={(m) => setEditingMedication(m)}
                      />
                    ))}
                </div>
              ) : (
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center space-y-2">
                  <p className="text-xs text-slate-400">
                    Препараты пока не добавлены. Загрузите рецепт или заключение врача — ИИ распознает назначения автоматически.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsAddMedicationModalOpen(true)}
                    className="text-xs font-extrabold text-sky-600 hover:text-sky-700"
                  >
                    + Добавить препарат вручную
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* ВКЛАДКА 4: ПРОФИЛЬ, БЕЗОПАСНОСТЬ & НАСТРОЙКИ                             */}
        {/* ========================================================================= */}
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* 1. Карточка владельца карты */}
            <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-400 to-teal-400 p-0.5 shadow-md flex-shrink-0">
                  <div className="w-full h-full rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-center text-lg font-black text-sky-700 dark:text-sky-300">
                    {emergencyProfile?.fullName ? emergencyProfile.fullName.slice(0, 2).toUpperCase() : <User className="w-6 h-6" />}
                  </div>
                </div>

                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                    {emergencyProfile?.fullName || 'Владелец карты'}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 flex-wrap">
                    <span className="font-bold text-sky-600 dark:text-sky-400">
                      Группа крови: {emergencyProfile?.bloodType || 'Не указано'}
                    </span>
                    <span>•</span>
                    <span>
                      Аллергии: {emergencyProfile?.allergies && emergencyProfile.allergies.length > 0 ? emergencyProfile.allergies.join(', ') : 'Не указаны'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditProfileModalOpen(true)}
                className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer flex-shrink-0"
              >
                Редактировать
              </button>
            </div>

            {/* 2. Блок управления PIN-кодом и безопасностью */}
            <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
                  <KeyRound className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <span>Защита доступа (PIN-код)</span>
                    <InfoTooltip term={TOOLTIPS.AES_256.term} explanation={TOOLTIPS.AES_256.text} />
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {securitySettings?.pinEnabled && securitySettings.pinCode
                      ? 'Вход по 4-значному PIN-коду включен'
                      : 'Защита PIN-кодом отключена'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsManagePinModalOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{securitySettings?.pinEnabled ? 'Изменить PIN-код' : 'Установить PIN'}</span>
              </button>
            </div>

            {/* 3. Google Drive Бэкап */}
            <CloudSyncCard />

            {/* 4. Отказ от ответственности: тестовое приложение */}
            <div className="p-5 rounded-[28px] bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 shadow-sm space-y-1.5">
              <h4 className="font-extrabold text-sm text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Тестовое приложение — отказ от ответственности</span>
              </h4>
              <p className="text-xs text-amber-800/80 dark:text-amber-300/80 leading-relaxed">
                MedVault — учебный/тестовый проект, а не сертифицированный медицинский продукт и не замена
                консультации врача. Распознавание документов и показателей выполняется ИИ и может содержать ошибки —
                всегда сверяйте данные с оригиналом. Разработчик не несёт ответственности за точность распознавания,
                сохранность данных или медицинские решения, принятые на основе информации из приложения.
              </p>
            </div>

            {/* 5. Опасная зона: Сброс базы данных */}
            <div className="p-6 rounded-[28px] bg-rose-50/60 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/60 shadow-sm flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="font-extrabold text-sm text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <span>Управление базой данных (Danger Zone)</span>
                </h4>
                <p className="text-xs text-rose-600/80 dark:text-rose-400">
                  Стереть все документы, профиль и историю анализов из локальной IndexedDB
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsHardResetModalOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs shadow-md shadow-rose-500/20 active:scale-95 transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Очистить базу</span>
              </button>
            </div>

            {/* 5. Копирайт и авторство */}
            <div className="text-center pt-2 pb-1 space-y-0.5">
              <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-600">
                MedVault • Разработано Stas Krupetsky
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-600">
                © {new Date().getFullYear()} Все права защищены •{' '}
                <a
                  href="mailto:shovay@gmail.com"
                  className="underline decoration-dotted hover:text-sky-500 dark:hover:text-sky-400 transition-colors"
                >
                  shovay@gmail.com
                </a>
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Нижняя 4-вкладочная навигация с центральной кнопкой */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenUpload={() => setIsUploadModalOpen(true)}
      />

      {/* ========================================================================= */}
      {/* МОДАЛЬНЫЕ ОКНА                                                            */}
      {/* ========================================================================= */}

      {/* Полноэкранный просмотр документа */}
      {selectedDoc && (
        <DocumentModal
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onEdit={(docToEdit) => setEditingDoc(docToEdit)}
          onDelete={(docToDelete) => setDeletingDoc(docToDelete)}
        />
      )}

      {/* Редактирование документа */}
      {editingDoc && (
        <EditDocumentModal
          document={editingDoc}
          onClose={() => setEditingDoc(null)}
        />
      )}

      {/* Удаление документа (Подтверждение) */}
      <ConfirmModal
        isOpen={!!deletingDoc}
        title="Удалить медицинский документ?"
        message={`Вы действительно хотите удалить "${deletingDoc?.title}"? Файл и связанные анализы будут безвозвратно удалены из защищенного архива.`}
        confirmLabel="Удалить документ"
        onConfirm={async () => {
          if (deletingDoc) {
            await deleteDocument(deletingDoc.id);
            if (selectedDoc?.id === deletingDoc.id) {
              setSelectedDoc(null);
            }
            setDeletingDoc(null);
          }
        }}
        onClose={() => setDeletingDoc(null)}
      />

      {/* Очистка базы данных (Hard Reset) */}
      <ConfirmModal
        isOpen={isHardResetModalOpen}
        title="Очистить все данные базы (Hard Reset)?"
        message="Все сохраненные документы, анализы, биомаркеры, записи к врачам и назначения будут полностью стерты из локального хранилища IndexedDB. Это действие необратимо."
        confirmLabel="Стереть все данные"
        onConfirm={async () => {
          await clearAllVaultData();
          setSelectedDoc(null);
          setEditingDoc(null);
          setDeletingDoc(null);
          setSelectedBiomarker(null);
          setIsHardResetModalOpen(false);
        }}
        onClose={() => setIsHardResetModalOpen(false)}
      />

      {/* Детальный просмотр биомаркера */}
      {selectedBiomarker && (
        <BiomarkerDetailModal
          biomarker={selectedBiomarker}
          readings={readings.filter((r) => r.biomarkerCode === selectedBiomarker.code)}
          onClose={() => setSelectedBiomarker(null)}
        />
      )}

      {/* Добавление визита к врачу */}
      {isAddAppointmentModalOpen && (
        <AddAppointmentModal
          onClose={() => setIsAddAppointmentModalOpen(false)}
          onAdded={() => {}}
        />
      )}

      {/* Добавление / редактирование препарата */}
      {(isAddMedicationModalOpen || editingMedication) && (
        <AddMedicationModal
          medication={editingMedication}
          onClose={() => {
            setIsAddMedicationModalOpen(false);
            setEditingMedication(null);
          }}
          onAdded={() => {}}
        />
      )}

      {/* Удаление препарата (Подтверждение) */}
      <ConfirmModal
        isOpen={!!deletingMedication}
        title="Удалить препарат?"
        message={`Вы действительно хотите удалить "${deletingMedication?.name}" из списка препаратов?`}
        confirmLabel="Удалить препарат"
        onConfirm={async () => {
          if (deletingMedication) {
            await deleteMedication(deletingMedication.id);
            setDeletingMedication(null);
          }
        }}
        onClose={() => setDeletingMedication(null)}
      />

      {/* Управление PIN-кодом */}
      {isManagePinModalOpen && (
        <ManagePinModal
          securitySettings={securitySettings}
          onClose={() => setIsManagePinModalOpen(false)}
        />
      )}

      {/* Экстренная карта Medical ID */}
      {isEmergencyModalOpen && (
        <EmergencyModal
          profile={emergencyProfile}
          onClose={() => setIsEmergencyModalOpen(false)}
          onEdit={() => setIsEditProfileModalOpen(true)}
        />
      )}

      {/* Редактирование профиля */}
      {isEditProfileModalOpen && (
        <EditProfileModal
          profile={emergencyProfile}
          onClose={() => setIsEditProfileModalOpen(false)}
        />
      )}

      {/* Добавление документа (Камера + Загрузка) */}
      {isUploadModalOpen && (
        <UploadDocumentModal
          onClose={() => setIsUploadModalOpen(false)}
          onUploadComplete={() => {}}
        />
      )}
    </div>
  );
}
