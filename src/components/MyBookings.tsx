import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parse } from 'date-fns';
import { COURTS, Booking } from '../types';
import { getBookings, cancelBooking } from '../store';
import { ChevronLeftIcon, CalendarIcon, ClockIcon, UserIcon, SearchIcon } from './Icons';

export default function MyBookings() {
  const navigate = useNavigate();
  const [searchRef, setSearchRef] = useState('');
  const [houseUnit, setHouseUnit] = useState('');
  const [results, setResults] = useState<Booking[]>([]);
  const [searched, setSearched] = useState(false);
  const [message, setMessage] = useState('');


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const allBookings = getBookings();

    let filtered: Booking[];
    if (searchRef.trim()) {
      filtered = allBookings.filter(
        (b) => b.id.toUpperCase().startsWith(searchRef.trim().toUpperCase())
      );
    } else if (houseUnit.trim()) {
      filtered = allBookings.filter(
        (b) => b.houseUnit.toLowerCase() === houseUnit.trim().toLowerCase()
      );
    } else {
      setMessage('Please enter a reference number or house/unit number.');
      return;
    }

    // Sort by date desc
    filtered.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.startTime.localeCompare(a.startTime);
    });

    setResults(filtered);
    setSearched(true);
  };

  const handleCancel = (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    const result = cancelBooking(id);
    if (result.success) {
      setMessage('Booking cancelled successfully.');
      setResults((prev) => prev.filter((b) => b.id !== id));
    } else {
      setMessage(result.reason || 'Could not cancel booking.');
    }
  };

  const getCourtName = (courtId: string) => {
    return COURTS.find((c) => c.id === courtId)?.name || courtId;
  };

  const isPast = (booking: Booking) => {
    const now = new Date();
    const bookDate = parse(booking.date, 'yyyy-MM-dd', new Date());
    const [h, m] = booking.endTime.split(':').map(Number);
    bookDate.setHours(h, m);
    return bookDate < now;
  };

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate('/')}>
        <ChevronLeftIcon size={16} /> Back
      </button>
      <h1>My Bookings</h1>

      <form onSubmit={handleSearch} className="search-form">
        <div className="form-group">
          <label htmlFor="ref">Reference Number</label>
          <input
            id="ref"
            type="text"
            value={searchRef}
            onChange={(e) => setSearchRef(e.target.value)}
            placeholder="e.g. A1B2C3D4"
          />
        </div>
        <div className="form-divider">or</div>
        <div className="form-group">
          <label htmlFor="unit">House / Unit Number</label>
          <input
            id="unit"
            type="text"
            value={houseUnit}
            onChange={(e) => setHouseUnit(e.target.value)}
            placeholder="e.g. Unit 42"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          <SearchIcon size={16} /> Search
        </button>
      </form>

      {message && <div className="info-msg">{message}</div>}

      {searched && results.length === 0 && (
        <div className="empty-state">
          <p>No bookings found.</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="booking-list">
          {results.map((booking) => {
            const past = isPast(booking);
            return (
              <div key={booking.id} className={`booking-card ${past ? 'past' : ''}`}>
                <div className="booking-card-header">
                  <span className="booking-court">{getCourtName(booking.courtId)}</span>
                  <span className={`booking-badge ${past ? 'past' : 'upcoming'}`}>
                    {past ? 'Past' : 'Upcoming'}
                  </span>
                </div>
                <div className="booking-card-body">
                  <p className="booking-detail-line">
                    <CalendarIcon size={14} color="var(--gold)" />
                    {format(parse(booking.date, 'yyyy-MM-dd', new Date()), 'EEE, MMM d, yyyy')}
                  </p>
                  <p className="booking-detail-line">
                    <ClockIcon size={14} color="var(--gold)" />
                    {booking.startTime} – {booking.endTime}
                  </p>
                  <p className="booking-detail-line">
                    <UserIcon size={14} color="var(--gold)" />
                    {booking.name}
                  </p>
                  {booking.guestName && (
                    <p className="booking-detail-line">
                      <UserIcon size={14} color="var(--gold)" />
                      Guest: {booking.guestName}
                    </p>
                  )}
                  <p className="booking-ref-small">
                    Ref: {booking.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
                {!past && (
                  <div className="booking-card-actions">
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() =>
                        navigate(
                          `/edit/${booking.id}`
                        )
                      }
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleCancel(booking.id)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
