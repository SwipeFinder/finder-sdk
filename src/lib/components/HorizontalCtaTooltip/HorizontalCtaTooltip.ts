import './styles.css';
import { CardTooltipSettings, Creation } from '../../types';
import { updateCssVariableProperty } from '../../../helpers/update-css-variable-property';
import { InteractionsEventBus } from '../../InteractionsEventBus';

export interface HorizontalCtaTooltipConfig {
  tooltipText?: string;
  tooltipTextColor?: string;
  tooltipTextSize?: number;
  tooltipBackgroundColor?: string;
  tooltipKeep?: boolean;
  tooltipBottomOffset?: number;
  assetTooltips: Record<string, CardTooltipSettings>;
}

export class HorizontalCtaTooltip {
  private element: HTMLElement | null = null;
  private config: HorizontalCtaTooltipConfig;
  private container: HTMLElement;
  private interactionsEventBus: InteractionsEventBus;
  private currentCardId: string | null = null;
  private currentCardIndex: number = 0;

  constructor(container: HTMLElement, interactionsEventBus: InteractionsEventBus, creation?: Creation) {
    this.interactionsEventBus = interactionsEventBus;
    this.container = container;
    this.config = {
      tooltipText: creation?.tooltipText,
      tooltipTextColor: creation?.tooltipTextColor,
      tooltipTextSize: creation?.tooltipTextSize,
      tooltipBackgroundColor: creation?.tooltipBackgroundColor,
      tooltipKeep: creation?.tooltipKeep || false,
      tooltipBottomOffset: creation?.tooltipBottomOffset,
      assetTooltips: creation?.assetTooltips || {}
    };

    this.interactionsEventBus.onCardChanged((event) => {
      this.currentCardId = event.detail.currentCard?.id ?? null;
      this.currentCardIndex = event.detail.currentCardIndex;
      this.updateContent();
      if (this.isCurrentCardVisible) {
        this.show();
      } else {
        this.hide();
      }
    });
  }

  private get currentCardConfig(): CardTooltipSettings | null {
    const config = this.config.assetTooltips[this.currentCardId ?? '']
    return config?.enabled ? config : null;
  }

  private get currentTooltipText(): string | null {
    return this.currentCardConfig?.text ?? this.config.tooltipText ?? null;
  }

  private get isCurrentCardVisible(): boolean {
    return (this.currentCardIndex === 0 || this.config.tooltipKeep || (this.currentCardConfig?.enabled ?? false)) && (this.currentTooltipText ?? '') !== '';
  }



  public render(): void {
    if (!this.currentTooltipText) return;

    this.element = document.createElement('div');
    this.element.className = 'horizontal-cta-tooltip';

    this.applyText(this.currentTooltipText);
    this.applyTextColor();
    this.applyTextSize();
    this.applyBackgroundColor();

    this.container.appendChild(this.element);

    this.applyInitialVisibility();
  }

  private applyInitialVisibility(): void {
    if (!this.element) return;
    if (this.config.tooltipText) {
      this.show();
    }
  }



  private updateContent({ text, color, size, backgroundColor, bottomOffset }: { text?: string, color?: string, size?: number, backgroundColor?: string, bottomOffset?: number } = {}): void {
    if (!this.isCurrentCardVisible) {
      return;
    }
    this.applyText(text);
    this.applyTextColor(color);
    this.applyBackgroundColor(backgroundColor);
    this.applyTextSize(size);
    this.applyBottomOffset(bottomOffset);
  }


  public show(): void {
    updateCssVariableProperty('--cta-tooltip-opacity', '1');
  }


  public hide(): void {
    updateCssVariableProperty('--cta-tooltip-opacity', '0');
    updateCssVariableProperty('--cta-tooltip-pointer-events', 'none');
  }

  public updateText(ctaText: string): void {
    console.log('updateText', ctaText);
    if (ctaText) {
      this.config.tooltipText = ctaText;
      this.updateContent({ text: ctaText });
      this.show();
    } else {
      this.hide();
    }
  }

  public updateBottomOffset(offset: number): void {
    this.config.tooltipBottomOffset = offset;
    this.applyBottomOffset();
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

  private applyBottomOffset(offset?: number): void {
    const tooltipBottomOffset = this.currentCardConfig?.bottomOffset ?? offset ?? this.config.tooltipBottomOffset;
    updateCssVariableProperty('--cta-tooltip-bottom-offset', tooltipBottomOffset, 'px');
  }

  private applyTextSize(size?: number): void {
    const tooltipTextSize = this.currentCardConfig?.textSize ?? size ?? this.config.tooltipTextSize;
    updateCssVariableProperty('--cta-tooltip-font-size', tooltipTextSize, 'px');
  }


  private applyBackgroundColor(color?: string): void {
    const tooltipBackgroundColor = this.currentCardConfig?.backgroundColor ?? color ?? this.config.tooltipBackgroundColor;
    updateCssVariableProperty('--cta-tooltip-background-color', tooltipBackgroundColor);
  }
}
