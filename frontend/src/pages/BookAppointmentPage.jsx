import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { createAppointment, fetchDoctors } from '../services/api';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Doctor list fetched from GET /api/v1/doctors
  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  // Controlled booking form state
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [selectedVisitType, setSelectedVisitType] = useState('in-person');

  // Submission feedback state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDoctors() {
      setDoctorsLoading(true);
      setDoctorsError('');
      try {
        const data = await fetchDoctors();
        if (!isMounted) return;
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable) || list[0];
        if (firstAvailable) {
          setSelectedDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!isMounted) return;
        setDoctorsError(err.message || 'Unable to load doctors.');
      } finally {
        if (isMounted) {
          setDoctorsLoading(false);
        }
      }
    }

    loadDoctors();

    return () => {
      isMounted = false;
    };
  }, []);

  // Derive payable fee during render directly from selected doctor and visit type
  const selectedDoctor = doctors.find((doc) => doc._id === selectedDoctorId);
  const payableFee = selectedDoctor
    ? selectedVisitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const todayISO = new Date().toISOString().split('T')[0];

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setBookedAppointment(null);

    if (!selectedDoctorId) {
      setSubmitError('Please select a doctor.');
      return;
    }
    if (!selectedDate) {
      setSubmitError('Please choose an appointment date.');
      return;
    }
    if (selectedDate < todayISO) {
      setSubmitError('Appointment date cannot be in the past.');
      return;
    }

    setSubmitting(true);
    try {
      // Do not send a trusted fee from the frontend; server calculates the final fee
      const response = await createAppointment(
        {
          doctorId: selectedDoctorId,
          date: selectedDate,
          timeSlot: selectedTimeSlot,
          visitType: selectedVisitType,
        },
        token
      );
      setBookedAppointment(response.appointment);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Could not book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p>Select your preferred doctor, date, time slot, and consultation mode.</p>
      </div>

      <section className="card">
        {doctorsLoading && (
          <div className="loading-banner">Loading available doctors...</div>
        )}

        {doctorsError && <div className="alert alert-error">{doctorsError}</div>}

        {submitError && <div className="alert alert-error">{submitError}</div>}

        {bookedAppointment && (
          <div className="alert alert-success">
            <strong>Appointment Confirmed!</strong> Your appointment number is{' '}
            <strong>{bookedAppointment.appointmentNo}</strong> (Fee: ₹
            {bookedAppointment.fee}).{' '}
            <Link to="/my-appointments">View My Appointments</Link>
          </div>
        )}

        {!doctorsLoading && !doctorsError && (
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor">Select Doctor</label>
              <select
                id="doctor"
                className="form-control"
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
              >
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.name} — {doctor.specialization} (₹{doctor.consultationFee})
                    {doctor.isAvailable ? '' : ' [Unavailable]'}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Appointment Date</label>
              <input
                id="date"
                type="date"
                className="form-control"
                min={todayISO}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                className="form-control"
                value={selectedTimeSlot}
                onChange={(e) => setSelectedTimeSlot(e.target.value)}
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Visit Type</label>
              <div className="radio-group">
                <label
                  className={`radio-option ${
                    selectedVisitType === 'in-person' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={selectedVisitType === 'in-person'}
                    onChange={(e) => setSelectedVisitType(e.target.value)}
                  />
                  In-person
                </label>

                <label
                  className={`radio-option ${
                    selectedVisitType === 'video' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={selectedVisitType === 'video'}
                    onChange={(e) => setSelectedVisitType(e.target.value)}
                  />
                  Video (20% off)
                </label>
              </div>
            </div>

            <div className="fee-summary-box">
              <span>
                Payable fee: {payableFee !== null ? `₹${payableFee}` : '₹—'}
              </span>
              {selectedVisitType === 'video' && (
                <small style={{ fontWeight: 500 }}>
                  80% of consultation fee applied
                </small>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || doctors.length === 0}
            >
              {submitting ? 'Booking appointment...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

export default BookAppointmentPage;
