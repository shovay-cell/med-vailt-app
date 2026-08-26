export type DocumentCategory =
  | 'LAB_RESULT'
  | 'DOCTOR_SUMMARY'
  | 'PRESCRIPTION'
  | 'IMAGING'
  | 'VACCINE'
  | 'INSURANCE'
  | 'OTHER';

export type FileType = 'PDF' | 'JPG' | 'PNG' | 'DICOM' | 'UNKNOWN';

export interface MedicalDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  doctorOrClinic?: string;
  documentDate: string; // ISO string YYYY-MM-DD
  filePath: string;
  fileType: FileType;
  fileSize: number; // in bytes
  thumbnailPath?: string;
  tags: string[];
  diagnosisCode?: string; // e.g. "7820" or "ICD-10"
  summary?: ConsultationSummary;
  ocrRawText?: string;
  isEncrypted: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type BiomarkerCategory =
  | 'LIPIDS'
  | 'GLUCOSE_METABOLISM'
  | 'VITAMINS_MINERALS'
  | 'HORMONES'
  | 'CBC' // Complete Blood Count
  | 'LIVER'
  | 'KIDNEY'
  | 'CARDIOVASCULAR'
  | 'OTHER';

export type BiomarkerStatus = 'NORMAL' | 'BORDERLINE' | 'OUT_OF_RANGE';

export interface BiomarkerDefinition {
  id: string;
  code: string; // e.g. "VIT_D3", "GLUCOSE_FASTING", "FERRITIN", "CHOLESTEROL_LDL"
  name: string;
  category: BiomarkerCategory;
  unit: string; // e.g. "ng/mL", "mg/dL", "mmol/L", "g/dL"
  refMin: number;
  refMax: number;
  optimalMin?: number;
  optimalMax?: number;
  description?: string;
}

export interface BiomarkerReading {
  id: string;
  biomarkerId: string;
  biomarkerCode: string;
  documentId?: string; // linked source lab report
  value: number;
  unit: string;
  status: BiomarkerStatus;
  recordedDate: string; // ISO string YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface BiomarkerTrend {
  biomarker: BiomarkerDefinition;
  latestReading?: BiomarkerReading;
  previousReading?: BiomarkerReading;
  readings: BiomarkerReading[];
  trendDirection: 'UP' | 'DOWN' | 'STABLE';
}

export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';

export interface PreVisitChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  category: 'QUESTION_FOR_DOCTOR' | 'FASTING_OR_TEST' | 'DOCUMENT_TO_BRING' | 'OTHER';
}

export interface Appointment {
  id: string;
  doctorName: string;
  specialty: string; // e.g. "Cardiologist", "Endocrinologist", "General Practitioner"
  clinicName?: string;
  clinicAddress?: string;
  appointmentDate: string; // ISO timestamp
  status: AppointmentStatus;
  reasonForVisit: string;
  followUpIntervalMonths?: number; // e.g. "6" for follow-up in 6 months
  reminderEnabled: boolean;
  checklist: PreVisitChecklistItem[];
  linkedDocumentIds?: string[];
  postVisitNotes?: string;
  createdAt: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string; // e.g. "500 mg"
  frequency: string; // e.g. "Twice daily with meals"
  startDate: string;
  endDate?: string;
  prescribedBy?: string;
  linkedDocumentId?: string;
  isActive: boolean;
  reminderTimes?: string[]; // e.g. ["08:00", "20:00"]
}

export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'UNKNOWN';

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string; // e.g. "Spouse", "Parent", "Sibling"
  phoneNumber: string;
  isPrimary: boolean;
}

export interface EmergencyProfile {
  id: string;
  fullName: string;
  dateOfBirth: string;
  bloodType: BloodType;
  heightCm?: number;
  weightKg?: number;
  allergies: string[]; // e.g. ["Penicillin", "Peanuts"]
  chronicConditions: string[]; // e.g. ["Asthma", "Hypertension"]
  activeMedications: string[]; // e.g. ["Metformin 500mg", "Lisinopril 10mg"]
  emergencyContacts: EmergencyContact[];
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  isOrganDonor: boolean;
  isOnboarded?: boolean;
  additionalMedicalNotes?: string;
  updatedAt: string;
}

