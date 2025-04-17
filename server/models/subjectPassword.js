import mongoose from 'mongoose';
import crypto from 'crypto';

const subjectPasswordSchema = new mongoose.Schema({
  subjectId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
subjectPasswordSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to hash a password
subjectPasswordSchema.statics.hashPassword = function(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// Method to verify a password
subjectPasswordSchema.statics.verifyPassword = function(plainPassword, hashedPassword) {
  const hash = crypto.createHash('sha256').update(plainPassword).digest('hex');
  return hash === hashedPassword;
};

const SubjectPassword = mongoose.model('SubjectPassword', subjectPasswordSchema);

export default SubjectPassword;
