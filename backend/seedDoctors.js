const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');

// Load .env from project root (fallback to backend/.env)
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const SAMPLE_DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Mehta',
    specialization: 'Dermatologist',
    consultationFee: 750,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Pediatrician',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Patel',
    specialization: 'Orthopedic Specialist',
    consultationFee: 900,
    isAvailable: false, // At least one doctor marked unavailable per exam requirement
  },
];

async function seedDoctors() {
  if (!process.env.MONGO_URI) {
    console.error('Error: MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding doctors...');

    const existingCount = await Doctor.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing doctor(s). Skipping duplicate seed.`);
    } else {
      await Doctor.insertMany(SAMPLE_DOCTORS);
      console.log(`Seeded ${SAMPLE_DOCTORS.length} doctors successfully.`);
    }
  } catch (error) {
    console.error('Failed to seed doctors:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
