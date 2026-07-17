/**
 * A geographic location associated with a card, returned by the queue endpoint
 * under `cards.locations`.
 */
export interface Location {
  /** Human readable name of the location */
  name: string;
  /** Latitude in decimal degrees */
  latitude: number;
  /** Longitude in decimal degrees */
  longitude: number;
  /** Title of the card this location belongs to */
  cardTitle: string;
  /** Identifier of the card this location belongs to */
  cardId: string;
}
