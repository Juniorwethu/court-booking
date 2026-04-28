import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { COURTS } from '../types';
import { createMaintenanceReport } from '../store';
import { ChevronLeftIcon, WrenchIcon } from './Icons';

export default function MaintenanceForm() {
  const { courtId } = useParams<{ courtId: string }>();
  const navigate = useNavigate();
  const court = COURTS.find((c) => c.id === courtId);

  const [description, setDescription] = useState('');
  const [reportedBy, setReportedBy] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!court) {
    return <div className="page"><p>Court not found.</p></div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please describe the issue.');
      return;
    }
    if (!reportedBy.trim()) {
      setError('Please enter your name.');
      return;
    }

    createMaintenanceReport({
      courtId: court.id,
      description: description.trim(),
      reportedBy: reportedBy.trim(),
    });

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="page confirmation-page">
        <div className="confirmation-card">
          <div className="confirmation-icon"><WrenchIcon size={48} color="var(--gold)" /></div>
          <h1>Issue Reported</h1>
          <p>Thank you for reporting. The estate management team has been notified.</p>
          <button className="btn btn-primary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate(-1)}>
        <ChevronLeftIcon size={16} /> Back
      </button>
      <h1>Report Issue – {court.name}</h1>

      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-group">
          <label htmlFor="desc">Description of Issue *</label>
          <textarea
            id="desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Net is damaged, lights not working..."
            rows={4}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="reporter">Your Name *</label>
          <input
            id="reporter"
            type="text"
            value={reportedBy}
            onChange={(e) => setReportedBy(e.target.value)}
            placeholder="Your name"
            required
          />
        </div>

        {error && <div className="error-msg">{error}</div>}

        <button type="submit" className="btn btn-primary btn-lg">
          Submit Report
        </button>
      </form>
    </div>
  );
}
