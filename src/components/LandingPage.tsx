import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TennisIcon, SquashIcon, CalendarIcon, ClockIcon, ShieldIcon, BookOpenIcon, GolfIcon } from './Icons';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="hero-badge">
            <GolfIcon size={20} color="#c9a84c" />
            <span>Blue Valley Golf Estate</span>
          </div>
          <h1>Court Booking</h1>
          <p className="hero-subtitle">
            Reserve tennis and squash courts in seconds.
            <br />Simple, fast, and hassle-free.
          </p>
          <div className="hero-actions">
            <button className="btn btn-gold btn-lg" onClick={() => navigate('/courts/tennis')}>
              <TennisIcon size={20} />
              Book Tennis
            </button>
            <button className="btn btn-gold-outline btn-lg" onClick={() => navigate('/courts/squash')}>
              <SquashIcon size={20} />
              Book Squash
            </button>
          </div>
        </div>
        <div className="hero-wave">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0,60 C360,120 1080,0 1440,60 L1440,120 L0,120 Z" fill="var(--bg-main)" />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <h2 className="section-title">How It Works</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <CalendarIcon size={28} color="var(--gold)" />
            </div>
            <h3>Choose a Court</h3>
            <p>Pick from 2 tennis courts or 2 squash courts — view real-time availability at a glance.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <ClockIcon size={28} color="var(--gold)" />
            </div>
            <h3>Select Your Time</h3>
            <p>Browse the daily or weekly schedule and tap your preferred 30-minute slots. Book up to 2 hours.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <ShieldIcon size={28} color="var(--gold)" />
            </div>
            <h3>Confirm & Play</h3>
            <p>Enter your name and unit number, confirm your booking, and you're all set. It's that easy.</p>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="quick-links-section">
        <div className="quick-links-grid">
          <button className="quick-link-card" onClick={() => navigate('/courts/tennis')}>
            <TennisIcon size={36} color="var(--tennis)" />
            <span>Tennis Courts</span>
          </button>
          <button className="quick-link-card" onClick={() => navigate('/courts/squash')}>
            <SquashIcon size={36} color="var(--squash)" />
            <span>Squash Courts</span>
          </button>
          <button className="quick-link-card" onClick={() => navigate('/my-bookings')}>
            <CalendarIcon size={36} color="var(--gold)" />
            <span>My Bookings</span>
          </button>
          <button className="quick-link-card" onClick={() => navigate('/rules')}>
            <BookOpenIcon size={36} color="var(--gold)" />
            <span>Court Rules</span>
          </button>
        </div>
      </section>

      {/* Info Bar */}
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
