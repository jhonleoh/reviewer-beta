import express from 'express';
import SubjectPassword from '../models/subjectPassword.js';

const router = express.Router();

// Middleware to check admin authentication
const isAdmin = (req, res, next) => {
  const { admin_token } = req.headers;

  // In a real application, you'd use a proper authentication system
  // For now, we'll use a simple token check from environment variable
  if (admin_token && admin_token === process.env.ADMIN_TOKEN) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized' });
  }
};

// Verify subject password (public endpoint)
router.post('/verify-password', async (req, res) => {
  try {
    const { subjectId, password } = req.body;

    // Debug logging
    console.log('Verifying subject password:');
    console.log('Subject ID:', subjectId);
    console.log('Password provided:', password);

    if (!subjectId || !password) {
      console.log('Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Subject ID and password required'
      });
    }

    // Find the subject password in the database
    const subjectPassword = await SubjectPassword.findOne({ subjectId });

    // Debug logging
    console.log('Subject password found in DB:', !!subjectPassword);

    // If the subject doesn't exist in the database, check if it exists in the source code
    if (!subjectPassword) {
      console.log('Subject not found in DB');
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Verify the password
    const calculatedHash = SubjectPassword.hashPassword(password);
    console.log('Calculated hash:', calculatedHash);
    console.log('Stored hash:', subjectPassword.passwordHash);

    const isValid = SubjectPassword.verifyPassword(password, subjectPassword.passwordHash);
    console.log('Password valid:', isValid);

    return res.json({
      success: isValid,
      message: isValid ? 'Password verified' : 'Invalid password'
    });
  } catch (error) {
    console.error('Error verifying subject password:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while verifying password'
    });
  }
});

// Get all subject passwords (admin only)
router.get('/', isAdmin, async (req, res) => {
  try {
    const subjectPasswords = await SubjectPassword.find().select('-__v');
    res.json(subjectPasswords);
  } catch (error) {
    console.error('Error fetching subject passwords:', error);
    res.status(500).json({ message: 'Server error while fetching subject passwords' });
  }
});

// Get a specific subject password (admin only)
router.get('/:subjectId', isAdmin, async (req, res) => {
  try {
    const subjectPassword = await SubjectPassword.findOne({
      subjectId: req.params.subjectId
    }).select('-__v');

    if (!subjectPassword) {
      return res.status(404).json({ message: 'Subject password not found' });
    }

    res.json(subjectPassword);
  } catch (error) {
    console.error('Error fetching subject password:', error);
    res.status(500).json({ message: 'Server error while fetching subject password' });
  }
});

// Create or update a subject password (admin only)
router.post('/', isAdmin, async (req, res) => {
  try {
    const { subjectId, password } = req.body;

    if (!subjectId || !password) {
      return res.status(400).json({ message: 'Subject ID and password required' });
    }

    // Hash the password
    const passwordHash = SubjectPassword.hashPassword(password);
    console.log('Creating/updating subject password:');
    console.log('Subject ID:', subjectId);
    console.log('Generated hash:', passwordHash);

    // Find and update, or create new if not exists
    const subjectPassword = await SubjectPassword.findOneAndUpdate(
      { subjectId },
      {
        subjectId,
        passwordHash,
        updatedAt: Date.now()
      },
      { upsert: true, new: true }
    ).select('-__v');

    res.json(subjectPassword);
  } catch (error) {
    console.error('Error updating subject password:', error);
    res.status(500).json({ message: 'Server error while updating subject password' });
  }
});

// Delete a subject password (admin only)
router.delete('/:subjectId', isAdmin, async (req, res) => {
  try {
    const result = await SubjectPassword.deleteOne({
      subjectId: req.params.subjectId
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Subject password not found' });
    }

    res.json({ message: 'Subject password deleted successfully' });
  } catch (error) {
    console.error('Error deleting subject password:', error);
    res.status(500).json({ message: 'Server error while deleting subject password' });
  }
});

export default router;
