import { CardButtonStyleVariables, CardsCounterStyleVariables, CardTooltipSettings, Creation, LocalHistoryStyleVariables, SummaryStyleVariables, SummaryViewRerenderFields } from './types';
import { UIManager } from './uiManager';
import { updateCssVariableProperty } from '../helpers/update-css-variable-property';

/**
 * Class responsible for managing communication with the creator
 * Handles listening to parent messages and UI updates
 */
export class CreatorManager {
  private creation: Creation | null = null;
  private uiManager: UIManager;

  constructor(creation: Creation | null, uiManager: UIManager) {
    this.creation = creation;
    this.uiManager = uiManager;
  }

  /**
   * Initializes creator listeners only if enabled via URL parameter
   */
  public initializeCreatorListeners(): void {
    // Check if URL contains creator=true parameter
    const urlParams = new URLSearchParams(window.location.search);
    const creatorParam = urlParams.get('creator');

    if (creatorParam === 'true') {
      console.log('Creator mode enabled - initializing listeners');
      this.setupMessageListener();
    }
  }

  /**
   * Updates the reference to the creation object
   */
  public updateCreation(creation: Creation | null): void {
    this.creation = creation;
  }

  /**
   * Listens for messages from parent via postMessage
   */
  private setupMessageListener(): void {
    const messageHandler = (event: MessageEvent) => {
      if (!event.data) return;

      if (event.data.type === 'CREATIVE_CONFIG') {
        try {
          console.log('CREATIVE_CONFIG_DATA:', JSON.stringify(event.data));

          // Check if data contains field and value
          if (event.data.field && event.data.value !== undefined) {
            this.handleFieldUpdate(event.data.field, event.data.value);
          }
        } catch (error) {
          console.error('Error processing message from creator:', error);
        }
      }

      if (event.data.type === 'GO_TO') {
        try {
          console.log('GO_TO_DATA:', JSON.stringify(event.data));
          const target = event.data.target;
          const cardIndex = event.data.cardIndex ?? 0;
          const clearHistory = event.data.clearHistory ?? false;
          this.uiManager.navigateToCard(target, cardIndex, clearHistory);
        } catch (error) {
          console.error('Error processing message from creator:', error);
        }
      }
    };

    // Listen for messages from parent
    window.addEventListener('message', messageHandler);
  }

