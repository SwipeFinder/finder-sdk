interface Config {
  parentOrigin: string;
  reportInterval: number;
  adId: string | null;
  initialLoadDelay: number;
  maxRetries: number;
  debugMode: boolean;
  subloadTimeout: number; // Time window after initial load to consider as subload (before user interaction)
}

interface SizeData {
  initial: number;      // Only factual initial load resources
  subload: number;      // Deferred/lazy-loaded assets before user interaction
  subsequent: number;   // Assets loaded after user interaction
  total: number;
}

interface MediaElementInfo {
  element: HTMLImageElement | HTMLVideoElement | HTMLAudioElement;
  url: string;
  estimatedSize: number;
  actualSize?: number;
  loadTime?: number;
}

interface State {
  adId: string | null;
  initialResources: Map<string, number>;
  initialLoadComplete: boolean;
  userHasInteracted: boolean; // Track if user has interacted with the page
  firstInteractionTime: number | null; // Timestamp of first user interaction
  sizes: SizeData;
  lastReportedTotal: number;
  measurementRetries: number;
  debugInfo: DebugInfo;
  mediaElements: Map<string, MediaElementInfo>;
  mediaObserver: MutationObserver | null;
  hlsChunks: Map<string, number>; // Track HLS chunks separately
  hlsManifests: Set<string>; // Track HLS manifest files
  subloadResources: Map<string, number>; // Track resources loaded in subload phase
  subsequentResources: Map<string, number>; // Track resources loaded after user interaction
  resourceHistory: Map<string, { category: 'initial' | 'subload' | 'subsequent'; size: number; timestamp: number }>; // Track resource history
}

interface ResourceBreakdown {
  script: number;
  stylesheet: number;
  img: number;
  video: number;
  fetch: number;
  other: number;
}

interface ResourceCounts {
  initial: number;
  total: number;
}

interface FormattedSizes {
  initial: string;
  subload: string;
  subsequent: string;
  total: string;
}

interface DebugInfo {
  totalResources: number;
  measuredResources: number;
  crossOriginResources: number;
  zeroSizeResources: number;
  inlineContentSize: number;
  measurementConfidence: number;
  mediaElementsTracked: number;
  mediaElementsWithActualSize: number;
  totalMediaEstimatedSize: number;
  hlsChunksTracked: number;
  hlsManifestsTracked: number;
  totalHlsSize: number;
}

interface AdSizeReport {
  type: 'ad-size-metrics';
  adId: string | null;
  timestamp: number;
  sizes: SizeData;
  formatted: FormattedSizes;
  breakdown: ResourceBreakdown;
  resourceCounts: ResourceCounts;
  debugInfo: DebugInfo;
}

interface AdSizeTrackerAPI {
  getReport(): {
    adId: string | null;
    sizes: SizeData;
    formatted: FormattedSizes;
    debugInfo?: DebugInfo;
  };
  sendReport(): void;
  enableDebug?(): void;
  getResourceList?(): Array<{ name: string; size: number; formatted: string }>;
  recalculate?(): void;
  getMediaElements?(): Array<any>;
  getHlsChunks?(): {
    chunks: Array<{ url: string; fullUrl: string; size: number; formatted: string }>;
    manifests: Array<{ url: string; fullUrl: string }>;
    totalChunks: number;
    totalManifests: number;
    totalSize: number;
    formattedTotalSize: string;
  };
  refreshHlsSizes?(): Promise<{
    updatedChunks: number;
    totalSize: number;
    formattedTotalSize: string;
  }>;
}

