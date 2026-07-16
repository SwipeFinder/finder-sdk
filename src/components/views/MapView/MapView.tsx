import React from 'react';
import { MapContainer, TileLayer, CircleMarker, AttributionControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ViewShell } from '../ViewShell/ViewShell';
import styles from './MapView.module.css';

export interface MapViewProps {
  /** Whether this view is currently active (mounts the map only when visible) */
  active: boolean;
}

type LatLng = { lat: number; lng: number };

// Fixed default view — no geolocation prompt.
const DEFAULT_CENTER: LatLng = { lat: 59.3293, lng: 18.0686 }; // Stockholm
const DEFAULT_ZOOM = 13;

// Stadia Maps (https://stadiamaps.com) — "Alidade Smooth Dark" style.
const STADIA_TILE_URL = 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png';
const STADIA_ATTRIBUTION =
  '&copy; <a href="https://stadiamaps.com/" target="_blank" rel="noopener noreferrer">Stadia Maps</a>, ' +
  '&copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">OpenMapTiles</a> ' +
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

/**
 * MapView - Dedicated view embedding a Stadia Maps map (React Leaflet) using
 * the "Alidade Smooth Dark" style. Uses a fixed default view and never requests
 * the user's location. The map is only mounted while the view is active so
 * Leaflet always initializes with a correctly sized container.
 */
export const MapView: React.FC<MapViewProps> = ({ active }) => {
  return (
    <ViewShell ariaLabel="Map" flush>
      <div className={styles.mapWrap}>
        {active && (
          <MapContainer
            className={styles.mapFrame}
            center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
            zoom={DEFAULT_ZOOM}
            scrollWheelZoom
            attributionControl={false}
          >
            <TileLayer url={STADIA_TILE_URL} attribution={STADIA_ATTRIBUTION} />
            {/* Custom, non-default-prefixed attribution — kept minimal but still visible per Stadia/OSM ToS */}
            <AttributionControl position="bottomright" prefix={false} />
            <CircleMarker
              center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
              radius={9}
              pathOptions={{ color: '#14b8a6', fillColor: '#0ea5e9', fillOpacity: 1, weight: 2 }}
            />
          </MapContainer>
        )}
      </div>
    </ViewShell>
  );
};