  /**
   * Handles update of a specific field
   */
  private handleFieldUpdate(field: string, value: any): void {
    switch (field) {
      case 'swipeOptions':
        this.updateSwipeOptions(value);
        break;
      case 'tooltipText':
        this.updateTooltipText(value);
        break;
      case 'tooltipTextColor':
        this.updateTooltipTextColor(value);
        break;
      case 'tooltipTextSize':
        this.updateTooltipTextSize(value);
        break;
      case 'tooltipBackgroundColor':
        this.updateTooltipBackgroundColor(value);
        break;
      case 'tooltipBottomOffset':
        this.updateTooltipBottomOffset(value);
        break;
      case 'tooltipKeep':
        this.updateTooltipKeep(value);
        break;
      case 'innerGradient':
        this.updateInnerGradient(value);
        break;
      case 'innerGradientColor':
        this.updateInnerGradientColor(value);
        break;
      case 'emojiButtonSize':
        this.updateEmojiButtonSize(value);
        break;
      case 'emojiButtonsVerticalPosition':
        this.updateEmojiButtonsVerticalPosition(value);
        break;
      case 'emojiButtonsHorizontalPosition':
        this.updateEmojiButtonsHorizontalPosition(value);
        break;
      case 'cardButtonText':
        this.updateCardButtonText(value);
        break;
      case 'cardButtonUrl':
        this.updateCardButtonUrl(value);
        break;
      case 'cardTitleSize':
        this.updateCardTitleSize(value);
        break;
      case 'cardTitlePosition':
        this.updateCardTitlePosition(value);
        break;
      case 'logoUrl':
        this.updateLogo(value);
        break;
      case 'logoPosition':
        this.updateLogoPosition(value);
        break;
      case 'logoSize':
        this.updateLogoSize(value);
        break;
      case 'enableCardsCounter':
      case 'cardsCounterPosition':
      case 'cardsCounterText':
        this.updateEnableCardsCounterConfig(field, value);
        break;
      case 'enableLocalHistory':
        this.updateEnableLocalHistory(value);
        break;
      case 'enableFilters':
        this.updateEnableFilters(value);
        break;
      case 'filtersButtonColor':
        this.updateFiltersButtonColor(value);
        break;
      case 'filtersButtonPosition':
        this.updateFiltersButtonPosition(value);
        break;
      case 'filtersButtonSide':
        this.updateFiltersButtonSide(value);
        break;
      case 'size':
        this.updateCreativeSize(value);
        break;
      case 'cardButtonPosition':
      case 'cardButtonBackgroundColor':
      case 'cardButtonBackgroundColorTransition':
      case 'cardButtonTextColor':
      case 'cardButtonFontSize':
        this.updateCardButtonStyleVariables(field, value);
        break;
      case 'endCardType':
      case 'summaryTabOptionRightExplainationText':
      case 'summaryTabOptionLeftExplainationText':
      case 'summaryTabOptionUpExplainationText':
      case 'summaryTabOptionDownExplainationText':
        this.updateSummaryViewWithRerender(field, value);
        break;
      case 'summaryTabsBackgroundColor':
      case 'summaryTabsBorderColor':
      case 'summaryCardItemBackgroundColor':
      case 'summaryCardItemTextColor':
      case 'summaryContentBackgroundColor':
      case 'summaryTabExplainationVisible':
        this.updateSummaryStyleVariables(field, value);
        break;
      case 'localHistoryButtonColor':
      case 'localHistoryButtonSize':
      case 'localHistoryButtonPosition':
      case 'localHistoryTooltipText':
      case 'localHistoryTooltipTextSize':
      case 'localHistoryTooltipTextColor':
      case 'localHistoryTooltipBackgroundColor':
      case 'localHistoryTooltipTimeout':
        this.updateLocalHistoryStyleVariables(field, value);
        break;
      case 'assetTooltips':
        this.updateAssetTooltips(value);
        break;
      default:
        console.warn(`Unsupported field: ${field}`);
    }
  }

  private updateAssetTooltips(assetTooltips: Record<string, CardTooltipSettings>): void {
    if (!this.creation) {
      console.warn('Cannot update assetTooltips - creative object is missing');
      return;
    }

    this.creation.assetTooltips = assetTooltips;
    this.uiManager.updateAssetTooltips(this.creation)
  }

  private updateTooltipBottomOffset(tooltipBottomOffset: number): void {
    if (!this.creation) {
      console.warn('Cannot update tooltipBottomOffset - creative object is missing');
      return;
    }

    this.creation.tooltipBottomOffset = tooltipBottomOffset;
    this.uiManager.updateTooltipBottomOffset(this.creation);
  }

  /**
   * Updates swipe options and corresponding UI elements
   */
  private updateSwipeOptions(swipeOptions: any): void {
    if (!this.creation) {
      console.warn('Cannot update swipeOptions - creative object is missing');
      return;
    }

    // Update swipeOptions in creative object
    this.creation.swipeOptions = {
      right: swipeOptions.right || this.creation.swipeOptions.right,
      left: swipeOptions.left || this.creation.swipeOptions.left,
      up: swipeOptions.up || this.creation.swipeOptions.up,
      down: swipeOptions.down || this.creation.swipeOptions.down
    };

    // Direct UI update - code moved from UIManager
    if ((this.uiManager as any).buttonsManager) {
      const buttonsManager = (this.uiManager as any).buttonsManager;
      const activeStyle = (this.uiManager as any).activeStyle;

      // If vertical-emojis, update button labels
      if (activeStyle === 'vertical-emojis') {
        if (typeof buttonsManager.updateButtonLabels === 'function') {
          buttonsManager.updateButtonLabels(this.creation.swipeOptions);
        }
      }
      // Note: SideEmojisButtons doesn't have updateButtonLabels method - skip label update

      // Update button visibility
      this.uiManager.updateButtonsVisibility(this.creation);
    }

    if (this.uiManager.summaryManager) {
      this.uiManager.summaryManager.updateCreation(this.creation);
    }
  }

