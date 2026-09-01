import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CourtType, COURTS } from '../types';
import {
  TennisIcon,
  SquashIcon,
  CalendarIcon,
  ClockIcon,
  ShieldIcon,
  BookOpenIcon,
  GolfIcon,
} from './Icons';

const sportMeta: Record<CourtType, { label: string; accent: string; availability: string[] }> = {
  tennis: {
    label: 'Tennis',
    accent: 'var(--tennis)',
    availability: ['08:00 AM', '10:30 AM', '12:00 PM', '03:30 PM'],
  },
  squash: {
    label: 'Squash',
    accent: 'var(--squash)',
    availability: ['07:30 AM', '09:00 AM', '01:00 PM', '04:00 PM'],
  },
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [selectedSport, setSelectedSport] = useState<CourtType>('tennis');

  const selectedCourts = useMemo(
    () => COURTS.filter((court) => court.type === selectedSport),
    [selectedSport]
  );

  const selectedSportInfo = sportMeta[selectedSport];

  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <GolfIcon size={20} color="#c9a84c" />
            <span>Blue Valley Golf Estate</span>
          </div>

          <h1>Book your next game in minutes.</h1>
          <p className="hero-subtitle">
            Reserve premium tennis and squash courts with a simple, fast booking flow built for residents.
          </p>

          <div className="sport-switcher" role="tablist" aria-label="Court categories">
            {(['tennis', 'squash'] as CourtType[]).map((sport) => (
              <button
                key={sport}
                type="button"
                className={`sport-pill ${selectedSport === sport ? 'active' : ''}`}
                onClick={() => setSelectedSport(sport)}
              >
                {sport === 'tennis' ? <TennisIcon size={18} /> : <SquashIcon size={18} />}
                {sportMeta[sport].label}
              </button>
            ))}
          </div>

          <div className="hero-actions">
            <button className="btn btn-gold btn-lg" onClick={() => navigate(`/courts/${selectedSport}`)}>
              <TennisIcon size={20} />
              Reserve {selectedSportInfo.label}
            </button>
            <button className="btn btn-gold-outline btn-lg" onClick={() => navigate('/my-bookings')}>
              <CalendarIcon size={20} />
              My Bookings
            </button>
          </div>
        </div>

        <div className="hero-spotlight">
          <div className="spotlight-card" style={{ borderColor: selectedSportInfo.accent }}>
            <div className="spotlight-header">
              <span>{selectedSportInfo.label} courts</span>
              <span className="status-pill">Available now</span>
            </div>

            <div className="mini-stats">
              <div className="mini-stat">
                <strong>{selectedCourts.length}</strong>
                <span>Courts</span>
              </div>
              <div className="mini-stat">
                <strong>4</strong>
                <span>Open slots</span>
              </div>
              <div className="mini-stat">
                <strong>2h</strong>
                <span>Max booking</span>
              </div>
            </div>

            <ul className="availability-list">
              {selectedSportInfo.availability.map((slot) => (
                <li key={slot}>
                  <span className="dot" />
                  {slot}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hero-wave">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0,60 C360,120 1080,0 1440,60 L1440,120 L0,120 Z" fill="var(--bg-main)" />
          </svg>
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">How It Works</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <CalendarIcon size={28} color="var(--gold)" />
            </div>
            <h3>Pick your court</h3>
            <p>Choose your sport, review the schedule, and select the court that fits your session.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <ClockIcon size={28} color="var(--gold)" />
            </div>
            <h3>Select a time</h3>
            <p>Browse the daily or weekly view and lock in your preferred 30-minute slot with ease.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <ShieldIcon size={28} color="var(--gold)" />
            </div>
            <h3>Confirm and play</h3>
            <p>Enter your details, confirm instantly, and head straight onto the court.</p>
          </div>
        </div>
      </section>

      <section className="quick-links-section">
        <div className="quick-links-grid">
          <button className="quick-link-card" onClick={() => navigate('/courts/tennis')}>
            <TennisIcon size={36} color="var(--tennis)" />
            <span>Tennis Courts</span>
            <small>2 courts</small>
          </button>
          <button className="quick-link-card" onClick={() => navigate('/courts/squash')}>
            <SquashIcon size={36} color="var(--squash)" />
            <span>Squash Courts</span>
            <small>2 courts</small>
          </button>
          <button className="quick-link-card" onClick={() => navigate('/my-bookings')}>
            <CalendarIcon size={36} color="var(--gold)" />
            <span>My Bookings</span>
            <small>Manage trips</small>
          </button>
          <button className="quick-link-card" onClick={() => navigate('/rules')}>
            <BookOpenIcon size={36} color="var(--gold)" />
            <span>Court Rules</span>
            <small>Read before play</small>
          </button>
        </div>
      </section>

      <section className="info-bar">
        <div className="info-item">
          <ClockIcon size={18} color="var(--gold)" />
          <span>Open 06:00 – 18:30 daily</span>
        </div>
        <div className="info-item">
          <CalendarIcon size={18} color="var(--gold)" />
          <span>Book up to 7 days ahead</span>
        </div>
        <div className="info-item">
          <ShieldIcon size={18} color="var(--gold)" />
          <span>Instant confirmation</span>
        </div>
      </section>
    </div>
  );
}
