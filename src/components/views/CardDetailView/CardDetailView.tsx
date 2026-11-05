import React, { useRef, useState } from 'react';
import { APIProvider, Map, Marker, useMap } from '@vis.gl/react-google-maps';
import { Card } from '../../../types/card';
import { Location } from '../../../types/location';
import { isVideoCard } from '../../../guards/cardType.guard';
import { SavedIcon } from '../../BottomNav/icons';
import {
  GOOGLE_MAPS_API_KEY,
  DARK_MAP_STYLE,
  getMarkerIcon,
  isValidLocation,
} from '../mapConfig';
import { DetailSwipeHandlers, useDetailSwipe } from './useDetailSwipe';
import styles from './CardDetailView.module.css';

export interface CardDetailViewProps {
  /** The card whose details are shown */
  card: Card;
  /** Geographic location of the card, if one is available */
  location?: Location | null;
  /** Called when the user requests to go back (close the detail view) */
  onBack: () => void;
  /** Called when the user taps "Save" to add this card to the saved cards list */
  onSave: () => void;
  /** Whether this card is already in the saved cards list */
  isSaved?: boolean;
  /** Whether to show the map (when a location is available) - default is true */
  showMap?: boolean;
  /**
   * Called with the article URL right before the current tab navigates to it.
   * Use it to persist any state needed to restore this view when the user
   * comes back with the browser's back button.
   */
  onReadOriginal?: (url: string) => void;
  /**
   * When provided, the detail view can be swiped left/right just like the card
   * it belongs to (vertical drags keep scrolling the content).
   */
  swipeHandlers?: DetailSwipeHandlers;
}

const DETAIL_ZOOM = 14;

/** Renders the single location marker once the Google Maps API is ready. */
const DetailMarker: React.FC<{ location: Location }> = ({ location }) => {
  const map = useMap();
  if (!map) return null;
  return (
    <Marker
      position={{ lat: location.latitude, lng: location.longitude }}
      icon={getMarkerIcon()}
    />
  );
};

function getTitle(card: Card): string {
  return 'title' in card && card.title ? card.title : 'Untitled';
}

function getSummary(card: Card): string | undefined {
  if ('summary' in card && card.summary) return card.summary;
  if ('description' in card && card.description) return card.description;
  return undefined;
}

/**
 * Split a summary into paragraphs on double line breaks. Also normalizes
 * literal "\n" escape sequences (in case they weren't decoded upstream) before
 * splitting, so both real and escaped double newlines produce paragraph breaks.
 */
