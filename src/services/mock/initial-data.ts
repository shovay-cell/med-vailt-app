import {
  MedicalDocument,
  BiomarkerReading,
  Appointment,
  Medication,
  EmergencyProfile,
} from '../../types';

export const MOCK_DOCUMENTS: MedicalDocument[] = [];

export const MOCK_BIOMARKER_READINGS: BiomarkerReading[] = [];

export const MOCK_APPOINTMENTS: Appointment[] = [];

export const MOCK_MEDICATIONS: Medication[] = [];

export const CLEAN_INITIAL_PROFILE: EmergencyProfile = {
  id: 'emergency-owner',
  fullName: '',
  dateOfBirth: '',
  bloodType: 'UNKNOWN',
  heightCm: undefined,
  weightKg: undefined,
  allergies: [],
  chronicConditions: [],
  activeMedications: [],
  emergencyContacts: [],
  insuranceProvider: '',
  insurancePolicyNumber: '',
  isOrganDonor: false,
  isOnboarded: false,
  additionalMedicalNotes: '',
  updatedAt: new Date().toISOString(),
};

// Kept for backward compatibility references
export const MOCK_EMERGENCY_PROFILE = CLEAN_INITIAL_PROFILE;
