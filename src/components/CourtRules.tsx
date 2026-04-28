import React from 'react';
import { useNavigate } from 'react-router-dom';
import { COURT_RULES } from '../types';
import { ChevronLeftIcon, BookOpenIcon, ClockIcon } from './Icons';

export default function CourtRules() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate('/')}>
        <ChevronLeftIcon size={16} /> Back
      </button>
      <h1>Court Rules & Information</h1>

      <div className="rules-card">
        <h3><BookOpenIcon size={18} color="var(--gold)" /> Booking Rules</h3>
        <ul className="rules-list">
          {COURT_RULES.map((rule, i) => (
            <li key={i}>{rule}</li>
          ))}
        </ul>
      </div>

      <div className="rules-card">
        <h3><ClockIcon size={18} color="var(--gold)" /> Lighting Information</h3>
        <p>Court lights operate automatically from dusk and switch off at 19:00.</p>
        <p>If lights are not working, please report using the maintenance button on the court schedule page.</p>
      </div>

      <div className="rules-card">
        <h3><ClockIcon size={18} color="var(--gold)" /> Operating Hours</h3>
        <p>Courts are available daily from <strong>06:00</strong> to <strong>18:30</strong>.</p>
      </div>
    </div>
  );
}
