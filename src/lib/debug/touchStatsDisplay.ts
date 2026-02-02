import { TouchDetectionResult, TouchAnalysis } from "./touchTypes";
import { TouchDetectionService } from "./touchDetectionService";

export class TouchStatsDisplay {
  private container: HTMLElement | null = null;
  private isVisible: boolean = false;
  private updateInterval: number | null = null;
  private touchDetectionService: TouchDetectionService;

  constructor(touchDetectionService: TouchDetectionService) {
    this.touchDetectionService = touchDetectionService;
    this.createDisplay();
    this.startPeriodicUpdate();
  }

  private createDisplay(): void {
    this.container = document.createElement('div');
    this.container.id = 'touch-stats-display';
    this.container.style.cssText = `
      position: fixed;
      bottom: 10px;
      right: 10px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 8px 12px;
      border-radius: 6px;
      font-family: monospace;
      font-size: 11px;
      line-height: 1.3;
      z-index: 10000;
      max-width: 200px;
      word-wrap: break-word;
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(4px);
      display: none;
    `;

    document.body.appendChild(this.container);
  }

  private startPeriodicUpdate(): void {
    this.updateInterval = window.setInterval(() => {
      this.updateDisplay();
    }, 2000);
  }

  private updateDisplay(): void {
    if (!this.container) return;

    const shouldShow = window.SWIPEFINDER_SHOW_TOUCH_STATS === true;

    if (shouldShow && !this.isVisible) {
      this.show();
    } else if (!shouldShow && this.isVisible) {
      this.hide();
    }

    if (this.isVisible) {
      this.updateContent();
    }
  }

  private show(): void {
    if (this.container) {
      this.container.style.display = 'block';
      this.isVisible = true;
    }
  }

  private hide(): void {
    if (this.container) {
      this.container.style.display = 'none';
      this.isVisible = false;
    }
  }

  private updateContent(): void {
    if (!this.container) return;

    try {
      const result: TouchDetectionResult = this.touchDetectionService.getTouchDetectionResult();
      const analysis: TouchAnalysis = this.touchDetectionService.getTouchAnalysis();

      let content = 'Touch Stats:\n';

      content += `Active: ${result.isTouchActive ? 'Yes' : 'No'}\n`;
      content += `Events: ${analysis.totalEvents}\n`;

      content += `Device: ${result.deviceInfo.isMobile ? 'Mobile' : result.deviceInfo.isTablet ? 'Tablet' : 'Desktop'}\n`;
      content += `Touch Points: ${result.touchCapabilities.maxTouchPoints}\n`;

      if (analysis.totalEvents > 0) {
        content += `Dominant: ${analysis.dominantAxis.toUpperCase()}\n`;
        content += `Limitation: ${result.hasAxisLimitation ? result.limitedAxis.toUpperCase() : 'None'}\n`;
        content += `Score: ${analysis.axisLimitationScore.toFixed(2)}\n`;

        content += `Avg ΔX: ${Math.round(analysis.averageDeltaX)}px\n`;
        content += `Avg ΔY: ${Math.round(analysis.averageDeltaY)}px\n`;
        content += `Avg Duration: ${Math.round(analysis.averageDuration)}ms\n`;
      } else {
        content += 'No touch data yet';
      }

      this.container.textContent = content;
    } catch (error) {
      this.container.textContent = 'Touch Stats: Error loading data';
      console.error('Touch stats display error:', error);
    }
  }

  public refresh(): void {
    this.updateDisplay();
  }

  public toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  public destroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }

    if (this.container) {
      this.container.remove();
      this.container = null;
    }

    this.isVisible = false;
  }
}
