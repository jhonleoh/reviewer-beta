import express from 'express';

const router = express.Router();

// Hardcoded admin password - in a real production app, this would be stored securely
const ADMIN_PASSWORD = "admin1234"; // Simple plaintext password for testing

// Admin login endpoint with minimal complexity
router.post('/login', async (req, res) => {
  try {
    const { password } = req.body;

    console.log('Admin login attempt');

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required'
      });
    }

    // Simple direct comparison - no hashing for troubleshooting
    if (password === ADMIN_PASSWORD) {
      console.log('Admin authentication successful');

      // Get admin token from environment variables
      const adminToken = process.env.ADMIN_TOKEN || 'test123admin456';
      console.log(`Using admin token from env: ${adminToken.substring(0, 3)}...${adminToken.substring(adminToken.length - 3)}`);

      return res.json({
        success: true,
        message: 'Admin authenticated successfully',
        token: adminToken
      });
    } else {
      console.log('Admin authentication failed - incorrect password');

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

// Change admin password endpoint - simplified for testing
router.post('/change-password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const adminToken = req.headers.admin_token;
    const expectedToken = process.env.ADMIN_TOKEN || 'test123admin456';

    // Simple token check
    if (adminToken !== expectedToken) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Simple password check
    if (currentPassword !== ADMIN_PASSWORD) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // In a real app, you'd update the password in the database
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
