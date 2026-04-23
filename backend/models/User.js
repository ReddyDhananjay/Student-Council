const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AvailabilitySchema = new mongoose.Schema(
  {
    day: { type: String, default: '' },
    startTime: { type: String, default: '' },
    endTime: { type: String, default: '' },
  },
  { _id: false }
);

const NotificationSchema = new mongoose.Schema(
  {
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ['student', 'counselor', 'admin'],
      default: 'student',
    },
    studentId: { type: String, default: '' },
    department: { type: String, default: '' },
    specialization: { type: String, default: '' },
    availability: { type: [AvailabilitySchema], default: [] },
    isActive: { type: Boolean, default: true },
    notifications: { type: [NotificationSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

UserSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

UserSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
