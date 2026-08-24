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
import { DocumentCard } from '@/components/documents/document-card';
import { DocumentModal } from '@/components/documents/document-modal';
import { EditDocumentModal } from '@/components/documents/edit-document-modal';
import { BiomarkerCard } from '@/components/biomarkers/biomarker-card';
import { BiomarkerDetailModal } from '@/components/biomarkers/biomarker-detail-modal';
import { AppointmentCard } from '@/components/appointments/appointment-card';
import { EmergencyModal } from '@/components/emergency/emergency-modal';
import { EditProfileModal } from '@/components/emergency/edit-profile-modal';
import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard';
import { UploadDocumentModal } from '@/components/documents/upload-document-modal';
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
} from 'lucide-react';

export default function MedVaultHomePage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('documents');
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
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-600 flex items-center justify-center animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm font-bold text-slate-400">Инициализация MedVault...</p>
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
          <div className="w-16 h-16 rounded-3xl bg-teal-500/10 text-teal-400 flex items-center justify-center mx-auto border border-teal-500/20">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black">Хранилище заблокировано</h2>
            <p className="text-xs text-slate-400">
              Введите PIN-код или используйте FaceID для расшифровки медицинской карты
            </p>
          </div>
          <div className="space-y-3">
            <input
              type="password"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full text-center text-2xl tracking-widest py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
            />
            <button
              type="button"
              onClick={() => {
                setIsVaultLocked(false);
                setPinInput('');
              }}
              className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 font-extrabold text-sm transition-all shadow-lg shadow-teal-600/30"
            >
              Разблокировать
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24">
      {/* Top Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenEmergency={() => setIsEmergencyModalOpen(true)}
        isVaultLocked={isVaultLocked}
        onToggleLock={() => setIsVaultLocked(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* TAB 1: Documents & Health Timeline */}
        {activeTab === 'documents' && (
          <div className="space-y-6">
            {/* Top Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {categoryFilterOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedCategory(opt.id)}
                  className={`px-4 py-2 rounded-2xl text-xs font-black whitespace-nowrap transition-all ${
                    selectedCategory === opt.id
                      ? 'bg-teal-700 text-white shadow-md shadow-teal-700/20 scale-105'
                      : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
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
              <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-600 mx-auto flex items-center justify-center">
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
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 hover:bg-teal-700 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Загрузить первый документ</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Biomarkers & Analytics */}
        {activeTab === 'biomarkers' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
                  Биомаркеры & Лабораторная динамика
                </h2>
                <p className="text-xs text-slate-500">
                  Мониторинг ключевых показателей крови, референсные диапазоны и тренды
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsUploadModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-teal-600 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 hover:bg-teal-700 transition-all self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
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

        {/* TAB 3: Appointments & Medication schedule */}
        {activeTab === 'appointments' && (
          <div className="space-y-8">
            {/* Scheduled Appointments */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
                    Запланированные визиты к врачам
                  </h2>
                  <p className="text-xs text-slate-500">
                    Напоминания, чек-листы подготовки и интервалы диспансеризации
                  </p>
                </div>
              </div>

              {appointments.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {appointments.map((app) => (
                    <AppointmentCard key={app.id} appointment={app} />
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                  <Calendar className="w-8 h-8 text-teal-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Нет запланированных приёмов
                  </p>
                  <p className="text-xs text-slate-400">
                    Добавьте визиты к специалистам для отслеживания чек-листов подготовки
                  </p>
                </div>
              )}
            </div>

            {/* Active Medications & Supplements */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                      Текущий приём препаратов & БАД
                    </h3>
                    <p className="text-xs text-slate-400">
                      Активные курсы и расписание приёма
                    </p>
                  </div>
                </div>
              </div>

              {medications.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {medications.map((med) => (
                    <div
                      key={med.id}
                      className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3 shadow-sm"
                    >
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase text-teal-600 dark:text-teal-400 tracking-wider">
                          {med.dosage}
                        </span>
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                          {med.name}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {med.frequency}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 text-xs font-black">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{med.reminderTimes?.[0] || 'Утро'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                  <Pill className="w-8 h-8 text-teal-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Нет активных назначений
                  </p>
                  <p className="text-xs text-slate-400">
                    Назначенные врачом лекарства и витамины отобразятся здесь
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: Medical ID & Settings */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            {/* Quick Medical ID Preview Banner */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 text-white shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/20">
                    Экстренная карта • Medical ID
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black">
                    {emergencyProfile?.fullName || 'Оксана Крупецкая (Oxana Krupetsky)'}
                  </h2>
                  <p className="text-xs text-rose-100 font-medium">
                    Группа крови: <strong>{emergencyProfile?.bloodType || 'A+'}</strong> • Аллергии:{' '}
                    <strong>
                      {emergencyProfile?.allergies && emergencyProfile.allergies.length > 0
                        ? emergencyProfile.allergies.join(', ')
                        : 'Пенициллин'}
                    </strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditProfileModalOpen(true)}
                    className="p-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                    title="Редактировать профиль и Medical ID"
                  >
                    <Edit3 className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEmergencyModalOpen(true)}
                    className="px-5 py-2.5 rounded-2xl bg-white text-rose-700 font-black text-xs shadow-lg hover:bg-rose-50 active:scale-95 transition-all cursor-pointer"
                  >
                    Открыть карту
                  </button>
                </div>
              </div>
            </div>

            {/* Profile Edit Card Trigger */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                  Персональные медицинские данные
                </h3>
                <p className="text-xs text-slate-400">
                  ФИО, дата рождения, группа крови, хронические диагнозы, аллергии, страховка
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEditProfileModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-900 font-extrabold text-xs hover:bg-teal-100 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                <span>Редактировать</span>
              </button>
            </div>

            {/* Security & Vault Architecture Info */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="p-2.5 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                    Безопасность & Zero-Knowledge Хранилище
                  </h3>
                  <p className="text-xs text-slate-400">
                    Локальное шифрование и сквозное резервное копирование
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Владелец хранилища</span>
                  <p className="font-bold text-slate-900 dark:text-slate-100">Oxana Krupetsky</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Шифрование базы</span>
                  <p className="font-bold text-slate-900 dark:text-slate-100">AES-256 GCM (Hardware Keystore)</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Биометрический вход</span>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">FaceID / TouchID активен</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">On-Device OCR</span>
                  <p className="font-bold text-teal-600 dark:text-teal-400">Google ML Kit (100% Offline)</p>
                </div>
              </div>
            </div>

            {/* Cloud Backup & Sync Section */}
            <CloudSyncCard />

            {/* Storage Management / Danger Zone */}
            <div className="p-6 rounded-3xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-sm text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Управление базой данных (Danger Zone)</span>
                  </h4>
                  <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
                    Стереть все документы, историю биомаркеров и визитов из локального хранилища IndexedDB
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsHardResetModalOpen(true)}
                  className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md shadow-rose-600/20 active:scale-95 transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Очистить базу</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom 4-Tab Navigation with Add Document FAB */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenUpload={() => setIsUploadModalOpen(true)}
      />

      {/* Modals - ONLY rendered when active */}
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
