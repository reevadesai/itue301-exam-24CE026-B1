const express = require('express');
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Cache doctor list for 60 seconds using a single key
const doctorCache = new NodeCache({ stdTTL: 60 });
const DOCTORS_CACHE_KEY = 'doctors:all';

// GET /api/v1/doctors - Public list of doctors with node-cache (X-Cache: HIT/MISS)
router.get('/', async (req, res, next) => {
  try {
    const cachedDoctors = doctorCache.get(DOCTORS_CACHE_KEY);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors,
      });
    }

    // Use lean() so plain JS objects are stored cleanly in node-cache
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    doctorCache.set(DOCTORS_CACHE_KEY, doctors);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/doctors/:id - Doctor updates availability and invalidates cache
router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const { isAvailable } = req.body;

    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isAvailable must be a boolean (true or false).',
      });
    }

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable },
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    // Invalidate cached doctor list so the next GET reads fresh data from MongoDB
    doctorCache.del(DOCTORS_CACHE_KEY);

    res.status(200).json({
      success: true,
      doctor: updatedDoctor,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
