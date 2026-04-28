import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CourtType, COURTS } from '../types';
import { TennisIcon, SquashIcon, ArrowRightIcon, ChevronLeftIcon } from './Icons';

export default function CourtList() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const courtType = type as CourtType;
  const courts = COURTS.filter((c) => c.type === courtType);

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate('/book')}>
        <ChevronLeftIcon size={16} /> Back
      </button>
      <h1>{courtType === 'tennis' ? 'Tennis' : 'Squash'} Courts</h1>
      <p className="subtitle">Select a court to view availability</p>

      <div className="court-list">
        {courts.map((court) => (
          <button
            key={court.id}
            className={`court-card ${courtType}`}
            onClick={() => navigate(`/book/${court.id}`)}
          >
            <span className="court-card-icon">
              {courtType === 'tennis'
                ? <TennisIcon size={32} color="var(--tennis)" />
                : <SquashIcon size={32} color="var(--squash)" />}
            </span>
            <div className="court-card-info">
              <h3>{court.name}</h3>
              <p>View schedule & book</p>
            </div>
            <span className="court-card-arrow"><ArrowRightIcon size={18} color="var(--gray-400)" /></span>
          </button>
        ))}
      </div>
    </div>
  );
}
