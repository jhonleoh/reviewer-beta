import mongoose from 'mongoose';

const userPointsSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true  // Each user will have only one record for total points
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  totalQuestions: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

// Create index for faster querying
userPointsSchema.index({ totalPoints: -1 }); // For sorting by total points, descending
userPointsSchema.index({ name: 1 }, { collation: { locale: 'en', strength: 2 } }); // Case-insensitive name index

const UserPoints = mongoose.model('UserPoints', userPointsSchema);

export default UserPoints;
