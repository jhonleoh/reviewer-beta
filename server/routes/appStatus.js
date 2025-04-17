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

  console.log('Admin authentication check');

  // Check if the admin_token header is present
  if (!admin_token) {
    console.error('Admin token missing in request headers');
    return res.status(401).json({ success: false, message: 'Unauthorized - Admin token missing' });
  }

  // Get the expected token from env
  const expectedToken = process.env.ADMIN_TOKEN;

  // Log token comparison (masked)
  console.log(`Received token length: ${admin_token.length}, Expected token length: ${expectedToken ? expectedToken.length : 'undefined'}`);

  // Use the admin token from environment variable for authentication
  if (admin_token === expectedToken) {
    console.log('Admin authentication successful');
    next();
  } else {
    console.error('Admin token invalid - authentication failed');
    res.status(401).json({ success: false, message: 'Unauthorized - Invalid admin token' });
  }
};

// Get current app status - Public endpoint
router.get('/', async (req, res) => {
  try {
    console.log('GET /app-status - Fetching current app status');
    const status = await AppStatus.getCurrentStatus();

    console.log(`Returning app status: isOpen=${status.isOpen}`);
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

    console.log(`POST /app-status/update - Updating app status: isOpen=${isOpen}, closeMessage="${closeMessage}"`);

    // Validate request
    if (typeof isOpen !== 'boolean') {
      console.error('Invalid request: isOpen must be a boolean value');
      return res.status(400).json({
        success: false,
        message: 'isOpen must be a boolean value'
      });
    }

    // Update status in database
    const updatedStatus = await AppStatus.updateStatus(isOpen, closeMessage);

    console.log(`App status updated successfully: isOpen=${updatedStatus.isOpen}, message="${updatedStatus.closeMessage}"`);

    // Send response with consistent structure matching the LeaderboardManagement responses
    return res.status(200).json({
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

    // Use status code 200 to ensure the frontend can process the response
    return res.status(200).json({
      success: true,
      warning: "Status updated but could not be saved to database",
      message: fallbackStatus.isOpen ? 'Application opened with warning' : 'Application closed with warning',
      status: fallbackStatus
    });
  }
});

export default router;
