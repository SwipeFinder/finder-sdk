import React, { useRef, useEffect, useState } from 'react';
import { AdCard } from '../../../types/card';
import { Ad } from '../../../types/ad';
import { useData } from '../../../contexts/DataContext';
import { useAppState } from '../../../contexts/AppStateContext';
import styles from './AdWrapper.module.css';
import yesEmojiSrc from '../../../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../../../assets/emoji/regular/no.svg';

export interface AdWrapperProps {
  card: AdCard;
  /** Whether this card is the active (top) card */
  isActive?: boolean;
  /** Called when the ad is clicked (not dragged) */
  onAdClick?: () => void;
  /** Called when the user rates the ad positively (triggers right swipe) */
  onSwipeRight?: () => void;
  /** Called when the user rates the ad negatively (triggers left swipe) */
  onSwipeLeft?: () => void;
}

/**
 * AdWrapper - Fetches and renders an ad card asset (image or video) on mount.
 * The /serve endpoint is called only when this component mounts (i.e., when the ad
 * is about to be displayed), which automatically records an impression.
 * Clicking the card opens the ad's target URL in a new tab.
 */
export const AdWrapper: React.FC<AdWrapperProps> = ({ card, isActive = false, onAdClick, onSwipeRight, onSwipeLeft }) => {
  const { serveAd, sendCampaignEvent } = useData();
  const { removeAdCards } = useAppState();
  const [ad, setAd] = useState<Ad | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const impressionSentRef = useRef(false);
  const isActiveRef = useRef(isActive);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    serveAd(card.campaignId).then((result) => {
      if (result === 'limit_reached') {
        setLimitReached(true);
        removeAdCards();
        return;
      }
      setAd(result);
      // If already visible when ad data arrives, send impression immediately
      if (result && isActiveRef.current && !impressionSentRef.current) {
        impressionSentRef.current = true;
        sendCampaignEvent(card.campaignId, 'impression', result.id);
      }
    });
  }, [card.campaignId, serveAd, sendCampaignEvent, removeAdCards]);

  // Send impression when card becomes active and ad is already loaded
  useEffect(() => {
    if (isActive && ad && !impressionSentRef.current) {
      impressionSentRef.current = true;
      sendCampaignEvent(card.campaignId, 'impression', ad.id);
    }
  }, [isActive, ad, card.campaignId, sendCampaignEvent]);

  // Play video when card becomes active, pause when it goes to background
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      video.currentTime = 0;
      video.play().catch(() => {
        // Autoplay may be blocked; muted attribute should allow it
      });
    } else {
      video.pause();
    }
  }, [isActive]);

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    // Only treat as a click if the pointer moved less than 10px
    if (dist < 10 && ad) {
      e.stopPropagation();
      sendCampaignEvent(card.campaignId, 'click', ad.id);
      window.open(ad.targetUrl, '_blank', 'noopener,noreferrer');
      if (onAdClick) onAdClick();
    }
  };

  if (limitReached) {
    return null;
  }

  if (!ad) {
    return <div className={styles.adCard} />;
  }

  return (
    <div className={styles.adCard} id={card.id}>
      {/* Asset section — clicking opens the ad's target URL */}
      <div
        className={styles.adAssetSection}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      >
        {ad.assetType === 'video' ? (
          <video
            ref={videoRef}
            className={styles.adAsset}
            src={ad.assetUrl}
            muted
            loop
            playsInline
          />
        ) : (
          <img
            className={styles.adAsset}
            src={ad.assetUrl}
            alt={ad.name}
          />
        )}
      </div>

      {/* Rating section — Yes / No buttons trigger a swipe */}
      <div className={styles.adRatingSection}>
        <span className={styles.adRatingText}>Rate this ad</span>
        <div className={styles.adRatingButtons}>
          <button
            className={styles.adRatingButton}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onSwipeRight?.(); }}
            aria-label="Yes"
          >
            <img src={yesEmojiSrc} alt="Yes" />
          </button>
          <button
            className={styles.adRatingButton}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onSwipeLeft?.(); }}
            aria-label="No"
          >
            <img src={noEmojiSrc} alt="No" />
          </button>
        </div>
      </div>
    </div>
  );
};
