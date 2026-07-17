import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, AttributionControl, useMap } from 'react-leaflet';
import { LatLngBounds } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ViewShell } from '../ViewShell/ViewShell';
import { useData } from '../../../contexts/DataContext';
import { Location } from '../../../types/location';
import { STADIA_TILE_URL, STADIA_ATTRIBUTION, isValidLocation } from '../mapConfig';
import styles from './MapView.module.css';

export interface MapViewProps {
  /** Whether this view is currently active (mounts the map only when visible) */
  active: boolean;
  /** Called when a location's card title is clicked, to open the card detail view */
  onCardSelect?: (location: Location) => void;
}

type LatLng = { lat: number; lng: number };

// Fixed default view — no geolocation prompt.
const DEFAULT_CENTER: LatLng = { lat: 59.3293, lng: 18.0686 }; // Stockholm
const DEFAULT_ZOOM = 13;

/**
 * Fits the map viewport to the provided locations whenever they change, so the
 * markers are always visible instead of the fixed default view.
 */
const FitToLocations: React.FC<{ locations: Location[] }> = ({ locations }) => {
  const map = useMap();

  useEffect(() => {
    if (locations.length === 0) return;
    if (locations.length === 1) {
      map.setView([locations[0].latitude, locations[0].longitude], DEFAULT_ZOOM);
      return;
    }
    const bounds = new LatLngBounds(locations.map((l) => [l.latitude, l.longitude]));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, locations]);

  return null;
};

/**
 * MapView - Dedicated view embedding a Stadia Maps map (React Leaflet) using
 * the "Alidade Smooth Dark" style. Renders a marker for every location returned
 * by the queue endpoint; clicking a marker opens a popup with the location name
 * and a clickable card title. The map is only mounted while the view is active
 * so Leaflet always initializes with a correctly sized container.
 */
export const MapView: React.FC<MapViewProps> = ({ active, onCardSelect }) => {
  const { locations } = useData();

  const validLocations = useMemo(
    () => (locations ?? []).filter(isValidLocation),
    [locations],
  );

  const handleCardTitleClick = (location: Location): void => {
    onCardSelect?.(location);
  };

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
            <FitToLocations locations={validLocations} />
            {validLocations.map((location, index) => (
              <CircleMarker
                key={`${location.cardId}-${index}`}
                center={[location.latitude, location.longitude]}
                radius={9}
                pathOptions={{ color: '#14b8a6', fillColor: '#0ea5e9', fillOpacity: 1, weight: 2 }}
              >
                <Popup>
                  <div className={styles.locationPopup}>
                    <span className={styles.locationName}>{location.name}</span>
                    <button
                      type="button"
                      className={styles.locationCardTitle}
                      onClick={() => handleCardTitleClick(location)}
                    >
                      {location.cardTitle}
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        )}
      </div>
    </ViewShell>
  );
};
