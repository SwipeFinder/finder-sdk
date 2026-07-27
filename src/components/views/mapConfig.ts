import { Location } from '../../types/location';

/**
 * Google Maps JavaScript API key. Injected at build time from the
 * `VITE_GOOGLE_MAPS_API_KEY` environment variable (see Vite's env handling).
 * When empty, the map area is hidden rather than rendering an unauthorized map.
 */
export const GOOGLE_MAPS_API_KEY: string = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

/** Location marker brand colors. */
export const MARKER_FILL_COLOR = '#0ea5e9';
export const MARKER_STROKE_COLOR = '#14b8a6';

/**
 * Dark map styling that approximates the previous Stadia "Alidade Smooth Dark"
 * look. Applied via the Map `styles` option so no cloud-based Map ID is required
 * — the integrator only needs to supply an API key.
 */
export const DARK_MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#1d2c4d' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8ec3b9' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a3646' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.country', elementType: 'geometry.stroke', stylers: [{ color: '#4b6878' }] },
  { featureType: 'administrative.province', elementType: 'geometry.stroke', stylers: [{ color: '#4b6878' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry.stroke', stylers: [{ color: '#334e87' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#023e58' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#304a7d' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#98a5be' }] },
  { featureType: 'road', elementType: 'labels.text.stroke', stylers: [{ color: '#1d2c4d' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2c6675' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#255763' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1626' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#4e6d70' }] },
];

/**
 * Universal teardrop map pin as an inline SVG. Category-agnostic (news markers
 * span politics, sport, etc.), using the brand gradient with a dark outline for
 * contrast on both light and dark map styles and a white center for a clean,
 * recognizable "location" look.
 */
const PIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 30 42">
  <defs>
    <linearGradient id="pinFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#22d3ee"/>
      <stop offset="1" stop-color="${MARKER_FILL_COLOR}"/>
    </linearGradient>
  </defs>
  <path d="M15 1.5C8.1 1.5 2.5 7.1 2.5 14c0 4.7 3.3 10.4 6.4 14.7A63 63 0 0 0 15 36.5a63 63 0 0 0 6.1-7.8C24.2 24.4 27.5 18.7 27.5 14 27.5 7.1 21.9 1.5 15 1.5Z" fill="url(#pinFill)" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="15" cy="14" r="6.2" fill="#ffffff"/>
  <circle cx="15" cy="14" r="3" fill="${MARKER_STROKE_COLOR}"/>
</svg>`;

/**
 * Builds the location marker icon once the Google Maps API namespace is
 * available. Anchored at the pin tip so it points precisely at the coordinates.
 */
export const getMarkerIcon = (): google.maps.Icon => ({
  url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(PIN_SVG)}`,
  scaledSize: new google.maps.Size(30, 42),
  anchor: new google.maps.Point(15, 41),
});

/** Whether a location carries finite, plottable coordinates. */
export const isValidLocation = (loc: Location): boolean =>
  Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude);
