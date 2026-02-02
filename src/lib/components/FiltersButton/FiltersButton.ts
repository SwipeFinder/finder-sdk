import { Creation, StateManager, Category, FilterChangeCallback } from '../../types';
import { Drawer, DrawerConfig } from '../Drawer/Drawer';
import './styles.css';

export class FiltersButton {
  private button: HTMLElement | null = null;
  private creation: Creation;
  private container: HTMLElement;
  private stateManager: StateManager;
  private drawer: Drawer;
  private categories: Category[] = [];
  private selectedCategories: Set<string> = new Set();
  private onFilterChange?: FilterChangeCallback; // Callback do powiadamiania o zmianach

  constructor(creation: Creation, container: HTMLElement, stateManager: StateManager, categories: Category[] = []) {
    this.creation = creation;
    this.container = container;
    this.stateManager = stateManager;
    this.categories = categories;

    // Konfiguracja dla filters drawer
    const config: DrawerConfig = {
      height: 'auto',
      maxHeight: '70%',
      className: 'drawer-filters',
      showHandle: true,
      showCloseButton: true
    };

    this.drawer = new Drawer(container, config, creation);

    // Inicjalizuj wybrane kategorie ze stanu aplikacji
    const currentState = this.stateManager.getState();
    this.selectedCategories = new Set(currentState.selectedCategories);
  }

  public render(): void {
    // Usuń istniejący przycisk jeśli istnieje
    this.remove();

    // Sprawdź czy przycisk ma być wyświetlony
    if (!this.creation.enableFilters) {
      return;
    }

    // Stwórz element przycisku
    this.button = document.createElement('button');
    this.button.className = 'filters-button';

    // Ustaw zawartość przycisku (tekst)
    this.addText();

    // Ustaw style przycisku
    this.setButtonStyles();

    // Pozycjonuj przycisk
    this.positionButton();

    // Ustaw stronę przycisku
    this.setSide();

    // Dodaj przycisk do kontenera
    this.container.appendChild(this.button);

    // Dodaj obsługę kliknięcia
    this.setupClickHandler();
  }

  private addText(): void {
    if (!this.button) return;

    // Używamy tekstu "Filters"
    this.button.textContent = this.creation.texts.filters || 'Filters';
  }

  private setButtonStyles(): void {
    if (!this.button) return;

    // Ustaw kolor tła jeśli jest zdefiniowany
    if (this.creation.filtersButtonColor) {
      this.button.style.backgroundColor = this.creation.filtersButtonColor;
    }
  }

  private positionButton(): void {
    if (!this.button) return;

    // Używamy CSS custom property dla pozycji
    if (this.creation.filtersButtonPosition !== undefined) {
      this.button.style.setProperty('--filters-bottom', `${this.creation.filtersButtonPosition}px`);
    }
  }

  private setSide(): void {
    if (!this.button) return;

    // Ustaw stronę - jeśli nie ma zdefiniowanej strony, użyj domyślnej 'left'
    const buttonSide = this.creation.filtersButtonSide || 'left';
    this.button.classList.add(`filters-${buttonSide}`);
  }

  private setupClickHandler(): void {
    if (!this.button) return;

    this.button.addEventListener('click', () => {
      console.log('Przycisk filtrów został kliknięty');
      this.openFiltersDrawer();
    });
  }

  private openFiltersDrawer(): void {
    // Renderuj drawer
    this.drawer.render();

    // Ustaw zawartość drawera z kategoriami
    const filtersContent = this.createFiltersContent();
    this.drawer.setContent(filtersContent);

    // Otwórz drawer
    this.drawer.open();
  }

  private createFiltersContent(): HTMLElement {
    const container = document.createElement('div');
    container.className = 'filters-content';

    // Tytuł sekcji
    const title = document.createElement('h3');
    title.className = 'filters-title';
    title.textContent = this.creation.texts.categories || 'Categories';
    container.appendChild(title);

    // Kontener na kategorie-pills
    const categoriesContainer = document.createElement('div');
    categoriesContainer.className = 'filters-categories';

    // Jeśli nie ma kategorii, wyświetl komunikat
    if (this.categories.length === 0) {
      const noCategories = document.createElement('div');
      noCategories.className = 'filters-no-categories';
      noCategories.textContent = 'No categories available';
      categoriesContainer.appendChild(noCategories);
    } else {
      // Dodaj opcję "Wszystkie" na początku
      const allPill = this.createCategoryPill('all', 'All');
      categoriesContainer.appendChild(allPill);

      // Dodaj kategorie jako pills
      this.categories.forEach(category => {
        const pill = this.createCategoryPill(category._id, category.name);
        categoriesContainer.appendChild(pill);
      });
    }

    container.appendChild(categoriesContainer);

    return container;
  }

