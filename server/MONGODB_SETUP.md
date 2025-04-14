# Setting Up MongoDB Atlas for Reviewer App

This guide will walk you through setting up a free MongoDB Atlas cluster to use with the Reviewer app.

## Step 1: Create a MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up with your email, Google, or GitHub account
3. Complete the welcome survey or skip it

## Step 2: Create a Free Cluster

1. Choose the "FREE" plan (M0 Sandbox)
2. Select your preferred cloud provider (AWS, Google Cloud, or Azure)
3. Choose a region closest to your users
4. Click "Create Cluster" (this will take a few minutes to provision)

## Step 3: Create a Database User

1. In the left sidebar, click "Database Access" under SECURITY
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Enter a username and password (save these securely!)
5. Set "Database User Privileges" to "Atlas admin"
6. Click "Add User"

## Step 4: Configure Network Access

1. In the left sidebar, click "Network Access" under SECURITY
2. Click "Add IP Address"
3. For development, you can select "Allow Access from Anywhere" (0.0.0.0/0)
   - Note: For production, you should restrict this to specific IP addresses
4. Click "Confirm"

## Step 5: Get Connection String

1. Return to the Clusters view by clicking "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Select "Connect your application"
4. Select Node.js as the driver and the latest version
5. Copy the connection string
6. Replace `<password>` with your database user's password
7. Replace `myFirstDatabase` with a name for your database (e.g., `reviewer-db`)

## Step 6: Configure the Reviewer App

1. Create a `.env` file in the server directory
2. Add the following line:
   ```
   MONGODB_URI=your_connection_string_here
   ```
3. Replace `your_connection_string_here` with the string from Step 5

## Step 7: Test the Connection

1. Run the test connection script:
   ```
   npm run test-connection
   # or
   bun run test-connection
   ```

2. If successful, you should see:
   ```
   ✅ Successfully connected to MongoDB
   ```

## Step 8: Initialize the Database

1. Run the seed script to add sample data:
   ```
   npm run seed
   # or
   bun run seed
   ```

## Troubleshooting

### Connection Issues

- Check if your IP address is whitelisted
- Verify username and password
- Make sure you've replaced the placeholders in the connection string

### Database Access Issues

- Check if the user has sufficient privileges
- Make sure the database exists

## Next Steps

Now that your MongoDB Atlas database is set up, you can:

1. Start your API server with `npm run dev` or `bun run dev`
2. Connect your frontend to the API with the correct URL
3. Deploy both the frontend and backend
