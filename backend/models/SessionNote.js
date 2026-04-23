const mongoose = require('mongoose');

const SessionNoteSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
    counselor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      required: true,
    },
    recommendations: {
      type: String,
      default: '',
    },
    isConfidential: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const SessionNote = mongoose.model('SessionNote', SessionNoteSchema);

module.exports = SessionNote;