import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CourtType, COURTS } from '../types';
import { TennisIcon, SquashIcon, CalendarIcon, BookOpenIcon, ArrowRightIcon } from './Icons';

export default function CourtSelection() {
  const navigate = useNavigate();

  const handleSelect = (type: CourtType) => {
    navigate(`/courts/${type}`);
  };

  const tennisCount = COURTS.filter((c) => c.type === 'tennis').length;
  const squashCount = COURTS.filter((c) => c.type === 'squash').length;

  return (
    <div className="page">
      <h1>Book a Court</h1>
      <p className="subtitle">Select a sport to view available courts</p>

      <div className="court-type-grid">
        <button className="court-type-card tennis" onClick={() => handleSelect('tennis')}>
          <div className="court-type-icon"><TennisIcon size={48} color="var(--tennis)" /></div>
          <h2>Tennis</h2>
          <p>{tennisCount} courts available</p>
          <span className="court-type-arrow"><ArrowRightIcon size={20} /></span>
        </button>

        <button className="court-type-card squash" onClick={() => handleSelect('squash')}>
          <div className="court-type-icon"><SquashIcon size={48} color="var(--squash)" /></div>
          <h2>Squash</h2>
          <p>{squashCount} courts available</p>
          <span className="court-type-arrow"><ArrowRightIcon size={20} /></span>
        </button>
      </div>

      <div className="quick-actions">
        <button className="btn btn-outline" onClick={() => navigate('/my-bookings')}>
          <CalendarIcon size={16} /> My Bookings
        </button>
        <button className="btn btn-outline" onClick={() => navigate('/rules')}>
          <BookOpenIcon size={16} /> Court Rules
        </button>
      </div>
    </div>
  );
}