  /**
   * Updates tooltip text
   */
  private updateTooltipText(tooltipText: string): void {
    if (!this.creation) {
      console.warn('Cannot update tooltipText - creative object is missing');
      return;
    }

    this.creation.tooltipText = tooltipText;
    this.uiManager.updateCtaText(this.creation);
  }

  /**
   * Updates tooltip text color
   */
  private updateTooltipTextColor(tooltipTextColor: string): void {
    if (!this.creation) {
      console.warn('Cannot update tooltipTextColor - creative object is missing');
      return;
    }

    this.creation.tooltipTextColor = tooltipTextColor;
    this.uiManager.updateCtaTextColor(this.creation);
    console.log(`Tooltip text color updated to: ${tooltipTextColor}`);
  }

  /**
   * Updates tooltip text size
   */
  private updateTooltipTextSize(tooltipTextSize: number): void {
    if (!this.creation) {
      console.warn('Cannot update tooltipTextSize - creative object is missing');
      return;
    }

    this.creation.tooltipTextSize = tooltipTextSize;
    this.uiManager.updateTooltipTextSize(this.creation);

    console.log(`Tooltip text size updated to: ${tooltipTextSize}px`);
  }

  /**
   * Updates tooltip background color
   */
  private updateTooltipBackgroundColor(tooltipBackgroundColor: string): void {
    if (!this.creation) {
      console.warn('Cannot update tooltipBackgroundColor - creative object is missing');
      return;
    }

    this.creation.tooltipBackgroundColor = tooltipBackgroundColor;
    this.uiManager.updateTooltipBackgroundColor(this.creation);
    console.log(`Tooltip background color updated to: ${tooltipBackgroundColor}`);
  }

  /**
   * Updates tooltipKeep setting
   */
  private updateTooltipKeep(tooltipKeep: boolean): void {
    if (!this.creation) {
      console.warn('Cannot update tooltipKeep - creative object is missing');
      return;
    }

    this.creation.tooltipKeep = tooltipKeep;
    this.uiManager.updateTooltipKeep(this.creation);
    console.log(`The tooltipKeep setting has been updated to: ${tooltipKeep}`);
  }

  /**
   * Updates background gradient
   */
  private updateInnerGradient(innerGradient: any): void {
    if (!this.creation) {
      console.warn('Cannot update innerGradient - creative object is missing');
      return;
    }

    // Update innerGradient in creative object
    this.creation.innerGradient = innerGradient;

    // Direct UI update - code moved from UIManager
    // Find all cards in DOM
    const cards = document.querySelectorAll('.card');

    cards.forEach((cardElement) => {
      // Remove all existing gradient elements from this card
      const existingGradients = cardElement.querySelectorAll('.gradient-bottom, .gradient-top');
      existingGradients.forEach(gradient => gradient.remove());

      // Add new gradient elements based on new value
      const gradientValue = this.creation!.innerGradient.toLowerCase();

      // Add gradient at the bottom
      if (gradientValue === 'bottom' || gradientValue === 'top-and-bottom') {
        const gradientBottom = document.createElement('div');
        gradientBottom.className = 'gradient-bottom';
        cardElement.appendChild(gradientBottom);
      }

      // Add gradient at the top
      if (gradientValue === 'top' || gradientValue === 'top-and-bottom') {
        const gradientTop = document.createElement('div');
        gradientTop.className = 'gradient-top';
        cardElement.appendChild(gradientTop);
      }

      // Value 'none' doesn't add any gradients
    });
  }

  private updateInnerGradientColor(innerGradientColor: string): void {
    if (!this.creation) {
      console.warn('Cannot update innerGradientColor - creative object is missing');
      return;
    }

    this.creation.innerGradientColor = innerGradientColor;

    this.uiManager.updateInnerGradientColor(innerGradientColor);

    console.log(`Inner gradient color updated to: ${innerGradientColor}`);
  }

