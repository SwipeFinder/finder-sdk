import { UIManager } from './uiManager';

export class DemoManager {
  private cardsContainer: HTMLElement;
  private demoAnimationInterval: number | null = null;
  private uiManager: UIManager | null = null;

  // Stałe dla animacji, aby uniknąć magic numbers
  private readonly ANIMATION_INTERVAL = 1500;
  private readonly RIGHT_SHIFT = 140;
  private readonly LEFT_SHIFT = -140;
  private readonly DEMO_ROTATION_FACTOR = 0.08;
  private readonly ANIMATION_STEPS = 4;

  constructor(cardsContainer: HTMLElement) {
    this.cardsContainer = cardsContainer;
  }

  // Metoda do rozpoczęcia animacji demonstracyjnej
  public startDemoAnimation(): void {
    const cards = document.querySelectorAll('.card');
    const firstCard = cards[0] as HTMLElement;
    if (!firstCard) return;

    let animationStep = 0;

    // Pokazujemy tekst CTA, jeśli istnieje
    this.updateCtaVisibility(firstCard, true);

    // Ustawiamy tryb demo dla przycisków bocznych, aby pokazać tooltip
    this.updateButtonsManagerDemoMode(true);

    // Ustawienie interwału animacji demo
    this.demoAnimationInterval = window.setInterval(() => {
      this.animateStep(firstCard, animationStep);

      // Przejście do następnego kroku animacji
      animationStep = (animationStep + 1) % this.ANIMATION_STEPS;
    }, this.ANIMATION_INTERVAL);
  }

  // Metoda do animacji pojedynczego kroku demo
  private animateStep(card: HTMLElement, step: number): void {
    // Pobieramy referencje do tekstów akcji tylko raz
    const rightText = card.querySelector('.right-text') as HTMLElement;
    const leftText = card.querySelector('.left-text') as HTMLElement;

    // Używamy requestAnimationFrame dla płynniejszych animacji
    requestAnimationFrame(() => {
      switch (step) {
        case 0: // Przesuń w prawo
          card.style.transition = 'transform 0.8s ease';
          card.style.transform = `translateX(${this.RIGHT_SHIFT}px) rotate(${this.RIGHT_SHIFT * this.DEMO_ROTATION_FACTOR}deg)`;

          // Pokazujemy tekst "RIGHT" na karcie
          if (rightText) {
            rightText.style.opacity = String(Math.min(this.RIGHT_SHIFT / 100, 0.8));
          }

          // Aktywujemy przycisk "like" (prawo)
          this.animateLikeButton();
          break;

        case 1: // Wróć do środka
          card.style.transition = 'transform 0.5s ease';
          card.style.transform = 'translateX(0) rotate(0deg)';

          // Ukrywamy wszystkie teksty akcji
          this.hideAllActionTexts(card);

          // Pokazujemy ponownie tekst CTA
          this.updateCtaVisibility(card, true);
          break;

        case 2: // Przesuń w lewo
          card.style.transition = 'transform 0.8s ease';
          card.style.transform = `translateX(${this.LEFT_SHIFT}px) rotate(${this.LEFT_SHIFT * this.DEMO_ROTATION_FACTOR}deg)`;

          // Pokazujemy tekst "LEFT" na karcie
          if (leftText) {
            leftText.style.opacity = String(Math.min(-this.LEFT_SHIFT / 100, 0.8));
          }

          // Aktywujemy przycisk "dislike" (lewo)
          this.animateDislikeButton();
          break;

        case 3: // Wróć do środka
          card.style.transition = 'transform 0.5s ease';
          card.style.transform = 'translateX(0) rotate(0deg)';

          // Ukrywamy wszystkie teksty akcji
          this.hideAllActionTexts(card);

          // Pokazujemy ponownie tekst CTA
          this.updateCtaVisibility(card, true);
          break;
      }
    });
  }

  // Metoda do animowania przycisku like
  private animateLikeButton(): void {
    if (this.uiManager) {
      const buttonsManager = this.uiManager.getButtonsManager();
      const likeButton = buttonsManager?.getLikeButton?.();
      if (likeButton && buttonsManager?.animateButton) {
        buttonsManager.animateButton(likeButton, 'button-like-animation');
      }
    }
  }

  // Metoda do animowania przycisku dislike
  private animateDislikeButton(): void {
    if (this.uiManager) {
      const buttonsManager = this.uiManager.getButtonsManager();
      const dislikeButton = buttonsManager?.getDislikeButton?.();
      if (dislikeButton && buttonsManager?.animateButton) {
        buttonsManager.animateButton(dislikeButton, 'button-dislike-animation');
      }
    }
  }

  // Metoda do aktualizacji widoczności CTA
  private updateCtaVisibility(card: HTMLElement, visible: boolean): void {
    const ctaText = document.getElementById('cta-text');
    if (ctaText && ctaText.textContent) {
      ctaText.style.opacity = visible ? '1' : '0';
    }
  }

  // Pomocnicza metoda do ukrywania wszystkich tekstów akcji na karcie
  private hideAllActionTexts(card: HTMLElement): void {
    const actionTexts = [
      card.querySelector('.right-text') as HTMLElement,
      card.querySelector('.left-text') as HTMLElement,
      card.querySelector('.up-text') as HTMLElement,
      card.querySelector('.down-text') as HTMLElement
    ];

    // Ukrywamy wszystkie teksty za jednym razem
    actionTexts.forEach(text => {
      if (text) text.style.opacity = '0';
    });
  }

  // Metoda do zatrzymania animacji demonstracyjnej
  public stopDemoAnimation(): void {
    if (this.demoAnimationInterval !== null) {
      window.clearInterval(this.demoAnimationInterval);
      this.demoAnimationInterval = null;

      // Resetujemy pozycję karty
      this.resetCardPosition();

      // Ukrywamy tekst CTA
      const ctaText = document.getElementById('cta-text');
      if (ctaText) {
        ctaText.style.opacity = '0';
      }

      // Wyłączamy tryb demo dla przycisków bocznych, aby ukryć tooltip
      this.updateButtonsManagerDemoMode(false);
    }
  }

  // Metoda do aktualizacji trybu demo w buttonsManager
  private updateButtonsManagerDemoMode(isDemoActive: boolean): void {
    if (this.uiManager) {
      const buttonsManager = this.uiManager.getButtonsManager();

      // Sprawdzamy, czy buttonsManager to SideArrowsButtons i czy ma metodę setDemoMode
      if (buttonsManager && typeof (buttonsManager as any).setDemoMode === 'function') {
        (buttonsManager as any).setDemoMode(isDemoActive);
      }
    }
  }

  // Metoda do resetowania pozycji karty
  private resetCardPosition(): void {
    const cards = document.querySelectorAll('.card');
    const currentCard = cards[0] as HTMLElement;

    if (currentCard) {
      // Używamy requestAnimationFrame dla lepszej wydajności
      requestAnimationFrame(() => {
        currentCard.style.transform = 'translateX(0) rotate(0deg)';
        this.hideAllActionTexts(currentCard);
      });
    }
  }

  // Metoda do ustawienia referencji do UI Managera
  public setUIManager(uiManager: UIManager): void {
    this.uiManager = uiManager;
  }
}
