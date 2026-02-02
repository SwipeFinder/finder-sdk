
import { TouchDetectionResult, TouchEventData, TouchAnalysis } from "./touchTypes";

export class TouchDetectionService {
  private touchEvents: TouchEventData[] = [];
  private isMonitoring: boolean = false;
  private maxEventsToTrack: number = 10;
  private axisThreshold: number = 0.3;
  
  private eventListeners: {
    touchstart?: (e: TouchEvent) => void;
    touchmove?: (e: TouchEvent) => void;
    touchend?: (e: TouchEvent) => void;
    pointerdown?: (e: PointerEvent) => void;
    pointermove?: (e: PointerEvent) => void;
    pointerup?: (e: PointerEvent) => void;
  } = {};

  private touchStartData: {
    x: number;
    y: number;
    timestamp: number;
  } | null = null;

  public initialize(): void {
    this.setupEventListeners();
    this.isMonitoring = true;
  }

  public destroy(): void {
    this.removeEventListeners();
    this.isMonitoring = false;
    this.touchEvents = [];
    this.touchStartData = null;
  }

  public getTouchDetectionResult(): TouchDetectionResult {
    const touchCapabilities = this.getTouchCapabilities();
    const deviceInfo = this.getDeviceInfo();
    const hasAxisLimitation = this.detectAxisLimitation();
    const limitedAxis = this.getLimitedAxis();

    return {
      isTouchActive: this.isMonitoring && touchCapabilities.supportsTouch,
      hasAxisLimitation,
      limitedAxis,
      touchCapabilities,
      deviceInfo
    };
  }

  public getTouchEvents(): TouchEventData[] {
    return [...this.touchEvents];
  }

  public clearTouchEvents(): void {
    this.touchEvents = [];
  }

  public setAxisThreshold(threshold: number): void {
    this.axisThreshold = Math.max(0, Math.min(1, threshold));
  }

  public setMaxEventsToTrack(maxEvents: number): void {
    this.maxEventsToTrack = Math.max(1, maxEvents);
  }

  private setupEventListeners(): void {
    this.eventListeners.touchstart = (e: TouchEvent) => this.handleTouchStart(e);
    this.eventListeners.touchmove = (e: TouchEvent) => this.handleTouchMove(e);
    this.eventListeners.touchend = (e: TouchEvent) => this.handleTouchEnd(e);

    this.eventListeners.pointerdown = (e: PointerEvent) => this.handlePointerDown(e);
    this.eventListeners.pointermove = (e: PointerEvent) => this.handlePointerMove(e);
    this.eventListeners.pointerup = (e: PointerEvent) => this.handlePointerUp(e);

    document.addEventListener('touchstart', this.eventListeners.touchstart, { passive: true });
    document.addEventListener('touchmove', this.eventListeners.touchmove, { passive: true });
    document.addEventListener('touchend', this.eventListeners.touchend, { passive: true });
    document.addEventListener('pointerdown', this.eventListeners.pointerdown, { passive: true });
    document.addEventListener('pointermove', this.eventListeners.pointermove, { passive: true });
    document.addEventListener('pointerup', this.eventListeners.pointerup, { passive: true });
  }

  private removeEventListeners(): void {
    if (this.eventListeners.touchstart) {
      document.removeEventListener('touchstart', this.eventListeners.touchstart);
    }
    if (this.eventListeners.touchmove) {
      document.removeEventListener('touchmove', this.eventListeners.touchmove);
    }
    if (this.eventListeners.touchend) {
      document.removeEventListener('touchend', this.eventListeners.touchend);
    }
    if (this.eventListeners.pointerdown) {
      document.removeEventListener('pointerdown', this.eventListeners.pointerdown);
    }
    if (this.eventListeners.pointermove) {
      document.removeEventListener('pointermove', this.eventListeners.pointermove);
    }
    if (this.eventListeners.pointerup) {
      document.removeEventListener('pointerup', this.eventListeners.pointerup);
    }
  }

