import { v4 as uuidv4 } from 'uuid';
import {
  Booking,
  WaitlistEntry,
  MaintenanceReport,
  COURTS,
  BOOKING_START_HOUR,
  BOOKING_END_HOUR,
  BOOKING_END_MINUTE,
  SLOT_DURATION_MINUTES,
  MAX_BOOKING_SLOTS,
  ADVANCE_BOOKING_DAYS,
  CANCELLATION_HOURS,
  TimeSlot,
  CourtType,
} from './types';
import {
  format,
  parse,
  addDays,
  isBefore,
  isAfter,
  startOfDay,
  differenceInHours,
  startOfWeek,
  endOfWeek,
} from 'date-fns';

const BOOKINGS_KEY = 'court_bookings';
const WAITLIST_KEY = 'court_waitlist';
const MAINTENANCE_KEY = 'court_maintenance';
const ADMIN_PIN = '1234';

function loadFromStorage<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveToStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// --- Bookings ---

export function getBookings(): Booking[] {
  return loadFromStorage<Booking>(BOOKINGS_KEY);
}

export function getBookingById(id: string): Booking | undefined {
  return getBookings().find((b) => b.id === id);
}

export function getBookingsForDate(date: string, courtId?: string): Booking[] {
  return getBookings().filter(
    (b) => b.date === date && (!courtId || b.courtId === courtId)
  );
}

