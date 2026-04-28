import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { format, addMinutes, parse } from 'date-fns';
import {
  COURTS,
  SLOT_DURATION_MINUTES,
  MAX_BOOKING_SLOTS,
  BOOKING_END_HOUR,
  BOOKING_END_MINUTE,
} from '../types';
import { generateTimeSlots, canBookSlot, createBooking } from '../store';
import { ChevronLeftIcon, CheckCircleIcon } from './Icons';

export default function BookingForm() {
  const { courtId } = useParams<{ courtId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const court = COURTS.find((c) => c.id === courtId);
  const dateParam = searchParams.get('date') || format(new Date(), 'yyyy-MM-dd');
  const timeParam = searchParams.get('time') || '06:00';

  const [name, setName] = useState('');
  const [houseUnit, setHouseUnit] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [guestName, setGuestName] = useState('');
  const [isGuest, setIsGuest] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([timeParam]);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [bookingId, setBookingId] = useState('');

  const slots = useMemo(() => {
    if (!courtId) return [];
    return generateTimeSlots(dateParam, courtId);
  }, [dateParam, courtId]);

  if (!court) {
    return <div className="page"><p>Court not found.</p></div>;
  }

  const calculateEndTime = (selectedTimes: string[]): string => {
    if (selectedTimes.length === 0) return timeParam;
    const sorted = [...selectedTimes].sort();
    const last = sorted[sorted.length - 1];
    const [h, m] = last.split(':').map(Number);
    const dt = new Date(2000, 0, 1, h, m);
    const end = addMinutes(dt, SLOT_DURATION_MINUTES);
    return format(end, 'HH:mm');
  };

  const startTime = [...selectedSlots].sort()[0] || timeParam;
  const endTime = calculateEndTime(selectedSlots);

  const toggleSlot = (time: string) => {
    setError('');
    const slot = slots.find((s) => s.time === time);
    if (!slot || !slot.available) return;

    let newSlots: string[];
    if (selectedSlots.includes(time)) {
      newSlots = selectedSlots.filter((t) => t !== time);
    } else {
      newSlots = [...selectedSlots, time].sort();
    }

    // Ensure contiguous selection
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
      setError(`Maximum ${MAX_BOOKING_SLOTS} slots (${(MAX_BOOKING_SLOTS * SLOT_DURATION_MINUTES) / 60} hours).`);
      return;
    }

    setSelectedSlots(newSlots);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!houseUnit.trim()) {
      setError('Please enter your house/unit number.');
      return;
    }
    if (selectedSlots.length === 0) {
      setError('Please select at least one time slot.');
      return;
    }

    const check = canBookSlot(dateParam, court.id, startTime, endTime, houseUnit);
    if (!check.canBook) {
      setError(check.reason || 'Cannot book this slot.');
      return;
    }

    const booking = createBooking({
      courtId: court.id,
      date: dateParam,
      startTime,
      endTime,
      name: name.trim(),
      houseUnit: houseUnit.trim(),
      contactNumber: contactNumber.trim(),
      isAdminBooking: false,
      isBlocked: false,
      guestName: isGuest ? guestName.trim() : undefined,
    });

    setBookingId(booking.id);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="page confirmation-page">
        <div className="confirmation-card">
          <div className="confirmation-icon"><CheckCircleIcon size={48} color="var(--success)" /></div>
          <h1>Booking Confirmed!</h1>
          <div className="confirmation-details">
            <p><strong>Court:</strong> {court.name}</p>
            <p><strong>Date:</strong> {format(parse(dateParam, 'yyyy-MM-dd', new Date()), 'EEEE, MMM d, yyyy')}</p>
            <p><strong>Time:</strong> {startTime} – {endTime}</p>
            <p><strong>Booked by:</strong> {name}</p>
            <p><strong>Unit:</strong> {houseUnit}</p>
            {isGuest && guestName && <p><strong>Guest:</strong> {guestName}</p>}
            <p className="booking-ref"><strong>Ref:</strong> {bookingId.slice(0, 8).toUpperCase()}</p>
          </div>
          <p className="confirmation-note">
            Save your reference number to manage your booking.
          </p>
          <div className="confirmation-actions">
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              Back to Home
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/my-bookings')}>
              My Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate(`/book/${courtId}`)}>
        <ChevronLeftIcon size={16} /> Back to Schedule
      </button>
      <h1>Book {court.name}</h1>
      <p className="subtitle">
        {format(parse(dateParam, 'yyyy-MM-dd', new Date()), 'EEEE, MMM d, yyyy')}
      </p>

      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-section">
          <h3>Select Time Slots</h3>
          <p className="form-hint">
            Select 1–{MAX_BOOKING_SLOTS} consecutive slots ({SLOT_DURATION_MINUTES} min each).
            Max {(MAX_BOOKING_SLOTS * SLOT_DURATION_MINUTES) / 60} hours.
          </p>
          <div className="slot-picker">
            {slots.map((slot) => (
              <button
                key={slot.time}
                type="button"
                className={`slot-pick ${
                  selectedSlots.includes(slot.time) ? 'selected' : ''
                } ${slot.available ? '' : 'unavailable'}`}
                onClick={() => toggleSlot(slot.time)}
                disabled={!slot.available}
              >
                {slot.label}
              </button>
            ))}
          </div>
          {selectedSlots.length > 0 && (
            <p className="selected-summary">
              Selected: <strong>{startTime} – {endTime}</strong> (
              {selectedSlots.length * SLOT_DURATION_MINUTES} min)
            </p>
          )}
        </div>

        <div className="form-section">
          <h3>Your Details</h3>
          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
              autoComplete="name"
            />
          </div>
          <div className="form-group">
            <label htmlFor="houseUnit">House / Unit Number *</label>
            <input
              id="houseUnit"
              type="text"
              value={houseUnit}
              onChange={(e) => setHouseUnit(e.target.value)}
              placeholder="e.g. Unit 42"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact">Contact Number (optional)</label>
            <input
              id="contact"
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="e.g. 082 123 4567"
              autoComplete="tel"
            />
          </div>
        </div>

        <div className="form-section">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isGuest}
              onChange={(e) => setIsGuest(e.target.checked)}
            />
            Booking for a guest
          </label>
          {isGuest && (
            <div className="form-group">
              <label htmlFor="guestName">Guest Name</label>
              <input
                id="guestName"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Guest's name"
              />
            </div>
          )}
        </div>

        {error && <div className="error-msg">{error}</div>}

        <button type="submit" className="btn btn-primary btn-lg">
          Confirm Booking
        </button>
      </form>
    </div>
  );
}
