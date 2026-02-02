import closeIcon from '../../../assets/icons/close.svg';
import { Creation } from '../../types';
import './styles.css';

export interface DrawerConfig {
  height?: string; // np. '50%', '400px', 'auto'
  maxHeight?: string;
  showHandle?: boolean;
  showCloseButton?: boolean;
  className?: string;
}

export class Drawer {
  private drawer: HTMLElement | null = null;
  private overlay: HTMLElement | null = null;
  private closeButton: HTMLElement | null = null;
  private container: HTMLElement;
  private isOpen: boolean = false;
  private onCloseCallback?: () => void;
  private config: DrawerConfig;
  private creation: Creation;
  
  constructor(container: HTMLElement, config: DrawerConfig = {}, creation: Creation) {
    this.container = container;
    this.creation = creation;
    this.config = {
      height: '50%',
      showHandle: true,
      showCloseButton: true,
      ...config
    };
  }

  public render(): void {
    // Usuń istniejący drawer jeśli istnieje
    this.remove();

    // Stwórz overlay
    this.createOverlay();

    // Stwórz drawer
    this.createDrawer();

    // Stwórz przycisk close jeśli włączony
    if (this.config.showCloseButton) {
      this.createCloseButton();
    }

    // Dodaj elementy do kontenera
    if (this.overlay && this.drawer) {
      this.container.appendChild(this.overlay);
      this.container.appendChild(this.drawer);

      if (this.closeButton) {
        this.drawer.appendChild(this.closeButton);
      }
    }

    // Dodaj event listenery
    this.addEventListeners();
  }

  private createOverlay(): void {
    this.overlay = document.createElement('div');
    this.overlay.className = 'drawer-overlay';
  }

  private createDrawer(): void {
    this.drawer = document.createElement('div');
    this.drawer.className = 'drawer';

    // Dodaj dodatkową klasę jeśli podana
    if (this.config.className) {
      this.drawer.classList.add(this.config.className);
    }

    // Ustaw wysokość
    if (this.config.height) {
      this.drawer.style.height = this.config.height;
    }

    if (this.config.maxHeight) {
      this.drawer.style.maxHeight = this.config.maxHeight;
    }

    // Dodaj uchwyt na górze drawera jeśli włączony
    if (this.config.showHandle) {
      const handle = document.createElement('div');
      handle.className = 'drawer-handle';
      this.drawer.appendChild(handle);
    }
  }

  private createCloseButton(): void {
    this.closeButton = document.createElement('button');
    this.closeButton.className = 'drawer-close-button';
    this.closeButton.textContent = this.creation.texts.close || 'Close';

    // Dodaj ikonę close
    const icon = document.createElement('img');
    icon.src = closeIcon;
    icon.alt = 'Close';
    icon.className = 'drawer-close-icon';

    this.closeButton.appendChild(icon);
  }

  private addEventListeners(): void {
    // Zamknij drawer po kliknięciu w overlay
    if (this.overlay) {
      this.overlay.addEventListener('click', () => this.close());
    }

    // Zamknij drawer po kliknięciu w przycisk close
    if (this.closeButton) {
      this.closeButton.addEventListener('click', () => this.close());
    }

    // Zamknij drawer po naciśnięciu ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  public open(): void {
    if (!this.drawer || !this.overlay) {
      this.render();
    }

    this.isOpen = true;

    // Zapobiegnij scrollowaniu w tle
    document.body.style.overflow = 'hidden';

    // Użyj requestAnimationFrame aby przeglądarka mogła wyrenderować początkowy stan
    requestAnimationFrame(() => {
      if (this.overlay) {
        this.overlay.classList.add('drawer-overlay-visible');
      }

      if (this.drawer) {
        this.drawer.classList.add('drawer-open');
      }
    });
  }

  public close(): void {
    this.isOpen = false;

    if (this.overlay) {
      this.overlay.classList.remove('drawer-overlay-visible');
    }

    if (this.drawer) {
      this.drawer.classList.remove('drawer-open');
    }

    // Przywróć scrollowanie
    document.body.style.overflow = '';

    // Wywołaj callback jeśli istnieje
    if (this.onCloseCallback) {
      this.onCloseCallback();
    }
  }

  public remove(): void {
    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
      this.overlay = null;
    }

    if (this.drawer && this.drawer.parentNode) {
      this.drawer.parentNode.removeChild(this.drawer);
      this.drawer = null;
    }

    this.closeButton = null;
    this.isOpen = false;

    // Przywróć scrollowanie
    document.body.style.overflow = '';
  }

  public onClose(callback: () => void): void {
    this.onCloseCallback = callback;
  }

  public isVisible(): boolean {
    return this.isOpen;
  }

  public setContent(content: HTMLElement | string): void {
    if (!this.drawer) return;

    // Usuń istniejącą zawartość (oprócz handle i przycisku close)
    const existingContent = this.drawer.querySelector('.drawer-content');
    if (existingContent) {
      existingContent.remove();
    }

    // Stwórz kontener na zawartość
    const contentContainer = document.createElement('div');
    contentContainer.className = 'drawer-content';

    if (typeof content === 'string') {
      contentContainer.innerHTML = content;
    } else {
      contentContainer.appendChild(content);
    }

    // Znajdź odpowiednie miejsce do wstawienia zawartości
    const handle = this.drawer.querySelector('.drawer-handle');
    const closeButton = this.drawer.querySelector('.drawer-close-button');

    if (closeButton) {
      this.drawer.insertBefore(contentContainer, closeButton);
    } else if (handle) {
      handle.after(contentContainer);
    } else {
      this.drawer.appendChild(contentContainer);
    }
  }

  public setHeight(height: string): void {
    if (this.drawer) {
      this.drawer.style.height = height;
    }
    this.config.height = height;
  }

  public getDrawerElement(): HTMLElement | null {
    return this.drawer;
  }
}
