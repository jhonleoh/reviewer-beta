import mongoose from 'mongoose';

// Default values to use as fallback if MongoDB connection fails
const DEFAULT_APP_STATUS = {
  statusId: 'app-status',
  isOpen: true,
  closeMessage: "We're currently undergoing maintenance. Please check back later.",
  updatedAt: new Date()
};

const appStatusSchema = new mongoose.Schema({
  // Use a fixed ID to ensure we always reference the same document
  statusId: {
    type: String,
    required: true,
    default: 'app-status',
    immutable: true
  },
  // Whether the application is open or closed
  isOpen: {
    type: Boolean,
    required: true,
    default: true
  },
  // Message to display when the app is closed
  closeMessage: {
    type: String,
    default: "We're currently undergoing maintenance. Please check back later."
  },
  // When the status was last updated
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
appStatusSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to get the current app status
appStatusSchema.statics.getCurrentStatus = async function() {
  try {
    // Try to find the status document
    let status = await this.findOne({ statusId: 'app-status' });

    // If no status document exists, create a default one
    if (!status) {
      console.log('No app status found, creating default with isOpen=true');
      try {
        status = await this.create({
          statusId: 'app-status',
          isOpen: true,
          closeMessage: "We're currently undergoing maintenance. Please check back later."
        });
        console.log('Default app status created successfully');
      } catch (createError) {
        console.error('Error creating default app status:', createError);
        return { ...DEFAULT_APP_STATUS };
      }
    }

    return status;
  } catch (error) {
    console.error('Error getting app status:', error);
    // If there's an error (like MongoDB connection issues), return default values
    return { ...DEFAULT_APP_STATUS };
  }
};

// Static method to update the app status
appStatusSchema.statics.updateStatus = async function(isOpen, closeMessage) {
  try {
    console.log(`Updating app status: isOpen=${isOpen}, message="${closeMessage}"`);

    // Use findOneAndUpdate with upsert to create if it doesn't exist
    const updatedStatus = await this.findOneAndUpdate(
      { statusId: 'app-status' },
      {
        isOpen: isOpen,
        closeMessage: closeMessage || DEFAULT_APP_STATUS.closeMessage,
        updatedAt: new Date()
      },
      {
        upsert: true, // Create if doesn't exist
        new: true,    // Return updated document
        runValidators: true // Run schema validations
      }
    );

    console.log('App status updated successfully via findOneAndUpdate');
    return updatedStatus;
  } catch (error) {
    console.error('Error updating app status:', error);

    // Return a valid object even if the database update fails
    return {
      statusId: 'app-status',
      isOpen: isOpen,
      closeMessage: closeMessage || DEFAULT_APP_STATUS.closeMessage,
      updatedAt: new Date()
    };
  }
};

const AppStatus = mongoose.model('AppStatus', appStatusSchema);

export default AppStatus;
