import { Card, SwipeOptions, Creation } from './types';
import { UIManager } from './uiManager';
import { DemoManager } from './demoManager';
import { monitorManager } from './monitorManager';
import { ImageCard } from './cards/image-card';
import { VideoCard } from './cards/video-card';
import volumeOffSrc from '../assets/icons/volume-off.svg';
import volumeOnSrc from '../assets/icons/volume-on.svg';

export class CardManager {
  private cardsContainer: HTMLElement;
  private zIndexOffset: number = 999;
  private creation: Creation | null = null;
  private demoManager: DemoManager | null = null;
  private volumeControl: HTMLElement | null = null;

  // Cache dla często używanych selektorów
  private readonly cardSelector = '.card';

  constructor(cardsContainer: HTMLElement) {
    this.cardsContainer = cardsContainer;
    this.demoManager = new DemoManager(cardsContainer);

    // Dodajemy przycisk kontroli głośności
    this.createVolumeControl();

    // Nasłuchujemy zmiany w DOM, aby ukryć/pokazać przycisk kontroli dźwięku
    this.setupVolumeControlVisibility();

    // Nasłuchujemy na zmiany stanu wyciszenia z VideoCard
    document.addEventListener('muteStateChanged', () => {
      this.updateVolumeIcon();
    });
  }

  // Metoda do aktualizacji informacji o kreacji
  public updateCreation(creation: Creation): void {
    this.creation = creation;
  }

  public renderCard(card: Card, cardIndex: number, creation?: Creation | null): HTMLElement {
    // Używamy DocumentFragment dla wydajniejszego renderowania
    const fragment = document.createDocumentFragment();

    // Tworzymy kartę w zależności od jej typu
    let cardElement: HTMLElement;

    if (card.type === 'video' && card.video) {
      // Renderujemy kartę wideo
      cardElement = VideoCard.render(card, cardIndex, creation || this.creation);
    } else {
      // Domyślnie renderujemy kartę obrazkową
      cardElement = ImageCard.render(card, creation || this.creation);
    }

    // Ustawiamy z-index dla karty
    cardElement.style.zIndex = String(this.zIndexOffset);

    // Dodajemy więcej właściwości transformacji do karty podczas renderowania
    cardElement.style.cssText += `
      z-index: ${this.zIndexOffset};
      transition: transform 0.5s ease, opacity 0.5s ease;
      will-change: transform, opacity;
      transform-origin: 50% 50%;
    `;

    fragment.appendChild(cardElement);
    this.cardsContainer.appendChild(fragment);

    this.zIndexOffset = this.zIndexOffset - 1;
    return cardElement;
  }

