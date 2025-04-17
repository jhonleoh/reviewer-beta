import express from 'express';
import AppStatus from '../models/appStatus.js';

const router = express.Router();

// Middleware to check admin authentication
const isAdmin = (req, res, next) => {
  const { admin_token } = req.headers;

  // Use the admin token from environment variable for authentication
  if (admin_token && admin_token === process.env.ADMIN_TOKEN) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Unauthorized' });
  }
};

// Get current app status - Public endpoint
router.get('/', async (req, res) => {
  try {
    const status = await AppStatus.getCurrentStatus();

    res.json({
      success: true,
      isOpen: status.isOpen,
      closeMessage: status.closeMessage,
      updatedAt: status.updatedAt
    });
  } catch (error) {
    console.error('Error fetching app status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching app status',
      // Default to open if there's an error (better user experience)
      isOpen: true,
      closeMessage: "We're currently experiencing technical difficulties."
    });
  }
});

// Update app status - Admin only
router.post('/update', isAdmin, async (req, res) => {
  try {
    const { isOpen, closeMessage } = req.body;

    // Validate request
    if (typeof isOpen !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isOpen must be a boolean value'
      });
    }

    // Update status in database
    const updatedStatus = await AppStatus.updateStatus(isOpen, closeMessage);

    console.log(`App status updated: isOpen=${isOpen}, message="${closeMessage}"`);

    res.json({
      success: true,
      message: isOpen ? 'Application opened successfully' : 'Application closed successfully',
      status: {
        isOpen: updatedStatus.isOpen,
        closeMessage: updatedStatus.closeMessage,
        updatedAt: updatedStatus.updatedAt
      }
    });
  } catch (error) {
    console.error('Error updating app status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating app status'
    });
  }
});

export default router;
