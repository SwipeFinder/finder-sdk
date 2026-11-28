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


### Floating launcher (modal over the publisher page)

Instead of embedding the widget in a container, you can show a floating round
button in the bottom-right corner of the page. Clicking it opens SwipeFinder in
a modal layer above the page — 300×600 centered on desktop, fullscreen on
mobile — with a blurred backdrop. Clicking the backdrop or pressing `Esc`
closes it. The launcher UI is rendered in a Shadow DOM, so it doesn't clash
with the publisher page CSS.

Drop-in snippet (e.g. via Google Tag Manager or the dev console):

```html
<script>
  window.SwipeFinderConfig = { finderId: 'your-finder-id' };

  (function (d, id) {
    if (d.getElementById(id)) return;
    var s = d.createElement('script');
    s.id = id;
    s.async = true;
    s.src = 'https://unpkg.com/@swipefindercom/finder-sdk/dist/sdk.js';
    d.head.appendChild(s);
  })(document, 'swipefinder-sdk');
</script>
```

The loader exposes a handle on `window.SwipeFinderLauncher` with
`open()`, `close()`, `isOpen()` and `destroy()`.

Alternatively, initialize programmatically from the ESM/UMD build:

```js
import { initSwipeFinderLauncher } from '@swipefindercom/finder-sdk';

const launcher = initSwipeFinderLauncher({
  backendUrl: 'https://api.swipefinder.com',
  finderId: 'your-finder-id',
});
```


## API

### `initSwipeFinder(options)`

| Option       | Type          | Required | Description                        |
| ------------ | ------------- | -------- | ---------------------------------- |
| `backendUrl` | `string`      | ✅       | Backend API URL                    |
| `finderId`   | `string`      | ✅       | Finder identifier                  |
| `element`    | `HTMLElement`  | ✅       | DOM element to mount into          |
| `monitorUrl` | `string`      | —        | Campaign monitor URL, used instead of `window.SWIPEFINDER_CAMPAIGN_MONITOR_URL` (default `https://u3w4zsnjq2.execute-api.eu-north-1.amazonaws.com/test/ad-unit-event`) |

Returns a `() => void` cleanup function that unmounts the widget.

### `initSwipeFinderLauncher(options)`

| Option           | Type      | Required | Description                                              |
| ---------------- | --------- | -------- | -------------------------------------------------------- |
| `backendUrl`     | `string`  | ✅       | Backend API URL                                           |
| `finderId`       | `string`  | ✅       | Finder identifier                                         |
| `buttonColor`    | `string`  | —        | Accent color of the floating button                       |
| `zIndex`         | `number`  | —        | Stacking context of the launcher (default `2147483000`)   |
| `destroyOnClose` | `boolean` | —        | Unmount the widget on close (default `false`)             |
| `autoOpen`       | `boolean` | —        | Open the modal right after init (default `false`)         |

Plus all remaining `initSwipeFinder` config options (except `element`).
Returns a launcher handle: `{ open, close, isOpen, destroy }`.

When loaded via the `sdk.js` snippet, options are read from
`window.SwipeFinderConfig` (with `backendUrl` defaulting to the production API).

### Returning from an article

The "Read original" button in the card detail view navigates the **current tab**
to the article. Before leaving, the widget stores the open card (and the active
view) in `sessionStorage` under `swipefinder:resume:<finderId>` — no query
parameters are added to the page URL. When the user goes back in the browser,
the widget boots on the publisher page, re-opens the launcher modal (if the
launcher is used) and restores that card's detail view. The stored state is
valid for 2 hours, only on the page it was saved on, and is consumed on the
first restore.

### External ad snippets

External ad cards (e.g. Google Ads) are injected while the card is still hidden
underneath the top card, so the creative is already loaded when revealed. To avoid
playing it while nobody can see it, the snippet may define two optional hooks:

```js
// Called before the card reaches the top (and again whenever the ad area resizes).
window.finderAdSetSize = function (cardWidth, cardHeight) { /* lay out the creative */ };
// Called once, when the card becomes the top card.
window.finderAdPlay = function () { /* start playback */ };
```

`cardWidth`/`cardHeight` are the size (in CSS px) of the card's ad area. Hooks
defined asynchronously are picked up for up to ~5s after injection.

When the snippet has nothing to show (no fill, provider error, …) it can ask the
app to drop its card from the stack instead of leaving it blank:

```js
// Pass an element inside the snippet (or its id), e.g. the ad slot container.
window.finderAdFailed?.(slotId);
```

The argument identifies the card and may only be omitted while a single ad card is
mounted. Only cards not yet swiped are removed; if a swipe is in progress, the card
is removed once it finishes.

As a safety net, a card whose snippet hasn't rendered any visible content
(`iframe`, `img`, `video`, `canvas`, `object`, `embed` or `svg`) within 15s of
injection is dropped too — e.g. when the provider's script was blocked and the
snippet never gets a chance to report the failure.

External scripts (`<script src>`) in a snippet are loaded only once per page by
default, because ad libraries such as Google Publisher Tag must not be re-executed;
inline scripts run on every card. Self-contained ad tags that render next to their
own `<script>` element (e.g. Viralize) need the script on every card instead. For
those, enable **Reload scripts on every ad card** on the external campaign in
SwipeFinder Creator. The `/serve` endpoint then returns `reloadScriptsPerCard: true`.

## Builds

| Entry                   | Format    | React bundled? | Use case                        |
| ----------------------- | --------- | -------------- | ------------------------------- |
| `@swipefindercom/finder-sdk`        | ESM / UMD | ✅ Yes         | Vanilla JS, Vue, Angular, etc.  |
| `dist/sdk.js` (launcher loader)     | IIFE      | ✅ Yes         | GTM snippet / floating button   |

## Development

```bash
npm run dev            # Dev server on :3010
npm run storybook      # Storybook on :6006
npm run build:all      # Build SDK + types
npm test               # Unit & integration tests (Vitest)
npm run test:watch     # Tests in watch mode
npm run typecheck      # TypeScript type check
```

## License

MIT © [SwipeFinder](https://swipefinder.com)

