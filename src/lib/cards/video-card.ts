import { Card, Creation } from '../types';
import { InteractionsEventBus } from '../InteractionsEventBus';
import { runAfterPageIsLoaded } from '../../helpers/run-after-page-is-loaded';

/**
 * Class responsible for rendering and handling video-type cards
 */
export class VideoCard {
  private static isMuted: boolean = true; // Zmienna śledząca globalny stan wyciszenia
  private static isMutedByUser: boolean = false;
  private static volume: number = 0.5; // Zmienna śledząca globalną głośność
  private static interactionsEventBus: InteractionsEventBus | null = null;

  // Udostępniam publiczną metodę do sprawdzania, czy istnieją karty wideo
  public static hasVideoCards(): boolean {
    return document.querySelectorAll('hls-video.card-video').length > 0;
  }

  /**
   * Initialize the VideoCard with InteractionsEventBus
   */
  public static initialize(interactionsEventBus: InteractionsEventBus): void {
    VideoCard.interactionsEventBus = interactionsEventBus;

    // Nasłuchuj na zmiany karty
    VideoCard.interactionsEventBus.onCardChanged((event) => {
      const videoElement = document.getElementById(`video-card-${event.detail.currentCard?.id}`);
      if (videoElement) {
        if (event.detail.currentCardIndex === 0) {
          runAfterPageIsLoaded(() => {
            VideoCard.setupVideoPlayback(videoElement);
          });
        } else {
          VideoCard.setupVideoPlayback(videoElement);
        }
      }
    });
  }

  // Publiczna metoda do przełączania stanu wyciszenia wszystkich kart wideo
  public static toggleMuteState(userInteraction: boolean = false): void {
    // Toggle the global mute state
    VideoCard.isMuted = !VideoCard.isMuted;

    if (userInteraction) {
      VideoCard.isMutedByUser = VideoCard.isMuted;
    }

    // Apply the new mute state to all video elements
    const allVideoElements = document.querySelectorAll('hls-video.card-video');
    allVideoElements.forEach(video => {
      (video as HTMLVideoElement).muted = VideoCard.isMuted;
    });

    // Emit custom event to notify CardManager about mute state change
    const muteStateChangeEvent = new CustomEvent('muteStateChanged', {
      detail: { isMuted: VideoCard.isMuted }
    });
    document.dispatchEvent(muteStateChangeEvent);
  }

  // Publiczna metoda do pobierania aktualnego stanu wyciszenia
  public static getMuteState(): boolean {
    return VideoCard.isMuted;
  }

  public static iphoneBugWorkaround(): void {
    if (!window.SWIPEFINDER_DISABLE_AUTO_UNMUTE || VideoCard.isMutedByUser) {
      VideoCard.toggleMuteState();
      VideoCard.toggleMuteState();
    }
  }

  public static render(
    card: Card,
    cardIndex: number,
    creation: Creation | null,
  ): HTMLElement {
    const cardElement = document.createElement('div');
    cardElement.className = 'card';

    // Add card identifier to the DOM element
    if (card.id) {
      cardElement.id = card.id;
    }

    // Create and add video container
    const videoContainer = VideoCard.createVideoContainer(card, cardIndex);
    cardElement.appendChild(videoContainer);

    // Add card content (title, description)
    VideoCard.addCardContent(cardElement, card, creation);

    // Add direction texts
    VideoCard.addDirectionTexts(cardElement, creation);

    return cardElement;
  }

  /**
   * Creates video container with player and controls
   */
  private static createVideoContainer(card: Card, cardIndex: number): HTMLElement {
    const videoContainer = document.createElement('div');
    videoContainer.className = 'video-container';

    const videoElement = document.createElement('hls-video') as any;
    videoElement.id = `video-card-${card.id}`;
    videoElement.className = 'card-video';
    videoElement.setAttribute('src', card.video as string);
    videoElement.autoplay = false;
    videoElement.muted = VideoCard.isMuted;
    videoElement.loop = true;
    videoElement.playsInline = true;
    videoElement.volume = VideoCard.volume;
    videoElement.preload = (cardIndex === 0 || cardIndex === 1) ? 'none' : 'auto';

    const thumbnailUrl = card.videoThumbnail;
    if (thumbnailUrl) {
      videoElement.poster = thumbnailUrl;
    }

    // Add elements to container
    videoContainer.appendChild(videoElement);


    return videoContainer;
  }

