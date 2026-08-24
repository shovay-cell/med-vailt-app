'use client';

import { GoogleDriveBackupFile } from '@/types';
import { exportFullDatabaseJson, importFullDatabaseJson } from '@/lib/db';

const GOOGLE_CLIENT_ID_KEY = 'medvault_gdrive_client_id';
const GOOGLE_ACCESS_TOKEN_KEY = 'medvault_gdrive_access_token';
const GOOGLE_TOKEN_EXPIRY_KEY = 'medvault_gdrive_token_expiry';
const GOOGLE_USER_EMAIL_KEY = 'medvault_gdrive_user_email';
const GOOGLE_LAST_BACKUP_TIME_KEY = 'medvault_gdrive_last_backup_time';

// Official Web OAuth2 Client ID from Google Cloud Console
export const GOOGLE_OAUTH_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  '599595772157-s85a8tlmco8p3cfkfa6olebpgs9g87ae.apps.googleusercontent.com';

export interface GoogleDriveState {
  isConnected: boolean;
  userEmail: string | null;
  accessToken: string | null;
  lastBackupTime: string | null;
}

export function getGoogleDriveState(): GoogleDriveState {
  if (typeof window === 'undefined') {
    return { isConnected: false, userEmail: null, accessToken: null, lastBackupTime: null };
  }

  const token = localStorage.getItem(GOOGLE_ACCESS_TOKEN_KEY);
  const expiry = localStorage.getItem(GOOGLE_TOKEN_EXPIRY_KEY);
  const email = localStorage.getItem(GOOGLE_USER_EMAIL_KEY);
  const lastBackup = localStorage.getItem(GOOGLE_LAST_BACKUP_TIME_KEY);

  const isValid = !!(token && expiry && Number(expiry) > Date.now());

  return {
    isConnected: isValid,
    userEmail: isValid ? email : null,
    accessToken: isValid ? token : null,
    lastBackupTime: lastBackup,
  };
}

export function saveGoogleDriveSession(token: string, expiresInSeconds: number, email?: string) {
  const expiry = Date.now() + (expiresInSeconds - 60) * 1000;
  localStorage.setItem(GOOGLE_ACCESS_TOKEN_KEY, token);
  localStorage.setItem(GOOGLE_TOKEN_EXPIRY_KEY, expiry.toString());
  if (email) {
    localStorage.setItem(GOOGLE_USER_EMAIL_KEY, email);
  }
}

export function setLastBackupTimestamp(timestampIso: string) {
  localStorage.setItem(GOOGLE_LAST_BACKUP_TIME_KEY, timestampIso);
}

export function disconnectGoogleDrive() {
  localStorage.removeItem(GOOGLE_ACCESS_TOKEN_KEY);
  localStorage.removeItem(GOOGLE_TOKEN_EXPIRY_KEY);
  localStorage.removeItem(GOOGLE_USER_EMAIL_KEY);
}

/**
 * Initialize Google Token Client for OAuth2 popup flow with GIS
 */
export async function authenticateGoogleDrive(customClientId?: string): Promise<{ success: boolean; token?: string; error?: string }> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      return resolve({ success: false, error: 'Браузерное окружение недоступно' });
    }

    const clientId = customClientId || localStorage.getItem(GOOGLE_CLIENT_ID_KEY) || GOOGLE_OAUTH_CLIENT_ID;

    // Load Google Identity Services script if not already present
    const existingScript = document.getElementById('google-gsi-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'google-gsi-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => initTokenClient(clientId, resolve);
      script.onerror = () => resolve({ success: false, error: 'Не удалось загрузить скрипт Google Identity Services' });
      document.body.appendChild(script);
    } else {
      initTokenClient(clientId, resolve);
    }
  });
}

function initTokenClient(clientId: string, resolve: (val: any) => void) {
  try {
    const google = (window as any).google;
    if (!google?.accounts?.oauth2) {
      return resolve({ success: false, error: 'Google OAuth2 клиент не инициализирован' });
    }

    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/drive.appdata email profile',
      callback: async (response: any) => {
        if (response.error) {
          resolve({ success: false, error: response.error_description || response.error });
          return;
        }

        const token = response.access_token;
        const expiresIn = response.expires_in || 3600;

        // Fetch user profile info
        let email = 'Google User';
        try {
          const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (userRes.ok) {
            const userData = await userRes.json();
            email = userData.email || userData.name || email;
          }
        } catch {
          // ignore
        }

        saveGoogleDriveSession(token, expiresIn, email);
        resolve({ success: true, token });
      },
    });

    tokenClient.requestAccessToken({ prompt: 'consent' });
  } catch (err: any) {
    resolve({ success: false, error: err.message || 'Ошибка запуска Google OAuth' });
  }
}

