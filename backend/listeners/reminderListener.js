const appointmentEvents = require('../events/appointmentEvents');

let isListenerRegistered = false;

// Simulates sending an asynchronous SMS reminder after an appointment is booked
function registerReminderListener() {
  if (isListenerRegistered) {
    return;
  }

  appointmentEvents.on('appointment-booked', (bookingDetails) => {
    try {
      const startTimestamp = new Date().toISOString();
      console.log(
        `[REMINDER] start | ${startTimestamp} | Appointment: ${bookingDetails.appointmentNo} | Doctor: ${bookingDetails.doctorName} | Date: ${bookingDetails.date} | Slot: ${bookingDetails.timeSlot}`
      );

      // Simulate a 2-second non-blocking SMS gateway call
      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[REMINDER] done  | ${doneTimestamp} | SMS reminder sent for ${bookingDetails.appointmentNo}`
          );
        } catch (timerError) {
          console.error('[REMINDER] error inside timer:', timerError.message);
        }
      }, 2000);
    } catch (error) {
      // Never let a listener failure crash the Express server
      console.error('[REMINDER] error:', error.message);
    }
  });

  isListenerRegistered = true;
}

module.exports = registerReminderListener;
