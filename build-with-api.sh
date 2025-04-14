#!/bin/bash

# Production build script with API configuration
echo "Starting production build with MongoDB API integration..."

# Create .env.production file with API URL if it doesn't exist
if [ ! -f .env.production ]; then
  echo "Creating .env.production with API URL..."
  echo "VITE_API_URL=https://reviewer-beta.pages.dev/api" > .env.production
  echo ".env.production created successfully."
else
  echo ".env.production already exists, ensuring correct API URL..."
  grep -q "VITE_API_URL=https://reviewer-beta.pages.dev/api" .env.production || \
    echo "VITE_API_URL=https://reviewer-beta.pages.dev/api" > .env.production
  echo ".env.production updated."
fi

# Install dependencies
echo "Installing dependencies..."
bun install

# Build the app for production
echo "Building for production..."
bun run build

echo "Production build completed successfully!"
echo "The built app is in the 'dist' directory."
echo "API URL: https://reviewer-beta.pages.dev/api"
