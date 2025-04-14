# Reviewer App API Server

This is the backend API server for the Reviewer app's leaderboard feature. It provides endpoints for storing and retrieving leaderboard data from MongoDB.

## Setup

1. Install dependencies:
```bash
bun install
# or
npm install
```

2. Set up environment variables:
   - Create a `.env` file in the server directory
   - Add your MongoDB connection string:
   ```
   PORT=3000
   MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/reviewer-db
   ```

3. Start the development server:
```bash
bun run dev
# or
npm run dev
```

4. Seed the database with sample data (optional):
```bash
bun run seed
# or
npm run seed
```

## API Endpoints

### Leaderboard

- `GET /api/leaderboard` - Get all leaderboard entries
- `GET /api/leaderboard/subject/:subjectId` - Get leaderboard entries for a specific subject
- `GET /api/leaderboard/top/:limit?` - Get top entries (limit defaults to 10)
- `GET /api/leaderboard/ranking/:name` - Get user's ranking (optionally filtered by subjectId as a query parameter)
- `POST /api/leaderboard` - Add a new leaderboard entry

### Health Check

- `GET /api/health` - Check if the API is running

## Deployment

The API server can be deployed to Vercel, Render, or any other platform that supports Node.js. Make sure to set the `MONGODB_URI` environment variable in your deployment environment.

### Deploying to Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

## Development

The server uses:
- Express.js for the API framework
- Mongoose for MongoDB object modeling
- CORS for cross-origin resource sharing
- dotenv for environment variable management
