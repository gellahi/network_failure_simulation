// FILE: app/api/health/route.ts
// Health check endpoint for testing and monitoring
// ASSIGNMENT REQUIREMENT: Dev utility route for basic health check

import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    serverTime: Date.now(),
  });
}
