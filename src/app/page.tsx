'use client';

import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, initializeMedVaultDb, deleteDocument, clearAllVaultData } from '@/lib/db';
import {
  MedicalDocument,
  DocumentCategory,
  BiomarkerDefinition,
  BiomarkerReading,
  Appointment,
  Medication,
  EmergencyProfile,
} from '@/types';
import { Header } from '@/components/layout/header';
import { BottomNav, ActiveTab } from '@/components/layout/bottom-nav';
import { HealthMetricsGrid } from '@/components/dashboard/health-metrics-grid';
import { BloodPressureChartCard } from '@/components/dashboard/blood-pressure-chart-card';
import { OxygenBarChartCard } from '@/components/dashboard/oxygen-bar-chart-card';
import { CarePulseNotificationsCard } from '@/components/dashboard/care-pulse-notifications-card';
import { DoctorContactCard } from '@/components/dashboard/doctor-contact-card';
import { UrgentCareCard } from '@/components/dashboard/urgent-care-card';
import { ConnectedDevicesCard } from '@/components/dashboard/connected-devices-card';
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
import { ConfirmModal } from '@/components/common/confirm-modal';
import { CloudSyncCard } from '@/components/backup/cloud-sync-card';
import {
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
  Heart,
  Stethoscope,
} from 'lucide-react';

