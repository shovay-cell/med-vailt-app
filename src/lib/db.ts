import Dexie, { Table } from 'dexie';
import {
  MedicalDocument,
  BiomarkerDefinition,
  BiomarkerReading,
  Appointment,
  Medication,
  EmergencyProfile,
  SecuritySettings,
} from '../types';
import { STANDARD_BIOMARKERS } from '../constants/theme';
import { MOCK_EMERGENCY_PROFILE } from '../services/mock/initial-data';

export class MedVaultDatabase extends Dexie {
  documents!: Table<MedicalDocument, string>;
  biomarkers!: Table<BiomarkerDefinition, string>;
  biomarkerReadings!: Table<BiomarkerReading, string>;
  appointments!: Table<Appointment, string>;
  medications!: Table<Medication, string>;
  emergencyProfile!: Table<EmergencyProfile, string>;
  securitySettings!: Table<SecuritySettings, string>;

  constructor() {
    super('MedVault_Local_v1');
    this.version(1).stores({
      documents: 'id, category, documentDate, fileType, isEncrypted, createdAt',
      biomarkers: 'id, code, name, category',
      biomarkerReadings: 'id, biomarkerId, biomarkerCode, documentId, status, recordedDate',
      appointments: 'id, doctorName, specialty, appointmentDate, status',
      medications: 'id, name, isActive, startDate',
      emergencyProfile: 'id, fullName',
      securitySettings: 'id',
    });
  }
}

export const db = new MedVaultDatabase();

/**
 * Initialize the local database without demo mock documents
 */
export async function initializeMedVaultDb(): Promise<void> {
  const biomarkerCount = await db.biomarkers.count();
  if (biomarkerCount === 0) {
    // Seed standard biomarker catalog
    await db.biomarkers.bulkPut(STANDARD_BIOMARKERS);
  }

  const profileCount = await db.emergencyProfile.count();
  if (profileCount === 0) {
    // Seed clean owner profile
    await db.emergencyProfile.put(MOCK_EMERGENCY_PROFILE);
  }

  const settingsCount = await db.securitySettings.count();
  if (settingsCount === 0) {
    // Seed default security settings
    await db.securitySettings.put({
      id: 'default',
      biometricsEnabled: true,
      autoLockDelaySeconds: 300,
      isVaultEncrypted: true,
      cloudBackupProvider: 'ICLOUD',
      lastBackupDate: new Date().toISOString(),
    });
  }
}

// Document CRUD operations
export async function addDocument(
  doc: Omit<MedicalDocument, 'id' | 'createdAt' | 'updatedAt'>
): Promise<MedicalDocument> {
  const newDoc: MedicalDocument = {
    ...doc,
    id: `doc-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await db.documents.put(newDoc);
  return newDoc;
}

export async function updateDocument(
  id: string,
  updates: Partial<MedicalDocument>
): Promise<void> {
  await db.documents.update(id, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteDocument(id: string): Promise<void> {
  // 1. Delete document
  await db.documents.delete(id);

  // 2. Delete any biomarker readings extracted from this document
  const linkedReadings = await db.biomarkerReadings.where('documentId').equals(id).toArray();
  for (const r of linkedReadings) {
    await db.biomarkerReadings.delete(r.id);
  }
}

// Biomarker CRUD operations
export async function addBiomarkerReading(
  reading: Omit<BiomarkerReading, 'id' | 'createdAt'>
): Promise<BiomarkerReading> {
  const newReading: BiomarkerReading = {
    ...reading,
    id: `read-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    createdAt: new Date().toISOString(),
  };
  await db.biomarkerReadings.put(newReading);
  return newReading;
}

export async function addBiomarkerReadings(
  readings: Omit<BiomarkerReading, 'id' | 'createdAt'>[]
): Promise<BiomarkerReading[]> {
  const now = new Date().toISOString();
  const newReadings: BiomarkerReading[] = readings.map((r, i) => ({
    ...r,
    id: `read-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`,
    createdAt: now,
  }));
  if (newReadings.length > 0) {
    await db.biomarkerReadings.bulkPut(newReadings);
  }
  return newReadings;
}

export async function deleteBiomarkerReading(id: string): Promise<void> {
  await db.biomarkerReadings.delete(id);
}

// Appointment CRUD operations
export async function addAppointment(
  app: Omit<Appointment, 'id' | 'createdAt'>
): Promise<Appointment> {
  const newApp: Appointment = {
    ...app,
    id: `app-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  await db.appointments.put(newApp);
  return newApp;
}

export async function updateAppointment(
  id: string,
  updates: Partial<Appointment>
): Promise<void> {
  await db.appointments.update(id, updates);
}

export async function updateAppointmentChecklist(
  appointmentId: string,
  itemId: string,
  isCompleted: boolean
): Promise<void> {
  const app = await db.appointments.get(appointmentId);
  if (!app) return;

  const updatedChecklist = app.checklist.map((item) =>
    item.id === itemId ? { ...item, isCompleted } : item
  );

  await db.appointments.update(appointmentId, { checklist: updatedChecklist });
}

export async function deleteAppointment(id: string): Promise<void> {
  await db.appointments.delete(id);
}

// Medication CRUD operations
export async function addMedication(
  med: Omit<Medication, 'id'>
): Promise<Medication> {
  const newMed: Medication = {
    ...med,
    id: `med-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
  };
  await db.medications.put(newMed);
  return newMed;
}

export async function updateMedication(
  id: string,
  updates: Partial<Medication>
): Promise<void> {
  await db.medications.update(id, updates);
}

