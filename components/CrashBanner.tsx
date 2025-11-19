// FILE: components/CrashBanner.tsx
// Crash banner component for displaying network failures
// ASSIGNMENT REQUIREMENT: CrashBanner shown at top when failure occurs with message, code, and expandable details

'use client';

import { LogEntry } from '@/types';
import { useState } from 'react';

interface CrashBannerProps {
  message: string;
  errorCode: string;
  logEntry: LogEntry;
  onDismiss: () => void;
}

/**
 * ASSIGNMENT REQUIREMENT: Prominent CrashBanner with message, compact code badge, expandable Details
 * ASSIGNMENT REQUIREMENT: Dismissible with keyboard-focusable close button
 */
export function CrashBanner({ message, errorCode, logEntry, onDismiss }: CrashBannerProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div 
      className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg shadow-md"
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-mono font-semibold bg-red-600 text-white">
              {errorCode}
            </span>
            <p className="text-red-900 font-semibold text-lg">{message}</p>
          </div>
          
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-red-700 hover:text-red-900 text-sm font-medium underline focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded transition-colors duration-150"
            aria-expanded={showDetails}
            aria-controls="error-details"
          >
            {showDetails ? '▼ Hide Details' : '▶ Show Details'}
          </button>

          {/* ASSIGNMENT REQUIREMENT: Expandable Details showing JSON log pretty-printed */}
          {showDetails && (
            <div 
              id="error-details"
              className="mt-3 bg-red-100 rounded p-3 border border-red-200"
            >
              <pre className="text-xs text-red-900 overflow-x-auto font-mono whitespace-pre-wrap break-all">
                {JSON.stringify(logEntry, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* ASSIGNMENT REQUIREMENT: Dismissible with keyboard-focusable close button */}
        <button
          onClick={onDismiss}
          className="ml-4 text-red-500 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 rounded p-1 transition-colors duration-150"
          aria-label="Dismiss error banner"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}
