import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Card } from '../../types/card';
import { SwipeableCard, SwipeableCardHandle } from '../SwipeableCard/SwipeableCard';
import { VerticalEmojisButtons, VerticalEmojisButton } from '../VerticalEmojisButtons/VerticalEmojisButtons';
import { SideEmojisButtons, SideEmojisButton } from '../SideEmojisButtons/SideEmojisButtons';
import { HorizontalCtaTooltip } from '../HorizontalCtaTooltip/HorizontalCtaTooltip';
import { SideArrowsButtons, SideArrowsButton } from '../SideArrowsButtons/SideArrowsButtons';
import { SwipeTutorialOverlay } from '../SwipeTutorialOverlay/SwipeTutorialOverlay';
import yesEmojiSrc from '../../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../../assets/emoji/regular/no.svg';
import maybeEmojiSrc from '../../assets/emoji/regular/maybe.svg';
import seenEmojiSrc from '../../assets/emoji/regular/seen.svg';
import styles from './SwipeableFeed.module.css';
import { FeedSwipeController, SwipeDirection } from '../../types/swipe';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { isAdCard } from '../../guards/cardType.guard';
import { fontFamilyStyle, fontWeightProps, textTransformStyle } from '../../utils/fonts';
import {
  CAN_UNMUTE_PROGRAMMATICALLY,
  endWarmup,
  getActiveVideo,
  isWarmingUp,
  notifyForcedMute,
  pauseVideo,
  playVideo,
  setActiveVideo,
} from '../../utils/mediaPlayback';

export type ButtonStyle = 'vertical-emojis' | 'side-emojis' | 'side-arrows' | 'none';

export interface SwipeableFeedProps {
  /** Cards to display */
  cards: Card[];
  /** Finder UI configuration */
  finderUiConfig: FinderUIConfig;
  /** Button style to use */
  buttonStyle?: ButtonStyle;
  /** Maximum number of visible cards in the stack */
  maxVisibleCards?: number;
  /** Whether video is muted (for video cards) */
  isMuted?: boolean;
  /** Video volume (0-1, for video cards) */
  volume?: number;
  /** Current card index */
  currentCardIndex: number;
  /** Show tutorial */
  tutorialVisible: boolean;
  /** Set current card index */
  setCurrentCardIndex: (index: number) => void;
  /** Add swipe to history */
  addSwipeToHistory: (direction: SwipeDirection, card: Card) => void;
  /** Set animating state */
  setIsAnimating: (value: boolean) => void;
  /** Whether animation is in progress */
  isAnimating: boolean;
  /** Set no more cards state */
  setNoMoreCards: (value: boolean) => void;
  /** Send swipe event for monitoring */
  sendSwipeEvent: (cardId: string, direction: string) => void;
  /** Send impression event for monitoring */
  sendImpressionEvent: (cardId: string) => void;
  /** Send impression event for an ad card */
  sendAdImpressionEvent?: (adId: string) => void;
  /** Start card impression tracking */
  startCardImpression: (cardId: string) => void;
  /** Callback when all cards are swiped */
  onAllCardsSwiped?: () => void;
  /** Callback when a card is swiped */
  onCardSwiped?: (card: Card, direction: SwipeDirection) => void;
  /** Container element ID */
  id?: string;
  /** Callback to dismiss the tutorial (called on first tap/touch or swipe) */
  hideTutorial?: () => void;
  /** Receives an imperative handle to swipe the active card from outside the feed */
  swipeControllerRef?: React.MutableRefObject<FeedSwipeController | null>;
  /**
   * Card currently covered by an overlay (e.g. its detail view). While it is the
   * active card it is hidden, so dragging the overlay reveals the next card.
   */
  coveredCard?: Card | null;
}

/**
 * SwipeableFeed - Container component that manages card display and swipe interactions
 * Only allows forward navigation (no backward)
 * Integrates one of the button interaction methods
 */