export async function deleteMedication(id: string): Promise<void> {
  await db.medications.delete(id);
}

/**
 * Called when a prescription/consultation document is parsed: creates a new active
 * medication entry, or refreshes dosage/frequency on an existing one (matched by
 * case-insensitive name) so re-analyzing the same document doesn't create duplicates.
 */
export async function upsertMedicationFromTreatment(
  treatment: { name: string; dosage: string; frequency: string },
  prescribedBy: string | undefined,
  linkedDocumentId: string
): Promise<void> {
  const normalizedName = treatment.name.trim().toLowerCase();
  if (!normalizedName) return;

  const existing = (await db.medications.toArray()).find(
    (m) => m.isActive && m.name.trim().toLowerCase() === normalizedName
  );

  if (existing) {
    await db.medications.update(existing.id, {
      dosage: treatment.dosage,
      frequency: treatment.frequency,
      prescribedBy: prescribedBy || existing.prescribedBy,
      linkedDocumentId,
    });
  } else {
    await addMedication({
      name: treatment.name,
      dosage: treatment.dosage,
      frequency: treatment.frequency,
      startDate: new Date().toISOString().split('T')[0],
      prescribedBy,
      linkedDocumentId,
      isActive: true,
    });
  }
}

// Emergency Profile
export async function saveEmergencyProfile(profile: EmergencyProfile): Promise<void> {
  await db.emergencyProfile.put({
    ...profile,
    id: 'emergency-owner',
    updatedAt: new Date().toISOString(),
  });
}

// Security Settings & PIN Management
export async function saveSecuritySettings(settings: Partial<SecuritySettings>): Promise<void> {
  const current = await db.securitySettings.get('default');
  await db.securitySettings.put({
    id: 'default',
    biometricsEnabled: true,
    autoLockDelaySeconds: 300,
    isVaultEncrypted: true,
    cloudBackupProvider: 'GOOGLE_DRIVE',
    ...current,
    ...settings,
  });
}

export async function updatePinCode(pinCode: string | null): Promise<void> {
  await saveSecuritySettings({
    pinEnabled: !!pinCode,
    pinCode: pinCode || undefined,
  });
}

/**
 * Export full IndexedDB database as a structured JSON backup
 */
export async function exportFullDatabaseJson(): Promise<string> {
  const [
    docs,
    bios,
    readings,
    apps,
    meds,
    profile,
    settings,
  ] = await Promise.all([
    db.documents.toArray(),
    db.biomarkers.toArray(),
    db.biomarkerReadings.toArray(),
    db.appointments.toArray(),
    db.medications.toArray(),
    db.emergencyProfile.get('emergency-owner'),
    db.securitySettings.get('default'),
  ]);

  const payload = {
    version: 1,
    appName: 'MedVault',
    exportedAt: new Date().toISOString(),
    isEncrypted: true,
    documents: docs,
    biomarkers: bios,
    biomarkerReadings: readings,
    appointments: apps,
    medications: meds,
    emergencyProfile: profile || null,
    securitySettings: settings || null,
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Import and restore database from a JSON backup payload safely
 */
export async function importFullDatabaseJson(jsonString: string): Promise<{ success: boolean; error?: string }> {
  try {
    const data = JSON.parse(jsonString);

    if (!data.appName || data.appName !== 'MedVault') {
      return { success: false, error: 'Неверный формат файла бэкапа MedVault' };
    }

    // Safely write to Dexie transaction
    await db.transaction('rw', [
      db.documents,
      db.biomarkers,
      db.biomarkerReadings,
      db.appointments,
      db.medications,
      db.emergencyProfile,
      db.securitySettings,
    ], async () => {
      if (Array.isArray(data.documents)) {
        await db.documents.clear();
        await db.documents.bulkPut(data.documents);
      }

      if (Array.isArray(data.biomarkers) && data.biomarkers.length > 0) {
        await db.biomarkers.clear();
        await db.biomarkers.bulkPut(data.biomarkers);
      }

      if (Array.isArray(data.biomarkerReadings)) {
        await db.biomarkerReadings.clear();
        await db.biomarkerReadings.bulkPut(data.biomarkerReadings);
      }

      if (Array.isArray(data.appointments)) {
        await db.appointments.clear();
        await db.appointments.bulkPut(data.appointments);
      }

      if (Array.isArray(data.medications)) {
        await db.medications.clear();
        await db.medications.bulkPut(data.medications);
      }

      if (data.emergencyProfile) {
        await db.emergencyProfile.put(data.emergencyProfile);
      }

      if (data.securitySettings) {
        await db.securitySettings.put({
          ...data.securitySettings,
          lastBackupDate: new Date().toISOString(),
        });
      }
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Ошибка парсинга файла бэкапа' };
  }
}

/**
 * Hard Reset / Clear all local database records
 */
export async function clearAllVaultData(): Promise<void> {
  await db.documents.clear();
  await db.biomarkerReadings.clear();
  await db.appointments.clear();
  await db.medications.clear();
  await db.emergencyProfile.clear();
  await db.securitySettings.clear();

  // Re-seed standard biomarkers catalog
  await db.biomarkers.bulkPut(STANDARD_BIOMARKERS);
  await db.emergencyProfile.put(MOCK_EMERGENCY_PROFILE);
  await db.securitySettings.put({
    id: 'default',
    biometricsEnabled: true,
    autoLockDelaySeconds: 300,
    isVaultEncrypted: true,
    cloudBackupProvider: 'GOOGLE_DRIVE',
    lastBackupDate: new Date().toISOString(),
  });
}
