import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, parse, addMinutes } from 'date-fns';
import {
  COURTS,
  SLOT_DURATION_MINUTES,
  MAX_BOOKING_SLOTS,
} from '../types';
import { getBookingById, generateTimeSlots, canBookSlot, updateBooking } from '../store';
import { ChevronLeftIcon, CheckCircleIcon } from './Icons';

export default function EditBooking() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();

  const booking = bookingId ? getBookingById(bookingId) : undefined;

  const [selectedSlots, setSelectedSlots] = useState<string[]>(() => {
    if (!booking) return [];
    const slots: string[] = [];
    const [sh, sm] = booking.startTime.split(':').map(Number);
    const [eh, em] = booking.endTime.split(':').map(Number);
    let current = sh * 60 + sm;
    const end = eh * 60 + em;
    while (current < end) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      current += SLOT_DURATION_MINUTES;
    }
    return slots;
  });

  const [name, setName] = useState(booking?.name || '');
  const [houseUnit, setHouseUnit] = useState(booking?.houseUnit || '');
  const [contactNumber, setContactNumber] = useState(booking?.contactNumber || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const court = booking ? COURTS.find((c) => c.id === booking.courtId) : undefined;

  const slots = useMemo(() => {
    if (!booking) return [];
    return generateTimeSlots(booking.date, booking.courtId);
  }, [booking]);

  if (!booking || !court) {
    return (
      <div className="page">
        <p>Booking not found.</p>
        <button className="btn btn-primary" onClick={() => navigate('/my-bookings')}>
          Back to My Bookings
        </button>
      </div>
    );
  }

  const calculateEndTime = (selectedTimes: string[]): string => {
    if (selectedTimes.length === 0) return booking.startTime;
    const sorted = [...selectedTimes].sort();
    const last = sorted[sorted.length - 1];
    const [h, m] = last.split(':').map(Number);
    const dt = new Date(2000, 0, 1, h, m);
    const end = addMinutes(dt, SLOT_DURATION_MINUTES);
    return format(end, 'HH:mm');
  };

  const startTime = [...selectedSlots].sort()[0] || booking.startTime;
  const endTime = calculateEndTime(selectedSlots);

  const toggleSlot = (time: string) => {
    setError('');
    const slot = slots.find((s) => s.time === time);
    // Allow re-selecting own booked slots
    if (!slot) return;
    if (!slot.available && slot.booking?.id !== booking.id) return;

    let newSlots: string[];
    if (selectedSlots.includes(time)) {
      newSlots = selectedSlots.filter((t) => t !== time);
    } else {
      newSlots = [...selectedSlots, time].sort();
    }

    if (newSlots.length > 1) {
      const indices = newSlots.map((t) => slots.findIndex((s) => s.time === t)).sort((a, b) => a - b);
      for (let i = 1; i < indices.length; i++) {
        if (indices[i] - indices[i - 1] !== 1) {
          setError('Please select contiguous time slots.');
          return;
        }
      }
    }

    if (newSlots.length > MAX_BOOKING_SLOTS) {
      setError(`Maximum ${MAX_BOOKING_SLOTS} slots.`);
      return;
    }

    setSelectedSlots(newSlots);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (selectedSlots.length === 0) {
      setError('Select at least one time slot.');
      return;
    }

    const check = canBookSlot(booking.date, booking.courtId, startTime, endTime, houseUnit, booking.id);
    if (!check.canBook) {
      setError(check.reason || 'Cannot update booking.');
      return;
    }

    updateBooking(booking.id, {
      startTime,
      endTime,
      name: name.trim(),
      houseUnit: houseUnit.trim(),
      contactNumber: contactNumber.trim(),
    });

    setSuccess(true);
  };

  if (success) {
    return (
      <div className="page confirmation-page">
        <div className="confirmation-card">
          <div className="confirmation-icon"><CheckCircleIcon size={48} color="var(--success)" /></div>
          <h1>Booking Updated!</h1>
          <div className="confirmation-details">
            <p><strong>Court:</strong> {court.name}</p>
            <p><strong>Date:</strong> {format(parse(booking.date, 'yyyy-MM-dd', new Date()), 'EEEE, MMM d, yyyy')}</p>
            <p><strong>Time:</strong> {startTime} – {endTime}</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/my-bookings')}>
            Back to My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate('/my-bookings')}>
        <ChevronLeftIcon size={16} /> Back
      </button>
      <h1>Edit Booking</h1>
      <p className="subtitle">{court.name} – {format(parse(booking.date, 'yyyy-MM-dd', new Date()), 'EEE, MMM d, yyyy')}</p>

      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-section">
          <h3>Adjust Time</h3>
          <div className="slot-picker">
            {slots.map((slot) => {
              const isOwn = slot.booking?.id === booking.id;
              const canSelect = slot.available || isOwn;
              return (
                <button
                  key={slot.time}
                  type="button"
                  className={`slot-pick ${
                    selectedSlots.includes(slot.time) ? 'selected' : ''
                  } ${canSelect ? '' : 'unavailable'}`}
                  onClick={() => toggleSlot(slot.time)}
                  disabled={!canSelect}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
          {selectedSlots.length > 0 && (
            <p className="selected-summary">
              Selected: <strong>{startTime} – {endTime}</strong>
            </p>
          )}
        </div>

        <div className="form-section">
          <h3>Your Details</h3>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="unit">House / Unit</label>
            <input
              id="unit"
              type="text"
              value={houseUnit}
              onChange={(e) => setHouseUnit(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact">Contact</label>
            <input
              id="contact"
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <button type="submit" className="btn btn-primary btn-lg">
          Update Booking
        </button>
      </form>
    </div>
  );
}