export const SwipeableFeed: React.FC<SwipeableFeedProps> = ({
  cards,
  finderUiConfig,
  maxVisibleCards = 2,
  isMuted = true,
  volume = 0.5,
  currentCardIndex,
  tutorialVisible,
  setCurrentCardIndex,
  addSwipeToHistory,
  setIsAnimating,
  isAnimating,
  setNoMoreCards,
  sendSwipeEvent,
  sendImpressionEvent,
  sendAdImpressionEvent,
  startCardImpression,
  onAllCardsSwiped,
  onCardSwiped,
  id = 'swipeableFeed',
  hideTutorial,
  swipeControllerRef,
  coveredCard,
}) => {
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | 'up' | 'down' | null>(null);
  const [isCardReady, setIsCardReady] = useState<Record<number, boolean>>({});
  // Mirror of isCardReady for polling inside timeouts without stale closures
  const isCardReadyRef = useRef(isCardReady);
  useEffect(() => {
    isCardReadyRef.current = isCardReady;
  }, [isCardReady]);
  // Handle of the active (top) card; the tutorial moves it imperatively so the
  // per-frame offset never goes through React state.
  const activeCardRef = useRef<SwipeableCardHandle | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Video elements of mounted video cards, by card id
  const videoElementsRef = useRef<Map<string, HTMLVideoElement>>(new Map());

  const isMutedRef = useRef(isMuted);
  useEffect(() => {
    isMutedRef.current = isMuted;
    // iOS: unmuting only works from the volume button (gesture); if the state was
    // unmuted any other way, the active video stays muted — reflect that in the UI.
    if (!CAN_UNMUTE_PROGRAMMATICALLY && !isMuted && getActiveVideo()?.muted) {
      isMutedRef.current = true;
      notifyForcedMute();
    }
  }, [isMuted]);

  // Keep the shared "active video" (used by the volume button) pointing at the current card
  useEffect(() => {
    const card = cards[currentCardIndex];
    const video = card?.id ? videoElementsRef.current.get(card.id) : undefined;
    setActiveVideo(video ?? null);
  }, [cards, currentCardIndex]);
  useEffect(() => () => setActiveVideo(null), []);

  const finishTutorial = useCallback(() => {
    activeCardRef.current?.setTutorialOffset(0);
    hideTutorial?.();
  }, [hideTutorial]);
  // Start playback of the active video as soon as it is requested. play() waits for
  // data on its own, so there is no need to wait for `loadeddata` or seek to 0 first.
  // Never call video.load() here — it would tear down the hls.js MediaSource.
  const setupVideoPlayback = useCallback((video: HTMLVideoElement | null) => {
    if (!video) return;
    setActiveVideo(video);
    // Take over a warm-up (iOS): the card underneath has been playing muted behind
    // its poster to keep buffering — rewind it so the user sees it from the start.
    const wasWarmingUp = isWarmingUp(video);
    endWarmup(video);
    if (wasWarmingUp && !video.paused) {
      try {
        video.currentTime = 0;
      } catch {
        // Not seekable yet — it will simply continue from where the warm-up got to
      }
    }

    // iOS: already playing with sound enabled by the volume button (user gesture) — keep it
    if (!CAN_UNMUTE_PROGRAMMATICALLY && !video.paused && !video.muted) return;

    // iOS WebKit: unmuting outside a user gesture pauses the video / rejects play(),
    // so the new card plays muted there and the mute state (icon) is updated accordingly.
    if (!CAN_UNMUTE_PROGRAMMATICALLY && !isMutedRef.current) {
      isMutedRef.current = true;
      notifyForcedMute();
    }

    // Already started while the card above was being swiped away
    if (!video.paused) {
      if (CAN_UNMUTE_PROGRAMMATICALLY) video.muted = isMutedRef.current;
      else video.muted = true;
      return;
    }

    let retryCount = 0;
    const maxRetries = 3;

    const attemptPlay = async () => {
      try {
        // Start muted (browser autoplay policy)
        video.muted = true;
        video.setAttribute('muted', '');
        await playVideo(video);
        // Restore the user's preference where the platform allows unmuting without a gesture
        if (CAN_UNMUTE_PROGRAMMATICALLY) video.muted = isMutedRef.current;
      } catch (error) {
        // AbortError means the card was swiped/unmounted meanwhile — nothing to retry
        if ((error as DOMException)?.name === 'AbortError' || !video.isConnected) return;
        if ((error as DOMException)?.name === 'NotAllowedError') {
          video.muted = true;
          if (!isMutedRef.current) {
            isMutedRef.current = true;
            notifyForcedMute();
          }
        }
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(attemptPlay, 250 * retryCount);
        } else {
          console.warn('Video playback setup error:', error);
        }
      }
    };

    attemptPlay();
  }, []);

  // Calculate displayed cards (only forward, no backward)
  const displayedCards = useMemo(() => {
    return cards.slice(currentCardIndex, currentCardIndex + maxVisibleCards);
  }, [cards, currentCardIndex, maxVisibleCards]);

  // Ad cards (especially external snippets such as Google Ads) need time to load their creative.
  // When the stack is too shallow to already contain the upcoming card (maxVisibleCards <= 1),
  // mount the next ad card hidden underneath so it's rendered by the time it reaches the top.
  // It keeps the same `key`, so it isn't remounted (and the ad isn't reloaded) once revealed.
  const preloadedAdCard = useMemo(() => {
    const nextIndex = currentCardIndex + displayedCards.length;
    if (displayedCards.length === 0 || displayedCards.length >= 2) return null;
    const nextCard = cards[nextIndex];
    return nextCard && isAdCard(nextCard) ? nextCard : null;
  }, [cards, currentCardIndex, displayedCards.length]);

  // Check if there are more cards
  const hasMoreCards = currentCardIndex < cards.length;

  // Handle swipe in a direction
  const handleSwipe = useCallback((direction: SwipeDirection) => {
    if (isAnimating || !hasMoreCards) return;

    const currentCard = cards[currentCardIndex];
    if (!currentCard) return;

    // Mark as animating
    setIsAnimating(true);
    // A real swipe (finger or button) was performed: dismiss the tutorial so
    // it doesn't keep running on the next card.
    finishTutorial();

    // Send monitoring event (skip for ad cards)
    if (currentCard.id && !isAdCard(currentCard)) {
      sendSwipeEvent(currentCard.id, direction);
    }

    // Add to swipe history (skip for ad cards)
    if (!isAdCard(currentCard)) {
      addSwipeToHistory(direction, currentCard);
    }

    // Call user callback (skip for ad cards)
    if (!isAdCard(currentCard)) {
      onCardSwiped?.(currentCard, direction);
    }

    // Hand playback over to the next card right away, so its video is already running
    // while the swipe animation reveals it (and on iOS this still happens within the user gesture)
    const outgoingVideo = currentCard.id ? videoElementsRef.current.get(currentCard.id) : undefined;
    if (outgoingVideo) pauseVideo(outgoingVideo);
    if (currentCard.id) videoElementsRef.current.delete(currentCard.id);
    const upcomingCard = cards[currentCardIndex + 1];
    const upcomingVideo = upcomingCard?.id ? videoElementsRef.current.get(upcomingCard.id) : undefined;
    if (upcomingVideo?.isConnected) {
      setupVideoPlayback(upcomingVideo);
    } else {
      setActiveVideo(null);
    }

    // Set swipe direction to trigger animation in SwipeableCard
    setSwipeDirection(direction);

    // Move to next card after animation completes
    setTimeout(() => {
      const nextIndex = currentCardIndex + 1;

      // Check if we've reached the end
      if (nextIndex >= cards.length) {
        setSwipeDirection(null);
        setIsAnimating(false);
        setNoMoreCards(true);
        onAllCardsSwiped?.();
        return;
      }

      // Advance to the next card. The swipe direction is cleared in the same
      // render as the index change so the flown-out card unmounts without ever
      // snapping back to the center (which caused a visible flash).
      const advance = () => {
        setSwipeDirection(null);
        setIsAnimating(false);
        setCurrentCardIndex(nextIndex);
      };

      // If the next card is not ready yet, wait for it (with timeout). Read the
      // readiness through a ref — the state captured by this closure goes stale.
      const checkReady = (attempts: number = 0) => {
        const ready = isCardReadyRef.current[nextIndex] ?? false;
        if (ready || attempts > 20) {
          // After 2s (20 * 100ms) proceed anyway to prevent blocking
          advance();
          return;
        }
        setTimeout(() => checkReady(attempts + 1), 100);
      };

      const nextCard = cards[nextIndex];
      const isNextCardReady = nextCard ? (isCardReadyRef.current[nextIndex] ?? false) : true;
      if (!isNextCardReady && nextCard) {
        checkReady();
      } else {
        advance();
      }

      // Start impression tracking for next card (after it becomes active, skip for ad cards)
      if (nextIndex < cards.length) {
        const nextCard = cards[nextIndex];
        if (nextCard?.id && !isAdCard(nextCard)) {
          startCardImpression(nextCard.id);
          sendImpressionEvent(nextCard.id);
        } else if (nextCard?.id) {
          sendAdImpressionEvent?.(nextCard.id);
        }
      }
    }, 600); // Match animation duration
  }, [
    isAnimating,
    hasMoreCards,
    cards,
    currentCardIndex,
    setIsAnimating,
    setCurrentCardIndex,
    setNoMoreCards,
    sendSwipeEvent,
    sendImpressionEvent,
    sendAdImpressionEvent,
    startCardImpression,
    addSwipeToHistory,
    onCardSwiped,
    onAllCardsSwiped,
    setupVideoPlayback,
    setNoMoreCards,
    finishTutorial,
  ]);

  // Handle button click
  const handleButtonClick = useCallback((action: 'like' | 'dislike' | 'maybe' | 'seen', buttonId: string) => {
    if (isAnimating || !hasMoreCards) return;

    // Map button action to swipe direction
    const directionMap: Record<'like' | 'dislike' | 'maybe' | 'seen', SwipeDirection> = {
      like: 'right',
      dislike: 'left',
      maybe: 'up',
      seen: 'down',
    };

    const direction = directionMap[action];
    if (direction) {
      handleSwipe(direction);
    }
  }, [isAnimating, hasMoreCards, handleSwipe]);

  // Handle tutorial card movement
  const handleTutorialCardMove = useCallback((x: number) => {
    activeCardRef.current?.setTutorialOffset(x);
  }, []);

  // Mark card as ready
  const markCardReady = useCallback((cardId: string) => {
    const cardIndex = cards.findIndex(c => c.id === cardId);
    if (cardIndex >= 0) {
      setIsCardReady(prev => ({ ...prev, [cardIndex]: true }));
    }
  }, [cards]);

  // Handle video ready callback - just for preloading, don't play yet
  const handleVideoReady = useCallback((element: HTMLVideoElement | null, cardId?: string) => {
    // Video is ready, but don't play yet - just let it preload
    // Playback is started by handleSwipe (when the card above leaves) or handlePlayRequested
    // Mark card as ready
    if (cardId && element) {
      videoElementsRef.current.set(cardId, element);
    }
    if (cardId) {
      markCardReady(cardId);
    }
  }, [markCardReady]);

  // Handle play requested callback - only play if card is active
  const handlePlayRequested = useCallback((element: HTMLVideoElement | null, cardId?: string) => {
    if (!element) return;

    // Only play if this is the active card
    const currentCard = cards[currentCardIndex];
    if (currentCard && cardId === currentCard.id) {
      // This is the active card, setup playback
      setupVideoPlayback(element);
    }
  }, [setupVideoPlayback, cards, currentCardIndex]);

  // Handle image ready callback
  const handleImageReady = useCallback((element: HTMLImageElement | null, cardId?: string) => {
    // Mark card as ready when image loads
    if (cardId) {
      markCardReady(cardId);
    }
  }, [markCardReady]);

  // Mark image and ad cards as ready immediately when rendered (they don't have async loading)
  // Use a ref to track which cards we've already marked to prevent infinite loops
  const markedCardsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    displayedCards.forEach((card, index) => {
      const cardIndex = currentCardIndex + index;
      if ((card.type === 'image' || card.type === 'article' || isAdCard(card)) && card.id && !markedCardsRef.current.has(cardIndex)) {
        // Mark this card index as processed
        markedCardsRef.current.add(cardIndex);
        // Image and ad cards are ready immediately (no async loading)
        setIsCardReady(prev => ({ ...prev, [cardIndex]: true }));
      }
    });

    // Clean up marked cards that are no longer in view
    const visibleIndices = new Set(
      displayedCards.map((_, index) => currentCardIndex + index)
    );
    markedCardsRef.current.forEach(index => {
      if (!visibleIndices.has(index)) {
        markedCardsRef.current.delete(index);
      }
    });
  }, [displayedCards, currentCardIndex]);

  // Send impression for first card on mount
  useEffect(() => {
    if (cards.length > 0 && currentCardIndex === 0) {
      const firstCard = cards[0];
      if (firstCard?.id && !isAdCard(firstCard)) {
        startCardImpression(firstCard.id);
        sendImpressionEvent(firstCard.id);
      } else if (firstCard?.id) {
        sendAdImpressionEvent?.(firstCard.id);
      }
    }
  }, [cards, currentCardIndex, startCardImpression, sendImpressionEvent, sendAdImpressionEvent]); // Only run on mount or when cards change

  // Get swipe options from creation
  const swipeOptions = useMemo(() => {
    return finderUiConfig.navigation.options || {
      right: { enabled: true, gesture: true, label: 'RIGHT' },
      left: { enabled: true, gesture: true, label: 'LEFT' },
      up: { enabled: true, gesture: false, label: 'UP' },
      down: { enabled: true, gesture: false, label: 'DOWN' },
    };
  }, [finderUiConfig.navigation.options]);

  // Tooltip is an independent element: it is attached to the buttons only for 'vertical-emojis',
  // in every other case it is displayed in the center of the feed.
  const tooltipConfig = finderUiConfig.navigationDemoTooltip;
  const tooltipBoxStyle = useMemo(() => ({
    backgroundColorTransition: tooltipConfig.backgroundColorTransition,
    borderColor: tooltipConfig.borderColor,
    borderRadius: tooltipConfig.borderRadius,
    paddingX: tooltipConfig.paddingX,
    paddingY: tooltipConfig.paddingY,
    opacity: tooltipConfig.opacity,
    // Fall back to the global font so the tooltip doesn't inherit the navigation buttons' font
    fontFamily: tooltipConfig.fontFamily || finderUiConfig.fontFamily,
    // Same for the text transform; 'none' resets a transform set on the navigation buttons
    textTransform: tooltipConfig.textTransform || finderUiConfig.textTransform
      || (finderUiConfig.navigation.textTransform ? 'none' : undefined),
    // Same for the font weight; 'normal' resets a weight set on the navigation buttons
    fontWeight: tooltipConfig.fontWeight || finderUiConfig.fontWeight
      || (finderUiConfig.navigation.fontWeight ? 'normal' : undefined),
  }), [tooltipConfig, finderUiConfig.fontFamily, finderUiConfig.textTransform, finderUiConfig.fontWeight, finderUiConfig.navigation.textTransform, finderUiConfig.navigation.fontWeight]);
  const hasTooltip = tooltipConfig.enabled !== false && (tooltipConfig.text ?? '').trim() !== '';
  const tooltipPointsToButtons =
    hasTooltip && finderUiConfig.navigation.type === 'vertical-emojis' && (tooltipConfig.pointsToButtons ?? true);
  const showCenteredTooltip =
    hasTooltip && !tooltipPointsToButtons && hasMoreCards && !isAdCard(cards[currentCardIndex]);

  // Prepare button configurations based on button style
  const buttonConfig = useMemo(() => {
    const baseConfig = {
      buttonStyle: finderUiConfig.navigation.type,
      onButtonClick: handleButtonClick,
      isAnimating,
      visible: hasMoreCards,
      currentCardIndex,
      totalCards: cards.length,
    };

    switch (baseConfig.buttonStyle) {
      case 'none':
        return null;

      case 'vertical-emojis': {
        const buttons: VerticalEmojisButton[] = [
          {
            id: 'likeBtn',
            action: 'like' as const,
            label: swipeOptions.right.label,
            icon: yesEmojiSrc,
            altText: 'Yes',
          },
          {
            id: 'dislikeBtn',
            action: 'dislike' as const,
            label: swipeOptions.left.label,
            icon: noEmojiSrc,
            altText: 'No',
          },
          {
            id: 'maybeBtn',
            action: 'maybe' as const,
            label: swipeOptions.up.label,
            icon: maybeEmojiSrc,
            altText: 'Maybe',
          },
          {
            id: 'seenBtn',
            action: 'seen' as const,
            label: swipeOptions.down.label,
            icon: seenEmojiSrc,
            altText: 'Seen',
          },
        ].filter(btn => {
          // Filter buttons based on enabled state
          const directionMap: Record<'like' | 'dislike' | 'maybe' | 'seen', SwipeDirection> = {
            like: 'right',
            dislike: 'left',
            maybe: 'up',
            seen: 'down',
          };
          const direction = directionMap[btn.action];
          return swipeOptions[direction]?.enabled ?? true;
        });

        return {
          component: VerticalEmojisButtons,
          props: {
            ...baseConfig,
            buttons,
            ...(tooltipPointsToButtons && {
              tooltipText: tooltipConfig.text,
              tooltipTextColor: tooltipConfig.textColor,
              tooltipTextSize: tooltipConfig.textSize,
              tooltipBackgroundColor: tooltipConfig.backgroundColor,
              tooltipKeep: tooltipConfig.keep,
              tooltipTimeout: tooltipConfig.timeout,
              tooltipBoxStyle,
            }),
            verticalPosition: finderUiConfig.navigation.positionTop,
            horizontalPosition: finderUiConfig.navigation.positionRight,
          },
        };
      }

      case 'side-emojis': {
        const buttons: SideEmojisButton[] = [
          {
            id: 'likeBtn',
            action: 'like' as const,
            label: swipeOptions.right.label,
            icon: yesEmojiSrc,
            altText: 'Yes',
          },
          {
            id: 'dislikeBtn',
            action: 'dislike' as const,
            label: swipeOptions.left.label,
            icon: noEmojiSrc,
            altText: 'No',
          },
        ].filter(btn => {
          const directionMap: Record<'like' | 'dislike', SwipeDirection> = {
            like: 'right',
            dislike: 'left',
          };
          const direction = directionMap[btn.action];
          return swipeOptions[direction]?.enabled ?? true;
        });

        return {
          component: SideEmojisButtons,
          props: {
            ...baseConfig,
            buttons,
          },
        };
      }

      case 'side-arrows': {
        const buttons: SideArrowsButton[] = [
          {
            id: 'likeBtn',
            action: 'like' as const,
            label: swipeOptions.right.label,
            icon: yesEmojiSrc,
            altText: 'Yes',
            enabled: swipeOptions.right.enabled,
          },
          {
            id: 'dislikeBtn',
            action: 'dislike' as const,
            label: swipeOptions.left.label,
            icon: noEmojiSrc,
            altText: 'No',
            enabled: swipeOptions.left.enabled,
          },
          {
            id: 'maybeBtn',
            action: 'maybe' as const,
            label: swipeOptions.up.label,
            icon: maybeEmojiSrc,
            altText: 'Maybe',
            enabled: swipeOptions.up.enabled,
          },
          {
            id: 'seenBtn',
            action: 'seen' as const,
            label: swipeOptions.down.label,
            icon: seenEmojiSrc,
            altText: 'Seen',
            enabled: swipeOptions.down.enabled,
          },
        ];

        return {
          component: SideArrowsButtons,
          props: {
            ...baseConfig,
            buttons,
          },
        };
      }

      default:
        return null;
    }
  }, [
    finderUiConfig.navigation.type,
    finderUiConfig.navigation.options,
    finderUiConfig.navigation.positionTop,
    finderUiConfig.navigation.positionRight,
    tooltipConfig,
    tooltipBoxStyle,
    tooltipPointsToButtons,
    swipeOptions,
    handleButtonClick,
    isAnimating,
    hasMoreCards,
    currentCardIndex,
    cards.length,
  ]);

  // Render button component
  const renderButtons = () => {
    if (!buttonConfig || !hasMoreCards) return null;
    // Ad cards have their own dedicated rating buttons ("Rate this ad"); hide the
    // default swipe buttons so users can't swipe past an ad any other way.
    if (isAdCard(cards[currentCardIndex])) return null;

    const { component: ButtonComponent, props } = buttonConfig;
    // Type assertion needed because TypeScript can't narrow the union type properly
    const navigationFont = {
      ...fontFamilyStyle(finderUiConfig.navigation.fontFamily),
      ...textTransformStyle(finderUiConfig.navigation.textTransform),
    };
    const buttons = <ButtonComponent {...(props as any)} />;
    const navigationWeight = fontWeightProps(finderUiConfig.navigation.fontWeight);
    return Object.keys(navigationFont).length > 0 || Object.keys(navigationWeight).length > 0
      ? <div style={{ display: 'contents', ...navigationFont }} {...navigationWeight}>{buttons}</div>
      : buttons;
  };

  // Handle swipe callbacks
  const handleSwipeLeft = useCallback(() => {
    if (swipeOptions.left.enabled && swipeOptions.left.gesture) {
      handleSwipe('left');
    }
  }, [swipeOptions.left, handleSwipe]);

  const handleSwipeRight = useCallback(() => {
    if (swipeOptions.right.enabled && swipeOptions.right.gesture) {
      handleSwipe('right');
    }
  }, [swipeOptions.right, handleSwipe]);

  const handleSwipeUp = useCallback(() => {
    if (swipeOptions.up.enabled && swipeOptions.up.gesture) {
      handleSwipe('up');
    }
  }, [swipeOptions.up, handleSwipe]);

  const handleSwipeDown = useCallback(() => {
    if (swipeOptions.down.enabled && swipeOptions.down.gesture) {
      handleSwipe('down');
    }
  }, [swipeOptions.down, handleSwipe]);

  // Let overlays (e.g. the card detail view) swipe the active card on our behalf
  const [overlaySwipedCard, setOverlaySwipedCard] = useState<Card | null>(null);
  useEffect(() => {
    setOverlaySwipedCard(null);
  }, [currentCardIndex]);

  useEffect(() => {
    if (!swipeControllerRef) return;
    const isActiveCard = (card: Card) => {
      const current = cards[currentCardIndex];
      return !!current && (current === card || current.id === card.id);
    };
    const canSwipe = (card: Card, direction: SwipeDirection) =>
      isActiveCard(card) &&
      !isAnimating &&
      swipeOptions[direction].enabled &&
      swipeOptions[direction].gesture;
    swipeControllerRef.current = {
      canSwipe,
      getLabel: (direction) => swipeOptions[direction].label,
      swipe: (card, direction) => {
        if (!canSwipe(card, direction)) return false;
        // Keep the card hidden while it flies out, even once the overlay is gone
        setOverlaySwipedCard(cards[currentCardIndex]);
        handleSwipe(direction);
        return true;
      },
    };
    return () => {
      swipeControllerRef.current = null;
    };
  }, [swipeControllerRef, cards, currentCardIndex, isAnimating, swipeOptions, handleSwipe]);

  if (cards.length === 0) {
    return (
      <div className={styles.swipeableFeed} id={id}>
        <div className={styles.swipeableFeedEmpty}>No cards available</div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={styles.swipeableFeed} id={id} onMouseDown={finishTutorial} onTouchStart={finishTutorial}>
      <div className={styles.swipeableFeedCards}>
        {(preloadedAdCard ? [...displayedCards, preloadedAdCard] : displayedCards).map((card, index) => {
          const cardIndex = currentCardIndex + index;
          const isActive = index === 0;
          const isPreload = index >= displayedCards.length;
          // Card is only interactive if it's active AND ready AND not animating
          const isInteractive = isActive && (isCardReady[cardIndex] ?? true) && !isAnimating;
          const zIndex = isPreload ? 0 : maxVisibleCards - index;
          const isCovered = isActive && (
            card === overlaySwipedCard ||
            (!!coveredCard && (coveredCard === card || coveredCard.id === card.id))
          );
          const cardClassName = isPreload
            ? styles.swipeableFeedCardPreload
            : isCovered
              ? styles.swipeableFeedCardCovered
              : '';

          return (
            <SwipeableCard
              key={card.id}
              ref={isActive ? activeCardRef : undefined}
              card={card}
              cardUIConfig={finderUiConfig.card}
              cardIndex={cardIndex}
              stackPosition={index}
              isActive={isActive}
              swipeOptions={swipeOptions}
              isAnimating={isAnimating && isActive}
              animateDirection={isActive ? swipeDirection : null}
              onSwipeLeft={isInteractive ? handleSwipeLeft : undefined}
              onSwipeRight={isInteractive ? handleSwipeRight : undefined}
              onSwipeUp={isInteractive ? handleSwipeUp : undefined}
              onSwipeDown={isInteractive ? handleSwipeDown : undefined}
              onCardClick={undefined}
              showSwipeButtons={buttonConfig !== null}
              onVideoReady={handleVideoReady}
              onPlayRequested={handlePlayRequested}
              onImageReady={handleImageReady}
              isMuted={isMuted}
              volume={volume}
              ready={true}
              zIndex={zIndex}
              className={cardClassName}
            />
          );
        })}
      </div>
      {renderButtons()}

      {showCenteredTooltip && (
        <HorizontalCtaTooltip
          tooltipText={tooltipConfig.text}
          tooltipTextColor={tooltipConfig.textColor}
          tooltipTextSize={tooltipConfig.textSize}
          tooltipBackgroundColor={tooltipConfig.backgroundColor}
          tooltipKeep={tooltipConfig.keep}
          tooltipTimeout={tooltipConfig.timeout}
          tooltipBoxStyle={tooltipBoxStyle}
          tooltipBottomOffset={tooltipConfig.bottomOffset}
          currentCardIndex={currentCardIndex}
        />
      )}

      {tutorialVisible && (
        <div className={styles.swipeTutorialContainer}>
          <SwipeTutorialOverlay
            onCardMove={handleTutorialCardMove}
            swipeOptions={swipeOptions}
            tutorialUiConfig={finderUiConfig.tutorial}
          />
        </div>
      )}
    </div>
  );
};
