// FILE: app/api/products/route.ts
// Serverless API endpoint for product list with deterministic failure injection
// ASSIGNMENT REQUIREMENT: Network Failure simulation with toggle-driven injection

import { NextRequest, NextResponse } from 'next/server';
import { Product } from '@/types';

// ASSIGNMENT REQUIREMENT: Static products array with at least 6 varied items
const PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Atlas Notebook',
    price: 24.99,
    desc: 'Premium hardcover notebook with dotted pages',
    category: 'Stationery',
    inventory: 12,
  },
  {
    id: 'prod-002',
    name: 'Nimbus Pen',
    price: 8.99,
    desc: 'Smooth gel ink pen with ergonomic grip',
    category: 'Writing',
    inventory: 3,
  },
  {
    id: 'prod-003',
    name: 'Lumen Lamp',
    price: 45.00,
    desc: 'LED desk lamp with adjustable brightness',
    category: 'Lighting',
    inventory: 7,
  },
  {
    id: 'prod-004',
    name: 'Meridian Mug',
    price: 16.50,
    desc: 'Ceramic travel mug with thermal insulation',
    category: 'Drinkware',
    inventory: 2,
  },
  {
    id: 'prod-005',
    name: 'Forge Bottle',
    price: 32.00,
    desc: 'Stainless steel water bottle, 24oz capacity',
    category: 'Drinkware',
    inventory: 15,
  },
  {
    id: 'prod-006',
    name: 'Solis Charger',
    price: 39.99,
    desc: 'Fast wireless charging pad for all devices',
    category: 'Electronics',
    inventory: 8,
  },
];

/**
 * Seeded pseudo-random number generator for deterministic failure selection
 * ASSIGNMENT REQUIREMENT: Support x-seed header for reproducible failure sequences
 */
function seededRandom(seed: number): number {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

/**
 * Parse seed from header or generate from timestamp
 */
function getSeed(request: NextRequest): number {
  const seedHeader = request.headers.get('x-seed');
  if (seedHeader) {
    const parsed = parseInt(seedHeader, 10);
    if (!isNaN(parsed)) return parsed;
  }
  return Date.now();
}

/**
 * GET /api/products
 * ASSIGNMENT REQUIREMENT: When x-failure-sim: on header is present, inject failures
 * ASSIGNMENT REQUIREMENT: Support failure modes: slow (3500-4500ms), 503, flaky (random)
 */
export async function GET(request: NextRequest) {
  const failureSimEnabled = request.headers.get('x-failure-sim') === 'on';
  const failureModeOverride = request.headers.get('x-failure-mode');
  const correlationId = request.headers.get('x-correlation-id') || 'no-correlation-id';

  // ASSIGNMENT REQUIREMENT: Deterministic failure injection when toggle is ON
  if (failureSimEnabled) {
    const seed = getSeed(request);
    const rng = seededRandom(seed);

    // Determine failure mode
    let failureMode: 'slow' | '503' | 'flaky';
    
    if (failureModeOverride === 'force-timeout') {
      failureMode = 'slow';
    } else if (failureModeOverride === 'force-503') {
      failureMode = '503';
    } else {
      // Auto mode: randomly pick based on seed
      failureMode = rng < 0.33 ? 'slow' : rng < 0.66 ? '503' : 'flaky';
    }

    // Handle flaky mode (random choice between slow and 503)
    if (failureMode === 'flaky') {
      const flakyRng = seededRandom(seed + 1);
      failureMode = flakyRng < 0.5 ? 'slow' : '503';
    }

    // ASSIGNMENT REQUIREMENT: Slow mode - delay 3500-4500ms to simulate slow upstream
    if (failureMode === 'slow') {
      const delayRng = seededRandom(seed + 2);
      const delay = 3500 + Math.floor(delayRng * 1000); // 3500-4500ms
      await new Promise(resolve => setTimeout(resolve, delay));
      
      return NextResponse.json({
        products: PRODUCTS,
        correlationId,
        _debug: { failureMode, delay },
      });
    }

    // ASSIGNMENT REQUIREMENT: 503 mode - immediately return Service Unavailable
    if (failureMode === '503') {
      return NextResponse.json(
        { 
          error: 'Service Unavailable',
          correlationId,
          _debug: { failureMode }
        },
        { status: 503 }
      );
    }
  }

  // ASSIGNMENT REQUIREMENT: Happy path - normal response when failure simulation is OFF
  return NextResponse.json({
    products: PRODUCTS,
    correlationId,
  });
}
