# @swipefindercom/finder-sdk

Embed interactive swipeable card feeds on any website or React app.

## Installation

```bash
npm install @swipefindercom/finder-sdk
```

## Usage

### Vanilla JS / Any framework (SDK)

The SDK build bundles everything (including React) so it works anywhere — plain HTML, Vue, Angular, etc.

```html
<div id="swipefinder"></div>

<script type="module">
  import { initSwipeFinder } from '@swipefindercom/finder-sdk';

  const cleanup = initSwipeFinder({
    backendUrl: 'https://api.swipefinder.com',
    finderId: 'your-finder-id',
    element: document.getElementById('swipefinder'),
  });

  // Call cleanup() to unmount
</script>
```

### UMD (script tag)

```html
<div id="swipefinder"></div>

<script src="https://unpkg.com/@swipefindercom/finder-sdk"></script>
<script>
  const cleanup = SwipeFinderSDK.initSwipeFinder({
    backendUrl: 'https://api.swipefinder.com',
    finderId: 'your-finder-id',
    element: document.getElementById('swipefinder'),
  });
</script>
```

### React Component

For React apps — uses your app's React instance (no duplicate React bundle).

```bash
npm install @swipefindercom/finder-sdk react react-dom
```

```tsx
import { SwipeFinder } from '@swipefindercom/finder-sdk/react';

function App() {
  return (
    <SwipeFinder
      backendUrl="https://api.swipefinder.com"
      finderId="your-finder-id"
    />
  );
}
```

## API

### `initSwipeFinder(options)`

| Option       | Type          | Required | Description                        |
| ------------ | ------------- | -------- | ---------------------------------- |
| `backendUrl` | `string`      | ✅       | Backend API URL                    |
| `finderId`   | `string`      | ✅       | Finder identifier                  |
| `element`    | `HTMLElement`  | ✅       | DOM element to mount into          |

Returns a `() => void` cleanup function that unmounts the widget.

### `<SwipeFinder />` (React)

| Prop         | Type     | Required | Description                        |
| ------------ | -------- | -------- | ---------------------------------- |
| `backendUrl` | `string` | ✅       | Backend API URL                    |
| `finderId`   | `string` | ✅       | Finder identifier                  |
| `className`  | `string` | ❌       | Additional CSS class               |

## Builds

| Entry                   | Format    | React bundled? | Use case                        |
| ----------------------- | --------- | -------------- | ------------------------------- |
| `@swipefindercom/finder-sdk`        | ESM / UMD | ✅ Yes         | Vanilla JS, Vue, Angular, etc.  |
| `@swipefindercom/finder-sdk/react`  | ESM / CJS | ❌ Peer dep    | React apps                      |

## Development

```bash
npm run dev            # Dev server on :3010
npm run storybook      # Storybook on :6006
npm run build:all      # Build SDK + React + types
npm run test:e2e       # Playwright E2E tests
```

## License

MIT © [SwipeFinder](https://swipefinder.com)