  public addCardInteractions(
    card: HTMLElement,
    options: SwipeOptions,
    handleDrag: (card: HTMLElement, diffX: number, diffY: number) => void,
    handleDragEnd: (options: SwipeOptions, diffX: number, diffY: number) => void
  ): void {

    let startX = 0;
    let startY = 0;
    let isDragging = false;
    let currentX = 0;
    let currentY = 0;
    let hasMovedSignificantly = false;
    let touchMoveDirection: 'horizontal' | 'vertical' | 'undetermined' = 'undetermined';

    // Zoptymalizowane obsługiwanie zdarzeń touch
    const touchEventHandler = {
      start: (e: TouchEvent) => {
        e.stopPropagation();
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        isDragging = true;
        hasMovedSignificantly = false;
        touchMoveDirection = 'undetermined';
      },

      move: (e: TouchEvent) => {
        if (!isDragging) return;

        currentX = e.touches[0].clientX;
        currentY = e.touches[0].clientY;
        const diffX = currentX - startX;
        const diffY = currentY - startY;

        // Sprawdzamy kierunek ruchu tylko raz, przy pierwszym znaczącym ruchu
        if (touchMoveDirection === 'undetermined' && (Math.abs(diffX) > 10 || Math.abs(diffY) > 10)) {
          touchMoveDirection = Math.abs(diffX) > Math.abs(diffY) ? 'horizontal' : 'vertical';
        }

        // Pobieramy swipeOptions z creation
        const swipeOptions = this.creation?.swipeOptions || {
          right: { enabled: true, gesture: true },
          left: { enabled: true, gesture: true },
          up: { enabled: true, gesture: false },
          down: { enabled: true, gesture: false }
        };

        // Sprawdzamy czy interakcja w danym kierunku jest dostępna
        const isHorizontalSwipeEnabled =
          (diffX > 0 && swipeOptions.right.enabled && swipeOptions.right.gesture) ||
          (diffX < 0 && swipeOptions.left.enabled && swipeOptions.left.gesture);

        const isVerticalSwipeEnabled =
          (diffY < 0 && swipeOptions.up.enabled && swipeOptions.up.gesture) ||
          (diffY > 0 && swipeOptions.down.enabled && swipeOptions.down.gesture);

        // Blokujemy default behavior TYLKO gdy:
        // 1. Ruch jest poziomy I poziomy swipe jest włączony
        // 2. Ruch jest pionowy I pionowy swipe jest włączony
        let shouldPreventDefault = false;

        if (touchMoveDirection === 'horizontal' && isHorizontalSwipeEnabled) {
          shouldPreventDefault = true;
        } else if (touchMoveDirection === 'vertical' && isVerticalSwipeEnabled) {
          shouldPreventDefault = true;
        }

        if (shouldPreventDefault) {
          e.stopPropagation();
          e.preventDefault();
        }

        // Sprawdzamy, czy ruch jest wystarczająco duży
        if (Math.abs(diffX) > 20 || Math.abs(diffY) > 20) {
          hasMovedSignificantly = true;
        }

        // Wywołujemy handleDrag tylko gdy preventDefault został wywołany
        if (shouldPreventDefault) {
          handleDrag(card, diffX, diffY);
        }
      },

      end: (e: TouchEvent) => {
        if (!isDragging) return;
        e.stopPropagation();
        const diffX = currentX - startX;
        const diffY = currentY - startY;

        // Wywołujemy handleDragEnd tylko jeśli były znaczące ruchy w obsługiwanym kierunku
        if (hasMovedSignificantly && touchMoveDirection !== 'undetermined') {
          const swipeOptions = this.creation?.swipeOptions || {
            right: { enabled: true, gesture: true },
            left: { enabled: true, gesture: true },
            up: { enabled: true, gesture: false },
            down: { enabled: true, gesture: false }
          };

          const isHorizontalSwipeEnabled =
            (diffX > 0 && swipeOptions.right.enabled && swipeOptions.right.gesture) ||
            (diffX < 0 && swipeOptions.left.enabled && swipeOptions.left.gesture);

          const isVerticalSwipeEnabled =
            (diffY < 0 && swipeOptions.up.enabled && swipeOptions.up.gesture) ||
            (diffY > 0 && swipeOptions.down.enabled && swipeOptions.down.gesture);

          if ((touchMoveDirection === 'horizontal' && isHorizontalSwipeEnabled) ||
              (touchMoveDirection === 'vertical' && isVerticalSwipeEnabled)) {
            handleDragEnd(options, diffX, diffY);
          } else {
            this.resetCardPosition();
          }
        } else {
          this.resetCardPosition();
        }

        isDragging = false;
        hasMovedSignificantly = false;
        touchMoveDirection = 'undetermined';
      }
    };

    // Dodajemy style CSS bezpośrednio, aby uniknąć wielokrotnego reflow
    card.style.cssText += 'transition: transform 0.5s ease, opacity 0.5s ease; will-change: transform, opacity;';

    // Dynamicznie ustawiamy touch-action w zależności od włączonych swipe'ów
    const swipeConfig = this.creation?.swipeOptions || {
      right: { enabled: true, gesture: true },
      left: { enabled: true, gesture: true },
      up: { enabled: true, gesture: false },
      down: { enabled: true, gesture: false }
    };

    const verticalSwipeEnabled =
      (swipeConfig.up.enabled && swipeConfig.up.gesture) ||
      (swipeConfig.down.enabled && swipeConfig.down.gesture);
    const horizontalSwipeEnabled =
      (swipeConfig.left.enabled && swipeConfig.left.gesture) ||
      (swipeConfig.right.enabled && swipeConfig.right.gesture);

    // Ustawiamy odpowiedni touch-action:
    // - none: gdy są włączone swipe'y w obu kierunkach (pełna kontrola)
    // - pan-y: gdy tylko poziome swipe'y są włączone (pozwala na pionowy scroll strony rodzica)
    // - pan-x: gdy tylko pionowe swipe'y są włączone (pozwala na poziomy scroll strony rodzica)
    // - manipulation: gdy żadne swipe'y nie są włączone (pozwala na scroll w obu kierunkach)
    let touchActionValue = 'manipulation';
    if (verticalSwipeEnabled && horizontalSwipeEnabled) {
      touchActionValue = 'none';
    } else if (horizontalSwipeEnabled) {
      touchActionValue = 'pan-y'; // Poziome swipe'y włączone -> zezwalaj na pionowy scroll rodzica
    } else if (verticalSwipeEnabled) {
      touchActionValue = 'pan-x'; // Pionowe swipe'y włączone -> zezwalaj na poziomy scroll rodzica
    }

    card.style.touchAction = touchActionValue;

    // Dodajemy nasłuchiwacze zdarzeń - tylko dla dotyku
    card.addEventListener('touchstart', touchEventHandler.start, { passive: false });
    card.addEventListener('touchmove', touchEventHandler.move, { passive: false });
    card.addEventListener('touchend', touchEventHandler.end);
    card.addEventListener('pointerdown', () => {
      VideoCard.iphoneBugWorkaround();
    }, { passive: false });
    card.addEventListener('pointerup', () => {
      VideoCard.iphoneBugWorkaround();
    }, { passive: false });

    // Usuwamy obsługę zdarzeń myszy - swipe będzie działać tylko na dotyku
  }