(function(): void {
    'use strict';
  
  // Check if debug mode should be enabled based on query parameter
  const urlParams = new URLSearchParams(window.location.search);
  const sizeTrackingParam = urlParams.get('sizeTracking');
  
  // Configuration
  const CONFIG: Config = {
    parentOrigin: '*', // Change to specific domain in production (e.g., 'https://yoursite.com')
    reportInterval: 500, // Send updates every 1 seconds
    adId: null, // Will be auto-detected from URL or generated
    initialLoadDelay: 500, // Wait 500ms after load event for resources to be recorded
    maxRetries: 3, // Maximum retries for incomplete measurements
    debugMode: sizeTrackingParam === 'debug', // Enable debug mode if sizeTracking=debug
    subloadTimeout: 10000 // Consider resources as subload for 10 seconds after initial load or until first user interaction
  };
  
  // State
  const state: State = {
    adId: null,
    initialResources: new Map<string, number>(),
    initialLoadComplete: false,
    userHasInteracted: false,
    firstInteractionTime: null,
    sizes: {
      initial: 0,
      subload: 0,
      subsequent: 0,
      total: 0
    },
    lastReportedTotal: 0,
    measurementRetries: 0,
    debugInfo: {
      totalResources: 0,
      measuredResources: 0,
      crossOriginResources: 0,
      zeroSizeResources: 0,
      inlineContentSize: 0,
      measurementConfidence: 0,
      mediaElementsTracked: 0,
      mediaElementsWithActualSize: 0,
      totalMediaEstimatedSize: 0,
      hlsChunksTracked: 0,
      hlsManifestsTracked: 0,
      totalHlsSize: 0
    },
    mediaElements: new Map<string, MediaElementInfo>(),
    mediaObserver: null,
    hlsChunks: new Map<string, number>(),
    hlsManifests: new Set<string>(),
    subloadResources: new Map<string, number>(),
    subsequentResources: new Map<string, number>(),
    resourceHistory: new Map<string, { category: 'initial' | 'subload' | 'subsequent'; size: number; timestamp: number }>()
  };
  
  // Initialize
  function init(): void {
    state.adId = getAdId();
    
    // Start tracking media elements immediately
    setupMediaTracking();
    
    // Setup user interaction tracking
    setupUserInteractionTracking();
    
    if (document.readyState === 'complete') {
      markInitialLoadComplete();
    } else {
      window.addEventListener('load', markInitialLoadComplete);
    }

    observeResources();
  }
  
  // Setup user interaction tracking
  function setupUserInteractionTracking(): void {
    const interactionEvents = ['click', 'touchstart', 'keydown', 'scroll', 'mousedown'];
    
    const handleFirstInteraction = () => {
      if (!state.userHasInteracted) {
        state.userHasInteracted = true;
        state.firstInteractionTime = Date.now();
        
        if (CONFIG.debugMode) {
          console.log('[Ad Size Tracker] First user interaction detected:', {
            time: new Date(state.firstInteractionTime).toISOString(),
            sizes: {
              initial: formatBytes(state.sizes.initial),
              subload: formatBytes(state.sizes.subload),
              subsequent: formatBytes(state.sizes.subsequent)
            }
          });
        }
        
        // Remove listeners after first interaction
        interactionEvents.forEach(event => {
          window.removeEventListener(event, handleFirstInteraction, true);
        });
      }
    };
    
    // Listen for user interactions (capture phase to catch early)
    interactionEvents.forEach(event => {
      window.addEventListener(event, handleFirstInteraction, true);
    });
  }
  
  // Get ad ID from URL params or generate one
  function getAdId(): string {
    if (CONFIG.adId) return CONFIG.adId;
    
    try {
      const params = new URLSearchParams(window.location.search);
      
      // First priority: 'creative' query parameter
      const creativeParam = params.get('creative');
      if (creativeParam) return creativeParam;
      
      // Second priority: SWIPEFINDER_CREATION_ID global variable
      if (typeof (window as any).SWIPEFINDER_CREATION_ID !== 'undefined' && (window as any).SWIPEFINDER_CREATION_ID) {
        return String((window as any).SWIPEFINDER_CREATION_ID);
      }
      
      // Fallback to legacy parameters
      const urlAdId = params.get('adId') || params.get('ad_id');
      if (urlAdId) return urlAdId;
    } catch (e) {}
    
    // Generate ID from URL or timestamp
    const path = window.location.pathname.split('/').pop() || 'ad';
    return `${path}-${Date.now()}`;
  }
  
  // Check if a resource is an HLS manifest
  function isHlsManifest(url: string): boolean {
    return url.includes('.m3u8') || url.includes('.m3u');
  }
  
  // Check if a resource is an HLS video chunk
  function isHlsChunk(url: string): boolean {
    // HLS chunks can be .ts (MPEG-TS) or .m4s/.mp4 (fMP4) files
    const lowerUrl = url.toLowerCase();
    return lowerUrl.includes('.ts') || 
           lowerUrl.includes('.m4s') || 
           (lowerUrl.includes('.mp4') && (lowerUrl.includes('segment') || lowerUrl.includes('chunk') || lowerUrl.includes('frag'))) ||
           lowerUrl.match(/seg-\d+-/i) !== null ||
           lowerUrl.match(/chunk-\d+/i) !== null ||
           lowerUrl.match(/\d+\.ts/i) !== null;
  }
  
  // Check if a resource is likely deferred (not part of critical initial load)
  function isDeferredResource(url: string, initiatorType: string): boolean {
    // Video and audio are typically deferred unless explicitly preloaded
    if (initiatorType === 'video' || initiatorType === 'audio') {
      return true;
    }
    
    // HLS chunks and manifests are always deferred (loaded progressively)
    if (isHlsManifest(url) || isHlsChunk(url)) {
      return true;
    }
    
    // Large media files are typically lazy-loaded
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.match(/\.(mp4|webm|ogg|mp3|wav|m4v|avi|mov)(\?|$)/i)) {
      return true;
    }
    
    return false;
  }
  
  // Get actual size from Content-Length header
  async function getActualSizeFromHeader(url: string): Promise<number | null> {
    try {
      const response = await fetch(url, {
        method: 'HEAD',
        mode: 'cors',
        cache: 'no-cache'
      });
      
      if (response.ok) {
        const contentLength = response.headers.get('content-length');
        if (contentLength) {
          const size = parseInt(contentLength, 10);
          if (!isNaN(size) && size > 0) {
            if (CONFIG.debugMode) {
              console.log('[Ad Size Tracker] Got actual size from header:', {
                url: url.split('/').pop(),
                size: formatBytes(size)
              });
            }
            return size;
          }
        }
      }
    } catch (e) {
      if (CONFIG.debugMode) {
        console.log('[Ad Size Tracker] Failed to get header size:', url.split('/').pop(), e);
      }
    }
    
    return null;
  }
  
  // Track resource in history and appropriate category
  function trackResourceInCategory(url: string, size: number, category: 'initial' | 'subload' | 'subsequent'): void {
    const timestamp = Date.now();
    
    // Update resource history
    state.resourceHistory.set(url, { category, size, timestamp });
    
    // Update appropriate category map
    switch (category) {
      case 'initial':
        state.initialResources.set(url, size);
        break;
      case 'subload':
        state.subloadResources.set(url, size);
        break;
      case 'subsequent':
        state.subsequentResources.set(url, size);
        break;
    }
    
    if (CONFIG.debugMode) {
      console.log('[Ad Size Tracker] Resource tracked:', {
        url: url.split('/').pop(),
        category: category,
        size: formatBytes(size)
      });
    }
  }
  
  // Update resource size in history and recalculate totals
  function updateResourceSize(url: string, newSize: number): void {
    const history = state.resourceHistory.get(url);
    if (!history) return;
    
    const oldSize = history.size;
    const category = history.category;
    
    // Update history
    state.resourceHistory.set(url, { ...history, size: newSize });
    
    // Update appropriate category map
    switch (category) {
      case 'initial':
        state.initialResources.set(url, newSize);
        state.sizes.initial += (newSize - oldSize);
        break;
      case 'subload':
        state.subloadResources.set(url, newSize);
        state.sizes.subload += (newSize - oldSize);
        break;
      case 'subsequent':
        state.subsequentResources.set(url, newSize);
        state.sizes.subsequent += (newSize - oldSize);
        break;
    }
    
    // Update total
    state.sizes.total += (newSize - oldSize);
    
    if (CONFIG.debugMode) {
      console.log('[Ad Size Tracker] Resource size updated:', {
        url: url.split('/').pop(),
        category: category,
        oldSize: formatBytes(oldSize),
        newSize: formatBytes(newSize),
        difference: formatBytes(newSize - oldSize)
      });
    }
  }

  // Track HLS resource
  function trackHlsResource(url: string, size: number): void {
    if (isHlsManifest(url)) {
      state.hlsManifests.add(url);
      if (CONFIG.debugMode) {
        console.log('[Ad Size Tracker] HLS manifest detected:', {
          url: url.split('/').pop(),
          size: formatBytes(size)
        });
      }
    } else if (isHlsChunk(url)) {
      if (!state.hlsChunks.has(url)) {
        // Store the initial size
        state.hlsChunks.set(url, size);
        
        // If size seems small (likely estimated), try to get actual size from header
        if (size > 0 && size < 100000) { // Less than 100KB seems suspicious for video chunks
          getActualSizeFromHeader(url).then(actualSize => {
            if (actualSize && actualSize > size) {
              // Update HLS chunk size
              state.hlsChunks.set(url, actualSize);
              
              // Update the resource size in the appropriate category
              updateResourceSize(url, actualSize);
              
              if (CONFIG.debugMode) {
                console.log('[Ad Size Tracker] Updated HLS chunk size:', {
                  url: url.split('/').pop(),
                  oldSize: formatBytes(size),
                  newSize: formatBytes(actualSize),
                  improvement: `${((actualSize - size) / size * 100).toFixed(1)}%`
                });
              }
            }
          }).catch(() => {
            // Fallback to original size if header request fails
            if (CONFIG.debugMode) {
              console.log('[Ad Size Tracker] Failed to get actual size for:', url.split('/').pop());
            }
          });
        }
        
        if (CONFIG.debugMode) {
          console.log('[Ad Size Tracker] HLS chunk tracked:', {
            url: url.split('/').pop(),
            size: formatBytes(size),
            totalChunks: state.hlsChunks.size
          });
        }
      }
    }
    
    // Update debug info
    state.debugInfo.hlsChunksTracked = state.hlsChunks.size;
    state.debugInfo.hlsManifestsTracked = state.hlsManifests.size;
    state.debugInfo.totalHlsSize = Array.from(state.hlsChunks.values()).reduce((sum, size) => sum + size, 0);
  }
  
    // Mark initial load as complete and calculate size
    function markInitialLoadComplete(): void {
      // Use requestIdleCallback if available, otherwise setTimeout with longer delay
      const scheduleCalculation = () => {
        calculateInitialSize();
        
        // Retry if measurement seems incomplete
        if (state.measurementRetries < CONFIG.maxRetries && shouldRetryMeasurement()) {
          state.measurementRetries++;
          if (CONFIG.debugMode) {
            console.log(`[Ad Size Tracker] Retrying measurement (attempt ${state.measurementRetries})`);
          }
          setTimeout(scheduleCalculation, CONFIG.initialLoadDelay);
          return;
        }
        
        state.initialLoadComplete = true;
        sendReport();
        
        // Send periodic updates
        setInterval(() => {
          if (state.sizes.total !== state.lastReportedTotal) {
            sendReport();
          }
        }, CONFIG.reportInterval);
      };
      
      if (window.requestIdleCallback) {
        window.requestIdleCallback(() => {
          setTimeout(scheduleCalculation, CONFIG.initialLoadDelay);
        });
      } else {
        setTimeout(scheduleCalculation, CONFIG.initialLoadDelay);
      }
    }
  
    // Calculate initial load size with improved accuracy
    function calculateInitialSize(): void {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      let total = 0;
      
    // Reset debug info (except HLS tracking which persists)
    const currentHlsChunks = state.debugInfo.hlsChunksTracked;
    const currentHlsManifests = state.debugInfo.hlsManifestsTracked;
    const currentHlsSize = state.debugInfo.totalHlsSize;
    
    state.debugInfo = {
      totalResources: resources.length,
      measuredResources: 0,
      crossOriginResources: 0,
      zeroSizeResources: 0,
      inlineContentSize: 0,
      measurementConfidence: 0,
      mediaElementsTracked: 0,
      mediaElementsWithActualSize: 0,
      totalMediaEstimatedSize: 0,
      hlsChunksTracked: currentHlsChunks,
      hlsManifestsTracked: currentHlsManifests,
      totalHlsSize: currentHlsSize
    };

    resources.forEach((resource: PerformanceResourceTiming) => {
      const sizeInfo = getResourceSize(resource);
      const isDeferred = isDeferredResource(resource.name, resource.initiatorType || 'other');
      
      // Track HLS resources (manifest and chunks)
      trackHlsResource(resource.name, sizeInfo.size);
      
      // Categorize resources as initial or deferred
      if (isDeferred) {
        // Deferred resources go to subload (they weren't needed for initial render)
        trackResourceInCategory(resource.name, sizeInfo.size, 'subload');
        state.sizes.subload += sizeInfo.size;
      } else {
        // Critical resources for initial load
        trackResourceInCategory(resource.name, sizeInfo.size, 'initial');
        state.sizes.initial += sizeInfo.size;
      }
      
      total += sizeInfo.size;
      
      // Update debug info
      if (sizeInfo.hasTimingData) {
        state.debugInfo.measuredResources++;
      }
      if (sizeInfo.isCrossOrigin) {
        state.debugInfo.crossOriginResources++;
      }
      if (sizeInfo.size === 0) {
        state.debugInfo.zeroSizeResources++;
      }
    });

    // Add document size (always initial)
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (nav) {
      const navSizeInfo = getResourceSize(nav);
      state.sizes.initial += navSizeInfo.size;
      total += navSizeInfo.size;
    }
    
    // Add inline content size estimation (always initial)
    const inlineSize = estimateInlineContentSize();
    state.sizes.initial += inlineSize;
    total += inlineSize;
    state.debugInfo.inlineContentSize = inlineSize;
    
    // Add media elements size (not already counted in Performance API)
    // This might be in subload if it's deferred media
    const mediaSizeNotInPerf = getMediaSizeNotInPerformanceAPI();
    state.sizes.subload += mediaSizeNotInPerf;
    total += mediaSizeNotInPerf;
    
    // Update media debug info
    updateMediaDebugInfo();
    
    // Calculate measurement confidence
    state.debugInfo.measurementConfidence = state.debugInfo.totalResources > 0 
      ? (state.debugInfo.measuredResources / state.debugInfo.totalResources) * 100
      : 0;

    // Total is the sum of all categories
    state.sizes.total = total;
      
    if (CONFIG.debugMode) {
      console.log('[Ad Size Tracker] Initial calculation:', {
        initial: formatBytes(state.sizes.initial),
        subload: formatBytes(state.sizes.subload),
        subsequent: formatBytes(state.sizes.subsequent),
        total: formatBytes(total),
        resources: state.debugInfo.totalResources,
        measured: state.debugInfo.measuredResources,
        confidence: `${state.debugInfo.measurementConfidence.toFixed(1)}%`,
        mediaElements: state.debugInfo.mediaElementsTracked,
        mediaWithActualSize: state.debugInfo.mediaElementsWithActualSize,
        totalMediaSize: formatBytes(state.debugInfo.totalMediaEstimatedSize),
        hlsChunks: state.debugInfo.hlsChunksTracked,
        hlsManifests: state.debugInfo.hlsManifestsTracked,
        totalHlsSize: formatBytes(state.debugInfo.totalHlsSize)
      });
    }
    }
    
    // Get media size that's not already counted in Performance API
    function getMediaSizeNotInPerformanceAPI(): number {
      let additionalSize = 0;
      
      state.mediaElements.forEach((mediaInfo, url) => {
        // Only add size if it's not already captured by Performance API
        const perfEntries = performance.getEntriesByName(url) as PerformanceResourceTiming[];
        let hasPerformanceData = false;
        
        if (perfEntries.length > 0) {
          const entry = perfEntries[perfEntries.length - 1];
          const sizeInfo = getResourceSize(entry);
          hasPerformanceData = sizeInfo.size > 0;
        }
        
        // If Performance API doesn't have size data, use our estimate
        if (!hasPerformanceData) {
          additionalSize += mediaInfo.estimatedSize;
        }
      });
      
      return additionalSize;
    }
  
  // Observe new resource loads with improved tracking
  function observeResources(): void {
    const observer = new PerformanceObserver((list: PerformanceObserverEntryList) => {
      list.getEntries().forEach((entry: PerformanceEntry) => {
        if (entry.entryType === 'resource') {
          const resourceEntry = entry as PerformanceResourceTiming;
          const sizeInfo = getResourceSize(resourceEntry);
          
          // Track HLS resources (manifest and chunks) regardless of timing
          trackHlsResource(resourceEntry.name, sizeInfo.size);
          
          // Only categorize if initial load is complete AND resource is new
          if (state.initialLoadComplete && 
              !state.initialResources.has(resourceEntry.name) && 
              !state.subloadResources.has(resourceEntry.name)) {
            
            const isDeferred = isDeferredResource(resourceEntry.name, resourceEntry.initiatorType || 'other');
            let category: 'subload' | 'subsequent';
            
            // Determine if this is subload or subsequent based on user interaction
            if (state.userHasInteracted) {
              // User has interacted - everything goes to subsequent
              category = 'subsequent';
              trackResourceInCategory(resourceEntry.name, sizeInfo.size, 'subsequent');
              state.sizes.subsequent += sizeInfo.size;
            } else {
              // No user interaction yet - categorize as subload (deferred) or subsequent
              // Deferred resources go to subload even after initial load completes
              if (isDeferred) {
                category = 'subload';
                trackResourceInCategory(resourceEntry.name, sizeInfo.size, 'subload');
                state.sizes.subload += sizeInfo.size;
              } else {
                // Non-deferred new resources after initial load but before interaction
                // are likely fetched by JS, count as subload
                category = 'subload';
                trackResourceInCategory(resourceEntry.name, sizeInfo.size, 'subload');
                state.sizes.subload += sizeInfo.size;
              }
            }
            
            state.sizes.total += sizeInfo.size;
            
            if (CONFIG.debugMode) {
              const isHls = isHlsManifest(resourceEntry.name) || isHlsChunk(resourceEntry.name);
              console.log(`[Ad Size Tracker] New resource (${category}):`, {
                name: resourceEntry.name.split('/').pop() || resourceEntry.name,
                size: formatBytes(sizeInfo.size),
                type: resourceEntry.initiatorType,
                crossOrigin: sizeInfo.isCrossOrigin,
                isHls: isHls,
                isDeferred: isDeferred,
                userInteracted: state.userHasInteracted
              });
            }
          }
          // If initial load not complete, this might be a late-arriving resource
          else if (!state.initialLoadComplete && 
                   !state.initialResources.has(resourceEntry.name) && 
                   !state.subloadResources.has(resourceEntry.name)) {
            // Categorize and add to appropriate bucket
            const isDeferred = isDeferredResource(resourceEntry.name, resourceEntry.initiatorType || 'other');
            if (isDeferred) {
              trackResourceInCategory(resourceEntry.name, sizeInfo.size, 'subload');
            } else {
              trackResourceInCategory(resourceEntry.name, sizeInfo.size, 'initial');
            }
          }
        }
      });
    });

    try {
      observer.observe({ entryTypes: ['resource'] });
    } catch (e) {
      console.warn('[Ad Size Tracker] PerformanceObserver not supported:', e);
    }
  }
  
    // Get resource size with improved accuracy and cross-origin handling
    function getResourceSize(entry: PerformanceResourceTiming | PerformanceNavigationTiming): { size: number; isCrossOrigin: boolean; hasTimingData: boolean } {
      const isCrossOrigin = !!(entry.name && !entry.name.startsWith(window.location.origin));
      const hasTimingData = entry.transferSize > 0 || entry.encodedBodySize > 0 || entry.decodedBodySize > 0;
      
      let size = 0;
      
      // Prefer transferSize (includes headers) for same-origin resources
      if (entry.transferSize > 0) {
        size = entry.transferSize;
      }
      // Fall back to encodedBodySize (compressed size)
      else if (entry.encodedBodySize > 0) {
        size = entry.encodedBodySize;
      }
      // Last resort: decodedBodySize (uncompressed size)
      else if (entry.decodedBodySize > 0) {
        size = entry.decodedBodySize;
      }
      // For cross-origin resources without timing data, estimate based on type
      else if (isCrossOrigin) {
        size = estimateCrossOriginResourceSize(entry);
      }
      
      return { size, isCrossOrigin, hasTimingData };
    }
    
    // Estimate size for cross-origin resources without timing data
    function estimateCrossOriginResourceSize(entry: PerformanceResourceTiming | PerformanceNavigationTiming): number {
      const type = (entry as PerformanceResourceTiming).initiatorType || 'other';
      const duration = entry.duration || 0;
      
      // Rough estimates based on resource type and load duration
      const estimates: { [key: string]: number } = {
        'script': Math.max(5000, duration * 100), // Assume ~100 bytes per ms for scripts
        'stylesheet': Math.max(2000, duration * 50),
        'img': Math.max(10000, duration * 200),
        'video': Math.max(100000, duration * 1000),
        'fetch': Math.max(1000, duration * 50),
        'other': Math.max(1000, duration * 25)
      };
      
      return estimates[type] || estimates.other;
    }
    
    // Estimate inline content size (scripts, styles, etc.)
    function estimateInlineContentSize(): number {
      let size = 0;
      
      try {
        // Inline scripts
        const inlineScripts = document.querySelectorAll('script:not([src])');
        inlineScripts.forEach((script: Element) => {
          size += (script.textContent || '').length * 2; // Rough UTF-16 estimate
        });
        
        // Inline styles
        const inlineStyles = document.querySelectorAll('style');
        inlineStyles.forEach((style: Element) => {
          size += (style.textContent || '').length * 2;
        });
        
        // Style attributes
        const elementsWithStyle = document.querySelectorAll('[style]');
        elementsWithStyle.forEach((element: Element) => {
          const styleAttr = element.getAttribute('style');
          if (styleAttr) {
            size += styleAttr.length * 2;
          }
        });
        
        // Data URLs in images
        const dataUrlImages = document.querySelectorAll('img[src^="data:"]');
        dataUrlImages.forEach((img: Element) => {
          const src = img.getAttribute('src');
          if (src) {
            // Rough estimate: data URL length * 0.75 (base64 overhead)
            size += src.length * 0.75;
          }
        });
        
      } catch (e) {
        if (CONFIG.debugMode) {
          console.warn('[Ad Size Tracker] Error estimating inline content:', e);
        }
      }
      
      return Math.round(size);
    }
    
    // Setup comprehensive media tracking
    function setupMediaTracking(): void {
      // Track existing media elements
      trackExistingMediaElements();
      
      // Setup mutation observer to track dynamically added media
      state.mediaObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              
              // Check if the added node is a media element
              if (element.tagName === 'IMG' || element.tagName === 'VIDEO' || element.tagName === 'AUDIO') {
                trackMediaElement(element as HTMLImageElement | HTMLVideoElement | HTMLAudioElement);
              }
              
              // Check for media elements within the added node
              const mediaElements = element.querySelectorAll('img, video, audio');
              mediaElements.forEach((mediaEl) => {
                trackMediaElement(mediaEl as HTMLImageElement | HTMLVideoElement | HTMLAudioElement);
              });
            }
          });
        });
      });
      
      state.mediaObserver.observe(document.body, {
        childList: true,
        subtree: true
      });
    }
    
    // Track existing media elements in the DOM
    function trackExistingMediaElements(): void {
      const mediaElements = document.querySelectorAll('img, video, audio');
      mediaElements.forEach((element) => {
        trackMediaElement(element as HTMLImageElement | HTMLVideoElement | HTMLAudioElement);
      });
    }
    
    // Track individual media element
    function trackMediaElement(element: HTMLImageElement | HTMLVideoElement | HTMLAudioElement): void {
      const url = getMediaElementUrl(element);
      if (!url || state.mediaElements.has(url)) return;
      
      const mediaInfo: MediaElementInfo = {
        element,
        url,
        estimatedSize: 0,
        loadTime: Date.now()
      };
      
      state.mediaElements.set(url, mediaInfo);
      
      // Set up load event listeners for accurate size measurement
      if (element.tagName === 'IMG') {
        const img = element as HTMLImageElement;
        if (img.complete) {
          measureImageSize(img, mediaInfo);
        } else {
          img.addEventListener('load', () => measureImageSize(img, mediaInfo));
          img.addEventListener('error', () => handleMediaError(url, 'Image load error'));
        }
      } else if (element.tagName === 'VIDEO') {
        const video = element as HTMLVideoElement;
        if (video.readyState >= 1) { // HAVE_METADATA
          measureVideoSize(video, mediaInfo);
        } else {
          video.addEventListener('loadedmetadata', () => measureVideoSize(video, mediaInfo));
          video.addEventListener('error', () => handleMediaError(url, 'Video load error'));
        }
      } else if (element.tagName === 'AUDIO') {
        const audio = element as HTMLAudioElement;
        if (audio.readyState >= 1) {
          measureAudioSize(audio, mediaInfo);
        } else {
          audio.addEventListener('loadedmetadata', () => measureAudioSize(audio, mediaInfo));
          audio.addEventListener('error', () => handleMediaError(url, 'Audio load error'));
        }
      }
    }
    
    // Get URL from media element
    function getMediaElementUrl(element: HTMLImageElement | HTMLVideoElement | HTMLAudioElement): string | null {
      if (element.tagName === 'IMG') {
        return (element as HTMLImageElement).src;
      } else if (element.tagName === 'VIDEO') {
        const video = element as HTMLVideoElement;
        return video.src || (video.currentSrc) || getVideoSourceUrl(video);
      } else if (element.tagName === 'AUDIO') {
        const audio = element as HTMLAudioElement;
        return audio.src || audio.currentSrc || getAudioSourceUrl(audio);
      }
      return null;
    }
    
    // Get video source URL from source elements
    function getVideoSourceUrl(video: HTMLVideoElement): string | null {
      const sources = video.querySelectorAll('source');
      return sources.length > 0 ? sources[0].src : null;
    }
    
    // Get audio source URL from source elements
    function getAudioSourceUrl(audio: HTMLAudioElement): string | null {
      const sources = audio.querySelectorAll('source');
      return sources.length > 0 ? sources[0].src : null;
    }
    
    // Measure image size using multiple methods
    function measureImageSize(img: HTMLImageElement, mediaInfo: MediaElementInfo): void {
      let estimatedSize = 0;
      
      try {
        // Method 1: Try to get actual file size from Performance API
        const perfEntries = performance.getEntriesByName(img.src) as PerformanceResourceTiming[];
        if (perfEntries.length > 0) {
          const entry = perfEntries[perfEntries.length - 1];
          const sizeInfo = getResourceSize(entry);
          if (sizeInfo.size > 0) {
            estimatedSize = sizeInfo.size;
            mediaInfo.actualSize = estimatedSize;
          }
        }
        
        // Method 2: Estimate based on dimensions and format
        if (estimatedSize === 0) {
          estimatedSize = estimateImageSizeFromDimensions(img);
        }
        
        // Method 3: Fallback estimation based on load time
        if (estimatedSize === 0 && mediaInfo.loadTime) {
          const loadDuration = Date.now() - mediaInfo.loadTime;
          estimatedSize = Math.max(10000, loadDuration * 100); // Rough estimate
        }
        
      } catch (e) {
        if (CONFIG.debugMode) {
          console.warn('[Ad Size Tracker] Error measuring image:', e);
        }
        estimatedSize = 50000; // Default fallback
      }
      
      mediaInfo.estimatedSize = estimatedSize;
      updateMediaDebugInfo();
      
      if (CONFIG.debugMode) {
        console.log('[Ad Size Tracker] Image measured:', {
          url: img.src.split('/').pop(),
          size: formatBytes(estimatedSize),
          dimensions: `${img.naturalWidth}x${img.naturalHeight}`,
          hasActualSize: !!mediaInfo.actualSize
        });
      }
    }
    
    // Estimate image size based on dimensions and format
    function estimateImageSizeFromDimensions(img: HTMLImageElement): number {
      const width = img.naturalWidth || img.width || 0;
      const height = img.naturalHeight || img.height || 0;
      
      if (width === 0 || height === 0) return 0;
      
      const pixels = width * height;
      const src = img.src.toLowerCase();
      
      // Estimate based on format and compression
      if (src.includes('.jpg') || src.includes('.jpeg')) {
        return Math.round(pixels * 0.5); // JPEG compression ~0.5 bytes per pixel
      } else if (src.includes('.png')) {
        return Math.round(pixels * 1.5); // PNG less compression ~1.5 bytes per pixel
      } else if (src.includes('.webp')) {
        return Math.round(pixels * 0.3); // WebP better compression ~0.3 bytes per pixel
      } else if (src.includes('.gif')) {
        return Math.round(pixels * 1.0); // GIF ~1 byte per pixel
      } else if (src.startsWith('data:')) {
        // Data URL - calculate from base64 length
        return Math.round(src.length * 0.75);
      }
      
      // Default estimate
      return Math.round(pixels * 0.8);
    }
    
    // Measure video size
    function measureVideoSize(video: HTMLVideoElement, mediaInfo: MediaElementInfo): void {
      let estimatedSize = 0;
      
      try {
        // Method 1: Performance API
        const url = getMediaElementUrl(video);
        if (url) {
          const perfEntries = performance.getEntriesByName(url) as PerformanceResourceTiming[];
          if (perfEntries.length > 0) {
            const entry = perfEntries[perfEntries.length - 1];
            const sizeInfo = getResourceSize(entry);
            if (sizeInfo.size > 0) {
              estimatedSize = sizeInfo.size;
              mediaInfo.actualSize = estimatedSize;
            }
          }
        }
        
        // Method 2: Estimate based on video properties
        if (estimatedSize === 0) {
          estimatedSize = estimateVideoSize(video);
        }
        
      } catch (e) {
        if (CONFIG.debugMode) {
          console.warn('[Ad Size Tracker] Error measuring video:', e);
        }
        estimatedSize = 1000000; // 1MB default
      }
      
      mediaInfo.estimatedSize = estimatedSize;
      updateMediaDebugInfo();
      
      if (CONFIG.debugMode) {
        console.log('[Ad Size Tracker] Video measured:', {
          url: (getMediaElementUrl(video) || '').split('/').pop(),
          size: formatBytes(estimatedSize),
          dimensions: `${video.videoWidth}x${video.videoHeight}`,
          duration: video.duration,
          hasActualSize: !!mediaInfo.actualSize
        });
      }
    }
    
    // Estimate video size based on properties
    function estimateVideoSize(video: HTMLVideoElement): number {
      const width = video.videoWidth || 640;
      const height = video.videoHeight || 480;
      const duration = video.duration || 10; // Default 10 seconds
      
      // Rough estimation: resolution * duration * compression factor
      const pixels = width * height;
      const bytesPerPixelPerSecond = 0.1; // Rough estimate for compressed video
      
      return Math.round(pixels * duration * bytesPerPixelPerSecond);
    }
    
    // Measure audio size
    function measureAudioSize(audio: HTMLAudioElement, mediaInfo: MediaElementInfo): void {
      let estimatedSize = 0;
      
      try {
        // Method 1: Performance API
        const url = getMediaElementUrl(audio);
        if (url) {
          const perfEntries = performance.getEntriesByName(url) as PerformanceResourceTiming[];
          if (perfEntries.length > 0) {
            const entry = perfEntries[perfEntries.length - 1];
            const sizeInfo = getResourceSize(entry);
            if (sizeInfo.size > 0) {
              estimatedSize = sizeInfo.size;
              mediaInfo.actualSize = estimatedSize;
            }
          }
        }
        
        // Method 2: Estimate based on duration
        if (estimatedSize === 0) {
          const duration = audio.duration || 30; // Default 30 seconds
          estimatedSize = Math.round(duration * 16000); // ~16KB per second for compressed audio
        }
        
      } catch (e) {
        if (CONFIG.debugMode) {
          console.warn('[Ad Size Tracker] Error measuring audio:', e);
        }
        estimatedSize = 500000; // 500KB default
      }
      
      mediaInfo.estimatedSize = estimatedSize;
      updateMediaDebugInfo();
      
      if (CONFIG.debugMode) {
        console.log('[Ad Size Tracker] Audio measured:', {
          url: (getMediaElementUrl(audio) || '').split('/').pop(),
          size: formatBytes(estimatedSize),
          duration: audio.duration,
          hasActualSize: !!mediaInfo.actualSize
        });
      }
    }
    
    // Handle media loading errors
    function handleMediaError(url: string, error: string): void {
      if (CONFIG.debugMode) {
        console.warn(`[Ad Size Tracker] ${error}:`, url.split('/').pop());
      }
      
      // Remove from tracking if it failed to load
      state.mediaElements.delete(url);
      updateMediaDebugInfo();
    }
    
    // Update media-related debug information
    function updateMediaDebugInfo(): void {
      state.debugInfo.mediaElementsTracked = state.mediaElements.size;
      state.debugInfo.mediaElementsWithActualSize = Array.from(state.mediaElements.values())
        .filter(info => info.actualSize !== undefined).length;
      state.debugInfo.totalMediaEstimatedSize = Array.from(state.mediaElements.values())
        .reduce((total, info) => total + info.estimatedSize, 0);
    }
    
    // Get total media size for inclusion in overall calculations
    function getTotalMediaSize(): number {
      return Array.from(state.mediaElements.values())
        .reduce((total, info) => total + info.estimatedSize, 0);
    }
    
    // Check if measurement should be retried
    function shouldRetryMeasurement(): boolean {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const zeroSizeCount = resources.filter(r => {
        const sizeInfo = getResourceSize(r);
        return sizeInfo.size === 0 && !sizeInfo.isCrossOrigin;
      }).length;
      
      // Retry if more than 50% of same-origin resources have zero size
      const sameOriginResources = resources.filter(r => !r.name || r.name.startsWith(window.location.origin));
      const retryThreshold = sameOriginResources.length * 0.5;
      
      return zeroSizeCount > retryThreshold && sameOriginResources.length > 2;
    }
  
    // Format bytes for readability
    function formatBytes(bytes: number): string {
      if (bytes === 0) return '0 B';
      const k: number = 1024;
      const sizes: string[] = ['B', 'KB', 'MB', 'GB'];
      const i: number = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
  
    // Get breakdown by resource type with improved accuracy
    function getBreakdown(): ResourceBreakdown {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const breakdown: ResourceBreakdown = {
        script: 0,
        stylesheet: 0,
        img: 0,
        video: 0,
        fetch: 0,
        other: 0
      };

      resources.forEach((resource: PerformanceResourceTiming) => {
        const sizeInfo = getResourceSize(resource);
        const type: string = resource.initiatorType || 'other';
        
        if (breakdown.hasOwnProperty(type)) {
          (breakdown as any)[type] += sizeInfo.size;
        } else {
          breakdown.other += sizeInfo.size;
        }
      });
      
      // Add inline content to appropriate categories
      breakdown.script += Math.round(state.debugInfo.inlineContentSize * 0.6); // Assume 60% is scripts
      breakdown.stylesheet += Math.round(state.debugInfo.inlineContentSize * 0.4); // Assume 40% is styles
  
      return breakdown;
    }
  
    // Send report to parent window
    function sendReport(): void {
    if (window.self === window.top) {
      // Not in an iframe, log to console with enhanced debug info
      const report = {
        adId: state.adId,
        initial: formatBytes(state.sizes.initial),
        subload: formatBytes(state.sizes.subload),
        subsequent: formatBytes(state.sizes.subsequent),
        total: formatBytes(state.sizes.total),
        userInteracted: state.userHasInteracted,
        confidence: `${state.debugInfo.measurementConfidence.toFixed(1)}%`,
        resources: {
          total: state.debugInfo.totalResources,
          measured: state.debugInfo.measuredResources,
          crossOrigin: state.debugInfo.crossOriginResources,
          zeroSize: state.debugInfo.zeroSizeResources
        },
        inlineContent: formatBytes(state.debugInfo.inlineContentSize),
        mediaElements: {
          tracked: state.debugInfo.mediaElementsTracked,
          withActualSize: state.debugInfo.mediaElementsWithActualSize,
          totalEstimatedSize: formatBytes(state.debugInfo.totalMediaEstimatedSize)
        },
        hls: {
          chunks: state.debugInfo.hlsChunksTracked,
          manifests: state.debugInfo.hlsManifestsTracked,
          totalSize: formatBytes(state.debugInfo.totalHlsSize)
        }
      };
      
      console.log('[Ad Size Tracker]', report);
      
      if (CONFIG.debugMode) {
        console.log('[Ad Size Tracker] Detailed breakdown:', getBreakdown());
        console.log('[Ad Size Tracker] Initial resources:', Array.from(state.initialResources.entries()).map(([name, size]) => ({
          name: name.split('/').pop() || name,
          size: formatBytes(size)
        })));
        console.log('[Ad Size Tracker] Subload resources:', Array.from(state.subloadResources.entries()).map(([name, size]) => ({
          name: name.split('/').pop() || name,
          size: formatBytes(size)
        })));
        if (state.hlsChunks.size > 0) {
          console.log('[Ad Size Tracker] HLS chunks:', Array.from(state.hlsChunks.entries()).map(([url, size]) => ({
            url: url.split('/').pop() || url,
            size: formatBytes(size)
          })));
        }
      }
      return;
    }
  
    const report: AdSizeReport = {
      type: 'ad-size-metrics',
      adId: state.adId,
      timestamp: Date.now(),
      sizes: {
        initial: state.sizes.initial,
        subload: state.sizes.subload,
        subsequent: state.sizes.subsequent,
        total: state.sizes.total
      },
      formatted: {
        initial: formatBytes(state.sizes.initial),
        subload: formatBytes(state.sizes.subload),
        subsequent: formatBytes(state.sizes.subsequent),
        total: formatBytes(state.sizes.total)
      },
      breakdown: getBreakdown(),
      resourceCounts: {
        initial: state.initialResources.size,
        total: performance.getEntriesByType('resource').length
      },
      debugInfo: {
        ...state.debugInfo,
        mediaElementsTracked: state.mediaElements.size,
        mediaElementsWithActualSize: Array.from(state.mediaElements.values()).filter(info => info.actualSize !== undefined).length,
        totalMediaEstimatedSize: Array.from(state.mediaElements.values()).reduce((total, info) => total + info.estimatedSize, 0)
      }
    };
  
      try {
        window.parent.postMessage(report, CONFIG.parentOrigin);
        state.lastReportedTotal = state.sizes.total;
        
        if (CONFIG.debugMode) {
          console.log('[Ad Size Tracker] Report sent:', {
            total: formatBytes(state.sizes.total),
            confidence: `${state.debugInfo.measurementConfidence.toFixed(1)}%`
          });
        }
      } catch (e) {
        console.error('[Ad Size Tracker] Failed to send report:', e);
      }
    }
  
    // Expose enhanced API for manual reporting and debugging
    window.adSizeTracker = {
      getReport(): {
        adId: string | null;
        sizes: SizeData;
        formatted: FormattedSizes;
        debugInfo: DebugInfo;
      } {
        return {
          adId: state.adId,
          sizes: state.sizes,
          formatted: {
            initial: formatBytes(state.sizes.initial),
            subload: formatBytes(state.sizes.subload),
            subsequent: formatBytes(state.sizes.subsequent),
            total: formatBytes(state.sizes.total)
          },
          debugInfo: state.debugInfo
        };
      },
      sendReport: sendReport,
      enableDebug: () => {
        CONFIG.debugMode = true;
        console.log('[Ad Size Tracker] Debug mode enabled');
      },
      getResourceList: () => {
        return Array.from(state.initialResources.entries()).map(([name, size]) => ({
          name,
          size,
          formatted: formatBytes(size)
        }));
      },
        recalculate: () => {
          if (CONFIG.debugMode) {
            console.log('[Ad Size Tracker] Recalculating sizes...');
          }
          // Re-track media elements
          trackExistingMediaElements();
          calculateInitialSize();
          sendReport();
        },
        getMediaElements: () => {
          return Array.from(state.mediaElements.entries()).map(([url, info]) => ({
            url: url.split('/').pop() || url,
            type: info.element.tagName.toLowerCase(),
            estimatedSize: info.estimatedSize,
            actualSize: info.actualSize,
            formatted: {
              estimated: formatBytes(info.estimatedSize),
              actual: info.actualSize ? formatBytes(info.actualSize) : 'N/A'
            },
            hasActualSize: !!info.actualSize
          }));
        },
        getHlsChunks: () => {
          return {
            chunks: Array.from(state.hlsChunks.entries()).map(([url, size]) => ({
              url: url.split('/').pop() || url,
              fullUrl: url,
              size: size,
              formatted: formatBytes(size)
            })),
            manifests: Array.from(state.hlsManifests).map(url => ({
              url: url.split('/').pop() || url,
              fullUrl: url
            })),
            totalChunks: state.hlsChunks.size,
            totalManifests: state.hlsManifests.size,
            totalSize: state.debugInfo.totalHlsSize,
            formattedTotalSize: formatBytes(state.debugInfo.totalHlsSize)
          };
        },
        refreshHlsSizes: async () => {
          if (CONFIG.debugMode) {
            console.log('[Ad Size Tracker] Refreshing HLS chunk sizes from headers...');
          }
          
          const refreshPromises = Array.from(state.hlsChunks.entries()).map(async ([url, currentSize]) => {
            // Only refresh if size seems small (likely estimated)
            if (currentSize < 100000) {
              try {
                const actualSize = await getActualSizeFromHeader(url);
                if (actualSize && actualSize > currentSize) {
                  state.hlsChunks.set(url, actualSize);
                  
                  // Update the resource size in the appropriate category
                  updateResourceSize(url, actualSize);
                  
                  if (CONFIG.debugMode) {
                    console.log('[Ad Size Tracker] Refreshed HLS chunk size:', {
                      url: url.split('/').pop(),
                      oldSize: formatBytes(currentSize),
                      newSize: formatBytes(actualSize)
                    });
                  }
                  return { url, oldSize: currentSize, newSize: actualSize };
                }
              } catch (e) {
                if (CONFIG.debugMode) {
                  console.log('[Ad Size Tracker] Failed to refresh size for:', url.split('/').pop(), e);
                }
              }
            }
            return null;
          });
          
          const results = await Promise.all(refreshPromises);
          const updatedChunks = results.filter(result => result !== null);
          
          // Recalculate totals
          state.debugInfo.totalHlsSize = Array.from(state.hlsChunks.values()).reduce((sum, size) => sum + size, 0);
          
          if (CONFIG.debugMode) {
            console.log('[Ad Size Tracker] HLS size refresh complete:', {
              updatedChunks: updatedChunks.length,
              totalSize: formatBytes(state.debugInfo.totalHlsSize)
            });
          }
          
          return {
            updatedChunks: updatedChunks.length,
            totalSize: state.debugInfo.totalHlsSize,
            formattedTotalSize: formatBytes(state.debugInfo.totalHlsSize)
          };
        }
    };
  
    // Cleanup function
    function cleanup(): void {
      if (state.mediaObserver) {
        state.mediaObserver.disconnect();
        state.mediaObserver = null;
      }
    }
    
    // Handle page unload
    window.addEventListener('beforeunload', cleanup);
  
    if(sizeTrackingParam) {
      init();
    }    
  
  })();