  /**
   * Updates emoji button size
   */
  private updateEmojiButtonSize(emojiButtonSize: number): void {
    if (!this.creation) {
      console.warn('Cannot update emojiButtonSize - creative object is missing');
      return;
    }
    updateCssVariableProperty('--emoji-button-size', emojiButtonSize, 'px');

    // Update emojiButtonSize in creative object
    this.creation.emojiButtonSize = emojiButtonSize;

    // Direct UI update - code moved from UIManager
    // Create dynamic CSS style for button size
    let styleElement = document.getElementById('dynamic-emoji-button-styles') as HTMLStyleElement;

    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'dynamic-emoji-button-styles';
      document.head.appendChild(styleElement);
    }

    // Directly assign CSS with dynamic size
    styleElement.textContent = `
      .button {
        width: ${emojiButtonSize}px !important;
        height: ${emojiButtonSize}px !important;
      }
      
      .emoji-icon {
        width: ${Math.round(emojiButtonSize * 0.875)}px !important;
        height: ${Math.round(emojiButtonSize * 0.875)}px !important;
      }
      
      .side-button {
        width: ${Math.round(emojiButtonSize * 1.4)}px !important;
        height: ${Math.round(emojiButtonSize * 1.4)}px !important;
      }
      
      .round-button {
        width: ${Math.round(emojiButtonSize * 1.25)}px !important;
        height: ${Math.round(emojiButtonSize * 1.25)}px !important;
      }
    `;