/**
 * Upload encrypted backup JSON into hidden Google Drive appDataFolder
 */
export async function uploadBackupToGoogleDrive(): Promise<{ success: boolean; fileId?: string; error?: string }> {
  const { isConnected, accessToken } = getGoogleDriveState();
  if (!isConnected || !accessToken) {
    return { success: false, error: 'Google Drive не подключен. Нажмите «Войти через Google».' };
  }

  try {
    const backupJson = await exportFullDatabaseJson();
    const fileName = `MedVault_Backup_Oxana_${new Date().toISOString().replace(/[:.]/g, '-')}.medvault`;

    const metadata = {
      name: fileName,
      description: 'Зашифрованная резервная копия медицинской карты MedVault',
      parents: ['appDataFolder'],
      mimeType: 'application/json',
    };

    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Type: application/json\r\n\r\n' +
      backupJson +
      closeDelimiter;

    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartRequestBody,
      }
    );

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      return { success: false, error: errJson.error?.message || `Ошибка Google Drive (${response.status})` };
    }

    const data = await response.json();
    setLastBackupTimestamp(new Date().toISOString());
    return { success: true, fileId: data.id };
  } catch (err: any) {
    return { success: false, error: err.message || 'Не удалось выполнить выгрузку в Google Drive' };
  }
}

/**
 * List existing MedVault backups from Google Drive appDataFolder
 */
export async function listBackupsFromGoogleDrive(): Promise<{ success: boolean; files?: GoogleDriveBackupFile[]; error?: string }> {
  const { isConnected, accessToken } = getGoogleDriveState();
  if (!isConnected || !accessToken) {
    return { success: false, error: 'Google Drive не авторизован' };
  }

  try {
    const url = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,name,size,createdTime,modifiedTime)&orderBy=createdTime desc&pageSize=20`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.error?.message || `Ошибка получения списка файлов (${res.status})` };
    }

    const data = await res.json();
    const files = data.files || [];

    if (files.length > 0 && files[0].createdTime) {
      setLastBackupTimestamp(files[0].createdTime);
    }

    return { success: true, files };
  } catch (err: any) {
    return { success: false, error: err.message || 'Сбой запроса к Google Drive' };
  }
}

/**
 * Download and restore backup from Google Drive file ID
 */
export async function restoreBackupFromGoogleDrive(fileId: string): Promise<{ success: boolean; error?: string }> {
  const { isConnected, accessToken } = getGoogleDriveState();
  if (!isConnected || !accessToken) {
    return { success: false, error: 'Google Drive не авторизован' };
  }

  try {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      return { success: false, error: `Не удалось скачать файл из Google Drive (${res.status})` };
    }

    const jsonText = await res.text();
    return await importFullDatabaseJson(jsonText);
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка восстановления из Google Drive' };
  }
}

/**
 * 1-Click Restore: Fetch the newest backup in appDataFolder and restore it
 */
export async function restoreLatestBackupFromGoogleDrive(): Promise<{ success: boolean; error?: string; fileName?: string }> {
  const listRes = await listBackupsFromGoogleDrive();
  if (!listRes.success || !listRes.files || listRes.files.length === 0) {
    return { success: false, error: 'В папке приложения Google Drive не найдено ни одного бэкапа' };
  }

  const latestFile = listRes.files[0];
  const restoreRes = await restoreBackupFromGoogleDrive(latestFile.id);
  if (!restoreRes.success) {
    return { success: false, error: restoreRes.error };
  }

  return { success: true, fileName: latestFile.name };
}

/**
 * Export backup to a downloadable local file (.medvault)
 */
export async function downloadLocalBackupFile() {
  const backupJson = await exportFullDatabaseJson();
  const blob = new Blob([backupJson], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `MedVault_Backup_Oxana_${new Date().toISOString().split('T')[0]}.medvault`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Restore from a local .medvault file
 */
export async function restoreFromLocalFile(file: File): Promise<{ success: boolean; error?: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) {
        return resolve({ success: false, error: 'Файл пуст' });
      }
      const result = await importFullDatabaseJson(text);
      resolve(result);
    };
    reader.onerror = () => resolve({ success: false, error: 'Ошибка чтения локального файла' });
    reader.readAsText(file);
  });
}
