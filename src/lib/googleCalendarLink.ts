import { Appointment } from '@/types';

/**
 * Builds a Google Calendar "quick add" URL that opens the event pre-filled for the
 * user to save with one click - no OAuth/consent flow needed. A real two-way sync
 * via the Calendar API can replace this later if needed.
 */
export function buildGoogleCalendarUrl(appointment: Appointment): string {
  const start = new Date(appointment.appointmentDate);
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const formatUtc = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');

  const title = appointment.specialty
    ? `${appointment.specialty}: ${appointment.doctorName}`
    : appointment.doctorName;

  const details = [appointment.reasonForVisit, appointment.clinicAddress ? `Адрес: ${appointment.clinicAddress}` : '']
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${formatUtc(start)}/${formatUtc(end)}`,
    details,
    location: appointment.clinicName || appointment.clinicAddress || '',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