  public handleDrag(
    card: HTMLElement,
    diffX: number,
    diffY: number
  ): void {
    // Zawsze reagujemy na pierwszą kartę
    const cards = document.querySelectorAll(this.cardSelector);
    if (cards[0] !== card) return;

    // Cache dla często używanych wartości
    const swipeOptions = this.creation?.swipeOptions || {
      right: { enabled: true, gesture: true },
      left: { enabled: true, gesture: true },
      up: { enabled: true, gesture: false },
      down: { enabled: true, gesture: false }
    };

    // Sprawdzamy kierunki - zarówno enabled jak i gesture
    const rightEnabled = swipeOptions.right.enabled && swipeOptions.right.gesture;
    const leftEnabled = swipeOptions.left.enabled && swipeOptions.left.gesture;
    const upEnabled = swipeOptions.up.enabled && swipeOptions.up.gesture;
    const downEnabled = swipeOptions.down.enabled && swipeOptions.down.gesture;

    // Ustal dominujący kierunek przeciągania
    const isHorizontal = Math.abs(diffX) > Math.abs(diffY);

    // Używamy requestAnimationFrame dla płynniejszej animacji
    requestAnimationFrame(() => {
      // Ukrywamy wszystkie teksty akcji
      this.hideAllDirectionTexts(card);

      // Obsługa dla kierunku poziomego
      if (isHorizontal) {
        if ((diffX > 0 && rightEnabled) || (diffX < 0 && leftEnabled)) {
          // Animujemy ruch tylko jeśli kierunek jest włączony i gesture jest true
          card.style.transform = `translateX(${diffX}px) rotate(${diffX * 0.1}deg)`;

          // Pokazujemy odpowiedni tekst
          if (diffX > 10 && rightEnabled) {
            const rightText = card.querySelector('.right-text') as HTMLElement;
            if (rightText) rightText.style.opacity = String(Math.min(diffX / 100, 1));
          } else if (diffX < -10 && leftEnabled) {
            const leftText = card.querySelector('.left-text') as HTMLElement;
            if (leftText) leftText.style.opacity = String(Math.min(-diffX / 100, 1));
          }
        } else {
          // Resetujemy pozycję jeśli gesture nie jest dostępne dla tego kierunku
          card.style.transform = 'translateX(0) rotate(0deg)';
        }
      } else {
        // Obsługa dla kierunku pionowego
        if ((diffY < 0 && upEnabled) || (diffY > 0 && downEnabled)) {
          card.style.transform = `translateY(${diffY}px) rotate(${diffY * 0.05}deg)`;

          if (diffY < -10 && upEnabled) {
            const upText = card.querySelector('.up-text') as HTMLElement;
            if (upText) upText.style.opacity = String(Math.min(-diffY / 100, 1));
          } else if (diffY > 10 && downEnabled) {
            const downText = card.querySelector('.down-text') as HTMLElement;
            if (downText) downText.style.opacity = String(Math.min(diffY / 100, 1));
          }
        } else {
          // Resetujemy pozycję jeśli gesture nie jest dostępne dla tego kierunku
          card.style.transform = 'translateX(0) rotate(0deg)';
        }
      }
    });
  }

