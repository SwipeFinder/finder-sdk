# Environment Variables Configuration

This document describes the environment variables that can be configured for the finder-sdk project.

## Available Environment Variables

### Required Variables

| Variable | Description | Default Value | Example |
|----------|-------------|---------------|---------|
| `SWIPEFINDER_BACKEND_URL` | The main SwipeFinder API endpoint | `http://localhost:3000` | `https://api.swipefinder.com` |
| `SWIPEFINDER_CAMPAIGN_MONITOR_URL` | URL for campaign monitoring service | `` (empty — SDK falls back to `DEFAULT_MONITOR_URL`) | `https://monitor.swipefinder.com` |
| `SWIPEFINDER_CAMPAIGN_ID` | Specific campaign identifier (optional) | `` (empty) | `campaign-123` |

## Deployment

Set the variables above in the environment of your hosting platform or CI before running the build (for example in your project's environment variables settings, or as GitHub Actions secrets). They are read at build time only.

## Local Development

For local development, create a `.env.local` file in the project root:

```env
SWIPEFINDER_BACKEND_URL=http://localhost:3000
SWIPEFINDER_CAMPAIGN_MONITOR_URL=https://your-monitor-url.com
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

1. Modify the Vite config plugin in `vite.config.js` to include the new variable
2. Set it in your hosting/CI environment
3. Document the new variable in this file
