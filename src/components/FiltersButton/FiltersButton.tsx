import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Category, FilterChangeCallback } from '../../lib/types';
import { Drawer } from '../Drawer/Drawer';
import './FiltersButton.css';

export interface FiltersButtonProps {
  /** Whether filters are enabled */
  enabled?: boolean;
  /** Button side position */
  buttonSide?: 'left' | 'middle' | 'right';
  /** Button text */
  buttonText?: string;
  /** Categories title text */
  categoriesTitle?: string;
  /** Button background color */
  buttonColor?: string;
  /** Button position from bottom in pixels */
  buttonPosition?: number;
  /** Close button text for drawer */
  closeButtonText?: string;
  /** Available categories */
  categories?: Category[];
  /** Currently selected category IDs */
  selectedCategories?: string[];
  /** Callback when filter selection changes */
  onFilterChange?: FilterChangeCallback;
  /** Additional CSS class name */
  className?: string;
}

export const FiltersButton: React.FC<FiltersButtonProps> = ({
  enabled = true,
  buttonSide = 'left',
  buttonText = 'Filters',
  categoriesTitle = 'Categories',
  buttonColor = '#007bff',
  buttonPosition = 100,
  closeButtonText = 'Close',
  categories = [],
  selectedCategories: externalSelectedCategories = [],
  onFilterChange,
  className = '',
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    new Set(externalSelectedCategories)
  );
  const prevExternalCategoriesRef = useRef<string>('');

  // Create a stable string representation for comparison
  const externalCategoriesKey = useMemo(
    () => JSON.stringify([...externalSelectedCategories].sort()),
    [externalSelectedCategories]
  );

  // Sync with external selectedCategories prop
  useEffect(() => {
    // Only update if the actual values changed, not just the reference
    if (prevExternalCategoriesRef.current !== externalCategoriesKey) {
      setSelectedCategories(new Set(externalSelectedCategories));
      prevExternalCategoriesRef.current = externalCategoriesKey;
    }
  }, [externalCategoriesKey, externalSelectedCategories]);

  // Don't render if filters are disabled
  if (!enabled) {
    return null;
  }

  const handleButtonClick = () => {
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  const toggleCategorySelection = (categoryId: string) => {
    const newSelected = new Set(selectedCategories);

    if (categoryId === 'all') {
      // Clicking "All" - clear all selected categories
      newSelected.clear();
    } else {
      // Clicking a specific category
      if (newSelected.has(categoryId)) {
        // Remove category from selected
        newSelected.delete(categoryId);
      } else {
        // Add category to selected
        newSelected.add(categoryId);
      }
    }

    setSelectedCategories(newSelected);
    applyFilters(Array.from(newSelected));
  };

  const applyFilters = (selectedCategoriesArray: string[]) => {
    if (onFilterChange) {
      onFilterChange(selectedCategoriesArray);
    }
  };

  const buttonStyle: React.CSSProperties = {
    backgroundColor: buttonColor,
    bottom: `${buttonPosition}px`,
  };

  const buttonClasses = `filters-button filters-${buttonSide} ${className}`.trim();

  const FiltersContent = () => (
    <div className="filters-content">
      <h3 className="filters-title">{categoriesTitle}</h3>
      <div className="filters-categories">
        {categories.length === 0 ? (
          <div className="filters-no-categories">No categories available</div>
        ) : (
          <>
            <div
              className={`filters-pill ${selectedCategories.size === 0 ? 'active' : ''}`}
              onClick={() => toggleCategorySelection('all')}
            >
              All
            </div>
            {categories.map((category) => (
              <div
                key={category._id}
                className={`filters-pill ${selectedCategories.has(category._id) ? 'active' : ''}`}
                onClick={() => toggleCategorySelection(category._id)}
              >
                {category.name}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <button
        className={buttonClasses}
        style={buttonStyle}
        onClick={handleButtonClick}
        aria-label="Open filters"
      >
        {buttonText}
      </button>
      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
        height="auto"
        maxHeight="70%"
        className="drawer-filters"
        showHandle={true}
        showCloseButton={true}
        closeButtonText={closeButtonText}
      >
        <FiltersContent />
      </Drawer>
    </>
  );
};
