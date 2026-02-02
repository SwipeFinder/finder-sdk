# Environment Variables Configuration

This document describes the environment variables that can be configured for the finder-sdk project, especially when deploying to Vercel.

## Available Environment Variables

### Required Variables

| Variable | Description | Default Value | Example |
|----------|-------------|---------------|---------|
| `SWIPEFINDER_BACKEND_URL` | The main SwipeFinder API endpoint | `http://localhost:3000` | `https://api.swipefinder.com` |
| `SWIPEFINDER_CAMPAIGN_MONITOR_URL` | URL for campaign monitoring service | `https://swipefinder-campaign-monitor.dev-50f.workers.dev` | `https://monitor.swipefinder.com` |
| `SWIPEFINDER_CAMPAIGN_ID` | Specific campaign identifier (optional) | `` (empty) | `campaign-123` |

## Vercel Deployment

### Setting Environment Variables in Vercel

1. Go to your Vercel project dashboard
2. Navigate to Settings → Environment Variables
3. Add the following variables:

```
SWIPEFINDER_BACKEND_URL=https://your-backend-url.com
SWIPEFINDER_CAMPAIGN_MONITOR_URL=https://your-monitor-url.com
SWIPEFINDER_CAMPAIGN_ID=your-campaign-id
```

### Option 1: Regular Environment Variables (Recommended)

The simplest approach is to use regular environment variables directly in Vercel:

1. Go to your Vercel project dashboard
2. Settings → Environment Variables  
3. Add the variables directly (no secrets needed)

### Option 2: Using Vercel Secrets (More Secure)

For sensitive values, you can use Vercel's secret management:

```bash
# First, create the secrets via Vercel CLI
vercel secrets add swipefinder-backend-url "https://api.swipefinder.com"
vercel secrets add swipefinder-campaign-monitor-url "https://monitor.swipefinder.com" 
vercel secrets add swipefinder-campaign-id "your-campaign-id"
```

Then update `vercel.json` to reference these secrets:

```json
{
  "build": {
    "env": {
      "SWIPEFINDER_BACKEND_URL": "@swipefinder-backend-url",
      "SWIPEFINDER_CAMPAIGN_MONITOR_URL": "@swipefinder-campaign-monitor-url",
      "SWIPEFINDER_CAMPAIGN_ID": "@swipefinder-campaign-id"
    }
  }
}
```

## Local Development

For local development, create a `.env.local` file in the project root:

```env
SWIPEFINDER_BACKEND_URL=http://localhost:3000
SWIPEFINDER_CAMPAIGN_MONITOR_URL=https://swipefinder-campaign-monitor.dev-50f.workers.dev
SWIPEFINDER_CAMPAIGN_ID=
```

## Build Process

During the build process, the Vite configuration will:

1. Read environment variables from the system
2. Generate a `dist/env.js` file with the actual values
3. Replace the development values with production values

The environment variables are injected at build time, ensuring they're available in the browser runtime.

## Adding New Environment Variables

To add a new environment variable:

1. Update `src/types/globals.d.ts` to include the new variable in the Window interface
2. Modify the Vite config plugin in `vite.config.js` to include the new variable
3. Update `vercel.json` to include the new environment variable
4. Document the new variable in this file