  // Pomocnicza metoda do ukrywania wszystkich tekstów kierunków
  private hideAllDirectionTexts(card: HTMLElement): void {
    const directions = ['.right-text', '.left-text', '.up-text', '.down-text'];
    directions.forEach(selector => {
      const textElement = card.querySelector(selector) as HTMLElement;
      if (textElement) textElement.style.opacity = '0';
    });
  }

  public handleDragEnd(
    options: SwipeOptions,
    diffX: number = 0,
    diffY: number = 0
  ): void {
    // Jeśli trwa animacja, ignorujemy zakończenie przeciągania
    if (options.isAnimating()) return;

    const cards = document.querySelectorAll(this.cardSelector);
    const currentCard = cards[0] as HTMLElement;

    if (!currentCard) return;

    // Ustal dominujący kierunek przeciągania
    const isHorizontal = Math.abs(diffX) > Math.abs(diffY);

    // Zwiększamy próg dla swipe'a do 100 pikseli
    const SWIPE_THRESHOLD = 100;

    // Sprawdzamy kierunki enabled i gesture
    if (this.creation) {
      const swipeOptions = this.creation.swipeOptions;

      if (isHorizontal) {
        // Poziomy swipe - sprawdzamy zarówno enabled jak i gesture
        if (diffX > SWIPE_THRESHOLD && swipeOptions.right.enabled && swipeOptions.right.gesture) {
          this.swipeRight(options);
        } else if (diffX < -SWIPE_THRESHOLD && swipeOptions.left.enabled && swipeOptions.left.gesture) {
          this.swipeLeft(options);
        } else {
          this.resetCardPosition();
        }
      } else {
        // Pionowy swipe - sprawdzamy zarówno enabled jak i gesture
        if (diffY < -SWIPE_THRESHOLD && swipeOptions.up.enabled && swipeOptions.up.gesture) {
          this.swipeUp(options);
        } else if (diffY > SWIPE_THRESHOLD && swipeOptions.down.enabled && swipeOptions.down.gesture) {
          this.swipeDown(options);
        } else {
          this.resetCardPosition();
        }
      }
    } else {
      // Domyślna logika bez kreacji - zachowujemy poprzednie zachowanie
      if (isHorizontal) {
        if (diffX > SWIPE_THRESHOLD) {
          this.swipeRight(options);
        } else if (diffX < -SWIPE_THRESHOLD) {
          this.swipeLeft(options);
        } else {
          this.resetCardPosition();
        }
      } else {
        if (diffY < -SWIPE_THRESHOLD) {
          this.swipeUp(options);
        } else if (diffY > SWIPE_THRESHOLD) {
          this.swipeDown(options);
        } else {
          this.resetCardPosition();
        }
      }
    }
  }

  public resetCardPosition(): void {
    const cards = document.querySelectorAll(this.cardSelector);
    const currentCard = cards[0] as HTMLElement;

    if (!currentCard) return;

    requestAnimationFrame(() => {
      currentCard.style.transform = 'translateX(0) rotate(0deg)';
      this.hideAllDirectionTexts(currentCard);
    });
  }

