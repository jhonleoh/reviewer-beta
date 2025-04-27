import mongoose from 'mongoose';

// Define a schema for student data
const studentSchema = new mongoose.Schema({
  studentNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  }
}, { timestamps: true });

// Create and export the Student model
const Student = mongoose.model('Student', studentSchema);

export default Student;
