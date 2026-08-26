'use client';

import { useEffect } from 'react';
import { Medication } from '@/types';
import { checkMedicationReminders } from '@/services/notifications/medication-reminders';

const CHECK_INTERVAL_MS = 30_000;

/**
 * Polls active medications' reminder times every 30s while the app is mounted
 * and fires a notification when the current time matches. See
 * checkMedicationReminders for the "only while open/backgrounded" caveat.
 */
export function useMedicationReminders(medications: Medication[]) {
  useEffect(() => {
    checkMedicationReminders(medications);
    const interval = setInterval(() => {
      checkMedicationReminders(medications);
    }, CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [medications]);
}
