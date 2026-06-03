#!/bin/bash

# Kissflow Agent Template Builder - Start Script
# This script installs dependencies (if needed) and starts the dev server.

set -e

echo "=========================================="
echo "  Kissflow Agent Template Builder"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed."
    echo ""
    echo "Please install Node.js first:"
    echo "  - Mac: brew install node"
    echo "  - Or download from: https://nodejs.org"
    echo ""
    exit 1
fi

echo "Node.js version: $(node -v)"
echo ""

# Change to the script's directory
cd "$(dirname "$0")"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
    echo ""
fi

echo "Starting the app..."
echo "The browser will open automatically at http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop the server."
echo ""

# Start the dev server
npm run dev