export interface SecuritySettings {
  id: string; // 'default'
  biometricsEnabled: boolean;
  pinEnabled?: boolean;
  pinCode?: string; // 4-digit PIN e.g. "1234"
  geminiApiKey?: string; // User-provided Gemini API Key for OCR & Medical Parsing
  autoLockDelaySeconds: number; // 0 = Immediate, 60 = 1 min, 300 = 5 min
  isVaultEncrypted: boolean;
  cloudBackupProvider: 'NONE' | 'ICLOUD' | 'GOOGLE_DRIVE' | 'WEBDAV';
  lastBackupDate?: string;
  authorizedEmail?: string; // Email captured once during onboarding via Google Sign-In
  hasSeenAppTour?: boolean; // Whether the post-onboarding "what's where" tour was shown
}

export interface VaultBackupPayload {
  version: number;
  appName: 'MedVault';
  exportedAt: string;
  isEncrypted: boolean;
  documents: MedicalDocument[];
  biomarkers: BiomarkerDefinition[];
  biomarkerReadings: BiomarkerReading[];
  appointments: Appointment[];
  medications: Medication[];
  emergencyProfile: EmergencyProfile | null;
  securitySettings: SecuritySettings | null;
}

export interface GoogleDriveBackupFile {
  id: string;
  name: string;
  size?: string;
  createdTime: string;
  modifiedTime: string;
}

export interface ParsedBiomarkerRow {
  name: string;
  code: string;
  value: number;
  unit: string;
  refMin: number;
  refMax: number;
  status: BiomarkerStatus;
}

export interface PastExaminationMention {
  testName: string;
  dateStr?: string;
  result: string; // e.g. "в норме"
}

export interface PrescribedTreatmentItem {
  id: string;
  name: string;
  dosage: string; // e.g. "600 мг"
  frequency: string; // e.g. "1 раз в сутки утром"
  duration?: string; // e.g. "2 месяца"
  instructions?: string; // e.g. "во время еды"
}

export interface VisitPrepTask {
  id: string;
  text: string;
  isCompleted: boolean;
  referralCode?: string; // e.g. "70084", "70023", "50012"
  category: 'TEST_TO_TAKE' | 'DOCUMENT_TO_BRING' | 'CONSULTATION' | 'OTHER';
}

export interface ClinicalReferral {
  id: string;
  title: string;
  specialtyOrTest: string;
  referralCode?: string; // e.g. "70084"
  notes?: string;
  isAutoScheduled?: boolean;
}

export interface ConsultationSummary {
  doctorName?: string;
  specialty?: string;
  clinic?: string;
  primaryDiagnosis?: string;
  diagnosisCode?: string; // e.g. "7820"
  complaints?: string; // e.g. "Онемение во 2-м пальце левой и правой руки"
  prescribedTreatments?: PrescribedTreatmentItem[];
  pastExaminations?: PastExaminationMention[];
  referrals?: ClinicalReferral[];
  prepChecklist?: VisitPrepTask[];
  followUpTimeframe?: string; // e.g. "Повторный осмотр через 3 месяца"
  followUpDate?: string; // ISO string YYYY-MM-DD
}

export interface ParsedDocumentResult {
  title: string;
  category: DocumentCategory;
  documentDate: string;
  doctorOrClinic?: string;
  tags: string[];
  diagnosisCode?: string;
  summary?: ConsultationSummary;
  ocrRawText: string;
  biomarkers: ParsedBiomarkerRow[];
}

export interface ClinicalCorrelationInsight {
  id: string;
  title: string;
  category: 'LIPIDS' | 'ANEMIA' | 'THYROID' | 'GLUCOSE' | 'LIVER' | 'KIDNEY' | 'INFLAMMATION' | 'GENERAL';
  severity: 'INFO' | 'WARNING' | 'ALERT';
  summary: string;
  recommendation: string;
  linkedBiomarkerCodes: string[];
}
