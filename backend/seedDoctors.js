const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

// Load .env from project root (fallback to backend/.env)
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const SAMPLE_DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
    email: 'ananya.sharma@medislot.com',
    phone: '9876500001',
  },
  {
    name: 'Dr. Rohan Mehta',
    specialization: 'Dermatologist',
    consultationFee: 750,
    isAvailable: true,
    email: 'rohan.mehta@medislot.com',
    phone: '9876500002',
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Pediatrician',
    consultationFee: 600,
    isAvailable: true,
    email: 'priya.nair@medislot.com',
    phone: '9876500003',
  },
  {
    name: 'Dr. Vikram Patel',
    specialization: 'Orthopedic Specialist',
    consultationFee: 900,
    isAvailable: false, // At least one doctor marked unavailable per exam requirement
    email: 'vikram.patel@medislot.com',
    phone: '9876500004',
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

    const existingDoctorCount = await Doctor.countDocuments();
    if (existingDoctorCount > 0) {
      console.log(`Found ${existingDoctorCount} existing doctor profile(s). Skipping duplicate doctor profiles.`);
    } else {
      const doctorProfiles = SAMPLE_DOCTORS.map(({ name, specialization, consultationFee, isAvailable }) => ({
        name,
        specialization,
        consultationFee,
        isAvailable,
      }));
      await Doctor.insertMany(doctorProfiles);
      console.log(`Seeded ${doctorProfiles.length} doctor profile(s) successfully.`);
    }

    // Create matching User login accounts (role: 'doctor') if they do not exist yet
    const hashedPassword = await bcrypt.hash('doctor123', 10);
    let createdUsersCount = 0;

    for (const doc of SAMPLE_DOCTORS) {
      const existingUser = await User.findOne({ email: doc.email });
      if (!existingUser) {
        await User.create({
          name: doc.name,
          email: doc.email,
          password: hashedPassword,
          phone: doc.phone,
          role: 'doctor',
        });
        createdUsersCount += 1;
      }
    }

    console.log(`Created ${createdUsersCount} doctor login account(s) in users collection.`);
  } catch (error) {
    console.error('Failed to seed doctors:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
