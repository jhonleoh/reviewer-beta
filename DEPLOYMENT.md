# Deployment Guide for Reviewer App with MongoDB Integration

This guide covers deploying both the frontend React application and the backend MongoDB API server.

## Prerequisites

1. MongoDB Atlas account (free tier available)
2. Netlify account (for frontend deployment)
3. Render, Vercel, or similar platform account (for backend API deployment)

## Step 1: Set Up MongoDB Atlas

1. Create a MongoDB Atlas account at [mongodb.com](https://www.mongodb.com/)
2. Create a new cluster (free tier is sufficient)
3. Set up a database user with read/write permissions
4. Configure network access (whitelist all IPs with `0.0.0.0/0` for testing)
5. Get your MongoDB connection string from the Atlas dashboard

## Step 2: Deploy the Backend API

### Option A: Deploy to Render

1. Connect your GitHub repository to Render
2. Create a new Web Service
3. Select the `server` directory as your build directory
4. Set the build command to `npm install`
5. Set the start command to `npm start`
6. Add environment variables:
   - `PORT`: `10000` (Render's default)
   - `MONGODB_URI`: Your MongoDB Atlas connection string
7. Deploy the service and note the URL (e.g., `https://reviewer-api.onrender.com`)

### Option B: Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Set the root directory to `server`
3. Set the build command to `npm install`
4. Set the output directory to `.`
5. Add environment variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
6. Deploy and note the URL

## Step 3: Update Frontend Environment Variables

1. Update the `.env.production` file in the project root:
   ```
   VITE_API_URL=https://your-api-url.render.com/api
   ```
   Replace `https://your-api-url.render.com` with your actual API URL from Step 2.

## Step 4: Deploy the Frontend to Netlify

1. Build the frontend:
   ```bash
   cd Reviewer
   bun install
   bun run build
   ```

2. Deploy to Netlify:
   - Use the Netlify UI to drag and drop the `dist` folder, or
   - Use the Netlify CLI:
     ```bash
     netlify deploy --prod --dir dist
     ```

## Step 5: Seed the Database (Optional)

After deploying the API, you can seed the database with sample data:

1. Update the MongoDB connection string in `server/.env` to use your deployed database
2. Run the seed script:
   ```bash
   cd server
   bun run seed
   ```

## Step 6: Testing the Deployment

1. Visit your deployed frontend URL
2. Navigate to the Status page to verify API connectivity
3. Take a quiz to test leaderboard functionality

## Troubleshooting

### API Connection Issues

- Make sure your API server is running
- Check CORS configuration in the server (make sure your frontend domain is allowed)
- Verify environment variables are correctly set

### Database Issues

- Check MongoDB Atlas connection string
- Verify network access settings (IP whitelist)
- Check database user permissions

### Frontend Issues

- Make sure the API URL is correctly set in `.env.production`
- Check browser console for any errors
- Verify that the build process completed successfully

## Maintenance

1. **Updating the Application**:
   - Make changes to your code
   - Rebuild and redeploy both frontend and backend as needed

2. **Monitoring**:
   - Use MongoDB Atlas dashboard to monitor database performance
   - Set up logging for your API server
   - Monitor frontend using Netlify analytics
