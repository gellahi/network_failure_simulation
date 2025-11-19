// FILE: app/page.tsx
// Main page component with failure simulation controls and product list
// ASSIGNMENT REQUIREMENT: Single-page app with toggle-driven failure injection, happy path demonstration

'use client';

import { useState, useEffect } from 'react';
import { Product, LogEntry, FailureMode } from '@/types';
import { CrashBanner } from '@/components/CrashBanner';
import { ProductCard } from '@/components/ProductCard';
import { InstrumentationPanel } from '@/components/InstrumentationPanel';
import { fetchWithTimeout } from '@/lib/fetchWithTimeout';
import { createFailureLog, createSuccessLog, generateCorrelationId } from '@/utils/log';

export default function HomePage() {
  // ASSIGNMENT REQUIREMENT: Failure Toggle state
  const [failureEnabled, setFailureEnabled] = useState(false);
  const [failureMode, setFailureMode] = useState<FailureMode>('auto');
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [seed, setSeed] = useState('');

  // Data and UI state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; code: string; log: LogEntry } | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [lastRequestData, setLastRequestData] = useState<{ url: string; options: RequestInit } | null>(null);

  // Retry state
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  /**
   * ASSIGNMENT REQUIREMENT: Fetch products with timeout enforcement and failure detection
   * ASSIGNMENT REQUIREMENT: Default timeout 2000ms when toggle ON, 5000ms when OFF
   * ASSIGNMENT REQUIREMENT: Set x-failure-sim: on when toggle is ON
   */
  const fetchProducts = async (isRetry = false, attemptNumber = 1) => {
    setLoading(true);
    setError(null);

    const correlationId = generateCorrelationId();
    const url = '/api/products';
    
    // ASSIGNMENT REQUIREMENT: Timeout based on toggle state
    const timeoutMs = failureEnabled ? 2000 : 5000;

    // Build headers
    const headers: HeadersInit = {
      'x-correlation-id': correlationId,
    };

    // ASSIGNMENT REQUIREMENT: Set x-failure-sim header when toggle is ON
    if (failureEnabled) {
      headers['x-failure-sim'] = 'on';
      
      // ASSIGNMENT REQUIREMENT: Set x-failure-mode when dropdown override selected
      if (failureMode !== 'auto') {
        headers['x-failure-mode'] = failureMode;
      }
    }

    // ASSIGNMENT REQUIREMENT: Support x-seed for deterministic failures
    if (seed) {
      headers['x-seed'] = seed;
    }

    const requestOptions: RequestInit = {
      method: 'GET',
      headers,
    };

    // Store for retry
    if (!isRetry) {
      setLastRequestData({ url, options: requestOptions });
    }

    try {
      // ASSIGNMENT REQUIREMENT: Simulate offline - force network error
      if (simulateOffline) {
        throw {
          name: 'NetworkError',
          message: 'Simulated offline mode',
          latencyMs: 0,
        };
      }

      // ASSIGNMENT REQUIREMENT: Use fetchWithTimeout wrapper
      const result = await fetchWithTimeout(url, requestOptions, timeoutMs);

      // ASSIGNMENT REQUIREMENT: Handle 503 response
      if (result.status === 503) {
        const failureLog = createFailureLog(
          url,
          'GET',
          result.latencyMs,
          '503',
          'NET_503',
          correlationId,
          result.json?._debug?.failureMode,
          isRetry ? attemptNumber : undefined,
          isRetry ? getBackoffDelay(attemptNumber - 1) : undefined
        );

        setLogs(prev => [...prev, failureLog]);
        setError({
          message: 'Network failure. Service unavailable.',
          code: 'NET_503',
          log: failureLog,
        });
        setLoading(false);
        return;
      }

      // ASSIGNMENT REQUIREMENT: Log successful fetch
      const successLog = createSuccessLog(url, 'GET', result.latencyMs, correlationId);
      setLogs(prev => [...prev, successLog]);

      // ASSIGNMENT REQUIREMENT: Display product list on success (happy path)
      setProducts(result.json.products);
      setRetryCount(0);
    } catch (err: any) {
      // ASSIGNMENT REQUIREMENT: Handle timeout error
      if (err.name === 'TimeoutError') {
        const failureLog = createFailureLog(
          url,
          'GET',
          err.latencyMs || timeoutMs,
          'timeout',
          'NET_TIMEOUT',
          correlationId,
          'slow',
          isRetry ? attemptNumber : undefined,
          isRetry ? getBackoffDelay(attemptNumber - 1) : undefined
        );

        setLogs(prev => [...prev, failureLog]);
        setError({
          message: 'Network failure. Request timed out.',
          code: 'NET_TIMEOUT',
          log: failureLog,
        });
      } 
      // ASSIGNMENT REQUIREMENT: Handle network error (offline simulation)
      else if (err.name === 'NetworkError') {
        const failureLog = createFailureLog(
          url,
          'GET',
          err.latencyMs || 0,
          'network_error',
          'NET_OFFLINE',
          correlationId,
          undefined,
          isRetry ? attemptNumber : undefined,
          isRetry ? getBackoffDelay(attemptNumber - 1) : undefined
        );

        setLogs(prev => [...prev, failureLog]);
        setError({
          message: 'Network failure. Client is offline.',
          code: 'NET_OFFLINE',
          log: failureLog,
        });
      }
    } finally {
      setLoading(false);
      setIsRetrying(false);
    }
  };

  /**
   * ASSIGNMENT REQUIREMENT: Exponential backoff strategy
   * Retry up to 3 times with delays: 500ms, 1000ms, 2000ms
   */
  const getBackoffDelay = (attempt: number): number => {
    const delays = [500, 1000, 2000];
    return delays[attempt] || 2000;
  };

  const retryLastRequest = async () => {
    if (!lastRequestData || retryCount >= 3) return;

    setIsRetrying(true);
    const nextAttempt = retryCount + 1;
    setRetryCount(nextAttempt);

    // ASSIGNMENT REQUIREMENT: Exponential backoff delays
    const backoffMs = getBackoffDelay(retryCount);
    await new Promise(resolve => setTimeout(resolve, backoffMs));

    await fetchProducts(true, nextAttempt);
  };

  /**
   * ASSIGNMENT REQUIREMENT: Export logs as logs.json
   */
  const exportLogs = () => {
    const dataStr = JSON.stringify(logs, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'logs.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  // ASSIGNMENT REQUIREMENT: Demonstrate happy path on initial load
  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* ASSIGNMENT REQUIREMENT: Large, bold title ~48px */}
        <header className="text-center mb-12">
          <h1 className="text-5xl font-black text-gray-900 mb-3">Product List</h1>
          <p className="text-lg text-gray-600">Network Failure Simulation Demonstration</p>
        </header>

        {/* ASSIGNMENT REQUIREMENT: CrashBanner shown when failure occurs */}
        {error && (
          <CrashBanner
            message={error.message}
            errorCode={error.code}
            logEntry={error.log}
            onDismiss={() => setError(null)}
          />
        )}

        {/* ASSIGNMENT REQUIREMENT: Two-column responsive layout - left controls, right content */}
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6">
          {/* Left Column: Controls and Metadata */}
          <aside className="bg-white rounded-lg shadow-md border border-gray-200 p-6 h-fit">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Controls</h2>

            {/* ASSIGNMENT REQUIREMENT: Failure Toggle switch with accessible switch role */}
            <div className="mb-6">
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-base font-semibold text-gray-700">Enable Failure Simulation</span>
                <button
                  role="switch"
                  aria-checked={failureEnabled}
                  aria-label="Toggle failure simulation"
                  onClick={() => setFailureEnabled(!failureEnabled)}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                    failureEnabled ? 'bg-teal-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-150 ${
                      failureEnabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            </div>

            {/* ASSIGNMENT REQUIREMENT: Dropdown to choose failure mode override */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Failure Mode
              </label>
              <select
                value={failureMode}
                onChange={(e) => setFailureMode(e.target.value as FailureMode)}
                disabled={!failureEnabled}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-100 disabled:text-gray-400 text-base"
                aria-label="Select failure mode"
              >
                <option value="auto">Auto (Random)</option>
                <option value="force-timeout">Force Timeout</option>
                <option value="force-503">Force 503</option>
              </select>
            </div>

            {/* ASSIGNMENT REQUIREMENT: Simulate offline toggle */}
            <div className="mb-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateOffline}
                  onChange={(e) => setSimulateOffline(e.target.checked)}
                  className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                  aria-label="Simulate offline mode"
                />
                <span className="text-sm font-medium text-gray-700">Simulate Offline</span>
              </label>
            </div>

            {/* ASSIGNMENT REQUIREMENT: Seed input for deterministic failures */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Seed (for reproducibility)
              </label>
              <input
                type="text"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-base"
                aria-label="Enter seed for deterministic failures"
              />
            </div>

            <div className="space-y-3">
              {/* ASSIGNMENT REQUIREMENT: Fetch Products button */}
              <button
                onClick={() => fetchProducts()}
                disabled={loading}
                className="w-full px-5 py-3 bg-teal-600 text-white font-bold text-base rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-150"
                aria-label="Fetch products"
              >
                {loading ? 'Loading...' : 'Fetch Products'}
              </button>

              {/* ASSIGNMENT REQUIREMENT: Retry Last button with exponential backoff */}
              <button
                onClick={retryLastRequest}
                disabled={!lastRequestData || retryCount >= 3 || isRetrying}
                className="w-full px-5 py-3 bg-gray-800 text-white font-bold text-base rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-150"
                aria-label="Retry last request"
              >
                {isRetrying ? `Retrying (${retryCount}/3)...` : `Retry Last (${retryCount}/3)`}
              </button>
            </div>

            {/* Retry attempt indicator */}
            {retryCount > 0 && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-900">
                <strong>Retry attempt:</strong> {retryCount}/3
                {retryCount < 3 && (
                  <div className="text-xs mt-1 text-blue-700">
                    Next backoff: {getBackoffDelay(retryCount)}ms
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* Right Column: Product List and Diagnostics */}
          <main>
            {/* ASSIGNMENT REQUIREMENT: Skeleton loading state */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  </div>
                ))}
              </div>
            )}

            {/* ASSIGNMENT REQUIREMENT: Product list showing ProductCard components */}
            {!loading && products.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {!loading && products.length === 0 && !error && (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg">No products loaded. Click "Fetch Products" to begin.</p>
              </div>
            )}

            {/* ASSIGNMENT REQUIREMENT: Instrumentation panel under product list */}
            <InstrumentationPanel logs={logs} onExport={exportLogs} />
          </main>
        </div>
      </div>
    </div>
  );
}
