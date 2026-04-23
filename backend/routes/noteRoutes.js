const express = require('express');
const router = express.Router();
const SessionNote = require('../models/SessionNote');
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'counselor') {
      query = { counselor: req.user._id };
    } else if (req.user.role === 'student') {
      query = { student: req.user._id, isConfidential: false };
    }

    const notes = await SessionNote.find(query)
      .populate('student', 'name email studentId')
      .populate('counselor', 'name email specialization')
      .populate('appointment', 'date timeSlot status')
      .sort({ createdAt: -1 });

    return res.json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'counselor' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only counselors can add notes' });
    }

    const { appointmentId, studentId, notes, recommendations, isConfidential } = req.body;

    if (!appointmentId || !studentId || !notes) {
      return res.status(400).json({ message: 'appointmentId, studentId and notes are required' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const newNote = await SessionNote.create({
      appointment: appointmentId,
      counselor: req.user._id,
      student: studentId,
      notes,
      recommendations: recommendations || '',
      isConfidential: Boolean(isConfidential),
    });

    const populated = await SessionNote.findById(newNote._id)
      .populate('student', 'name email studentId')
      .populate('counselor', 'name email specialization')
      .populate('appointment', 'date timeSlot status');

    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
