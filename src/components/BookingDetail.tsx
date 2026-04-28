import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, parse } from 'date-fns';
import { COURTS } from '../types';
import { getBookingById } from '../store';
import { ChevronLeftIcon, CalendarIcon, ClockIcon } from './Icons';

export default function BookingDetail() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();

  const booking = bookingId ? getBookingById(bookingId) : undefined;
  const court = booking ? COURTS.find((c) => c.id === booking.courtId) : undefined;

  if (!booking || !court) {
    return (
      <div className="page">
        <p>Booking not found.</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate(-1)}>
        <ChevronLeftIcon size={16} /> Back
      </button>
      <h1>Booking Details</h1>
      <div className="detail-card">
        <div className="detail-row">
          <CalendarIcon size={16} color="var(--gold)" />
          <div>
            <strong>Court</strong>
            <p>{court.name}</p>
          </div>
        </div>
        <div className="detail-row">
          <CalendarIcon size={16} color="var(--gold)" />
          <div>
            <strong>Date</strong>
            <p>{format(parse(booking.date, 'yyyy-MM-dd', new Date()), 'EEEE, MMM d, yyyy')}</p>
          </div>
        </div>
        <div className="detail-row">
          <ClockIcon size={16} color="var(--gold)" />
          <div>
            <strong>Time</strong>
            <p>{booking.startTime} – {booking.endTime}</p>
          </div>
        </div>
        <div className="detail-row">
          <div>
            <strong>Status</strong>
            <p>{booking.isBlocked ? (booking.blockReason || 'Blocked') : 'Reserved'}</p>
          </div>
        </div>
        <p className="booking-ref-small">Ref: {booking.id.slice(0, 8).toUpperCase()}</p>
      </div>
    </div>
  );
}
