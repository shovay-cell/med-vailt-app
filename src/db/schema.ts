import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const documentsTable = sqliteTable('documents', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(), // 'LAB_RESULT', 'DOCTOR_SUMMARY', etc.
  doctorOrClinic: text('doctor_or_clinic'),
  documentDate: text('document_date').notNull(), // YYYY-MM-DD
  filePath: text('file_path').notNull(),
  fileType: text('file_type').notNull(), // 'PDF', 'JPG', 'PNG', 'DICOM'
  fileSize: integer('file_size').notNull(),
  thumbnailPath: text('thumbnail_path'),
  tagsJson: text('tags_json').notNull().default('[]'), // JSON array of tag strings
  ocrRawText: text('ocr_raw_text'),
  isEncrypted: integer('is_encrypted', { mode: 'boolean' }).notNull().default(false),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const biomarkersTable = sqliteTable('biomarkers', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(), // 'VIT_D3', 'FERRITIN', etc.
  name: text('name').notNull(),
  category: text('category').notNull(),
  unit: text('unit').notNull(),
  refMin: real('ref_min').notNull(),
  refMax: real('ref_max').notNull(),
  optimalMin: real('optimal_min'),
  optimalMax: real('optimal_max'),
  description: text('description'),
});

export const biomarkerReadingsTable = sqliteTable('biomarker_readings', {
  id: text('id').primaryKey(),
  biomarkerId: text('biomarker_id').notNull().references(() => biomarkersTable.id),
  biomarkerCode: text('biomarker_code').notNull(),
  documentId: text('document_id').references(() => documentsTable.id),
  value: real('value').notNull(),
  unit: text('unit').notNull(),
  status: text('status').notNull(), // 'NORMAL', 'BORDERLINE', 'OUT_OF_RANGE'
  recordedDate: text('recorded_date').notNull(), // YYYY-MM-DD
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
});

export const appointmentsTable = sqliteTable('appointments', {
  id: text('id').primaryKey(),
  doctorName: text('doctor_name').notNull(),
  specialty: text('specialty').notNull(),
  clinicName: text('clinic_name'),
  clinicAddress: text('clinic_address'),
  appointmentDate: text('appointment_date').notNull(), // ISO timestamp
  status: text('status').notNull().default('SCHEDULED'),
  reasonForVisit: text('reason_for_visit').notNull(),
  followUpIntervalMonths: integer('follow_up_interval_months'),
  reminderEnabled: integer('reminder_enabled', { mode: 'boolean' }).notNull().default(true),
  checklistJson: text('checklist_json').notNull().default('[]'),
  linkedDocumentIdsJson: text('linked_document_ids_json').notNull().default('[]'),
  postVisitNotes: text('post_visit_notes'),
  createdAt: text('created_at').notNull(),
});

export const medicationsTable = sqliteTable('medications', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  dosage: text('dosage').notNull(),
  frequency: text('frequency').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date'),
  prescribedBy: text('prescribed_by'),
  linkedDocumentId: text('linked_document_id').references(() => documentsTable.id),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  reminderTimesJson: text('reminder_times_json').notNull().default('[]'),
});

export const emergencyProfileTable = sqliteTable('emergency_profile', {
  id: text('id').primaryKey(),
  fullName: text('full_name').notNull(),
  dateOfBirth: text('date_of_birth').notNull(),
  bloodType: text('blood_type').notNull().default('UNKNOWN'),
  heightCm: real('height_cm'),
  weightKg: real('weight_kg'),
  allergiesJson: text('allergies_json').notNull().default('[]'),
  chronicConditionsJson: text('chronic_conditions_json').notNull().default('[]'),
  activeMedicationsJson: text('active_medications_json').notNull().default('[]'),
  contactsJson: text('contacts_json').notNull().default('[]'),
  insuranceProvider: text('insurance_provider'),
  insurancePolicyNumber: text('insurance_policy_number'),
  isOrganDonor: integer('is_organ_donor', { mode: 'boolean' }).notNull().default(false),
  additionalMedicalNotes: text('additional_medical_notes'),
  updatedAt: text('updated_at').notNull(),
});
