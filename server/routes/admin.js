import express from 'express';
// Import our custom hash function instead of crypto
import { simpleHash, verifyPassword } from '../utils/hashUtils.js';

const router = express.Router();

// Using the simpleHash function (same as testHash.js) for consistency
// This is the hash for "admin1234" using the custom simpleHash function
const ADMIN_PASSWORD_HASH = "013ccc11013ccc11013ccc11013ccc11"; // Custom hash of "admin1234"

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

    // Use our simpleHash function to hash the password
    const passwordHash = simpleHash(password);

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

    // Verify current password using the verifyPassword function
    if (!verifyPassword(currentPassword, ADMIN_PASSWORD_HASH)) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // In a real application, you'd update the password in your database
    // For this example, we'll just return success (since we can't modify constants at runtime)

    return res.json({
      success: true,
      message: 'Password would be changed in a real application',
      // Include the new password hash for reference (would be stored in DB in production)
      newHash: simpleHash(newPassword)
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
