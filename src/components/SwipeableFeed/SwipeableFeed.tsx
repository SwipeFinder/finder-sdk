import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Card } from '../../types/card';
import { SwipeableCard } from '../SwipeableCard/SwipeableCard';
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
import { SwipeDirection } from '../../types/swipe';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { isAdCard } from '../../guards/cardType.guard';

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
  /** Start card impression tracking */
  startCardImpression: (cardId: string) => void;
  /** Callback when all cards are swiped */
  onAllCardsSwiped?: () => void;
  /** Callback when a card is swiped */
  onCardSwiped?: (card: Card, direction: SwipeDirection) => void;
  /** Container element ID */
  id?: string;
  /** Callback when tutorial animation cycle is complete */
  hideTutorial?: () => void;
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
  startCardImpression,
  onAllCardsSwiped,
  onCardSwiped,
  id = 'swipeableFeed',
  hideTutorial,
}) => {
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | 'up' | 'down' | null>(null);
  const [isCardReady, setIsCardReady] = useState<Record<number, boolean>>({});
  const [tutorialXOffset, setTutorialXOffset] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const isMutedRef = useRef(isMuted);
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const finishTutorial = useCallback(() => {
    setTutorialXOffset(0);
    hideTutorial?.();
  }, [hideTutorial]);
  // Helper function to setup video playback
  const setupVideoPlayback = useCallback(async (videoElement: HTMLVideoElement | HTMLImageElement | null): Promise<void> => {
    if (!videoElement) return;

    // Check if it's a video element
    const isVideo = videoElement.tagName === 'VIDEO' || 'play' in videoElement;
    if (!isVideo) return;

    const video = videoElement as any;

    try {
      video.muted = true;
      if (video.setAttribute) {
        video.setAttribute('muted', '');
      }

      if (video.readyState === undefined || video.readyState < 2) {
        await new Promise<void>((resolve) => {
          const onLoadedData = () => {
            video.removeEventListener('loadeddata', onLoadedData);
            resolve();
          };
          video.addEventListener('loadeddata', onLoadedData);
          setTimeout(() => {
            video.removeEventListener('loadeddata', onLoadedData);
            resolve();
          }, 3000);
        });
      }

      if (video.currentTime !== undefined) {
        video.currentTime = 0;
      }

      let retryCount = 0;
      const maxRetries = 5;

      const attemptPlay = async () => {
        try {
          // Re-ensure muted before each play attempt (browser policy)
          video.muted = true;
          if (video.play) {
            await video.play();
          }
          video.muted = isMutedRef.current;
        } catch (error) {
          if (retryCount < maxRetries) {
            retryCount++;
            if (video.load) {
              video.load();
            }
            setTimeout(attemptPlay, 500 * retryCount);
          }
        }
      };

      setTimeout(() => {
        attemptPlay();
      }, 200);
    } catch (error) {
      console.warn('Video playback setup error:', error);
    }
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

    // Set swipe direction to trigger animation in SwipeableCard
    setSwipeDirection(direction);

    // Move to next card after animation completes
    setTimeout(() => {
      const nextIndex = currentCardIndex + 1;

      // Clear swipe direction
      setSwipeDirection(null);

      // Check if we've reached the end
      if (nextIndex >= cards.length) {
        setIsAnimating(false);
        setNoMoreCards(true);
        onAllCardsSwiped?.();
        return;
      }

      // Check if next card is ready before making it active
      const nextCard = cards[nextIndex];
      const isNextCardReady = nextCard ? (isCardReady[nextIndex] ?? false) : true;

      // If card is not ready yet, wait for it to be ready (with timeout)
      if (!isNextCardReady && nextCard) {
        // Wait for card to be ready (with timeout)
        const checkReady = (attempts: number = 0) => {
          if (attempts > 20) {
            // Timeout after 2 seconds (20 * 100ms), proceed anyway to prevent blocking
            setIsAnimating(false);
            setCurrentCardIndex(nextIndex);
            return;
          }

          const ready = isCardReady[nextIndex] ?? false;
          if (ready) {
            setIsAnimating(false);
            setCurrentCardIndex(nextIndex);
          } else {
            setTimeout(() => checkReady(attempts + 1), 100);
          }
        };
        checkReady();
      } else {
        setIsAnimating(false);
        setCurrentCardIndex(nextIndex);
      }

      // Start impression tracking for next card (after it becomes active, skip for ad cards)
      if (nextIndex < cards.length) {
        const nextCard = cards[nextIndex];
        if (nextCard?.id && !isAdCard(nextCard)) {
          startCardImpression(nextCard.id);
          sendImpressionEvent(nextCard.id);

          // Setup video playback for next card if it's a video
          if (nextCard.type === 'video' && nextCard.videoUrl) {
            // Find the video element for the next card
            setTimeout(() => {
              const nextCardElement = containerRef.current?.querySelector(`[id="${nextCard.id}"]`);
              if (nextCardElement) {
                const videoElement = nextCardElement.querySelector('video');
                if (videoElement) {
                  setupVideoPlayback(videoElement as any);
                }
              }
            }, 100);
          }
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
    startCardImpression,
    addSwipeToHistory,
    onCardSwiped,
    onAllCardsSwiped,
    setupVideoPlayback,
    isCardReady,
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
    setTutorialXOffset(x);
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
    // Playback will be triggered by handlePlayRequested when card becomes active
    // Mark card as ready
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
      setupVideoPlayback(element as any);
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

  // Send impression for first card on mount and auto-play first video card
  useEffect(() => {
    if (cards.length > 0 && currentCardIndex === 0) {
      const firstCard = cards[0];
      if (firstCard?.id && !isAdCard(firstCard)) {
        startCardImpression(firstCard.id);
        sendImpressionEvent(firstCard.id);

        // Auto-play first video card after mount
        if (firstCard.type === 'video' && firstCard.videoUrl) {
          setTimeout(() => {
            const firstCardElement = containerRef.current?.querySelector(`[id="${firstCard.id}"]`);
            if (firstCardElement) {
              const videoElement = firstCardElement.querySelector('video');
              if (videoElement) {
                setupVideoPlayback(videoElement as any);
              }
            }
          }, 500);
        }
      }
    }
  }, [cards, currentCardIndex, startCardImpression, sendImpressionEvent, setupVideoPlayback]); // Only run on mount or when cards change

  // Reset tutorial offset when card index changes
  useEffect(() => {
    setTutorialXOffset(0);
  }, [currentCardIndex]);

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
  }), [tooltipConfig]);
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
    return <ButtonComponent {...(props as any)} />;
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

          return (
            <SwipeableCard
              key={card.id}
              card={card}
              cardUIConfig={finderUiConfig.card}
              cardIndex={cardIndex}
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
              className={isPreload ? styles.swipeableFeedCardPreload : ''}
              tutorialXOffset={isActive ? tutorialXOffset : 0}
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
            onAnimationCycleComplete={finishTutorial}
          />
        </div>
      )}
    </div>
  );
};
