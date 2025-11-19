// FILE: types.ts
// Core type definitions for the network failure simulation

export interface Product {
  id: string;
  name: string;
  price: number;
  desc: string;
  category: string;
  inventory: number;
}

export interface LogEntry {
  timestamp: string;
  url: string;
  method: string;
  latencyMs: number;
  statusOrReason: string | number;
  errorCode?: string;
  correlationId: string;
  failureMode?: string;
  actor?: string;
  status?: number;
  attemptNumber?: number;
  backoffMs?: number;
}

export type FailureMode = 'auto' | 'force-timeout' | 'force-503';