function getSummaryParagraphs(summary: string): string[] {
  return summary
    .replace(/\\n/g, '\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function getUrl(card: Card): string | undefined {
  return 'url' in card ? card.url : undefined;
}

/** Image to use as the hero background, if the card has one. */
function getBackgroundImageUrl(card: Card): string | undefined {
  if (card.type === 'image' || card.type === 'article') return card.imageUrl;
  if (isVideoCard(card)) return card.summaryImage ?? card.videoThumbnail;
  return undefined;
}

const ShareGlyph: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="18" cy="5" r="2.8" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="6" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="18" cy="19" r="2.8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.5 10.4 15.5 6.6M8.5 13.6 15.5 17.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const CheckGlyph: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ExternalLinkGlyph: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3M13 3h8v8M20.5 3.5 11 13"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * CardDetailView - Full-screen details for a single card.
 *
 * Shows the card title and summary, a mini-map pinned to the card's location
 * (when available), and Share / Read original actions. "Read original" navigates
 * the current tab to the card's external URL, after notifying the host via
 * {@link CardDetailViewProps.onReadOriginal} so this view can be restored when
 * the user navigates back. Typically reached by clicking a card title in the Map
 * view's location popup.
 */
export const CardDetailView: React.FC<CardDetailViewProps> = ({
  card,
  location,
  onBack,
  onSave,
  isSaved = false,
  showMap = true,
  onReadOriginal,
  swipeHandlers,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { headline, gestureProps } = useDetailSwipe(sectionRef, swipeHandlers);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied'>('idle');

  const title = getTitle(card);
  const summary = getSummary(card);
  const summaryParagraphs = summary ? getSummaryParagraphs(summary) : [];
  const url = getUrl(card);
  const hasLocation = !!location && isValidLocation(location);
  const showMapArea = hasLocation && showMap && !!GOOGLE_MAPS_API_KEY;
  const backgroundImageUrl = getBackgroundImageUrl(card);

  const handleShare = async (): Promise<void> => {
    const shareData: ShareData = { title, url: url || undefined };
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
        return;
      }
      const toCopy = url || title;
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(toCopy);
        setShareStatus('copied');
        setTimeout(() => setShareStatus('idle'), 2000);
      }
    } catch {
      // User dismissed the share sheet or the action failed — nothing to do.
    }
  };

  const handleReadOriginal = (): void => {
    if (!url) return;
    onReadOriginal?.(url);
    window.location.assign(url);
  };

  return (
    <section
      ref={sectionRef}
      className={swipeHandlers ? `${styles.detail} ${styles.swipeable}` : styles.detail}
      aria-label="Card details"
      {...gestureProps}
    >
      <div className={styles.scrollArea}>
        <div className={styles.hero}>
          {backgroundImageUrl && (
            <div
              className={styles.heroBackdrop}
              style={{ backgroundImage: `url(${backgroundImageUrl})` }}
              aria-hidden="true"
            />
          )}
          {backgroundImageUrl && <div className={styles.heroOverlay} aria-hidden="true" />}

          <header className={styles.header}>
            <button type="button" className={styles.backButton} onClick={onBack} aria-label="Back">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </header>

          <div className={styles.heroContent}>
            <h1 className={styles.title}>{title}</h1>

            {hasLocation && (
              <span className={styles.locationName}>{location!.name}</span>
            )}

            {summaryParagraphs.length > 0 ? (
              summaryParagraphs.map((paragraph, index) => (
                <p key={index} className={styles.summary}>
                  {paragraph}
                </p>
              ))
            ) : (
              <p className={styles.summaryEmpty}>No summary available.</p>
            )}
          </div>
        </div>

        <div className={styles.content}>
          {showMapArea && (
            <div className={styles.mapWrap}>
              <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
                <Map
                  className={styles.mapFrame}
                  defaultCenter={{ lat: location!.latitude, lng: location!.longitude }}
                  defaultZoom={DETAIL_ZOOM}
                  gestureHandling="none"
                  disableDefaultUI
                  clickableIcons={false}
                  styles={DARK_MAP_STYLE}
                >
                  <DetailMarker location={location!} />
                </Map>
              </APIProvider>
            </div>
          )}
        </div>
      </div>

      <footer className={styles.actions}>
        <button
          type="button"
          className={styles.shareButton}
          onClick={handleShare}
          aria-label={shareStatus === 'copied' ? 'Copied to clipboard' : 'Share'}
          title={shareStatus === 'copied' ? 'Copied!' : 'Share'}
        >
          {shareStatus === 'copied' ? <CheckGlyph /> : <ShareGlyph />}
        </button>
        <button
          type="button"
          className={styles.saveButton}
          onClick={onSave}
          disabled={isSaved}
          aria-label={isSaved ? 'Saved' : 'Save'}
          title={isSaved ? 'Saved' : 'Save'}
        >
          <SavedIcon active={isSaved} />
        </button>
        <button
          type="button"
          className={styles.readButton}
          onClick={handleReadOriginal}
          disabled={!url}
        >
          <ExternalLinkGlyph />
          Read original
        </button>
      </footer>

      {swipeHandlers && (
        <div className={styles.swipeHeadline} style={{ opacity: headline.opacity }} aria-hidden="true">
          {headline.text}
        </div>
      )}
    </section>
  );
};
