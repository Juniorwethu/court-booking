export type CourtType = 'tennis' | 'squash';

export interface Court {
  id: string;
  name: string;
  type: CourtType;
  number: number;
}

export interface Booking {
  id: string;
  courtId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  name: string;
  houseUnit: string;
  contactNumber: string;
  createdAt: string;
  isAdminBooking: boolean;
  isBlocked: boolean;
  blockReason?: string;
  guestName?: string;
}

export interface BookingFormData {
  name: string;
  houseUnit: string;
  contactNumber: string;
  guestName?: string;
}

export interface TimeSlot {
  time: string; // HH:mm
  label: string;
  available: boolean;
  booking?: Booking;
}

export interface WaitlistEntry {
  id: string;
  courtId: string;
  date: string;
  startTime: string;
  endTime: string;
  name: string;
  houseUnit: string;
  contactNumber: string;
  createdAt: string;
}

export interface MaintenanceReport {
  id: string;
  courtId: string;
  description: string;
  reportedBy: string;
  createdAt: string;
  resolved: boolean;
}

export const COURTS: Court[] = [
  { id: 'tennis-1', name: 'Tennis Court 1', type: 'tennis', number: 1 },
  { id: 'tennis-2', name: 'Tennis Court 2', type: 'tennis', number: 2 },
  { id: 'squash-a', name: 'Squash Court A', type: 'squash', number: 1 },
  { id: 'squash-b', name: 'Squash Court B', type: 'squash', number: 2 },
];

export const BOOKING_START_HOUR = 6;    // 6:00 AM
export const BOOKING_END_HOUR = 18;     // last slot starts at 18:00
export const BOOKING_END_MINUTE = 30;   // last slot ends at 18:30
export const SLOT_DURATION_MINUTES = 30;
export const MAX_BOOKING_SLOTS = 4;     // max 2 hours (4 x 30min)
export const MIN_BOOKING_SLOTS = 1;     // min 30 min
export const ADVANCE_BOOKING_DAYS = 7;
export const CANCELLATION_HOURS = 2;    // must cancel 2h before
export const MAX_GUEST_BOOKINGS_PER_WEEK = 2;

export const COURT_RULES = [
  'Maximum booking duration: 2 hours per session.',
  'Bookings can be made up to 7 days in advance.',
  'Cancellations must be made at least 2 hours before the slot.',
  'One person cannot book multiple courts at the same time.',
  'Proper sport attire and non-marking shoes are required.',
  'Please leave the court clean after use.',
  'Court lights operate automatically and switch off at 19:00.',
  'Guest bookings are limited to 2 per week per resident.',
  'Report any court issues using the maintenance button.',
];
