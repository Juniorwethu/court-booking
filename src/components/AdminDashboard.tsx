import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarIcon, SettingsIcon, WrenchIcon, SearchIcon, ChevronLeftIcon } from './Icons';
import { format, addDays, parse, startOfWeek, endOfWeek, eachDayOfInterval, subDays } from 'date-fns';
import { COURTS, Booking, CourtType } from '../types';
import {
  getBookings,
  getBookingsForDate,
  adminCancelBooking,
  verifyAdminPin,
  createBooking,
  generateTimeSlots,
  getMaintenanceReports,
  resolveMaintenanceReport,
  getUsageStats,
  getWaitlist,
  removeFromWaitlist,
} from '../store';

type AdminTab = 'calendar' | 'create' | 'block' | 'stats' | 'maintenance' | 'waitlist';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('calendar');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPin(pin)) {
      setAuthenticated(true);
    } else {
      setPinError('Invalid PIN. (Hint: 1234)');
    }
  };

  if (!authenticated) {
    return (
      <div className="page">
        <button className="btn-back" onClick={() => navigate('/')}>
          <ChevronLeftIcon size={18} /> Back
        </button>
        <h1>Admin Access</h1>
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="pin">Admin PIN</label>
            <input
              id="pin"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN"
              maxLength={10}
              autoFocus
            />
          </div>
          {pinError && <div className="error-msg">{pinError}</div>}
          <button type="submit" className="btn btn-primary">
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="page admin-page">
      <button className="btn-back" onClick={() => navigate('/')}>
        <ChevronLeftIcon size={18} /> Back
      </button>
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        {([
          ['calendar', 'Calendar'],
          ['create', 'Book'],
          ['block', 'Block Time'],
          ['stats', 'Stats'],
          ['maintenance', 'Maintenance'],
          ['waitlist', 'Waitlist'],
        ] as [AdminTab, string][]).map(([tab, label]) => (
          <button
            key={tab}
            className={`admin-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="admin-content">
        {activeTab === 'calendar' && <AdminCalendar refreshKey={refreshKey} />}
        {activeTab === 'create' && <AdminCreateBooking onCreated={() => setRefreshKey((k) => k + 1)} />}
        {activeTab === 'block' && <AdminBlockTime onBlocked={() => setRefreshKey((k) => k + 1)} />}
        {activeTab === 'stats' && <AdminStats />}
        {activeTab === 'maintenance' && <AdminMaintenance />}
        {activeTab === 'waitlist' && <AdminWaitlist />}
      </div>
    </div>
  );
}

function AdminCalendar({ refreshKey }: { refreshKey: number }) {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(format(today, 'yyyy-MM-dd'));
  const [selectedCourt, setSelectedCourt] = useState<string>('all');

  const bookings = useMemo(() => {
    const all = getBookingsForDate(selectedDate, selectedCourt === 'all' ? undefined : selectedCourt);
    return all.sort((a, b) => a.startTime.localeCompare(b.startTime));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, selectedCourt, refreshKey]);

  const handleCancel = (id: string) => {
    if (window.confirm('Cancel this booking? (Admin override – no time restriction)')) {
      adminCancelBooking(id);
      window.location.reload();
    }
  };

  return (
    <div>
      <div className="admin-filters">
        <div className="form-group">
          <label>Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label>Court</label>
          <select value={selectedCourt} onChange={(e) => setSelectedCourt(e.target.value)}>
            <option value="all">All Courts</option>
            {COURTS.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state"><p>No bookings for this date.</p></div>
      ) : (
        <div className="admin-booking-list">
          {bookings.map((b) => (
            <div key={b.id} className={`admin-booking-item ${b.isBlocked ? 'blocked' : ''}`}>
              <div className="admin-booking-info">
                <strong>{COURTS.find((c) => c.id === b.courtId)?.name}</strong>
                <span>{b.startTime} – {b.endTime}</span>
                {b.isBlocked ? (
                  <span className="badge blocked">{b.blockReason || 'Blocked'}</span>
                ) : (
                  <>
                    <span>{b.name} ({b.houseUnit})</span>
                    {b.isAdminBooking && <span className="badge admin">Admin</span>}
                  </>
                )}
              </div>
              <button className="btn btn-sm btn-danger" onClick={() => handleCancel(b.id)}>
                Cancel
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminCreateBooking({ onCreated }: { onCreated: () => void }) {
  const [courtId, setCourtId] = useState(COURTS[0].id);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:00');
  const [name, setName] = useState('');
  const [houseUnit, setHouseUnit] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !houseUnit.trim()) {
      setError('Name and unit are required.');
      return;
    }

    try {
      createBooking({
        courtId,
        date,
        startTime,
        endTime,
        name: name.trim(),
        houseUnit: houseUnit.trim(),
        contactNumber: contact.trim(),
        isAdminBooking: true,
        isBlocked: false,
      });
      setSuccess('Booking created successfully.');
      setName('');
      setHouseUnit('');
      setContact('');
      onCreated();
    } catch (err: any) {
      setError(err.message || 'Failed to create booking.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="booking-form">
      <h3>Book on Behalf of Resident</h3>
      <div className="form-row">
        <div className="form-group">
          <label>Court</label>
          <select value={courtId} onChange={(e) => setCourtId(e.target.value)}>
            {COURTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Start Time</label>
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </div>
        <div className="form-group">
          <label>End Time</label>
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>House / Unit</label>
        <input type="text" value={houseUnit} onChange={(e) => setHouseUnit(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Contact</label>
        <input type="tel" value={contact} onChange={(e) => setContact(e.target.value)} />
      </div>

      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      <button type="submit" className="btn btn-primary">Create Booking</button>
    </form>
  );
}

function AdminBlockTime({ onBlocked }: { onBlocked: () => void }) {
  const [courtId, setCourtId] = useState(COURTS[0].id);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:00');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      createBooking({
        courtId,
        date,
        startTime,
        endTime,
        name: 'BLOCKED',
        houseUnit: 'ADMIN',
        contactNumber: '',
        isAdminBooking: true,
        isBlocked: true,
        blockReason: reason.trim() || 'Maintenance',
      });
      setSuccess('Time blocked successfully.');
      setReason('');
      onBlocked();
    } catch (err: any) {
      setError(err.message || 'Failed to block time.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="booking-form">
      <h3>Block Court Time</h3>
      <p className="form-hint">Block time for maintenance, events, or coaching sessions.</p>
      <div className="form-row">
        <div className="form-group">
          <label>Court</label>
          <select value={courtId} onChange={(e) => setCourtId(e.target.value)}>
            {COURTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Start</label>
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </div>
        <div className="form-group">
          <label>End</label>
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>Reason</label>
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Maintenance, Coaching, Event"
        />
      </div>

      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      <button type="submit" className="btn btn-primary">Block Time</button>
    </form>
  );
}

function AdminStats() {
  const today = new Date();
  const [range, setRange] = useState<'week' | 'month'>('week');

  const stats = useMemo(() => {
    const start = range === 'week' ? subDays(today, 7) : subDays(today, 30);
    return getUsageStats(start, today);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  return (
    <div>
      <h3>Usage Statistics</h3>
      <div className="admin-filters">
        <button className={`toggle-btn ${range === 'week' ? 'active' : ''}`} onClick={() => setRange('week')}>
          Last 7 Days
        </button>
        <button className={`toggle-btn ${range === 'month' ? 'active' : ''}`} onClick={() => setRange('month')}>
          Last 30 Days
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.totalBookings}</div>
          <div className="stat-label">Total Bookings</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.typeCounts.tennis || 0}</div>
          <div className="stat-label">Tennis Bookings</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.typeCounts.squash || 0}</div>
          <div className="stat-label">Squash Bookings</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.peakHour !== 'N/A' ? `${stats.peakHour}:00` : 'N/A'}</div>
          <div className="stat-label">Peak Hour</div>
        </div>
      </div>

      {Object.keys(stats.courtCounts).length > 0 && (
        <div className="stats-breakdown">
          <h4>By Court</h4>
          {Object.entries(stats.courtCounts).map(([court, count]) => (
            <div key={court} className="stat-bar">
              <span className="stat-bar-label">{court}</span>
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill"
                  style={{ width: `${(count / stats.totalBookings) * 100}%` }}
                />
              </div>
              <span className="stat-bar-value">{count}</span>
            </div>
          ))}
        </div>
      )}

      {Object.keys(stats.hourCounts).length > 0 && (
        <div className="stats-breakdown">
          <h4>By Hour</h4>
          {Object.entries(stats.hourCounts)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([hour, count]) => (
              <div key={hour} className="stat-bar">
                <span className="stat-bar-label">{hour}:00</span>
                <div className="stat-bar-track">
                  <div
                    className="stat-bar-fill"
                    style={{
                      width: `${(count / Math.max(...Object.values(stats.hourCounts))) * 100}%`,
                    }}
                  />
                </div>
                <span className="stat-bar-value">{count}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function AdminMaintenance() {
  const [reports, setReports] = useState(getMaintenanceReports);

  const handleResolve = (id: string) => {
    resolveMaintenanceReport(id);
    setReports(getMaintenanceReports());
  };

  const open = reports.filter((r) => !r.resolved);
  const resolved = reports.filter((r) => r.resolved);

  return (
    <div>
      <h3>Maintenance Reports</h3>

      {open.length === 0 && resolved.length === 0 && (
        <div className="empty-state"><p>No maintenance reports.</p></div>
      )}

      {open.length > 0 && (
        <>
          <h4>Open Issues ({open.length})</h4>
          {open.map((r) => (
            <div key={r.id} className="maintenance-item open">
              <div>
                <strong>{COURTS.find((c) => c.id === r.courtId)?.name}</strong>
                <p>{r.description}</p>
                <small>Reported by {r.reportedBy} on {format(new Date(r.createdAt), 'MMM d, yyyy')}</small>
              </div>
              <button className="btn btn-sm btn-primary" onClick={() => handleResolve(r.id)}>
                Mark Resolved
              </button>
            </div>
          ))}
        </>
      )}

      {resolved.length > 0 && (
        <>
          <h4>Resolved ({resolved.length})</h4>
          {resolved.map((r) => (
            <div key={r.id} className="maintenance-item resolved">
              <div>
                <strong>{COURTS.find((c) => c.id === r.courtId)?.name}</strong>
                <p>{r.description}</p>
                <small>Reported by {r.reportedBy}</small>
              </div>
              <span className="badge resolved">Resolved</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function AdminWaitlist() {
  const [entries, setEntries] = useState(getWaitlist);

  const handleRemove = (id: string) => {
    removeFromWaitlist(id);
    setEntries(getWaitlist());
  };

  return (
    <div>
      <h3>Waitlist</h3>
      {entries.length === 0 ? (
        <div className="empty-state"><p>No waitlist entries.</p></div>
      ) : (
        entries.map((w) => (
          <div key={w.id} className="waitlist-item">
            <div>
              <strong>{COURTS.find((c) => c.id === w.courtId)?.name}</strong>
              <span>{w.date} {w.startTime}–{w.endTime}</span>
              <span>{w.name} ({w.houseUnit})</span>
            </div>
            <button className="btn btn-sm btn-danger" onClick={() => handleRemove(w.id)}>
              Remove
            </button>
          </div>
        ))
      )}
    </div>
  );
}