  private performSwipe(options: SwipeOptions, transform: string, callback: () => void): void {
    // Jeśli trwa animacja, nie wykonujemy kolejnego swipe'a
    if (options.isAnimating()) return;

    // Ustawiamy flagę animacji
    options.setAnimating(true);

    const cards = document.querySelectorAll(this.cardSelector);
    const currentCard = cards[0] as HTMLElement;

    if (!currentCard) {
      options.setAnimating(false);
      return;
    }

    // Pokazujemy odpowiedni napis akcji
    this.showDirectionText(currentCard, transform);

    // Używamy requestAnimationFrame dla płynniejszych animacji
    requestAnimationFrame(() => {
      // Ustawiamy transform i wydłużamy czas animacji do 2 sekund
      currentCard.style.transform = transform;
      currentCard.style.transition = 'all 2s ease';

      // Natychmiast zwiększamy indeks karty przez wywołanie callbacka
      callback();

      setTimeout(() => {
        requestAnimationFrame(() => {
          // Rozpoczynamy zanikanie po zakończeniu transformacji
          currentCard.style.opacity = '0';

          // Dajemy trochę czasu na zakończenie animacji zanikania
          setTimeout(() => {
            currentCard.remove();

            // Emitujemy zdarzenie cardRemoved, aby powiadomić o usunięciu karty
            const cardRemovedEvent = new CustomEvent('cardRemoved', {
              bubbles: true,
              detail: { cardId: currentCard.id }
            });
            document.dispatchEvent(cardRemovedEvent);

            this.checkCards(options);
            // Zwalniamy blokadę animacji
            options.setAnimating(false);

            if (cards[1]) {
              monitorManager.sendImpressionEvent(cards[1].id);
            }
          }, 200);
        });
      }, 200);
    });
  }

  // Pomocnicza metoda do pokazywania odpowiedniego tekstu kierunku
  private showDirectionText(card: HTMLElement, transform: string): void {
    this.hideAllDirectionTexts(card);

    // Wybieramy odpowiedni tekst na podstawie transformacji
    if (transform.includes('translateX(1000px)')) {
      const rightText = card.querySelector('.right-text') as HTMLElement;
      if (rightText) rightText.style.opacity = '1';
    } else if (transform.includes('translateX(-1000px)')) {
      const leftText = card.querySelector('.left-text') as HTMLElement;
      if (leftText) leftText.style.opacity = '1';
    } else if (transform.includes('translateY(-1000px)')) {
      const upText = card.querySelector('.up-text') as HTMLElement;
      if (upText) upText.style.opacity = '1';
    } else if (transform.includes('translateY(1000px)')) {
      const downText = card.querySelector('.down-text') as HTMLElement;
      if (downText) downText.style.opacity = '1';
    }
  }

  // Zoptymalizowane metody swipe używające wspólnej logiki
  public swipeLeft(options: SwipeOptions): void {
    this.performSwipe(
      options,
      'translateX(-1000px) rotate(-30deg)',
      options.onSwipeLeft
    );
  }

  public swipeRight(options: SwipeOptions): void {
    this.performSwipe(
      options,
      'translateX(1000px) rotate(30deg)',
      options.onSwipeRight
    );
  }

  public swipeUp(options: SwipeOptions): void {
    this.performSwipe(
      options,
      'translateY(-1000px) rotate(-10deg)',
      options.onSwipeUp
    );
  }

  public swipeDown(options: SwipeOptions): void {
    this.performSwipe(
      options,
      'translateY(1000px) rotate(10deg)',
      options.onSwipeDown
    );
  }

  public checkCards(options: SwipeOptions): void {
    const cards = document.querySelectorAll(this.cardSelector);

    // Aktualizujemy indeks bieżącej karty
    options.onCheckCards();

    // Jeśli mamy karty, inicjujemy pomiar czasu dla pierwszej
    if (cards.length > 0) {
      const topCard = cards[0] as HTMLElement;
      const cardId = topCard.id;

      if (cardId) {
        monitorManager.startCardImpression(cardId);
      }
    }

    // Sprawdzamy czy nie skończyły się karty
    if (cards.length === 0) {
      // Używamy setTimeout dla lepszego UX
      setTimeout(() => {
        options.onNoMoreCards();
      }, 300);
    }
  }