    console.log(`Emoji button size has been updated to ${emojiButtonSize}px`);
  }

  /**
   * Updates card button text
   */
  private updateCardButtonText(cardButtonText: string): void {
    if (!this.creation) {
      console.warn('Cannot update cardButtonText - creative object is missing');
      return;
    }

    // Update cardButtonText in creative object
    this.creation.cardButtonText = cardButtonText;

    // Check if button already exists
    const existingButton = document.querySelector('.card-button');

    if (!cardButtonText) {
      existingButton?.remove();
      return;
    } else if (!existingButton) {
      // If button doesn't exist, set temporary URL if there isn't one
      if (!this.creation.cardButtonUrl) {
        this.creation.cardButtonUrl = "#";
      }
      // Create new button - code moved from UIManager.createStaticCardButton
      this.createCardButton(this.creation);
    } else {
      // Update text of existing button
      if (cardButtonText) {
        existingButton.textContent = cardButtonText;
        console.log('Card button text has been updated:', cardButtonText);
      }
    }
  }

  /**
   * Creates card button
   */
  private createCardButton(creation: Creation): void {
    // Check if we have necessary data to create button - text is enough
    if (!creation || !creation.cardButtonText) {
      return;
    }

    // Find main application container
    const adContainer = document.querySelector('.ad-container') as HTMLElement;
    if (!adContainer) {
      console.error('Application container not found');
      return;
    }

    // Check if button already exists (to avoid duplicates)
    if (document.querySelector('.card-button')) {
      return;
    }

    // Create button
    const cardButton = document.createElement('a');
    cardButton.className = 'card-button';
    cardButton.textContent = creation.cardButtonText;

    // Set URL - use cardButtonUrl or temporary "#" if not available
    const buttonUrl = creation.cardButtonUrl || "#";

    // Add onClick event handler
    cardButton.onclick = (e) => {
      e.preventDefault();
      // Import monitorManager for clicks - using global access
      if ((window as any).monitorManager) {
        (window as any).monitorManager.sendButtonClickEvent();
      }

      // If URL is "#", don't open new window
      if (buttonUrl === "#") {
        console.log('Card button clicked, but URL is not set');
        return;
      }

      const url = (window as any).clickTag || buttonUrl;
      window.open(url, '_blank');
    };

    // Add cursor style to indicate element is clickable
    cardButton.style.cursor = 'pointer';

    // Add button to container
    adContainer.appendChild(cardButton);
  }

  /**
   * Updates card button URL
   */
  private updateCardButtonUrl(cardButtonUrl: string): void {
    if (!this.creation) {
      console.warn('Cannot update cardButtonUrl - creative object is missing');
      return;
    }

    // Update cardButtonUrl in creative object
    this.creation.cardButtonUrl = cardButtonUrl;

    // Direct UI update - code moved from UIManager
    const cardButton = document.querySelector('.card-button') as HTMLAnchorElement;
    if (cardButton && cardButtonUrl) {
      // Update click handler with new URL
      cardButton.onclick = (e) => {
        e.preventDefault();
        if ((window as any).monitorManager) {
          (window as any).monitorManager.sendButtonClickEvent();
        }

        const url = (window as any).clickTag || cardButtonUrl;
        window.open(url, '_blank');
      };
      console.log('Card button URL has been updated:', cardButtonUrl);
    }
  }

  private updateCardTitleSize(cardTitleSize: number): void {
    if (!this.creation) {
      console.warn('Cannot update cardTitleSize - creative object is missing');
      return;
    }

    // Update cardTitleSize in creative object
    this.creation.cardTitleSize = cardTitleSize;

    // Direct UI update - code moved from UIManager
    const cardName = document.querySelector('.card-name') as HTMLElement;
    if (cardName) {
      cardName.style.fontSize = `${cardTitleSize}px`;
      console.log('Card title size has been updated:', cardTitleSize);
    }
  }

  /**
   * Updates card title position
   */
  private updateCardTitlePosition(cardTitlePosition: number): void {
    if (!this.creation) {
      console.warn('Cannot update cardTitlePosition - creative object is missing');
      return;
    }

    // Update cardTitlePosition in creative object
    this.creation.cardTitlePosition = cardTitlePosition;

    // Direct UI update - code moved from UIManager
    const cardName = document.querySelector('.card-name') as HTMLElement;
    if (cardName) {
      cardName.style.bottom = `${cardTitlePosition}px`;
      console.log('Card title position has been updated:', cardTitlePosition);
    }
  }

  /**
   * Updates logo
   */
  private updateLogo(logoUrl: string): void {
    if (!this.creation) {
      console.warn('Cannot update logoUrl - creative object is missing');
      return;
    }

    // Update logoUrl in creative object
    this.creation.logoUrl = logoUrl;

    // Direct UI update - code moved from UIManager
    let logoElement = document.getElementById('adLogo') as HTMLImageElement;

    // If element doesn't exist, create it
    if (!logoElement) {
      logoElement = document.createElement('img');
      logoElement.id = 'adLogo';
      logoElement.classList.add('ad-logo');

      const adContainer = document.querySelector('.ad-container');
      if (adContainer) {
        adContainer.appendChild(logoElement);

        // Set default position if element was created for the first time
        logoElement.classList.add('logo-position-left');
      }
    }

    logoElement.src = logoUrl;
    console.log('Logo has been updated:', logoUrl);
  }

  /**
   * Updates logo position
   * @param logoPosition - position in "XxY" format (e.g. "50x50"), where X is horizontal position (0-100%) and Y is vertical position (0-100%).
   * 0x0 = top-left corner, 50x50 = center, 100x100 = bottom-right corner.
   * Position is relative to the center of the logo.
   */
  private updateLogoPosition(logoPosition: string): void {
    if (!this.creation) {
      console.warn('Cannot update logoPosition - creative object is missing');
      return;
    }

    // Update logoPosition in creative object
    this.creation.logoPosition = logoPosition;

    // Direct UI update
    const logoElement = document.getElementById('adLogo') as HTMLElement;
    if (logoElement) {
      // Remove all existing position classes
      logoElement.className = logoElement.className.replace(/logo-position-\w+/g, '');

      // Parse position value in "XxY" format (e.g. "50x50") - values are percentages (0-100)
      const positionMatch = logoPosition.match(/^(\d+)x(\d+)$/);
      if (positionMatch) {
        const leftPercent = parseInt(positionMatch[1], 10);
        const topPercent = parseInt(positionMatch[2], 10);

        // Set position using percentages with transform to center the logo
        logoElement.style.left = `${leftPercent}%`;
        logoElement.style.top = `${topPercent}%`;
        logoElement.style.right = '';
        logoElement.style.transform = 'translate(-50%, -50%)';

        console.log(`Logo position has been updated: left=${leftPercent}%, top=${topPercent}% (centered)`);
      } else {
        console.warn(`Invalid logo position format: ${logoPosition}. Expected format: "XxY" (e.g. "50x50") with values 0-100`);
      }
    } else {
      console.warn('Cannot update logo position - element does not exist');
    }
  }

  /**
   * Updates logo size
   */
  private updateLogoSize(logoSize: number): void {
    if (!this.creation) {
      console.warn('Cannot update logoSize - creative object is missing');
      return;
    }

    // Update logoSize in creative object
    this.creation.logoSize = logoSize;

    // Direct UI update - code moved from UIManager
    const logoElement = document.getElementById('adLogo') as HTMLElement;
    if (logoElement) {
      logoElement.style.width = `${logoSize}px`;
      logoElement.style.height = 'auto';
      console.log('Logo size has been updated:', logoSize);
    } else {
      console.warn('Cannot update logo size - element does not exist');
    }
  }

  /**
   * Updates cards counter
   */
  private updateEnableCardsCounterConfig<T extends keyof Pick<Creation, CardsCounterStyleVariables>>(field: T, value: Creation[T]): void {
    if (!this.creation) {
      console.warn(`Cannot update ${field} - creative object is missing`);
      return;
    }

    this.creation[field] = value;
    this.uiManager.updateCardsCounterConfig(this.creation);
  }

  /**
   * Updates local history enable/disable
   */
  private updateEnableLocalHistory(enableLocalHistory: boolean): void {
    if (!this.creation) {
      console.warn('Cannot update enableLocalHistory - creative object is missing');
      return;
    }

    // Update enableLocalHistory in creative object
    this.creation.enableLocalHistory = enableLocalHistory;

    // Use UIManager to handle history button
    this.uiManager.initHistoryButton(this.creation);
    console.log('Local history enable has been updated:', enableLocalHistory);
  }

  /**
   * Updates filters buttons enable/disable
   */
  private updateEnableFilters(enableFilters: boolean): void {
    if (!this.creation) {
      console.warn('Cannot update enableFilters - creative object is missing');
      return;
    }

    // Update enableFilters in creative object
    this.creation.enableFilters = enableFilters;

    // Use UIManager to handle filters button
    this.uiManager.initFiltersButton(this.creation);

    console.log('Filters enable has been updated:', enableFilters);
  }

  /**
   * Updates filters button color
   */
  private updateFiltersButtonColor(filtersButtonColor: string): void {
    if (!this.creation) {
      console.warn('Cannot update filtersButtonColor - creative object is missing');
      return;
    }

    // Update filtersButtonColor in creative object
    this.creation.filtersButtonColor = filtersButtonColor;

    // Use UIManager to reinitialize button with new parameters
    this.uiManager.initFiltersButton(this.creation);

    console.log('Filters button color has been updated:', filtersButtonColor);
  }

  /**
   * Updates filters button position
   */
  private updateFiltersButtonPosition(filtersButtonPosition: number): void {
    if (!this.creation) {
      console.warn('Cannot update filtersButtonPosition - creative object is missing');
      return;
    }

    // Update filtersButtonPosition in creative object
    this.creation.filtersButtonPosition = filtersButtonPosition;

    // Use UIManager to reinitialize button with new parameters
    this.uiManager.initFiltersButton(this.creation);

    console.log('Filters button position has been updated:', filtersButtonPosition);
  }

  /**
   * Updates filters button side
   */
  private updateFiltersButtonSide(filtersButtonSide: 'left' | 'middle' | 'right'): void {
    if (!this.creation) {
      console.warn('Cannot update filtersButtonSide - creative object is missing');
      return;
    }

    // Update filtersButtonSide in creative object
    this.creation.filtersButtonSide = filtersButtonSide;

    // Use UIManager to reinitialize button with new parameters
    this.uiManager.initFiltersButton(this.creation);

    console.log('Filters button side has been updated:', filtersButtonSide);
  }

  /**
   * Updates creative size
   */
  private updateCreativeSize(size: string): void {
    if (!this.creation) {
      console.warn('Cannot update size - creative object is missing');
      return;
    }

    this.creation.size = size;
    // Use UIManager to update size
    this.uiManager.updateCreativeSize(size);
  }

  /**
   * Updates emoji buttons vertical position (from top)
   */
  private updateEmojiButtonsVerticalPosition(verticalPosition: number): void {
    if (!this.creation) {
      console.warn('Cannot update emojiButtonsVerticalPosition - creative object is missing');
      return;
    }

    // Update emojiButtonsVerticalPosition in creative object
    this.creation.emojiButtonsVerticalPosition = verticalPosition;

    // Direct UI update
    if ((this.uiManager as any).buttonsManager && (this.uiManager as any).activeStyle === 'vertical-emojis') {
      const verticalButtons = (this.uiManager as any).buttonsManager;
      if (typeof verticalButtons.updatePositioning === 'function') {
        verticalButtons.updatePositioning(verticalPosition, undefined);
      }
    }

    console.log(`Emoji buttons vertical position has been updated to ${verticalPosition}px from top`);
  }

  /**
   * Updates emoji buttons horizontal position (from right)
   */
  private updateEmojiButtonsHorizontalPosition(horizontalPosition: number): void {
    if (!this.creation) {
      console.warn('Cannot update emojiButtonsHorizontalPosition - creative object is missing');
      return;
    }

    // Update emojiButtonsHorizontalPosition in creative object
    this.creation.emojiButtonsHorizontalPosition = horizontalPosition;

    // Direct UI update
    if ((this.uiManager as any).buttonsManager && (this.uiManager as any).activeStyle === 'vertical-emojis') {
      const verticalButtons = (this.uiManager as any).buttonsManager;
      if (typeof verticalButtons.updatePositioning === 'function') {
        verticalButtons.updatePositioning(undefined, horizontalPosition);
      }
    }

    console.log(`Emoji buttons horizontal position has been updated to ${horizontalPosition}px`);
  }

  private updateCardButtonStyleVariables<T extends keyof Pick<Creation, CardButtonStyleVariables>>(field: T, value: Creation[T]): void {
    if (!this.creation) {
      console.warn(`Cannot update ${field} - creative object is missing`);
      return;
    }

    this.creation[field] = value;
    this.uiManager.updateCardButtonStyleVariables(this.creation);
  }


  private updateSummaryViewWithRerender<T extends keyof Pick<Creation, SummaryViewRerenderFields>>(field: T, value: Creation[T]): void {
    if (!this.creation) {
      console.warn('Cannot update endCardType - creative object is missing');
      return;
    }

    if (!this.uiManager.summaryManager) {
      console.warn('Summary manager not initialized');
      return;
    }

    this.creation[field] = value;
    this.uiManager.summaryManager.updateCreation(this.creation);
  }

  private updateSummaryStyleVariables<T extends keyof Pick<Creation, SummaryStyleVariables>>(field: T, value: Creation[T]): void {
    if (!this.creation) {
      console.warn(`Cannot update ${field} - creative object is missing`);
      return;
    }

    this.creation[field] = value;
    this.uiManager.updateSummaryStyleVariables(this.creation);
  }

  private updateLocalHistoryStyleVariables<T extends keyof Pick<Creation, LocalHistoryStyleVariables>>(field: T, value: Creation[T]): void {
    if (!this.creation) {
      console.warn(`Cannot update ${field} - creative object is missing`);
      return;
    }

    this.creation[field] = value;
    this.uiManager.updateLocalHistoryStyleVariables(this.creation);
    // Rerender tooltip so user can see changes on tooltip even if it disappeared after initial timeout
    this.uiManager.updateLocalHistoryCTAText(this.creation);
  }
}
