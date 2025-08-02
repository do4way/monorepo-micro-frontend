#!/bin/bash

echo "Starting Module Federation Micro-Frontend Apps..."
echo "================================================"
echo ""
echo "Shell App (Next.js): http://localhost:3000"
echo "Remote App (Vite): http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop all applications"
echo "================================================"
echo ""

# Set environment variable for Next.js Module Federation
export NEXT_PRIVATE_LOCAL_WEBPACK=true

# Start all applications in parallel
npm run dev