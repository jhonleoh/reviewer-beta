import express from 'express';
import crypto from 'crypto';

const router = express.Router();

// In a production environment, you would store a properly hashed password in the database
// For this example, we'll use a hashed version of "admin1234" - this is the correct hash
const ADMIN_PASSWORD_HASH = "ac9689e2272427085e35b9d3e3e8bed88cb3434828b43b86fc0596cad4c6e270"; // SHA-256 hash of "admin1234"

// Admin login endpoint
router.post('/login', async (req, res) => {
  try {
    const { password } = req.body;

    // Debug logging
    console.log('Login attempt with password:', password);

    if (!password) {
      console.log('Password is required but was not provided');
      return res.status(400).json({
        success: false,
        message: 'Password is required'
      });
    }

    // Hash the provided password (SHA-256)
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

    // Debug logging
    console.log('Calculated hash:', passwordHash);
    console.log('Expected hash:  ', ADMIN_PASSWORD_HASH);
    console.log('Match:', passwordHash === ADMIN_PASSWORD_HASH);

    // Check if the hashed password matches
    const isValid = passwordHash === ADMIN_PASSWORD_HASH;

    if (isValid) {
      // Debug logging
      console.log('Password is valid, returning admin token');

      // If valid, return the admin token to be stored in localStorage
      return res.json({
        success: true,
        message: 'Admin authenticated successfully',
        token: process.env.ADMIN_TOKEN
      });
    } else {
      // Debug logging
      console.log('Password is invalid');

      // If invalid, return error
      return res.status(401).json({
        success: false,
        message: 'Invalid admin password'
      });
    }
  } catch (error) {
    console.error('Error in admin authentication:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during authentication'
    });
  }
});

// Change admin password endpoint (would be used in production)
router.post('/change-password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const adminToken = req.headers.admin_token;

    // Verify the admin token
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Verify current password
    const currentPasswordHash = crypto.createHash('sha256').update(currentPassword).digest('hex');
    if (currentPasswordHash !== ADMIN_PASSWORD_HASH) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // In a real application, you'd update the password in your database
    // For this example, we'll just return success (since we can't modify constants at runtime)

    return res.json({
      success: true,
      message: 'Password would be changed in a real application'
    });

  } catch (error) {
    console.error('Error changing admin password:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while changing password'
    });
  }
});

export default router;
