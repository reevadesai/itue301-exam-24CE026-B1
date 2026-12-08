const EventEmitter = require('events');

// Custom EventEmitter class for appointment background events
class AppointmentEvents extends EventEmitter {}

// Export one shared instance across the entire backend
const appointmentEvents = new AppointmentEvents();

module.exports = appointmentEvents;