  private createCategoryPill(id: string, name: string): HTMLElement {
    const pill = document.createElement('div');
    pill.className = 'filters-pill';
    pill.dataset.categoryId = id;
    pill.textContent = name;

    // Ustaw stan aktywny dla "Wszystkie" jeśli nie ma wybranych kategorii
    if (id === 'all' && this.selectedCategories.size === 0) {
      pill.classList.add('active');
    } else if (this.selectedCategories.has(id)) {
      pill.classList.add('active');
    }

    // Obsługa kliknięcia
    pill.addEventListener('click', () => {
      this.toggleCategorySelection(id, pill);
    });

    return pill;
  }

  private toggleCategorySelection(categoryId: string, pillElement: HTMLElement): void {
    if (categoryId === 'all') {
      // Kliknięcie w "Wszystkie" - wyczyść wszystkie wybrane kategorie
      this.selectedCategories.clear();
      this.updatePillsVisualState();
      pillElement.classList.add('active');
    } else {
      // Kliknięcie w konkretną kategorię
      const allPill = pillElement.parentElement?.querySelector('[data-category-id="all"]');

      if (this.selectedCategories.has(categoryId)) {
        // Usuń kategorię z wybranych
        this.selectedCategories.delete(categoryId);
        pillElement.classList.remove('active');

        // Jeśli nie ma żadnych wybranych kategorii, aktywuj "Wszystkie"
        if (this.selectedCategories.size === 0 && allPill) {
          allPill.classList.add('active');
        }
      } else {
        // Dodaj kategorię do wybranych
        this.selectedCategories.add(categoryId);
        pillElement.classList.add('active');

        // Usuń aktywny stan z "Wszystkie"
        if (allPill) {
          allPill.classList.remove('active');
        }
      }
    }

    // Tutaj można dodać logikę filtrowania kart
    this.applyFilters();
  }

  private updatePillsVisualState(): void {
    const pillsContainer = this.drawer.getDrawerElement()?.querySelector('.filters-categories');
    if (!pillsContainer) return;

    const pills = pillsContainer.querySelectorAll('.filters-pill');
    pills.forEach(pill => {
      const pillElement = pill as HTMLElement;
      const categoryId = pillElement.dataset.categoryId;

      if (categoryId !== 'all') {
        pillElement.classList.remove('active');
      }
    });
  }

  private applyFilters(): void {
    const selectedCategoriesArray = Array.from(this.selectedCategories);
    console.log('Selected categories:', selectedCategoriesArray);

    // Aktualizuj stan aplikacji z wybranymi kategoriami
    this.stateManager.updateState({
      selectedCategories: selectedCategoriesArray
    });

    // Wywołaj callback, jeśli jest zdefiniowany
    if (this.onFilterChange) {
      this.onFilterChange(selectedCategoriesArray);
    }
  }

  // Metoda do aktualizacji kategorii z zewnątrz
  public updateCategories(categories: Category[]): void {
    this.categories = categories;
  }

  // Metoda do uzyskania wybranych kategorii
  public getSelectedCategories(): string[] {
    return Array.from(this.selectedCategories);
  }

  // Metoda do ustawienia wybranych kategorii z zewnątrz
  public setSelectedCategories(categoryIds: string[]): void {
    this.selectedCategories = new Set(categoryIds);
  }

  // Metoda do ustawienia callback'u zmiany filtrów
  public setFilterChangeCallback(callback: FilterChangeCallback): void {
    this.onFilterChange = callback;
  }

  private handleFiltersClick(): void {
    // Zastąpione przez openFiltersDrawer()
    this.openFiltersDrawer();
  }

  public updateColor(color: string): void {
    this.creation.filtersButtonColor = color;
    if (this.button) {
      this.button.style.backgroundColor = color;
    }
  }

  public updatePosition(position: number): void {
    this.creation.filtersButtonPosition = position;
    if (this.button) {
      this.button.style.setProperty('--filters-bottom', `${position}px`);
    }
  }

  public updateSide(side: 'left' | 'middle' | 'right'): void {
    this.creation.filtersButtonSide = side;
    if (this.button) {
      // Usuń wszystkie istniejące klasy pozycji
      this.button.classList.remove('filters-left', 'filters-middle', 'filters-right');
      // Dodaj nową klasę pozycji
      this.button.classList.add(`filters-${side}`);
    }
  }

  public remove(): void {
    if (this.button && this.button.parentNode) {
      this.button.parentNode.removeChild(this.button);
      this.button = null;
    }
  }
}
