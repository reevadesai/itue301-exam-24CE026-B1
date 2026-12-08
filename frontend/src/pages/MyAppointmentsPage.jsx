import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { AuthContext } from '../context/AuthContext';
import { cancelAppointmentById, fetchMyAppointments } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function MyAppointmentsPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');

  // Client-side filter state
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;

    async function loadAppointments() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchMyAppointments(token);
        if (!isMounted) return;
        setAppointments(data.appointments || []);
      } catch (err) {
        if (!isMounted) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadAppointments();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  // Cancel appointment by appointmentNo and update local state without refetching
  async function handleCancel(appointmentNo) {
    setCancelError('');
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const response = await cancelAppointmentById(target._id, token);
      const updatedAppointment = response.appointment;

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === updatedAppointment._id ? updatedAppointment : item
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setCancelError(err.message || 'Unable to cancel appointment.');
    }
  }

  // Combine status and visitType filters client-side on the fetched array
  const filteredAppointments = appointments.filter(
    (appointment) =>
      (statusFilter === 'All' || appointment.status === statusFilter) &&
      (visitTypeFilter === 'All' || appointment.visitType === visitTypeFilter)
  );

  return (
    <div>
      <div className="page-header">
        <h1>My Appointments</h1>
        <p>Track your upcoming visits, filter by status or visit type, and manage bookings.</p>
      </div>

      {cancelError && <div className="alert alert-error">{cancelError}</div>}

      {loading && (
        <div className="loading-banner">Loading your appointments...</div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <>
          <div className="filters-bar">
            <div className="filter-item">
              <label htmlFor="statusFilter">Filter by Status</label>
              <select
                id="statusFilter"
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {STATUS_OPTIONS.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-item">
              <label htmlFor="visitTypeFilter">Filter by Visit Type</label>
              <select
                id="visitTypeFilter"
                className="form-control"
                value={visitTypeFilter}
                onChange={(e) => setVisitTypeFilter(e.target.value)}
              >
                {VISIT_TYPE_OPTIONS.map((typeOption) => (
                  <option key={typeOption} value={typeOption}>
                    {typeOption}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="empty-state">
              <p>
                {appointments.length === 0
                  ? 'You have not booked any appointments yet.'
                  : 'No appointments match the selected filters.'}
              </p>
              <Link to="/book" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
                Book an Appointment
              </Link>
            </div>
          ) : (
            <div className="appointments-grid">
              {filteredAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment._id || appointment.appointmentNo}
                  appointmentNo={appointment.appointmentNo}
                  doctorName={appointment.doctorId?.name || 'Clinic Doctor'}
                  date={appointment.date}
                  timeSlot={appointment.timeSlot}
                  visitType={appointment.visitType}
                  status={appointment.status}
                  fee={appointment.fee}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
