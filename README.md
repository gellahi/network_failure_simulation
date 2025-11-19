# Network Failure Simulation - Assignment 04

A production-ready Next.js application that simulates **Network Failure** scenarios in a realistic, full-featured way. This project demonstrates deterministic failure injection, structured logging, retry strategies with exponential backoff, and comprehensive observability tooling.

## 🎯 Assignment Implementation

This application implements **Network Failure** simulation as specified in Assignment 04. The implementation includes:

### Core Requirements Implemented

1. **Happy Path Demonstration**: On initial load, the application fetches and displays a product list successfully, demonstrating normal operation before any failure is introduced.

2. **Deterministic Failure Injection**: A UI toggle (`Enable Failure Simulation`) controls when failures are injected. When enabled, the application sets the `x-failure-sim: on` header, triggering server-side failure modes.

3. **Failure Modes**:
   - **Timeout (slow)**: API delays response by 3500-4500ms to simulate slow upstream services. Client timeout is set to 2000ms when failure simulation is enabled, causing a timeout error.
   - **503 Service Unavailable**: API immediately returns HTTP 503 status.
   - **Flaky**: Randomly alternates between slow and 503 modes.
   - **Client Offline**: Simulates network unavailability at the client level.

4. **Crash Banner**: When a failure occurs, a prominent red banner displays at the top with:
   - Error message (e.g., "Network failure. Request timed out")
   - Compact error code badge (NET_TIMEOUT, NET_503, NET_OFFLINE)
   - Expandable "Details" section showing the structured JSON log
   - Dismissible close button (keyboard accessible)

5. **Structured Logging**: Every request logs a JSON object to the console with exact required fields:
   ```json
   {
     "timestamp": "2025-11-19T12:34:56.789Z",
     "url": "/api/products",
     "method": "GET",
     "latencyMs": 2345,
     "statusOrReason": "timeout",
     "errorCode": "NET_TIMEOUT",
     "correlationId": "uuid-v4",
     "failureMode": "slow",
     "actor": "<user-placeholder>"
   }
   ```

6. **Retry Strategy**: Exponential backoff with up to 3 retry attempts and delays of 500ms, 1000ms, 2000ms. Each retry logs attempt number and backoff delay.

7. **Observability Features**:
   - Instrumentation panel showing all request logs in a filterable table
   - Network timeline visualization (SVG) plotting latency of last 10 requests
   - Correlation IDs for request tracing
   - Export logs as `logs.json` for external analysis

8. **Deterministic Reproducibility**: Supports `x-seed` header for deterministic pseudo-random failure selection, enabling reproducible test scenarios.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Modern web browser

### Installation and Running

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The application will automatically fetch products on initial load, demonstrating the **happy path** before any failures are enabled.

## 🎮 How to Use

### Triggering Failures via UI

1. **Enable Failure Simulation**: Toggle the switch in the left control panel
2. **Select Failure Mode**:
   - **Auto (Random)**: Randomly selects timeout, 503, or flaky mode
   - **Force Timeout**: Always triggers timeout error
   - **Force 503**: Always returns 503 Service Unavailable
3. **Optional: Enter a Seed**: For reproducible failures (same seed = same failure sequence)
4. **Click "Fetch Products"**: Initiates the request with failure simulation
5. **Observe**: 
   - CrashBanner appears on failure
   - Console shows structured JSON log
   - Instrumentation panel updates with request details
6. **Retry**: Click "Retry Last (0/3)" to retry with exponential backoff

### Additional Controls

- **Simulate Offline**: Forces a client-side network error (NET_OFFLINE)
- **Export Logs**: Downloads all logged requests as `logs.json`
- **Filter Logs**: View all logs, only successes, or only failures

## 🧪 Reproducible Testing

### Using the UI

1. Enter a seed value (e.g., `12345`) in the "Seed (for reproducibility)" field
2. Enable failure simulation
3. Click "Fetch Products"
4. The same seed will produce the same failure sequence every time

### Using curl

The API supports direct testing with curl. Here are example commands:

#### Example 1: Force Timeout (slow mode)
```bash
curl -X GET http://localhost:3000/api/products \
  -H "x-failure-sim: on" \
  -H "x-failure-mode: force-timeout" \
  -H "x-correlation-id: test-123" \
  -H "x-seed: 42"
```

**Expected behavior**: API responds after 3500-4500ms delay (will exceed client timeout of 2000ms in the UI).

#### Example 2: Force 503 Service Unavailable
```bash
curl -X GET http://localhost:3000/api/products \
  -H "x-failure-sim: on" \
  -H "x-failure-mode: force-503" \
  -H "x-correlation-id: test-456"
```

**Expected response**:
```json
{
  "error": "Service Unavailable",
  "correlationId": "test-456",
  "_debug": { "failureMode": "503" }
}
```
HTTP Status: 503

#### Example 3: Happy Path (no failure)
```bash
curl -X GET http://localhost:3000/api/products \
  -H "x-correlation-id: test-789"
```

**Expected response**: JSON with products array (200 OK)

#### Example 4: Deterministic Failure with Seed
```bash
# Request 1 with seed 100
curl -X GET http://localhost:3000/api/products \
  -H "x-failure-sim: on" \
  -H "x-seed: 100" \
  -H "x-correlation-id: seed-test-1"

# Request 2 with same seed 100
curl -X GET http://localhost:3000/api/products \
  -H "x-failure-sim: on" \
  -H "x-seed: 100" \
  -H "x-correlation-id: seed-test-2"
```

**Expected behavior**: Both requests produce identical failure modes because they use the same seed.

### Health Check Endpoint

```bash
curl http://localhost:3000/api/health
```

