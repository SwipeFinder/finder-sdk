import { useState, useEffect } from 'react';

// Global mute state management (for backward compatibility with old VideoCard class)
let globalMuteState: boolean = true;
let globalMuteStateByUser: boolean = false;

/**
 * Toggle mute state for all video cards
 * This matches the behavior of the old VideoCard.toggleMuteState method
 */
export const toggleMuteState = (userInteraction: boolean = false): void => {
  globalMuteState = !globalMuteState;

  if (userInteraction) {
    globalMuteStateByUser = globalMuteState;
  }

  // Apply the new mute state to all video elements
  const allVideoElements = document.querySelectorAll('hls-video.card-video');
  allVideoElements.forEach((video) => {
    (video as HTMLVideoElement).muted = globalMuteState;
  });

  // Emit custom event to notify about mute state change
  const muteStateChangeEvent = new CustomEvent('muteStateChanged', {
    detail: { isMuted: globalMuteState },
  });
  document.dispatchEvent(muteStateChangeEvent);
};

/**
 * Get current mute state
 * This matches the behavior of the old VideoCard.getMuteState method
 */
export const getMuteState = (): boolean => {
  return globalMuteState;
};

/**
 * Check if there are any video cards in the DOM
 * This matches the behavior of the old VideoCard.hasVideoCards method
 */
export const hasVideoCards = (): boolean => {
  return document.querySelectorAll('hls-video.card-video').length > 0;
};

/**
 * Hook to manage volume control state
 * This hook provides the mute state, volume, toggle function, and volume change handler
 * Automatically syncs with global mute state changes via events
 */
export const useVolumeControl = (initialMuted: boolean = true, initialVolume: number = 0.5) => {
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [volume, setVolume] = useState(initialVolume);

  useEffect(() => {
    const handleMuteStateChanged = (event: Event) => {
      const customEvent = event as CustomEvent<{ isMuted: boolean }>;
      setIsMuted(customEvent.detail.isMuted);
    };

    document.addEventListener('muteStateChanged', handleMuteStateChanged);

    return () => {
      document.removeEventListener('muteStateChanged', handleMuteStateChanged);
    };
  }, []);

  const toggleMute = () => {
    toggleMuteState(true);
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    // Apply volume to all video elements
    const allVideoElements = document.querySelectorAll('hls-video.card-video, video.card-video');
    allVideoElements.forEach((video) => {
      (video as HTMLVideoElement).volume = newVolume;
    });
  };

  return {
    isMuted,
    volume,
    toggleMute,
    setVolume: handleVolumeChange,
  };
};

/**
 * Hook to check if video cards are present in the DOM
 * Automatically updates when cards are added/removed
 */
export const useVideoCardsVisibility = (forceVisible?: boolean) => {
  const [visible, setVisible] = useState(
    forceVisible !== undefined ? forceVisible : hasVideoCards()
  );

  useEffect(() => {
    if (forceVisible !== undefined) {
      setVisible(forceVisible);
      return;
    }

    const checkVisibility = () => {
      setVisible(hasVideoCards());
    };

    // Initial check
    checkVisibility();

    // Watch for DOM changes
    const observer = new MutationObserver(() => {
      checkVisibility();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });

    // Listen to cardRemoved events
    const handleCardRemoved = () => {
      setTimeout(checkVisibility, 100);
    };

    document.addEventListener('cardRemoved', handleCardRemoved);

    return () => {
      observer.disconnect();
      document.removeEventListener('cardRemoved', handleCardRemoved);
    };
  }, [forceVisible]);

  return visible;
};
