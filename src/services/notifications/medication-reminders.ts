'use client';

const FIRED_KEY_PREFIX = 'medvault_reminder_fired_';

interface ReminderCheckItem {
  id: string;
  name: string;
  dosage: string;
  isActive: boolean;
  reminderTimes?: string[];
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return 'denied';
  return Notification.requestPermission();
}

// Android Chrome (and some other mobile browsers) throw on `new Notification()`
// from page context and require going through the service worker instead;
// desktop browsers support both, so the SW path is used whenever available and
// the plain constructor is only a fallback.
async function showReminderNotification(title: string, body: string, tag: string) {
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, {
        body,
        tag,
        icon: '/icon-192.svg',
        badge: '/icon-192.svg',
      });
      return;
    }
  } catch {
    // fall through to the page-context constructor below
  }

  try {
    new Notification(title, { body, tag });
  } catch {
    // Give up silently rather than crashing the reminder check loop.
  }
}

/**
 * Checks active medications' reminderTimes against the current minute and fires
 * a notification for each one due, at most once per medication per exact time
 * per day (deduped via localStorage so re-checking every 30s doesn't repeat it).
 *
 * This only works while the app/tab is open or backgrounded, not fully closed —
 * a real "even when the app is closed" reminder needs Push notifications with a
 * server to wake the service worker, which this local-first app doesn't have.
 */
export async function checkMedicationReminders(medications: ReminderCheckItem[]): Promise<void> {
  if (typeof window === 'undefined' || getNotificationPermission() !== 'granted') return;

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const today = now.toISOString().split('T')[0];

  for (const med of medications) {
    if (!med.isActive || !med.reminderTimes || med.reminderTimes.length === 0) continue;
    if (!med.reminderTimes.includes(currentTime)) continue;

    const firedKey = `${FIRED_KEY_PREFIX}${med.id}_${today}_${currentTime}`;
    if (localStorage.getItem(firedKey)) continue;
    localStorage.setItem(firedKey, '1');

    await showReminderNotification(
      `Время принять: ${med.name}`,
      med.dosage && med.dosage !== '—' ? `Дозировка: ${med.dosage}` : 'Напоминание о приёме препарата',
      firedKey
    );
  }
}
