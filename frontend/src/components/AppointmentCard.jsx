// Colour map for appointment status pill badges
const STATUS_COLOURS = {
  booked: { backgroundColor: '#DCEBFA', color: '#214A70' }, // Blue
  'checked-in': { backgroundColor: '#D2F2EE', color: '#185952' }, // Teal
  'in-consultation': { backgroundColor: '#FFE5C4', color: '#7A4311' }, // Orange
  completed: { backgroundColor: '#DCEEDB', color: '#245829' }, // Green
  cancelled: { backgroundColor: '#F1F2F3', color: '#4E5860' }, // Grey
};

// Format an ISO date string into DD/MM/YYYY
function formatDateDDMMYYYY(dateValue) {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateValue || '');
  }
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

// Presentational component: receives all data and callbacks through props
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOURS[status] || STATUS_COLOURS.cancelled;

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-details">
        <p>
          <strong>Doctor:</strong> {doctorName}
        </p>
        <p>
          <strong>Date:</strong> {formatDateDDMMYYYY(date)}
        </p>
        <p>
          <strong>Time Slot:</strong> {timeSlot}
        </p>
        <p>
          <strong>Visit Type:</strong>{' '}
          {visitType === 'video' ? 'Video Consultation' : 'In-person'}
        </p>
        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>
      </div>

      {status === 'booked' && (
        <div className="appointment-card-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;
