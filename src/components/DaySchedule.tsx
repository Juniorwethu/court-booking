import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, addDays, startOfDay, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { COURTS, ADVANCE_BOOKING_DAYS, SLOT_DURATION_MINUTES, TimeSlot } from '../types';
import { generateTimeSlots } from '../store';
import { ChevronLeftIcon, ChevronRightIcon, WrenchIcon } from './Icons';

type ViewMode = 'day' | 'week';

export default function DaySchedule() {
  const { courtId } = useParams<{ courtId: string }>();
  const navigate = useNavigate();
  const court = COURTS.find((c) => c.id === courtId);

  const today = startOfDay(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [refreshKey, setRefreshKey] = useState(0);

  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  const slots = useMemo(() => {
    if (!courtId) return [];
    return generateTimeSlots(dateStr, courtId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateStr, courtId, refreshKey]);

  const weekDays = useMemo(() => {
    const ws = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const we = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: ws, end: we });
  }, [selectedDate]);

  const weekSlots = useMemo(() => {
    if (viewMode !== 'week' || !courtId) return {};
    const result: Record<string, TimeSlot[]> = {};
    for (const day of weekDays) {
      const ds = format(day, 'yyyy-MM-dd');
      result[ds] = generateTimeSlots(ds, courtId);
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, weekDays, courtId, refreshKey]);

  if (!court) {
    return <div className="page"><p>Court not found.</p></div>;
  }

  const maxDate = addDays(today, ADVANCE_BOOKING_DAYS);

  const handleSlotClick = (slot: TimeSlot, date?: string) => {
    const bookDate = date || dateStr;
    if (slot.available) {
      navigate(`/book/${courtId}/new?date=${bookDate}&time=${slot.time}`);
    } else if (slot.booking) {
      navigate(`/booking/${slot.booking.id}`);
    }
  };

  const handlePrevDay = () => {
    const prev = addDays(selectedDate, viewMode === 'week' ? -7 : -1);
    if (prev >= today) setSelectedDate(prev);
  };

  const handleNextDay = () => {
    const next = addDays(selectedDate, viewMode === 'week' ? 7 : 1);
    if (next <= maxDate) setSelectedDate(next);
  };

  const dateButtons = [];
  for (let i = 0; i <= ADVANCE_BOOKING_DAYS; i++) {
    const d = addDays(today, i);
    dateButtons.push(d);
  }

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate(`/courts/${court.type}`)}>
        <ChevronLeftIcon size={16} /> Back
      </button>
      <h1>{court.name}</h1>

      <div className="view-toggle">
        <button
          className={`toggle-btn ${viewMode === 'day' ? 'active' : ''}`}
          onClick={() => setViewMode('day')}
        >
          Day
        </button>
        <button
          className={`toggle-btn ${viewMode === 'week' ? 'active' : ''}`}
          onClick={() => setViewMode('week')}
        >
          Week
        </button>
      </div>

      {viewMode === 'day' && (
        <>
          <div className="date-nav">
            <button className="nav-btn" onClick={handlePrevDay} disabled={selectedDate <= today}>
              ‹
            </button>
            <span className="date-label">{format(selectedDate, 'EEEE, MMM d, yyyy')}</span>
            <button className="nav-btn" onClick={handleNextDay} disabled={selectedDate >= maxDate}>
              ›
            </button>
          </div>

          <div className="date-pills">
            {dateButtons.map((d) => (
              <button
                key={d.toISOString()}
                className={`date-pill ${format(d, 'yyyy-MM-dd') === dateStr ? 'active' : ''}`}
                onClick={() => setSelectedDate(d)}
              >
                <span className="pill-day">{format(d, 'EEE')}</span>
                <span className="pill-date">{format(d, 'd')}</span>
              </button>
            ))}
          </div>

          <div className="schedule-grid">
            {slots.map((slot) => (
              <button
                key={slot.time}
                className={`slot ${slot.available ? 'available' : 'booked'} ${
                  slot.booking?.isBlocked ? 'blocked' : ''
                }`}
                onClick={() => handleSlotClick(slot)}
              >
                <span className="slot-time">{slot.label}</span>
                {slot.available ? (
                  <span className="slot-status">Available</span>
                ) : slot.booking?.isBlocked ? (
                  <span className="slot-status">{slot.booking.blockReason || 'Blocked'}</span>
                ) : (
                  <span className="slot-status">Booked</span>
                )}
              </button>
            ))}
          </div>
        </>
      )}

      {viewMode === 'week' && (
        <div className="week-view">
          <div className="date-nav">
            <button className="nav-btn" onClick={handlePrevDay}>
              ‹
            </button>
            <span className="date-label">
              {format(weekDays[0], 'MMM d')} – {format(weekDays[6], 'MMM d, yyyy')}
            </span>
            <button className="nav-btn" onClick={handleNextDay}>
              ›
            </button>
          </div>

          <div className="week-grid">
            <div className="week-header">
              <div className="week-time-label"></div>
              {weekDays.map((day) => (
                <div key={day.toISOString()} className="week-day-header">
                  <span>{format(day, 'EEE')}</span>
                  <span>{format(day, 'd')}</span>
                </div>
              ))}
            </div>
            <div className="week-body">
              {slots.map((slot) => (
                <div key={slot.time} className="week-row">
                  <div className="week-time-label">{slot.label}</div>
                  {weekDays.map((day) => {
                    const ds = format(day, 'yyyy-MM-dd');
                    const daySlot = weekSlots[ds]?.find((s) => s.time === slot.time);
                    const isPast = day < today;
                    return (
                      <button
                        key={ds}
                        className={`week-cell ${
                          isPast ? 'past' : daySlot?.available ? 'available' : 'booked'
                        } ${daySlot?.booking?.isBlocked ? 'blocked' : ''}`}
                        onClick={() => daySlot && !isPast && handleSlotClick(daySlot, ds)}
                        disabled={isPast}
                        title={
                          isPast
                            ? 'Past'
                            : daySlot?.available
                            ? 'Available'
                            : daySlot?.booking?.isBlocked
                            ? daySlot.booking.blockReason || 'Blocked'
                            : 'Booked'
                        }
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="schedule-legend">
        <span className="legend-item"><span className="legend-dot available"></span> Available</span>
        <span className="legend-item"><span className="legend-dot booked"></span> Booked</span>
        <span className="legend-item"><span className="legend-dot blocked"></span> Blocked</span>
      </div>

      <div className="quick-actions">
        <button
          className="btn btn-outline"
          onClick={() => navigate(`/maintenance/${courtId}`)}
        >
          <WrenchIcon size={16} /> Report Issue
        </button>
      </div>
    </div>
  );
}