export function getBookingsForWeek(weekStart: Date): Booking[] {
  const start = format(startOfWeek(weekStart, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const end = format(endOfWeek(weekStart, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  return getBookings().filter((b) => b.date >= start && b.date <= end);
}

export function generateTimeSlots(date: string, courtId: string): TimeSlot[] {
  const bookings = getBookingsForDate(date, courtId);
  const slots: TimeSlot[] = [];

  let hour = BOOKING_START_HOUR;
  let minute = 0;

  while (
    hour < BOOKING_END_HOUR ||
    (hour === BOOKING_END_HOUR && minute < BOOKING_END_MINUTE)
  ) {
    const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    const booking = bookings.find(
      (b) => b.startTime <= time && b.endTime > time
    );

    const h = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    const label = `${displayHour}:${String(minute).padStart(2, '0')} ${h}`;

    slots.push({
      time,
      label,
      available: !booking,
      booking: booking || undefined,
    });

    minute += SLOT_DURATION_MINUTES;
    if (minute >= 60) {
      hour += 1;
      minute = minute - 60;
    }
  }

  return slots;
}

export function canBookSlot(
  date: string,
  courtId: string,
  startTime: string,
  endTime: string,
  houseUnit: string,
  excludeBookingId?: string
): { canBook: boolean; reason?: string } {
  const now = new Date();
  const bookingDate = parse(date, 'yyyy-MM-dd', new Date());
  const today = startOfDay(now);

  // Check advance booking limit
  const maxDate = addDays(today, ADVANCE_BOOKING_DAYS);
  if (isAfter(bookingDate, maxDate)) {
    return { canBook: false, reason: `Can only book up to ${ADVANCE_BOOKING_DAYS} days in advance.` };
  }

  // Check not in the past
  if (isBefore(bookingDate, today)) {
    return { canBook: false, reason: 'Cannot book in the past.' };
  }

  // Check same-day cutoff (booking start must be in the future)
  if (date === format(now, 'yyyy-MM-dd')) {
    const [h, m] = startTime.split(':').map(Number);
    const slotTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    if (isBefore(slotTime, now)) {
      return { canBook: false, reason: 'Cannot book a slot in the past.' };
    }
  }

  // Check max duration
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const durationMinutes = (eh * 60 + em) - (sh * 60 + sm);
  if (durationMinutes > MAX_BOOKING_SLOTS * SLOT_DURATION_MINUTES) {
    return { canBook: false, reason: `Maximum booking duration is ${(MAX_BOOKING_SLOTS * SLOT_DURATION_MINUTES) / 60} hours.` };
  }

  // Check slot within operating hours
  if (sh < BOOKING_START_HOUR || eh > BOOKING_END_HOUR || (eh === BOOKING_END_HOUR && em > BOOKING_END_MINUTE)) {
    return { canBook: false, reason: 'Booking outside operating hours.' };
  }

  const allBookings = getBookings().filter((b) => !excludeBookingId || b.id !== excludeBookingId);

  // Check overlap on same court
  const courtBookings = allBookings.filter((b) => b.courtId === courtId && b.date === date);
  for (const b of courtBookings) {
    if (startTime < b.endTime && endTime > b.startTime) {
      return { canBook: false, reason: 'This time slot is already booked.' };
    }
  }

  // Check concurrent booking by same resident
  const residentBookings = allBookings.filter(
    (b) => b.houseUnit.toLowerCase() === houseUnit.toLowerCase() && b.date === date && !b.isBlocked
  );
  for (const b of residentBookings) {
    if (startTime < b.endTime && endTime > b.startTime) {
      return { canBook: false, reason: 'You already have a booking at this time on another court.' };
    }
  }

  return { canBook: true };
}

export function createBooking(booking: Omit<Booking, 'id' | 'createdAt'>): Booking {
  const newBooking: Booking = {
    ...booking,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  const bookings = getBookings();
  bookings.push(newBooking);
  saveToStorage(BOOKINGS_KEY, bookings);

  // Check waitlist and remove matched entries
  notifyWaitlist(newBooking.courtId, newBooking.date, newBooking.startTime, newBooking.endTime);

  return newBooking;
}

export function updateBooking(id: string, updates: Partial<Booking>): Booking | null {
  const bookings = getBookings();
  const index = bookings.findIndex((b) => b.id === id);
  if (index === -1) return null;
  bookings[index] = { ...bookings[index], ...updates };
  saveToStorage(BOOKINGS_KEY, bookings);
  return bookings[index];
}

export function cancelBooking(id: string): { success: boolean; reason?: string } {
  const bookings = getBookings();
  const booking = bookings.find((b) => b.id === id);
  if (!booking) return { success: false, reason: 'Booking not found.' };

  const now = new Date();
  const [h, m] = booking.startTime.split(':').map(Number);
  const bookingStart = parse(booking.date, 'yyyy-MM-dd', new Date());
  bookingStart.setHours(h, m, 0, 0);

  if (differenceInHours(bookingStart, now) < CANCELLATION_HOURS) {
    return { success: false, reason: `Must cancel at least ${CANCELLATION_HOURS} hours before the slot.` };
  }

  const updated = bookings.filter((b) => b.id !== id);
  saveToStorage(BOOKINGS_KEY, updated);
  return { success: true };
}

export function adminCancelBooking(id: string): boolean {
  const bookings = getBookings().filter((b) => b.id !== id);
  saveToStorage(BOOKINGS_KEY, bookings);
  return true;
}

// --- Waitlist ---

export function getWaitlist(): WaitlistEntry[] {
  return loadFromStorage<WaitlistEntry>(WAITLIST_KEY);
}

export function addToWaitlist(entry: Omit<WaitlistEntry, 'id' | 'createdAt'>): WaitlistEntry {
  const newEntry: WaitlistEntry = {
    ...entry,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  const waitlist = getWaitlist();
  waitlist.push(newEntry);
  saveToStorage(WAITLIST_KEY, waitlist);
  return newEntry;
}

export function removeFromWaitlist(id: string): void {
  const waitlist = getWaitlist().filter((w) => w.id !== id);
  saveToStorage(WAITLIST_KEY, waitlist);
}

function notifyWaitlist(courtId: string, date: string, startTime: string, endTime: string): void {
  // In a real app, this would send notifications
  // For now, we just check if anyone on the waitlist matches
}

// --- Maintenance ---

export function getMaintenanceReports(): MaintenanceReport[] {
  return loadFromStorage<MaintenanceReport>(MAINTENANCE_KEY);
}

export function createMaintenanceReport(
  report: Omit<MaintenanceReport, 'id' | 'createdAt' | 'resolved'>
): MaintenanceReport {
  const newReport: MaintenanceReport = {
    ...report,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    resolved: false,
  };
  const reports = getMaintenanceReports();
  reports.push(newReport);
  saveToStorage(MAINTENANCE_KEY, reports);
  return newReport;
}

export function resolveMaintenanceReport(id: string): void {
  const reports = getMaintenanceReports();
  const index = reports.findIndex((r) => r.id === id);
  if (index !== -1) {
    reports[index].resolved = true;
    saveToStorage(MAINTENANCE_KEY, reports);
  }
}

// --- Admin ---

export function verifyAdminPin(pin: string): boolean {
  return pin === ADMIN_PIN;
}

// --- Analytics ---

export function getUsageStats(startDate: Date, endDate: Date) {
  const bookings = getBookings().filter((b) => {
    return b.date >= format(startDate, 'yyyy-MM-dd') && b.date <= format(endDate, 'yyyy-MM-dd');
  });

  const hourCounts: Record<string, number> = {};
  const courtCounts: Record<string, number> = {};
  const typeCounts: Record<string, number> = { tennis: 0, squash: 0 };

  for (const b of bookings) {
    const hour = b.startTime.split(':')[0];
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;

    const court = COURTS.find((c) => c.id === b.courtId);
    if (court) {
      courtCounts[court.name] = (courtCounts[court.name] || 0) + 1;
      typeCounts[court.type] = (typeCounts[court.type] || 0) + 1;
    }
  }

  return {
    totalBookings: bookings.length,
    hourCounts,
    courtCounts,
    typeCounts,
    peakHour: Object.entries(hourCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || 'N/A',
  };
}

export function getCourtsByType(type: CourtType) {
  return COURTS.filter((c) => c.type === type);
}
