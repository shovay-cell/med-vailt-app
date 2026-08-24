'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  getGoogleDriveState,
  authenticateGoogleDrive,
  disconnectGoogleDrive,
  uploadBackupToGoogleDrive,
  listBackupsFromGoogleDrive,
  restoreBackupFromGoogleDrive,
  restoreLatestBackupFromGoogleDrive,
  downloadLocalBackupFile,
  restoreFromLocalFile,
  GoogleDriveState,
} from '@/services/backup/google-drive';
import { GoogleDriveBackupFile } from '@/types';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  CheckCircle2,
  AlertCircle,
  HardDrive,
  FileDown,
  FileUp,
  RefreshCw,
  Lock,
  LogOut,
  Calendar,
  Layers,
  Sparkles,
  Database,
  History,
} from 'lucide-react';

export function CloudSyncCard() {
  const [gdriveState, setGdriveState] = useState<GoogleDriveState>({
    isConnected: false,
    userEmail: null,
    accessToken: null,
    lastBackupTime: null,
  });
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(
    null
  );
  const [cloudBackups, setCloudBackups] = useState<GoogleDriveBackupFile[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    refreshState();
  }, []);

  const refreshState = async () => {
    const state = getGoogleDriveState();
    setGdriveState(state);
    if (state.isConnected) {
      loadCloudBackups();
    }
  };

  const loadCloudBackups = async () => {
    const res = await listBackupsFromGoogleDrive();
    if (res.success && res.files) {
      setCloudBackups(res.files);
      const state = getGoogleDriveState();
      setGdriveState(state);
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    setStatusMessage(null);
    const res = await authenticateGoogleDrive();
    setLoading(false);

    if (res.success) {
      await refreshState();
      setStatusMessage({ type: 'success', text: 'Google Drive успешно подключен!' });
    } else {
      setStatusMessage({ type: 'error', text: res.error || 'Ошибка авторизации Google' });
    }
  };

  const handleDisconnect = () => {
    disconnectGoogleDrive();
    refreshState();
    setCloudBackups([]);
    setStatusMessage({ type: 'info', text: 'Google Drive отключен' });
  };

  const handleCreateCloudBackup = async () => {
    setLoading(true);
    setStatusMessage({ type: 'info', text: 'Создание зашифрованной копии и выгрузка в appDataFolder...' });
    const res = await uploadBackupToGoogleDrive();
    setLoading(false);

    if (res.success) {
      setStatusMessage({ type: 'success', text: 'Резервная копия успешно сохранена в скрытую папку Google Drive!' });
      await loadCloudBackups();
    } else {
      setStatusMessage({ type: 'error', text: res.error || 'Не удалось выгрузить копию в Google Drive' });
    }
  };

  const handleRestoreLatest = async () => {
    if (!confirm('Восстановить медицинскую карту из последней копии Google Drive? Текущие локальные записи будут обновлены.')) {
      return;
    }

    setLoading(true);
    setStatusMessage({ type: 'info', text: 'Загрузка и распаковка последнего бэкапа...' });
    const res = await restoreLatestBackupFromGoogleDrive();
    setLoading(false);

    if (res.success) {
      setStatusMessage({ type: 'success', text: `База данных успешно восстановлена из ${res.fileName || 'Google Drive'}!` });
      setTimeout(() => window.location.reload(), 1200);
    } else {
      setStatusMessage({ type: 'error', text: res.error || 'Ошибка восстановления' });
    }
  };

  const handleRestoreSpecificFile = async (fileId: string, fileName: string) => {
    if (!confirm(`Восстановить базу из резервной копии "${fileName}"?`)) {
      return;
    }

    setLoading(true);
    setStatusMessage({ type: 'info', text: 'Скачивание и распаковка выбранного архива...' });
    const res = await restoreBackupFromGoogleDrive(fileId);
    setLoading(false);

    if (res.success) {
      setStatusMessage({ type: 'success', text: 'Медицинская карта успешно восстановлена!' });
      setTimeout(() => window.location.reload(), 1200);
    } else {
      setStatusMessage({ type: 'error', text: res.error || 'Ошибка восстановления архива' });
    }
  };

  const handleLocalFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm(`Восстановить базу из локального файла "${file.name}"?`)) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setLoading(true);
    setStatusMessage({ type: 'info', text: 'Импорт локального файла...' });
    const res = await restoreFromLocalFile(file);
    setLoading(false);

    if (fileInputRef.current) fileInputRef.current.value = '';

    if (res.success) {
      setStatusMessage({ type: 'success', text: 'База успешно восстановлена из локального файла!' });
      setTimeout(() => window.location.reload(), 1200);
    } else {
      setStatusMessage({ type: 'error', text: res.error || 'Ошибка импорта файла' });
    }
  };

  const formattedLastBackup = gdriveState.lastBackupTime
    ? new Date(gdriveState.lastBackupTime).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Ещё не создавался';

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Cloud className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-base text-slate-900 dark:text-slate-100">
              Резервное копирование & Облако
            </h3>
            <p className="text-xs text-slate-400">
              Google Drive (Скрытая системная папка appDataFolder)
            </p>
          </div>
        </div>

        {gdriveState.isConnected && (
          <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Подключено
          </span>
        )}
      </div>

      {/* Status Feedback Toast */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-900'
              : statusMessage.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-900'
              : 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-900'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Google Drive Block */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-4">
        {gdriveState.isConnected ? (
          <div className="space-y-4">
            {/* Account Info & Last Backup Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-700">
              <div className="space-y-0.5">
                <span className="text-xs font-black text-slate-900 dark:text-slate-100 block">
                  Аккаунт: {gdriveState.userEmail || 'Google User'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Последний бэкап: <strong className="text-teal-600 dark:text-teal-400">{formattedLastBackup}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors self-start sm:self-auto"
                title="Отключить Google Drive"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Отключить</span>
              </button>
            </div>

            {/* Cloud Actions (Backup Now & Restore from Cloud) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={handleCreateCloudBackup}
                className="py-3 px-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CloudUpload className="w-4 h-4" />
                <span>Сделать бэкап сейчас</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleRestoreLatest}
                className="py-3 px-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-teal-600/40 hover:border-teal-600 text-teal-700 dark:text-teal-300 font-extrabold text-xs shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CloudDownload className="w-4 h-4" />
                <span>Восстановить из облака</span>
              </button>
            </div>

            {/* View Previous Versions Toggle */}
            {cloudBackups.length > 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowHistory(!showHistory)}
                  className="text-xs font-bold text-slate-500 hover:text-teal-600 flex items-center gap-1.5"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>
                    {showHistory
                      ? 'Скрыть историю бэкапов'
                      : `Показать все точки восстановления (${cloudBackups.length})`}
                  </span>
                </button>

                {showHistory && (
                  <div className="space-y-1.5 mt-2 max-h-48 overflow-y-auto pt-1">
                    {cloudBackups.map((f) => (
                      <div
                        key={f.id}
                        className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="truncate">
                          <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                            {f.name}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(f.createdTime).toLocaleString('ru-RU')}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleRestoreSpecificFile(f.id, f.name)}
                          className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-900 text-[11px] font-bold hover:bg-teal-100 flex items-center gap-1 flex-shrink-0"
                        >
                          <CloudDownload className="w-3 h-3" />
                          <span>Восстановить</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
            <div>
              <span className="text-xs font-black text-slate-900 dark:text-slate-100 block">
                Google Drive не подключен
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Подключите ваш аккаунт Google для автоматического сохранения зашифрованных копий в папку AppData
              </span>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleConnect}
              className="px-5 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-black text-xs shadow-md hover:bg-slate-50 active:scale-95 transition-all flex items-center justify-center gap-2.5 flex-shrink-0 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Войти через Google</span>
            </button>
          </div>
        )}
      </div>

      {/* Local File Backup & Restore Fallback */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={downloadLocalBackupFile}
          className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left flex items-center gap-3 transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center flex-shrink-0">
            <FileDown className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black text-slate-900 dark:text-slate-100 block">
              Экспорт файла (.medvault)
            </span>
            <span className="text-[10px] text-slate-400">
              Скачать локальный файл бэкапа на телефон
            </span>
          </div>
        </button>

        <label className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left flex items-center gap-3 transition-colors cursor-pointer">
          <input
            type="file"
            ref={fileInputRef}
            accept=".medvault,.json"
            onChange={handleLocalFileSelect}
            className="hidden"
          />
          <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center flex-shrink-0">
            <FileUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black text-slate-900 dark:text-slate-100 block">
              Импорт из файла
            </span>
            <span className="text-[10px] text-slate-400">
              Восстановить базу из .medvault / .json
            </span>
          </div>
        </label>
      </div>
    </div>
  );
}
