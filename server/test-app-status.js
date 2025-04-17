import mongoose from 'mongoose';
import dotenv from 'dotenv';
import AppStatus from './models/appStatus.js';

// Load environment variables
dotenv.config();

// ANSI color codes for pretty console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
};

async function testAppStatus() {
  try {
    console.log(`${colors.cyan}Connecting to MongoDB...${colors.reset}`);

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });

    console.log(`${colors.green}✅ Connected to MongoDB successfully${colors.reset}`);

    // Test 1: Get current status
    console.log(`\n${colors.yellow}Test 1: Getting current app status...${colors.reset}`);
    const initialStatus = await AppStatus.getCurrentStatus();
    console.log(`Current app status: ${initialStatus.isOpen ? colors.green + 'OPEN' : colors.red + 'CLOSED'}${colors.reset}`);
    console.log(`Close message: "${initialStatus.closeMessage}"`);
    console.log(`Last updated: ${initialStatus.updatedAt}`);

    // Test 2: Close the app
    console.log(`\n${colors.yellow}Test 2: Closing the app...${colors.reset}`);
    const testMessage = "App is closed for testing. Will reopen shortly.";
    const closedStatus = await AppStatus.updateStatus(false, testMessage);
    console.log(`App status after closing: ${closedStatus.isOpen ? colors.green + 'OPEN' : colors.red + 'CLOSED'}${colors.reset}`);
    console.log(`Close message: "${closedStatus.closeMessage}"`);
    console.log(`Last updated: ${closedStatus.updatedAt}`);

    // Test 3: Reopen the app
    console.log(`\n${colors.yellow}Test 3: Reopening the app...${colors.reset}`);
    const reopenedStatus = await AppStatus.updateStatus(true);
    console.log(`App status after reopening: ${reopenedStatus.isOpen ? colors.green + 'OPEN' : colors.red + 'CLOSED'}${colors.reset}`);
    console.log(`Close message: "${reopenedStatus.closeMessage}" (preserved from before)`);
    console.log(`Last updated: ${reopenedStatus.updatedAt}`);

    // Test 4: Reset to initial state
    console.log(`\n${colors.yellow}Test 4: Resetting to initial state...${colors.reset}`);
    const resetStatus = await AppStatus.updateStatus(initialStatus.isOpen, initialStatus.closeMessage);
    console.log(`App status after reset: ${resetStatus.isOpen ? colors.green + 'OPEN' : colors.red + 'CLOSED'}${colors.reset}`);
    console.log(`Close message: "${resetStatus.closeMessage}"`);
    console.log(`Last updated: ${resetStatus.updatedAt}`);

    console.log(`\n${colors.green}✅ All tests completed successfully!${colors.reset}`);

  } catch (error) {
    console.error(`${colors.red}Error during testing:${colors.reset}`, error);
  } finally {
    // Disconnect from MongoDB
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log(`${colors.blue}MongoDB connection closed${colors.reset}`);
    }
  }
}

// Run the tests
testAppStatus();
