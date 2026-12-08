const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

// Allowed forward-only status transitions for Doctor Panel
const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

// Generate a readable unique appointment number (e.g., MS-482910-123)
function generateAppointmentNo() {
  const timePart = Date.now().toString().slice(-6);
  const randomPart = Math.floor(100 + Math.random() * 900);
  return `MS-${timePart}-${randomPart}`;
}

// POST /api/v1/appointments - Patient books an appointment
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, timeSlot, visitType } = req.body;
      const normalizedDate = req.normalizedDate;

      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist.',
        });
      }

      if (!doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor is currently unavailable for booking.',
        });
      }

      // Check for an existing non-cancelled appointment in the same doctor/date/slot
      const existingAppointment = await Appointment.findOne({
        doctorId,
        date: normalizedDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (existingAppointment) {
        return res.status(409).json({
          success: false,
          message: 'This time slot is already booked. Please choose another slot.',
        });
      }

      // Calculate fee strictly on the server (ignore any fee sent by the client)
      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointmentNo = generateAppointmentNo();

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId: doctor._id,
        date: normalizedDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      // Emit background reminder event without blocking the 201 HTTP response
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: normalizedDate.toISOString().split('T')[0],
        timeSlot: appointment.timeSlot,
      });

      res.status(201).json({
        success: true,
        appointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/appointments/my - Patient views their own appointments
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/appointments/:id/cancel - Owner cancels a booked appointment
router.patch('/:id/cancel', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only appointments with status "booked" can be cancelled.',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/appointments/:id/status - Doctor advances appointment status forward-only
router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const expectedNextStatus = NEXT_STATUS[appointment.status];

    if (!expectedNextStatus || status !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: expectedNextStatus
          ? `Invalid status transition. Next allowed status is "${expectedNextStatus}".`
          : `Appointment with status "${appointment.status}" cannot be updated further.`,
      });
    }

    appointment.status = status;
    await appointment.save();

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