  private handleTouchStart(e: TouchEvent): void {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      this.touchStartData = {
        x: touch.clientX,
        y: touch.clientY,
        timestamp: Date.now()
      };
    }
  }

  private handleTouchMove(e: TouchEvent): void {
  }

  private handleTouchEnd(e: TouchEvent): void {
    if (this.touchStartData && e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      const endX = touch.clientX;
      const endY = touch.clientY;
      const endTime = Date.now();

      const deltaX = endX - this.touchStartData.x;
      const deltaY = endY - this.touchStartData.y;
      const duration = endTime - this.touchStartData.timestamp;

      const touchEventData: TouchEventData = {
        startX: this.touchStartData.x,
        startY: this.touchStartData.y,
        endX,
        endY,
        deltaX,
        deltaY,
        duration,
        velocity: {
          x: duration > 0 ? deltaX / duration : 0,
          y: duration > 0 ? deltaY / duration : 0
        }
      };

      this.addTouchEvent(touchEventData);
      this.touchStartData = null;
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (e.pointerType === 'touch') {
      this.touchStartData = {
        x: e.clientX,
        y: e.clientY,
        timestamp: Date.now()
      };
    }
  }

  private handlePointerMove(e: PointerEvent): void {
  }

  private handlePointerUp(e: PointerEvent): void {
    if (e.pointerType === 'touch' && this.touchStartData) {
      const endX = e.clientX;
      const endY = e.clientY;
      const endTime = Date.now();

      const deltaX = endX - this.touchStartData.x;
      const deltaY = endY - this.touchStartData.y;
      const duration = endTime - this.touchStartData.timestamp;

      const touchEventData: TouchEventData = {
        startX: this.touchStartData.x,
        startY: this.touchStartData.y,
        endX,
        endY,
        deltaX,
        deltaY,
        duration,
        velocity: {
          x: duration > 0 ? deltaX / duration : 0,
          y: duration > 0 ? deltaY / duration : 0
        }
      };

      this.addTouchEvent(touchEventData);
      this.touchStartData = null;
    }
  }

  private addTouchEvent(eventData: TouchEventData): void {
    this.touchEvents.push(eventData);
    
    if (this.touchEvents.length > this.maxEventsToTrack) {
      this.touchEvents = this.touchEvents.slice(-this.maxEventsToTrack);
    }
  }

  private getTouchCapabilities(): TouchDetectionResult['touchCapabilities'] {
    return {
      supportsTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
      supportsPointer: 'onpointerdown' in window,
      maxTouchPoints: navigator.maxTouchPoints || 0
    };
  }

  private getDeviceInfo(): TouchDetectionResult['deviceInfo'] {
    const userAgent = navigator.userAgent.toLowerCase();
    
    return {
      isMobile: /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent),
      isTablet: /ipad|android(?!.*mobile)|tablet/i.test(userAgent),
      userAgent: navigator.userAgent
    };
  }

  private detectAxisLimitation(): boolean {
    if (this.touchEvents.length < 3) {
      return false;
    }

    const recentEvents = this.touchEvents.slice(-5);
    let xDominantCount = 0;
    let yDominantCount = 0;

    for (const event of recentEvents) {
      const absDeltaX = Math.abs(event.deltaX);
      const absDeltaY = Math.abs(event.deltaY);
      const totalMovement = absDeltaX + absDeltaY;

      if (totalMovement > 0) {
        const xRatio = absDeltaX / totalMovement;
        const yRatio = absDeltaY / totalMovement;

        if (xRatio > this.axisThreshold) {
          xDominantCount++;
        }
        if (yRatio > this.axisThreshold) {
          yDominantCount++;
        }
      }
    }

    const totalEvents = recentEvents.length;
    return (xDominantCount / totalEvents > 0.6) || (yDominantCount / totalEvents > 0.6);
  }

  private getLimitedAxis(): 'x' | 'y' | 'both' | 'none' {
    if (this.touchEvents.length < 3) {
      return 'none';
    }

    const recentEvents = this.touchEvents.slice(-5);
    let xDominantCount = 0;
    let yDominantCount = 0;

    for (const event of recentEvents) {
      const absDeltaX = Math.abs(event.deltaX);
      const absDeltaY = Math.abs(event.deltaY);
      const totalMovement = absDeltaX + absDeltaY;

      if (totalMovement > 0) {
        const xRatio = absDeltaX / totalMovement;
        const yRatio = absDeltaY / totalMovement;

        if (xRatio > this.axisThreshold) {
          xDominantCount++;
        }
        if (yRatio > this.axisThreshold) {
          yDominantCount++;
        }
      }
    }

    const totalEvents = recentEvents.length;
    const xDominantRatio = xDominantCount / totalEvents;
    const yDominantRatio = yDominantCount / totalEvents;

    if (xDominantRatio > 0.6 && yDominantRatio > 0.6) {
      return 'both';
    } else if (xDominantRatio > 0.6) {
      return 'x';
    } else if (yDominantRatio > 0.6) {
      return 'y';
    }

    return 'none';
  }

  public getTouchAnalysis(): TouchAnalysis {
    if (this.touchEvents.length === 0) {
      return {
        totalEvents: 0,
        averageDeltaX: 0,
        averageDeltaY: 0,
        averageDuration: 0,
        dominantAxis: 'none',
        axisLimitationScore: 0
      };
    }

    const totalDeltaX = this.touchEvents.reduce((sum, event) => sum + Math.abs(event.deltaX), 0);
    const totalDeltaY = this.touchEvents.reduce((sum, event) => sum + Math.abs(event.deltaY), 0);
    const totalDuration = this.touchEvents.reduce((sum, event) => sum + event.duration, 0);

    const averageDeltaX = totalDeltaX / this.touchEvents.length;
    const averageDeltaY = totalDeltaY / this.touchEvents.length;
    const averageDuration = totalDuration / this.touchEvents.length;

    const dominantAxis = averageDeltaX > averageDeltaY ? 'x' : averageDeltaY > averageDeltaX ? 'y' : 'none';
    
    const totalMovement = totalDeltaX + totalDeltaY;
    const axisLimitationScore = totalMovement > 0 ? 
      Math.max(totalDeltaX, totalDeltaY) / totalMovement : 0;

    return {
      totalEvents: this.touchEvents.length,
      averageDeltaX,
      averageDeltaY,
      averageDuration,
      dominantAxis,
      axisLimitationScore
    };
  }
}
