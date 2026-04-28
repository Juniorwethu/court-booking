import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import CourtSelection from './components/CourtSelection';
import CourtList from './components/CourtList';
import DaySchedule from './components/DaySchedule';
import BookingForm from './components/BookingForm';
import BookingDetail from './components/BookingDetail';
import MyBookings from './components/MyBookings';
import EditBooking from './components/EditBooking';
import MaintenanceForm from './components/MaintenanceForm';
import CourtRules from './components/CourtRules';
import AdminDashboard from './components/AdminDashboard';
import { GolfIcon } from './components/Icons';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="app-nav">
          <Link to="/" className="nav-brand">
            <GolfIcon size={22} color="var(--gold)" />
            <span>Blue Valley Courts</span>
          </Link>
          <div className="nav-links">
            <Link to="/book">Book</Link>
            <Link to="/my-bookings">My Bookings</Link>
            <Link to="/rules">Rules</Link>
            <Link to="/admin">Admin</Link>
          </div>
        </nav>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/book" element={<CourtSelection />} />
            <Route path="/courts/:type" element={<CourtList />} />
            <Route path="/book/:courtId" element={<DaySchedule />} />
            <Route path="/book/:courtId/new" element={<BookingForm />} />
            <Route path="/booking/:bookingId" element={<BookingDetail />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/edit/:bookingId" element={<EditBooking />} />
            <Route path="/maintenance/:courtId" element={<MaintenanceForm />} />
            <Route path="/rules" element={<CourtRules />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
        <footer className="app-footer">
          <GolfIcon size={18} color="var(--gold-muted)" />
          <p>Blue Valley Golf Estate &middot; Court Booking System</p>
          <p className="footer-sub">© 2026 All rights reserved</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
