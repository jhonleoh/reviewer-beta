import mongoose from 'mongoose';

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
  // Try to find the status document
  let status = await this.findOne({ statusId: 'app-status' });

  // If no status document exists, create a default one
  if (!status) {
    status = await this.create({
      statusId: 'app-status',
      isOpen: true,
      closeMessage: "We're currently undergoing maintenance. Please check back later."
    });
  }

  return status;
};

// Static method to update the app status
appStatusSchema.statics.updateStatus = async function(isOpen, closeMessage) {
  return this.findOneAndUpdate(
    { statusId: 'app-status' },
    {
      isOpen,
      closeMessage,
      updatedAt: new Date()
    },
    {
      upsert: true, // Create if doesn't exist
      new: true, // Return updated document
      runValidators: true // Run schema validations
    }
  );
};

const AppStatus = mongoose.model('AppStatus', appStatusSchema);

export default AppStatus;
