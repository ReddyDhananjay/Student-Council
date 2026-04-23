const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/authMiddleware');

const populateFields = [
  { path: 'student', select: 'name email studentId role department' },
  { path: 'counselor', select: 'name email specialization role availability' },
];

router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'student') {
      query = { student: req.user._id };
    } else if (req.user.role === 'counselor') {
      query = { counselor: req.user._id };
    }

    const appointments = await Appointment.find(query)
      .populate(populateFields)
      .sort({ date: 1, createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { counselorId, date, timeSlot, reason } = req.body;

    if (!counselorId || !date || !timeSlot || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const appointment = await Appointment.create({
      student: req.user._id,
      counselor: counselorId,
      date,
      timeSlot,
      reason,
      status: 'pending',
    });

    const populated = await Appointment.findById(appointment._id).populate(populateFields);
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const isStudentOwner = String(appointment.student) === String(req.user._id);
    const isCounselorOwner = String(appointment.counselor) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isStudentOwner && !isCounselorOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const allowedFields = [
      'status',
      'counselorNotes',
      'followUpRequired',
      'followUpDate',
      'date',
      'timeSlot',
      'reason',
    ];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        appointment[field] = req.body[field];
      }
    });

    await appointment.save();
    const populated = await Appointment.findById(appointment._id).populate(populateFields);
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const isStudentOwner = String(appointment.student) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isStudentOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Appointment.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Appointment removed successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
