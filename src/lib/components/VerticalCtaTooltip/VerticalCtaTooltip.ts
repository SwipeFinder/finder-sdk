import './styles.css';
import { CardTooltipSettings, Creation } from '../../types';
import { updateCssVariableProperty } from '../../../helpers/update-css-variable-property';
import { InteractionsEventBus } from '../../InteractionsEventBus';

export interface VerticalCtaTooltipConfig {
  tooltipText?: string;
  tooltipTextColor?: string;
  tooltipTextSize?: number;
  tooltipBackgroundColor?: string;
  tooltipKeep?: boolean;
  assetTooltips: Record<string, CardTooltipSettings>;
}

export class VerticalCtaTooltip {
  private element: HTMLElement | null = null;
  private config: VerticalCtaTooltipConfig;
  private container: HTMLElement;
  private interactionsEventBus: InteractionsEventBus;
  private currentCardId: string | null = null;

  constructor(container: HTMLElement, interactionsEventBus: InteractionsEventBus, creation?: Creation) {
    this.interactionsEventBus = interactionsEventBus;
    this.container = container;
    this.config = {
      tooltipText: creation?.tooltipText,
      tooltipTextColor: creation?.tooltipTextColor,
      tooltipTextSize: creation?.tooltipTextSize,
      tooltipBackgroundColor: creation?.tooltipBackgroundColor,
      tooltipKeep: creation?.tooltipKeep || false,
      assetTooltips: creation?.assetTooltips || {}
    };

    this.interactionsEventBus.onCardChanged((event) => {
      // Last Card
      if (event.detail.cards.length === event.detail.currentCardIndex) {
        this.hide();
        return;
      }
      this.currentCardId = event.detail.currentCard?.id ?? null;
      this.updateContent();
    });

    this.trackTooltipArrowPosition();
  }

  private get currentCardConfig(): CardTooltipSettings | null {
    const config = this.config.assetTooltips[this.currentCardId ?? '']
    return config?.enabled ? config : null;
  }



  public render(): void {
    const tooltipText = this.getCurrentTooltipText();
    if (!tooltipText) return;

    this.element = document.createElement('div');
    this.element.className = 'cta-tooltip';

    this.applyText(tooltipText);
    this.applyTextColor();
    this.applyTextSize();
    this.applyBackgroundColor();

    this.container.appendChild(this.element);

    this.applyInitialVisibility();
  }


  private getCurrentTooltipText(): string | null {
    return this.currentCardConfig?.text ?? this.config.tooltipText ?? null;
  }


  private applyInitialVisibility(): void {
    if (!this.element) return;
    if (this.config.tooltipText) {
      this.show();
    }
  }

  private updateContent({ text, color, size, backgroundColor }: { text?: string, color?: string, size?: number, backgroundColor?: string } = {}): void {
    this.applyText(text);
    this.applyTextColor(color);
    this.applyBackgroundColor(backgroundColor);
    this.applyTextSize(size);
  }


  public show(): void {
    updateCssVariableProperty('--cta-tooltip-opacity', '1');
  }


  public hide(): void {
    updateCssVariableProperty('--cta-tooltip-opacity', '0');
    updateCssVariableProperty('--cta-tooltip-pointer-events', 'none');
  }


  public updateText(ctaText: string): void {
    if (ctaText) {
      this.config.tooltipText = ctaText;
      this.updateContent({ text: ctaText });
      this.show();
    } else {
      this.hide();
    }
  }

  public updateAssetTooltips(assetTooltips: Record<string, CardTooltipSettings>): void {
    this.config.assetTooltips = assetTooltips;
    this.updateContent();
  }

  public updateTextColor(color: string): void {
    this.config.tooltipTextColor = color;
    this.applyTextColor();
  }

  public updateTextSize(size: number): void {
    this.config.tooltipTextSize = size;
    this.applyTextSize();
  }


  public updateBackgroundColor(color: string): void {
    this.config.tooltipBackgroundColor = color;
    this.applyBackgroundColor();
  }


  public setTooltipKeep(keep: boolean): void {
    this.config.tooltipKeep = keep;
  }


  public hideOnFirstSwipe(): void {
    if (!this.config.tooltipKeep) {
      this.hide();
    }
  }

  private applyText(text?: string): void {
    if (!this.element) return;

    const tooltipText = this.currentCardConfig?.text ?? (text ?? this.config.tooltipText ?? '').replace(/<br>/g, '\n');;
    this.element.textContent = tooltipText.replace(/<br>/g, '\n');;
  }

  private applyTextColor(color?: string): void {
    const tooltipTextColor = this.currentCardConfig?.textColor ?? color ?? this.config.tooltipTextColor;
    updateCssVariableProperty('--cta-tooltip-text-color', tooltipTextColor);
  }


  private applyTextSize(size?: number): void {
    const tooltipTextSize = this.currentCardConfig?.textSize ?? size ?? this.config.tooltipTextSize;
    updateCssVariableProperty('--cta-tooltip-font-size', tooltipTextSize, 'px');
  }


  private applyBackgroundColor(color?: string): void {
    const tooltipBackgroundColor = this.currentCardConfig?.backgroundColor ?? color ?? this.config.tooltipBackgroundColor;
    updateCssVariableProperty('--cta-tooltip-background-color', tooltipBackgroundColor);
  }

  private trackTooltipArrowPosition(): void | (() => void) {
    const buttonsContainer = document.getElementById('buttonsContainer');

    if (!buttonsContainer) {
      console.error('Buttons container not found');
      return;
    }
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        updateCssVariableProperty('--button-container-width', entry.contentRect.width, 'px');
      }
    });

    resizeObserver.observe(buttonsContainer);

    return () => resizeObserver.disconnect();
  }
}
