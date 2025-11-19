// FILE: utils/log.ts
// Structured logging utilities for network failure simulation
// ASSIGNMENT REQUIREMENT: Structured logging with required fields

import { LogEntry } from '@/types';

/**
 * Generate a v4 UUID for correlation tracking
 * ASSIGNMENT REQUIREMENT: Correlation IDs for traceability
 */
export function generateCorrelationId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Log a structured entry to console and return the entry
 * ASSIGNMENT REQUIREMENT: Console logs must be JSON objects with required fields
 */
export function logStructured(entry: LogEntry): LogEntry {
  // Print as single-line JSON for parsability
  console.log(JSON.stringify(entry));
  return entry;
}

/**
 * Create a failure log entry
 * ASSIGNMENT REQUIREMENT: Exact format with timestamp, url, method, latencyMs, statusOrReason, errorCode
 */
export function createFailureLog(
  url: string,
  method: string,
  latencyMs: number,
  statusOrReason: string | number,
  errorCode: string,
  correlationId: string,
  failureMode?: string,
  attemptNumber?: number,
  backoffMs?: number
): LogEntry {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    url,
    method,
    latencyMs,
    statusOrReason,
    errorCode,
    correlationId,
    actor: '<user-placeholder>',
  };

  if (failureMode) entry.failureMode = failureMode;
  if (attemptNumber !== undefined) entry.attemptNumber = attemptNumber;
  if (backoffMs !== undefined) entry.backoffMs = backoffMs;

  return logStructured(entry);
}

/**
 * Create a success log entry
 * ASSIGNMENT REQUIREMENT: Log successful fetches with timestamp, url, method, latencyMs, status, correlationId
 */
export function createSuccessLog(
  url: string,
  method: string,
  latencyMs: number,
  correlationId: string
): LogEntry {
  return logStructured({
    timestamp: new Date().toISOString(),
    url,
    method,
    latencyMs,
    status: 200,
    statusOrReason: 200,
    correlationId,
  });
}