export default function MedVaultHomePage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Vault Lock State
  const [isVaultLocked, setIsVaultLocked] = useState(false);
  const [pinInput, setPinInput] = useState('');

  // Modals state
  const [selectedDoc, setSelectedDoc] = useState<MedicalDocument | null>(null);
  const [editingDoc, setEditingDoc] = useState<MedicalDocument | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<MedicalDocument | null>(null);
  const [isHardResetModalOpen, setIsHardResetModalOpen] = useState(false);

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

  useEffect(() => {
    initializeMedVaultDb().then(() => setMounted(true));
  }, []);

  // Filtered documents
  const filteredDocuments = documents.filter((doc) => {
    const matchesCategory = selectedCategory === 'ALL' || doc.category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.doctorOrClinic && doc.doctorOrClinic.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (doc.ocrRawText && doc.ocrRawText.toLowerCase().includes(searchQuery.toLowerCase())) ||
      doc.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const categoryFilterOptions: { id: string; label: string }[] = [
    { id: 'ALL', label: 'Все документы' },
    { id: 'LAB_RESULT', label: 'Анализы' },
    { id: 'DOCTOR_SUMMARY', label: 'Заключения' },
    { id: 'PRESCRIPTION', label: 'Рецепты' },
    { id: 'IMAGING', label: 'МРТ / Снимки' },
  ];

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-3xl bg-sky-500 flex items-center justify-center shadow-xl animate-pulse">
            <Heart className="w-7 h-7 text-white fill-white" />
          </div>
          <p className="text-sm font-bold text-sky-200">Загрузка My Health...</p>
        </div>
      </div>
    );
  }

  // If user is not yet onboarded
  if (emergencyProfile && emergencyProfile.isOnboarded === false) {
    return (
      <OnboardingWizard
        onComplete={() => {
          // Profile will update via Dexie liveQuery
        }}
      />
    );
  }

  // If Vault is Locked
  if (isVaultLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-white">
        <div className="w-full max-w-sm p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-3xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-500/20">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black">Хранилище заблокировано</h2>
            <p className="text-xs text-slate-400">
              Введите PIN-код для доступа к медицинской карте
            </p>
          </div>
          <div className="space-y-3">
            <input
              type="password"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full text-center text-2xl tracking-widest py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={() => {
                if (pinInput.length >= 4 || pinInput === '') {
                  setIsVaultLocked(false);
                  setPinInput('');
                }
              }}
              className="w-full py-3.5 rounded-2xl bg-sky-500 text-white font-black text-sm hover:bg-sky-600 active:scale-95 transition-all cursor-pointer"
            >
              Разблокировать
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col safe-bottom">
      {/* Top Header matching reference iOS app */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenEmergency={() => setIsEmergencyModalOpen(true)}
        isVaultLocked={isVaultLocked}
        onToggleLock={() => setIsVaultLocked(!isVaultLocked)}
        ownerName={emergencyProfile?.fullName || 'Oxana Krupetsky'}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-2 pb-24 space-y-6">
        {/* ========================================================================= */}
        {/* TAB 1: DASHBOARD (Exact layout matching the reference mockup)             */}
        {/* ========================================================================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* 1. "My metrics" 8-Grid Tiles */}
            <HealthMetricsGrid
              onSelectMetric={(metricId) => {
                if (metricId === 'other-data') {
                  setActiveTab('documents');
                } else if (metricId === 'medication') {
                  setActiveTab('care');
                } else {
                  setActiveTab('biomarkers');
                }
              }}
            />

            {/* 2. Dual Clinical Visualizations: Wave Chart (Left) + Oxygen Bar Chart (Right) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <BloodPressureChartCard
                onOpenDetails={() => setActiveTab('biomarkers')}
              />
              <OxygenBarChartCard
                onOpenDetails={() => setActiveTab('biomarkers')}
              />
            </div>

            {/* 3. Notifications & Urgent Care / Doctor Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <CarePulseNotificationsCard />
                <DoctorContactCard
                  doctorName="Dr. McKinney"
                  specialty="Therapist • Семейный врач"
                  phone="+7 (999) 765-43-21"
                />
              </div>

              <div className="space-y-4">
                <UrgentCareCard
                  patientName={emergencyProfile?.fullName || 'Oxana Krupetsky'}
                  clinicName="Tiburon Medical Center"
                  address="1550 Tiburon Blvd, Tiburon, CA 94920"
                  phone="112"
                  onOpenEmergency={() => setIsEmergencyModalOpen(true)}
                />
                <ConnectedDevicesCard />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: MY HEALTH (Biomarkers, Lab Analytics & Sparklines)                  */}
        {/* ========================================================================= */}
        {activeTab === 'biomarkers' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
                  Лабораторные биомаркеры & Анализы
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Мониторинг ключевых показателей крови, референсные диапазоны и тренды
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

            {/* Biomarker Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {biomarkers.map((bio) => {
                const bioReadings = readings.filter((r) => r.biomarkerCode === bio.code);
                return (
                  <BiomarkerCard
                    key={bio.id}
                    biomarker={bio}
                    readings={bioReadings}
                    onClick={() => setSelectedBiomarker(bio)}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: CARE (Doctor Appointments, Medications & Checklists)               */}
        {/* ========================================================================= */}
        {activeTab === 'care' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header Card */}
            <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(14,165,233,0.05)] border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
                  Визиты к врачам & Препараты
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Расписание консультаций, чек-листы подготовки и приём добавок
                </p>
              </div>

              <DoctorContactCard />
            </div>

            {/* Medications Schedule */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2 px-1">
                <Pill className="w-4 h-4 text-sky-500" />
                <span>Текущие препараты и витамины (3 активных)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">Витамин D3</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">2000 ME</span>
                  </div>
                  <p className="text-[11px] text-slate-400">1 капсула утром во время еды</p>
                </div>

                <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">Магний Хелат</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">400 мг</span>
                  </div>
                  <p className="text-[11px] text-slate-400">2 капсулы вечером перед сном</p>
                </div>

                <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">Омега-3 ЭПК/ДГК</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">1000 мг</span>
                  </div>
                  <p className="text-[11px] text-slate-400">1 капсула в обед</p>
                </div>
              </div>
            </div>

            {/* Doctor Appointments */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2 px-1">
                <Calendar className="w-4 h-4 text-sky-500" />
                <span>Запланированные визиты к специалистам</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {appointments.map((apt) => (
                  <AppointmentCard key={apt.id} appointment={apt} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: BROWSE / DOCUMENTS (Medical Card & Google Drive Sync)               */}
        {/* ========================================================================= */}
        {activeTab === 'documents' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {categoryFilterOptions.map((opt) => {
                const isActive = selectedCategory === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedCategory(opt.id)}
                    className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25 scale-105'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Document Feed Grid */}
            {filteredDocuments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDocuments.map((doc) => (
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
                    Документов пока нет
                  </h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Ваше персональное хранилище готово. Загрузите результаты анализов, снимки или медицинские заключения.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-extrabold text-xs shadow-md shadow-sky-500/25 hover:bg-sky-600 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Загрузить первый документ</span>
                </button>
              </div>
            )}

            {/* Google Drive Cloud Backup Card */}
            <CloudSyncCard />

            {/* Danger Zone: Hard Reset DB */}
            <div className="p-6 rounded-[28px] bg-rose-50/60 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/60 shadow-sm flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="font-extrabold text-sm text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <span>Управление базой данных (Danger Zone)</span>
                </h4>
                <p className="text-xs text-rose-600/80 dark:text-rose-400">
                  Стереть все документы и историю биомаркеров из локальной IndexedDB
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsHardResetModalOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs shadow-md shadow-rose-500/20 active:scale-95 transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Очистить</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom 4-Tab Navigation matching reference app */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenUpload={() => setIsUploadModalOpen(true)}
      />

      {/* Modals */}
      {selectedDoc && (
        <DocumentModal
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onEdit={(docToEdit) => setEditingDoc(docToEdit)}
          onDelete={(docToDelete) => setDeletingDoc(docToDelete)}
        />
      )}

      {editingDoc && (
        <EditDocumentModal
          document={editingDoc}
          onClose={() => setEditingDoc(null)}
        />
      )}

      {/* Delete Document Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingDoc}
        title="Удалить медицинский документ?"
        message={`Вы действительно хотите удалить "${deletingDoc?.title}"? Файл и связанные распознанные биомаркеры будут безвозвратно удалены из защищенного хранилища.`}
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

      {/* Hard Reset Confirmation Modal */}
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

      {selectedBiomarker && (
        <BiomarkerDetailModal
          biomarker={selectedBiomarker}
          readings={readings.filter((r) => r.biomarkerCode === selectedBiomarker.code)}
          onClose={() => setSelectedBiomarker(null)}
        />
      )}

      {isEmergencyModalOpen && (
        <EmergencyModal
          profile={emergencyProfile}
          onClose={() => setIsEmergencyModalOpen(false)}
          onEdit={() => setIsEditProfileModalOpen(true)}
        />
      )}

      {isEditProfileModalOpen && (
        <EditProfileModal
          profile={emergencyProfile}
          onClose={() => setIsEditProfileModalOpen(false)}
        />
      )}

      {isUploadModalOpen && (
        <UploadDocumentModal
          onClose={() => setIsUploadModalOpen(false)}
          onUploadComplete={() => {}}
        />
      )}
    </div>
  );
}
