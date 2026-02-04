import React, { useCallback, useMemo } from 'react';
import { SwipeableFeed, SwipeableFeedProps } from '../SwipeableFeed/SwipeableFeed';
import { VolumeControl } from '../../components/VolumeControl/VolumeControl';
import { HistoryButton } from '../../components/HistoryButton/HistoryButton';
import { useVolumeControl, useVideoCardsVisibility } from '../../components/VolumeControl/useVolumeControl';
import { useAppState } from '../../contexts/AppStateContext';
import './SwipeableFeedContainer.css';

export interface SwipeableFeedContainerProps extends Omit<SwipeableFeedProps, 'isMuted' | 'volume'> {
  /** Whether volume control is enabled */
  volumeControlEnabled?: boolean;
  /** Volume control position */
  volumeControlPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Whether history button is enabled */
  historyEnabled?: boolean;
  /** History button size in pixels */
  historyButtonSize?: number;
  /** History button color */
  historyButtonColor?: string;
  /** History button position from bottom in pixels */
  historyButtonBottomPosition?: number;
  /** History button position from left in pixels */
  historyButtonLeftPosition?: number;
  /** History button tooltip text */
  historyTooltipText?: string;
  /** History button tooltip text size in pixels */
  historyTooltipTextSize?: number;
  /** History button tooltip text color */
  historyTooltipTextColor?: string;
  /** History button tooltip background color */
  historyTooltipBackgroundColor?: string;
  /** History button tooltip timeout in milliseconds */
  historyTooltipTimeout?: number;
  /** Callback when history button is clicked */
  onOpenHistory?: () => void;
  /** Initial mute state */
  initialMuted?: boolean;
  /** Additional CSS class name */
  className?: string;
}

/**
 * SwipeableFeedContainer - Wrapper container that combines SwipeableFeed, VolumeControl, and HistoryButton
 * Manages state coordination between all three components
 */
export const SwipeableFeedContainer: React.FC<SwipeableFeedContainerProps> = ({
  cards,
  creation,
  buttonStyle = 'vertical-emojis',
  maxVisibleCards = 2,
  volumeControlEnabled = true,
  volumeControlPosition = 'top-right',
  historyEnabled = true,
  historyButtonSize = 40,
  historyButtonColor = '#415c77',
  historyButtonBottomPosition = 20,
  historyButtonLeftPosition = 50,
  historyTooltipText,
  historyTooltipTextSize = 12,
  historyTooltipTextColor = '#000000',
  historyTooltipBackgroundColor = '#FFFFFF',
  historyTooltipTimeout = 3000,
  onOpenHistory,
  onAllCardsSwiped,
  onCardSwiped,
  initialMuted = true,
  className = '',
  ...restProps
}) => {
  const { currentCardIndex } = useAppState();
  const { isMuted, volume, toggleMute, setVolume } = useVolumeControl(initialMuted, 0.5);
  const volumeControlVisible = useVideoCardsVisibility(volumeControlEnabled);

  // Show history button after first swipe (when currentCardIndex > 0)
  const shouldShowHistoryButton = useMemo(() => {
    return historyEnabled && currentCardIndex > 0;
  }, [historyEnabled, currentCardIndex]);

  // Get history tooltip text from creation if not provided
  const effectiveHistoryTooltipText = useMemo(() => {
    if (historyTooltipText !== undefined) {
      return historyTooltipText;
    }
    return creation?.localHistoryTooltipText || '';
  }, [historyTooltipText, creation]);

  // Handle history button click
  const handleOpenHistory = useCallback(() => {
    if (onOpenHistory) {
      onOpenHistory();
    }
  }, [onOpenHistory]);

  return (
    <div className={`swipeable-feed-container ${className}`.trim()}>
      <SwipeableFeed
        cards={cards}
        creation={creation}
        buttonStyle={buttonStyle}
        maxVisibleCards={maxVisibleCards}
        isMuted={isMuted}
        volume={volume}
        onAllCardsSwiped={onAllCardsSwiped}
        onCardSwiped={onCardSwiped}
        {...restProps}
      />
      
      <VolumeControl
        volumeControl={volumeControlEnabled}
        size={30}
        isMuted={isMuted}
        volume={volume}
        onToggleMute={toggleMute}
        onVolumeChange={setVolume}
        visible={volumeControlVisible}
        position={volumeControlPosition}
      />

      <HistoryButton
        enabled={historyEnabled}
        show={shouldShowHistoryButton}
        buttonSize={historyButtonSize}
        buttonColor={historyButtonColor}
        buttonBottomPosition={historyButtonBottomPosition}
        buttonLeftPosition={historyButtonLeftPosition}
        tooltipText={effectiveHistoryTooltipText}
        tooltipTextSize={historyTooltipTextSize}
        tooltipTextColor={historyTooltipTextColor}
        tooltipBackgroundColor={historyTooltipBackgroundColor}
        tooltipTimeout={historyTooltipTimeout}
        onOpenHistory={handleOpenHistory}
      />
    </div>
  );
};
