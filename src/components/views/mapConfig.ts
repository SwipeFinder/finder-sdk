import { Location } from '../../types/location';

/**
 * Google Maps JavaScript API key. Injected at build time from the
 * `VITE_GOOGLE_MAPS_API_KEY` environment variable (see Vite's env handling).
 * When empty, the map area is hidden rather than rendering an unauthorized map.
 */
export const GOOGLE_MAPS_API_KEY: string = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

/** Location marker colors, mirroring the previous Leaflet CircleMarker styling. */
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

/** Builds the circle marker icon once the Google Maps API namespace is available. */
export const getMarkerIcon = (): google.maps.Symbol => ({
  path: google.maps.SymbolPath.CIRCLE,
  scale: 8,
  fillColor: MARKER_FILL_COLOR,
  fillOpacity: 1,
  strokeColor: MARKER_STROKE_COLOR,
  strokeWeight: 2,
});

/** Whether a location carries finite, plottable coordinates. */
export const isValidLocation = (loc: Location): boolean =>
  Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude);