  /**
   * Tworzy przycisk kontroli głośności dla kart wideo
   */
  private createVolumeControl(): void {
    // Tworzymy kontener przycisku kontroli głośności
    const volumeControl = document.createElement('div');
    volumeControl.className = 'volume-control';

    // Tworzymy element obrazu dla ikony
    const volumeIcon = document.createElement('img');
    volumeIcon.alt = 'Volume control';
    volumeIcon.style.width = '100%';
    volumeIcon.style.height = '100%';

    // Ustawiamy ikonę na podstawie aktualnego stanu wyciszenia
    volumeIcon.src = VideoCard.getMuteState() ? volumeOffSrc : volumeOnSrc;

    // Dodajemy ikonę do kontenera
    volumeControl.appendChild(volumeIcon);

    // Ustawiamy style CSS dla przycisku
    volumeControl.style.position = 'absolute';
    volumeControl.style.top = '10px';
    volumeControl.style.right = '10px';
    volumeControl.style.zIndex = '1100'; // Wyższy z-index niż karty, aby był zawsze widoczny
    volumeControl.style.width = '30px';
    volumeControl.style.height = '30px';
    volumeControl.style.cursor = 'pointer';
    volumeControl.style.display = 'none'; // Domyślnie ukryty

    // Dodajemy obsługę kliknięcia
    volumeControl.addEventListener('click', (e) => {
      e.stopPropagation(); // Zapobiegamy propagacji zdarzenia

      // Przełączamy stan wyciszenia dla wszystkich kart wideo
      VideoCard.toggleMuteState(true);

      // Aktualizujemy ikonę przycisku
      this.updateVolumeControlIcon(volumeControl);
    });

    // Dodajemy przycisk do kontenera nadrzędnego cardsContainer
    const parentElement = this.cardsContainer.parentElement || document.body;
    parentElement.appendChild(volumeControl);

    // Zapisujemy referencję do przycisku
    this.volumeControl = volumeControl;
  }

  /**
   * Aktualizuje ikonę przycisku kontroli głośności
   */
  private updateVolumeControlIcon(volumeControl: HTMLElement): void {
    const isMuted = VideoCard.getMuteState();
    const volumeIcon = volumeControl.querySelector('img');

    if (volumeIcon) {
      volumeIcon.src = isMuted ? volumeOffSrc : volumeOnSrc;
    }
  }

  /**
   * Publiczna metoda do aktualizacji ikony kontroli dźwięku
   */
  public updateVolumeIcon(): void {
    if (this.volumeControl) {
      this.updateVolumeControlIcon(this.volumeControl);
    }
  }

  /**
   * Ustawia obserwator MutationObserver do śledzenia zmian w DOM
   * i pokazywania/ukrywania przycisku kontroli głośności w zależności od trybu i obecności kart wideo
   */
  private setupVolumeControlVisibility(): void {
    // Funkcja sprawdzająca, czy powinien być widoczny przycisk kontroli głośności
    const checkVolumeControlVisibility = () => {
      if (!this.volumeControl) return;

      const hasVideoCards = VideoCard.hasVideoCards();

      // Pokazujemy przycisk gdy istnieje przynajmniej jedna karta wideo
      if (hasVideoCards) {
        this.volumeControl.style.display = 'block';
      } else {
        this.volumeControl.style.display = 'none';
      }
    };

    // Sprawdzamy widoczność na początku
    checkVolumeControlVisibility();

    // Ustawiamy obserwator zmian w DOM
    const observer = new MutationObserver(() => {
      checkVolumeControlVisibility();
    });

    // Obserwujemy zmiany w klasach body (tryby active/passive) oraz w zawartości kontenera kart
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });

    observer.observe(this.cardsContainer, {
      childList: true,
      subtree: true
    });

    // Dodajemy nasłuchiwacz zdarzeń dla cardRemoved, aby aktualizować widoczność przycisku
    document.addEventListener('cardRemoved', (data: any) => {
      setTimeout(() => {
        checkVolumeControlVisibility();
      }, 100);
    });
  }

  // Metody delegujące do DemoManager
  public startDemoAnimation(): void {
    if (this.demoManager) {
      this.demoManager.startDemoAnimation();
    }
  }

  public stopDemoAnimation(): void {
    if (this.demoManager) {
      this.demoManager.stopDemoAnimation();
    }
  }

  public setUIManager(uiManager: UIManager): void {
    if (this.demoManager) {
      this.demoManager.setUIManager(uiManager);
    }
  }
}
