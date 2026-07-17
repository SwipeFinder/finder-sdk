import { Location } from '../../types/location';

/** Stadia Maps (https://stadiamaps.com) — "Alidade Smooth Dark" tile style. */
export const STADIA_TILE_URL =
  'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png';

export const STADIA_ATTRIBUTION =
  '&copy; <a href="https://stadiamaps.com/" target="_blank" rel="noopener noreferrer">Stadia Maps</a>, ' +
  '&copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">OpenMapTiles</a> ' +
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

/** Whether a location carries finite, plottable coordinates. */
export const isValidLocation = (loc: Location): boolean =>
  Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude);
