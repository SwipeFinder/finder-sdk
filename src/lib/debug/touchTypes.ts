export interface TouchDetectionResult {
  isTouchActive: boolean;
  hasAxisLimitation: boolean;
  limitedAxis: 'x' | 'y' | 'both' | 'none';
  touchCapabilities: {
    supportsTouch: boolean;
    supportsPointer: boolean;
    maxTouchPoints: number;
  };
  deviceInfo: {
    isMobile: boolean;
    isTablet: boolean;
    userAgent: string;
  };
}

export interface TouchEventData {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  deltaX: number;
  deltaY: number;
  duration: number;
  velocity: {
    x: number;
    y: number;
  };
}

export interface TouchAnalysis {
  totalEvents: number;
  averageDeltaX: number;
  averageDeltaY: number;
  averageDuration: number;
  dominantAxis: 'x' | 'y' | 'none';
  axisLimitationScore: number;
}

