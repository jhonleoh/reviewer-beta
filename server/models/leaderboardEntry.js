import mongoose from 'mongoose';

const leaderboardEntrySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  userId: {
    type: String,
    trim: true,
    index: true // Add index for faster lookups by userId
  },
  subjectId: {
    type: String,
    required: true,
    trim: true
  },
  score: {
    type: Number,
    required: true
  },
  totalQuestions: {
    type: Number,
    required: true
  },
  percentage: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Create index for faster querying by subject
leaderboardEntrySchema.index({ subjectId: 1 });
leaderboardEntrySchema.index({ percentage: -1 }); // For sorting by score, descending
leaderboardEntrySchema.index({ name: 1 }); // For searching by name

const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema);

export default LeaderboardEntry;