  /**
   * Configures automatic video playback when the card is visible
   */
  private static async setupVideoPlayback(videoElement: any): Promise<void> {
    try {
      // Wait for video to be ready if needed
      if (videoElement.readyState < 2) {
        await new Promise<void>((resolve) => {
          videoElement.addEventListener('loadeddata', () => resolve(), { once: true });
          // Timeout fallback
          setTimeout(() => resolve(), 2000);
        });
      }

      // Reset video position and start playback
      videoElement.currentTime = 0;

      // Try to play with retries in case of problems
      let retryCount = 0;
      const maxRetries = 8;

      const attemptPlay = async () => {
        try {
          await videoElement.play();
        } catch (error) {
          if (retryCount < maxRetries) {
            retryCount++;
            // Try to reload the video before retrying
            videoElement.load();
            // Delay next attempt
            setTimeout(attemptPlay, 500 * retryCount);
          }
        }
      };

      await attemptPlay();
    } catch (error) {
      // console.error('Error while attempting to play video:', error);
    }
  }

  /**
   * Adds card content (title, description)
   */
  private static addCardContent(
    cardElement: HTMLElement,
    card: Card,
    creation: Creation | null
  ): void {
    // Dodajemy gradienty na podstawie ustawienia innerGradient
    VideoCard.addGradients(cardElement, creation);

    const cardContent = document.createElement('div');
    cardContent.className = 'card-content';

    const cardName = document.createElement('div');
    cardName.className = 'card-name';
    cardName.textContent = card.title || '';

    // Set font size and title position based on parameters from creation
    if (creation) {
      const titleSize = creation.cardTitleSize !== undefined ? creation.cardTitleSize : 22;
      const titlePosition = creation.cardTitlePosition !== undefined ? creation.cardTitlePosition : 10;
      cardName.style.fontSize = `${titleSize}px`;
      cardName.style.bottom = `${titlePosition}px`;
    }

    const cardBio = document.createElement('div');
    cardBio.className = 'card-bio';
    cardBio.textContent = '';

    cardContent.appendChild(cardName);
    cardContent.appendChild(cardBio);

    // Przycisk został przeniesiony do UIManager jako stały element

    cardElement.appendChild(cardContent);
  }

  /**
   * Dodaje odpowiednie gradienty na podstawie ustawienia innerGradient
   */
  private static addGradients(
    cardElement: HTMLElement,
    creation: Creation | null
  ): void {
    if (!creation || !creation.innerGradient) {
      return;
    }

    const gradientValue = creation.innerGradient.toLowerCase();

    // Dodaj gradient na dole
    if (gradientValue === 'bottom' || gradientValue === 'top-and-bottom') {
      const gradientBottom = document.createElement('div');
      gradientBottom.className = 'gradient-bottom';
      cardElement.appendChild(gradientBottom);
    }

    // Dodaj gradient na górze
    if (gradientValue === 'top' || gradientValue === 'top-and-bottom') {
      const gradientTop = document.createElement('div');
      gradientTop.className = 'gradient-top';
      cardElement.appendChild(gradientTop);
    }

    // Wartość 'none' nie dodaje żadnych gradientów
  }

  /**
   * Adds direction texts to the card
   */
  private static addDirectionTexts(
    cardElement: HTMLElement,
    creation: Creation | null
  ): void {
    const directionTexts = [
      { className: 'right-text', label: (creation && creation.swipeOptions.right.label) || 'RIGHT' },
      { className: 'left-text', label: (creation && creation.swipeOptions.left.label) || 'LEFT' },
      { className: 'up-text', label: (creation && creation.swipeOptions.up.label) || 'UP' },
      { className: 'down-text', label: (creation && creation.swipeOptions.down.label) || 'DOWN' }
    ];

    directionTexts.forEach(item => {
      const textElement = document.createElement('div');
      textElement.className = item.className;
      textElement.textContent = item.label;
      textElement.style.opacity = '0';
      cardElement.appendChild(textElement);
    });
  }
}