Returns:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-19T12:34:56.789Z",
  "serverTime": 1700400896789
}
```

## 📁 Project Structure

```
network_failure_simulation/
├── app/
│   ├── api/
│   │   ├── products/route.ts    # API endpoint with failure injection
│   │   └── health/route.ts      # Health check endpoint
│   ├── globals.css              # Base styles and Tailwind directives
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Main page with controls and UI
├── components/
│   ├── CrashBanner.tsx          # Error display banner
│   ├── ProductCard.tsx          # Product card component
│   └── InstrumentationPanel.tsx # Logs and observability panel
├── lib/
│   └── fetchWithTimeout.ts      # Fetch wrapper with timeout enforcement
├── utils/
│   └── log.ts                   # Structured logging utilities
├── types.ts                     # TypeScript type definitions
├── package.json
├── tsconfig.json
└── README.md
```

## 🎨 Design & UX

### Visual Design
- **Bold, modern aesthetic**: Large typography (title ~48px, headings 22-28px, body 16-18px)
- **Monochrome base**: Deep charcoal text (#1a1a1a) on white background
- **Accent color**: Muted teal (#14b8a6) for interactive elements
- **Card-based layout**: Product cards with roomy padding and subtle elevation
- **Responsive**: Two-column layout on desktop (controls left, content right), single column on mobile

### Accessibility
- All controls keyboard accessible with visible focus outlines
- ARIA attributes on toggle switch, buttons, and expandable sections
- Semantic HTML with proper roles and labels
- High contrast color scheme

### Micro-interactions
- Subtle 150ms ease transitions on interactive elements
- Skeleton loading states during fetch
- Tactile switch animation for failure toggle
- Hover states on buttons and cards

## 🔧 Technical Details

### Key Technologies
- **Next.js 16** (App Router)
- **TypeScript** for type safety
- **TailwindCSS v4** for styling
- **React 19** for UI components

### How Failure Injection Works

1. **Client-side**: When "Enable Failure Simulation" is toggled ON:
   - Client sets `x-failure-sim: on` header
   - Timeout reduced from 5000ms to 2000ms
   - Optionally sets `x-failure-mode` and `x-seed` headers

2. **Server-side** (`/app/api/products/route.ts`):
   - Detects `x-failure-sim: on` header
   - Uses seed (from header or timestamp) for deterministic pseudo-random selection
   - Applies selected failure mode:
     - `slow`: Delays response 3500-4500ms
     - `503`: Returns immediate 503 error
     - `flaky`: Randomly picks slow or 503

3. **Client detection**:
   - `fetchWithTimeout` enforces timeout using AbortController
   - On timeout: logs NET_TIMEOUT error
   - On 503: logs NET_503 error
   - On network failure: logs NET_OFFLINE error

### Deterministic Failure Logic

The server uses a seeded pseudo-random number generator:

```typescript
function seededRandom(seed: number): number {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}
```

This ensures the same seed always produces the same failure mode, enabling reproducible tests.

## 📊 Example Log Output

### Success Log
```json
{
  "timestamp": "2025-11-19T14:22:10.123Z",
  "url": "/api/products",
  "method": "GET",
  "latencyMs": 145,
  "status": 200,
  "statusOrReason": 200,
  "correlationId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Timeout Failure Log
```json
{
  "timestamp": "2025-11-19T14:23:45.678Z",
  "url": "/api/products",
  "method": "GET",
  "latencyMs": 2003,
  "statusOrReason": "timeout",
  "errorCode": "NET_TIMEOUT",
  "correlationId": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "failureMode": "slow",
  "actor": "<user-placeholder>"
}
```

### Retry Attempt Log
```json
{
  "timestamp": "2025-11-19T14:24:50.234Z",
  "url": "/api/products",
  "method": "GET",
  "latencyMs": 2001,
  "statusOrReason": "timeout",
  "errorCode": "NET_TIMEOUT",
  "correlationId": "c3d4e5f6-a7b8-9012-cdef-123456789012",
  "failureMode": "slow",
  "actor": "<user-placeholder>",
  "attemptNumber": 2,
  "backoffMs": 1000
}
```

## 🌐 Environment Assumptions

- **Node.js**: Version 18 or higher
- **Browser**: Modern browser with ES2020+ support (Chrome, Firefox, Safari, Edge)
- **Network**: Application runs on `localhost:3000` by default
- **No external dependencies**: All failure simulation is self-contained

## 📦 Build and Deploy

### Production Build
```bash
npm run build
npm start
```

The production build is optimized and ready for deployment to platforms like Vercel, Netlify, or any Node.js hosting service.

## ✅ Assignment Checklist

- ✅ Happy path demonstration (initial load shows products successfully)
- ✅ Deterministic failure injection via UI toggle
- ✅ Network Failure type: Timeout and 503 Service Unavailable
- ✅ CrashBanner with error message, code badge, and expandable details
- ✅ Structured logging with exact required JSON format
- ✅ Correlation IDs for request tracing
- ✅ Retry strategy with exponential backoff (500ms, 1000ms, 2000ms)
- ✅ Instrumentation panel with logs table and filtering
- ✅ Network timeline visualization (SVG)
- ✅ Export logs as JSON
- ✅ Deterministic reproducibility with x-seed header
- ✅ Accessibility (keyboard navigation, ARIA attributes)
- ✅ Bold, modern, non-templated design
- ✅ Production-ready code with TypeScript
- ✅ Comprehensive documentation with curl examples

## 📝 Notes

This application was built to be **production-ready** and **immediately runnable**. All code is fully commented to explain which parts implement specific assignment requirements. The failure simulation is deterministic and reproducible, making it ideal for demonstration and testing scenarios.

For questions or issues, check the inline code comments which reference assignment requirements throughout the codebase.
