import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

function DoctorPanel() {
  const { user } = useContext(AuthContext);

  return (
    <div>
      <div className="page-header">
        <h1>Doctor Panel</h1>
        <p>Welcome, {user?.name || 'Doctor'}. Manage your daily clinic schedule here.</p>
      </div>

      <section className="card">
        <div className="alert alert-info">
          <strong>Appointment Status Workspace:</strong> Doctor queue and step-by-step
          appointment status controls (booked → checked-in → in-consultation → completed)
          connect via <code>PATCH /api/v1/appointments/:id/status</code>.
        </div>

        <div className="summary-grid">
          <div className="summary-tile yellow">
            <h3>Today&apos;s Queue</h3>
            <p>Placeholder summary area for upcoming patient consultations.</p>
          </div>
          <div className="summary-tile green">
            <h3>Status Progression</h3>
            <p>Forward-only consultation workflow supported by the backend API.</p>
          </div>
          <div className="summary-tile pink">
            <h3>Availability Cache</h3>
            <p>Updating availability via API clears the cached doctor list automatically.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DoctorPanel;
