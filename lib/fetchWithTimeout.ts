// FILE: lib/fetchWithTimeout.ts
// Fetch wrapper with configurable timeout using AbortController
// ASSIGNMENT REQUIREMENT: Implement fetchWithTimeout wrapper that enforces timeout

export interface FetchWithTimeoutOptions extends RequestInit {
  timeoutMs?: number;
}

export interface FetchWithTimeoutResult {
  ok: boolean;
  status: number;
  json: any;
  latencyMs: number;
}

/**
 * Fetch wrapper that enforces a timeout using AbortController
 * ASSIGNMENT REQUIREMENT: accepts url, options, timeoutMs, optional abortSignal
 * ASSIGNMENT REQUIREMENT: returns { ok, status, json, latencyMs } and throws on network failure or abort
 * 
 * @param url - The URL to fetch
 * @param options - Fetch options including optional timeoutMs
 * @param timeoutMs - Timeout in milliseconds (can be passed in options or as param)
 * @param abortSignal - Optional external abort signal
 * @returns Promise with ok, status, json, latencyMs
 * @throws Error on timeout or network failure
 */
export async function fetchWithTimeout(
  url: string,
  options: FetchWithTimeoutOptions = {},
  timeoutMs?: number,
  abortSignal?: AbortSignal
): Promise<FetchWithTimeoutResult> {
  const timeout = timeoutMs ?? options.timeoutMs ?? 5000;
  const startTime = performance.now();

  // Create AbortController for timeout enforcement
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  // If external signal provided, also listen to it
  if (abortSignal) {
    abortSignal.addEventListener('abort', () => controller.abort());
  }

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const endTime = performance.now();
    const latencyMs = Math.round(endTime - startTime);

    let json;
    try {
      json = await response.json();
    } catch {
      json = null;
    }

    return {
      ok: response.ok,
      status: response.status,
      json,
      latencyMs,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    const endTime = performance.now();
    const latencyMs = Math.round(endTime - startTime);

    // Check if it was a timeout (AbortError)
    if (error.name === 'AbortError') {
      throw {
        name: 'TimeoutError',
        message: 'Request timed out',
        latencyMs,
      };
    }

    // Network error or other failure
    throw {
      name: 'NetworkError',
      message: error.message || 'Network request failed',
      latencyMs,
    };
  }
}
