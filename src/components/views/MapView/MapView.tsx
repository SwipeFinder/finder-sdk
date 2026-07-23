import React, { useEffect, useMemo, useState } from 'react';
import { APIProvider, Map, Marker, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { ViewShell } from '../ViewShell/ViewShell';
import { useData } from '../../../contexts/DataContext';
import { Location } from '../../../types/location';
import {
  GOOGLE_MAPS_API_KEY,
  DARK_MAP_STYLE,
  getMarkerIcon,
  isValidLocation,
} from '../mapConfig';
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

const PinGlyph: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11Z"
      fill="#0ea5e9"
      stroke="#14b8a6"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="10" r="2.4" fill="#0f172a" />
  </svg>
);

const ArrowGlyph: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CloseGlyph: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Renders the location markers and their popups, and fits the map viewport to
 * the provided locations whenever they change so the markers are always visible
 * instead of the fixed default view. Must be rendered inside a <Map>.
 */
const MapContent: React.FC<{
  locations: Location[];
  onCardSelect?: (location: Location) => void;
}> = ({ locations, onCardSelect }) => {
  const map = useMap();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!map || locations.length === 0) return;
    if (locations.length === 1) {
      map.setCenter({ lat: locations[0].latitude, lng: locations[0].longitude });
      map.setZoom(DEFAULT_ZOOM);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    locations.forEach((l) => bounds.extend({ lat: l.latitude, lng: l.longitude }));
    map.fitBounds(bounds, 40);
  }, [map, locations]);

  useEffect(() => {
    setSelectedIndex(null);
  }, [locations]);

  if (!map) return null;

  const icon = getMarkerIcon();
  const selected = selectedIndex !== null ? locations[selectedIndex] : null;

  return (
    <>
      {locations.map((location, index) => (
        <Marker
          key={`${location.cardId}-${index}`}
          position={{ lat: location.latitude, lng: location.longitude }}
          icon={icon}
          onClick={() => setSelectedIndex(index)}
        />
      ))}
      {selected && (
        <InfoWindow
          position={{ lat: selected.latitude, lng: selected.longitude }}
          onCloseClick={() => setSelectedIndex(null)}
          headerDisabled
          minWidth={200}
          pixelOffset={[0, -6]}
          className={styles.infoWindow}
        >
          <div className={styles.popupCard}>
            <button
              type="button"
              className={styles.popupClose}
              onClick={() => setSelectedIndex(null)}
              aria-label="Zamknij"
            >
              <CloseGlyph />
            </button>
            <div className={styles.popupHeader}>
              <PinGlyph />
              <span className={styles.locationName}>{selected.name}</span>
            </div>
            <button
              type="button"
              className={styles.popupCta}
              onClick={() => onCardSelect?.(selected)}
            >
              <span className={styles.popupCtaTitle}>{selected.cardTitle}</span>
              <ArrowGlyph />
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

/**
 * MapView - Dedicated view embedding a Google Maps map using a dark style that
 * approximates the previous "Alidade Smooth Dark" look. Renders a marker for
 * every location returned by the queue endpoint; clicking a marker opens a popup
 * with the location name and a clickable card title. The map is only mounted
 * while the view is active so it always initializes with a correctly sized
 * container. When no API key is configured the map area is left empty.
 */
export const MapView: React.FC<MapViewProps> = ({ active, onCardSelect }) => {
  const { locations } = useData();

  const validLocations = useMemo(
    () => (locations ?? []).filter(isValidLocation),
    [locations],
  );

  return (
    <ViewShell ariaLabel="Map" flush>
      <div className={styles.mapWrap}>
        {active && GOOGLE_MAPS_API_KEY && (
          <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
            <Map
              className={styles.mapFrame}
              defaultCenter={DEFAULT_CENTER}
              defaultZoom={DEFAULT_ZOOM}
              gestureHandling="greedy"
              mapTypeControl={false}
              fullscreenControl={false}
              streetViewControl={false}
              keyboardShortcuts={false}
              cameraControl={false}
              rotateControl={false}
              clickableIcons={false}
              styles={DARK_MAP_STYLE}
            >
              <MapContent locations={validLocations} onCardSelect={onCardSelect} />
            </Map>
          </APIProvider>
        )}
      </div>
    </ViewShell>
  );
};
