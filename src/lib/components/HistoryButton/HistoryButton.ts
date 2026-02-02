import { Creation, StateManager } from '../../types';
import { HistoryDrawer } from '../Drawer/HistoryDrawer';
import playCardIcon from '../../../assets/icons/play-cards.svg';
import './styles.css';
import { InteractionsEventBus } from '../../InteractionsEventBus';

export class HistoryButton {
  private button: HTMLElement | null = null;
  private creation: Creation;
  private container: HTMLElement;
  private historyDrawer: HistoryDrawer;
  private stateManager: StateManager;
  private ctaTooltip: HTMLElement | null = null;
  private ctaTooltipTimeout: number | null = null;

  constructor(creation: Creation, container: HTMLElement, stateManager: StateManager, private interactionsEventBus: InteractionsEventBus) {
    this.creation = creation;
    this.container = container;
    this.stateManager = stateManager;

    this.historyDrawer = new HistoryDrawer(container, stateManager, creation);

    this.interactionsEventBus.onCardChanged((event) => {
      if (event.detail.currentCardIndex === 1) {
        this.showButton();
        this.addCTAText();
      }
    });
  }

  public render(): void {
    // Usuń istniejący przycisk jeśli istnieje
    this.remove();

    // Sprawdź czy przycisk ma być wyświetlony
    if (!this.creation.enableLocalHistory) {
      return;
    }

    // Stwórz element przycisku
    this.button = document.createElement('button');
    this.button.className = 'history-button';

    // Dodaj ikonę
    this.addIcon();
    this.hideButton();
    // Dodaj przycisk do kontenera
    this.container.appendChild(this.button);

    // Dodaj obsługę kliknięcia
    this.setupClickHandler();
  }

  private hideButton(): void {
    if (!this.button) return;
    this.button.style.display = 'none';
  }

  private showButton(): void {
    if (!this.button) return;
    this.button.style.display = 'block';
  }

  private addCTAText(): void {
    if (!this.button || this.ctaTooltip) return;
    this.ctaTooltip = document.createElement('span');
    this.ctaTooltip.className = 'history-button-tooltip';
    this.ctaTooltip.textContent = this.getCTAText();
    this.button.appendChild(this.ctaTooltip);

    this.handleCTATooltipRemoval()
  }

  public updateCTAText(): void {
    if (!this.button) return;
    if (this.ctaTooltip) {
      this.ctaTooltip.textContent = this.getCTAText();
      this.handleCTATooltipRemoval();
    } else {
      this.addCTAText();
    }
  }

  private handleCTATooltipRemoval(): void {
    if (!this.button || !this.ctaTooltip) return;
    this.ctaTooltipTimeout && clearTimeout(this.ctaTooltipTimeout);
    this.ctaTooltipTimeout = setTimeout(() => {
      this.ctaTooltip?.remove();
      this.ctaTooltip = null;
      this.ctaTooltipTimeout = null;
    }, this.creation.localHistoryTooltipTimeout ?? 3000);
  }

  private getCTAText(): string {
    return (this.creation.localHistoryTooltipText ?? '').replace(/<br>/g, '\n');
  }

  private addIcon(): void {
    if (!this.button) return;

    const icon = document.createElement('img');
    icon.src = playCardIcon;
    icon.alt = 'History';

    this.button.appendChild(icon);
  }

  private setupClickHandler(): void {
    if (!this.button) return;

    this.button.addEventListener('click', () => {
      this.openHistoryDrawer();
    });
  }

  private openHistoryDrawer(): void {
    // Otwórz history drawer - zawartość zostanie automatycznie wyrenderowana
    this.historyDrawer.open();
  }

  public remove(): void {
    if (this.button && this.button.parentNode) {
      this.button.parentNode.removeChild(this.button);
      this.button = null;
    }
  }
}
