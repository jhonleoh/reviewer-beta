import express from 'express';
import Student from '../models/student.js';

const router = express.Router();

/**
 * Authenticate a student by their student number
 * POST /api/students/authenticate
 */
router.post('/authenticate', async (req, res) => {
  try {
    const { studentNumber } = req.body;

    if (!studentNumber) {
      return res.status(400).json({
        success: false,
        errorMessage: 'Student number is required'
      });
    }

    // Find the student in the database by student number
    const student = await Student.findOne({ studentNumber });

    if (student) {
      // Return success with student data
      return res.status(200).json({
        success: true,
        student: {
          studentNumber: student.studentNumber,
          name: student.name
        }
      });
    } else {
      // Student not found
      return res.status(401).json({
        success: false,
        errorMessage: "Invalid student number. Please try again."
      });
    }
  } catch (error) {
    console.error('Error authenticating student:', error);
    return res.status(500).json({
      success: false,
      errorMessage: "An error occurred during authentication. Please try again."
    });
  }
});

export default router;
