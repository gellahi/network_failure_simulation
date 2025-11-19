// FILE: components/InstrumentationPanel.tsx
// Instrumentation panel showing request logs, timeline, and export functionality
// ASSIGNMENT REQUIREMENT: Shows last request metadata, logs table with filtering, network timeline visualization

'use client';

import { LogEntry } from '@/types';
import { useState } from 'react';

interface InstrumentationPanelProps {
  logs: LogEntry[];
  onExport: () => void;
}

/**
 * ASSIGNMENT REQUIREMENT: Instrumentation panel with table of recent requests
 * ASSIGNMENT REQUIREMENT: Filter to show only failures or successes
 * ASSIGNMENT REQUIREMENT: Network timeline visualization using simple SVG
 */
export function InstrumentationPanel({ logs, onExport }: InstrumentationPanelProps) {
  const [filter, setFilter] = useState<'all' | 'success' | 'failure'>('all');

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    if (filter === 'success') return log.status === 200;
    if (filter === 'failure') return log.errorCode !== undefined;
    return true;
  });

  // Get last 10 logs for timeline
  const timelineLogs = logs.slice(-10);
  const maxLatency = Math.max(...timelineLogs.map(l => l.latencyMs), 100);

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Instrumentation</h2>
        
        {/* ASSIGNMENT REQUIREMENT: Export logs button */}
        <button
          onClick={onExport}
          className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-150 text-sm font-medium"
          aria-label="Export logs as JSON"
        >
          📥 Export Logs
        </button>
      </div>

      {/* ASSIGNMENT REQUIREMENT: Network timeline visualization - simple SVG plotting last 10 latencies */}
      {timelineLogs.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Network Timeline (Last 10 Requests)</h3>
          <svg className="w-full h-24 bg-gray-50 rounded border border-gray-200" viewBox="0 0 1000 100" preserveAspectRatio="none">
            {/* Grid lines */}
            <line x1="0" y1="25" x2="1000" y2="25" stroke="#e5e7eb" strokeWidth="1" />
            <line x1="0" y1="50" x2="1000" y2="50" stroke="#e5e7eb" strokeWidth="1" />
            <line x1="0" y1="75" x2="1000" y2="75" stroke="#e5e7eb" strokeWidth="1" />
            
            {/* Timeline bars */}
            {timelineLogs.map((log, idx) => {
              const x = (idx / Math.max(timelineLogs.length - 1, 1)) * 900 + 50;
              const height = (log.latencyMs / maxLatency) * 80;
              const y = 90 - height;
              const color = log.errorCode ? '#ef4444' : '#10b981';
              
              return (
                <g key={idx}>
                  <rect
                    x={x - 15}
                    y={y}
                    width="30"
                    height={height}
                    fill={color}
                    opacity="0.7"
                  />
                  <title>{`${log.latencyMs}ms - ${log.statusOrReason}`}</title>
                </g>
              );
            })}
          </svg>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Oldest</span>
            <span>Latest</span>
          </div>
        </div>
      )}

      {/* ASSIGNMENT REQUIREMENT: Filter controls */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded text-sm font-medium transition-colors duration-150 ${
            filter === 'all' 
              ? 'bg-gray-800 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
          aria-pressed={filter === 'all'}
        >
          All ({logs.length})
        </button>
        <button
          onClick={() => setFilter('success')}
          className={`px-3 py-1 rounded text-sm font-medium transition-colors duration-150 ${
            filter === 'success' 
              ? 'bg-green-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
          aria-pressed={filter === 'success'}
        >
          Success ({logs.filter(l => l.status === 200).length})
        </button>
        <button
          onClick={() => setFilter('failure')}
          className={`px-3 py-1 rounded text-sm font-medium transition-colors duration-150 ${
            filter === 'failure' 
              ? 'bg-red-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
          aria-pressed={filter === 'failure'}
        >
          Failures ({logs.filter(l => l.errorCode).length})
        </button>
      </div>

      {/* ASSIGNMENT REQUIREMENT: Table with columns: timestamp, statusOrReason, latencyMs, correlationId, errorCode */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-300">
            <tr>
              <th className="text-left py-2 px-3 font-semibold text-gray-700">Timestamp</th>
              <th className="text-left py-2 px-3 font-semibold text-gray-700">Status</th>
              <th className="text-left py-2 px-3 font-semibold text-gray-700">Latency</th>
              <th className="text-left py-2 px-3 font-semibold text-gray-700">Correlation ID</th>
              <th className="text-left py-2 px-3 font-semibold text-gray-700">Error Code</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-4 text-gray-500">
                  No logs to display
                </td>
              </tr>
            ) : (
              filteredLogs.map((log, idx) => (
                <tr 
                  key={idx} 
                  className={`border-b border-gray-200 hover:bg-gray-50 ${
                    log.errorCode ? 'bg-red-50' : ''
                  }`}
                >
                  <td className="py-2 px-3 font-mono text-xs text-gray-600">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-2 px-3">
                    <span className={`font-semibold ${
                      log.errorCode ? 'text-red-700' : 'text-green-700'
                    }`}>
                      {log.statusOrReason}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-gray-700">
                    {log.latencyMs}ms
                  </td>
                  <td className="py-2 px-3 font-mono text-xs text-gray-600 truncate max-w-[200px]">
                    {log.correlationId}
                  </td>
                  <td className="py-2 px-3">
                    {log.errorCode && (
                      <span className="px-2 py-1 bg-red-200 text-red-900 rounded text-xs font-mono font-semibold">
                        {log.errorCode}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
