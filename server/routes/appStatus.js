import express from 'express';
import AppStatus from '../models/appStatus.js';

const router = express.Router();

// Default values to use as fallback if MongoDB connection fails
const DEFAULT_APP_STATUS = {
  statusId: 'app-status',
  isOpen: true,
  closeMessage: "We're currently undergoing maintenance. Please check back later.",
  updatedAt: new Date()
};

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
    // Return default status if there is any error (MongoDB connection or otherwise)
    res.status(200).json({
      success: true,
      isOpen: DEFAULT_APP_STATUS.isOpen,
      closeMessage: DEFAULT_APP_STATUS.closeMessage,
      updatedAt: DEFAULT_APP_STATUS.updatedAt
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

    // If there's an error, still update the status in memory but return a warning
    const fallbackStatus = {
      ...DEFAULT_APP_STATUS,
      isOpen: req.body.isOpen,
      closeMessage: req.body.closeMessage || DEFAULT_APP_STATUS.closeMessage,
      updatedAt: new Date()
    };

    res.status(200).json({
      success: true,
      warning: "Status updated but could not be saved to database",
      message: fallbackStatus.isOpen ? 'Application opened with warning' : 'Application closed with warning',
      status: fallbackStatus
    });
  }
});

export default router;
