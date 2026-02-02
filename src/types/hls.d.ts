declare namespace HlsNamespace {
  interface Config {
    enableWorker?: boolean;
    lowLatencyMode?: boolean;
    [key: string]: any;
  }

  enum Events {
    MANIFEST_PARSED = 'manifestParsed',
    ERROR = 'error'
  }
}

interface Hls {
  loadSource(url: string): void;
  attachMedia(media: HTMLMediaElement): void;
  on(event: HlsNamespace.Events | string, callback: (...args: any[]) => void): void;
}

interface HlsConstructor {
  new(config?: HlsNamespace.Config): Hls;
  isSupported(): boolean;
  Events: typeof HlsNamespace.Events;
}

declare const Hls: HlsConstructor;
