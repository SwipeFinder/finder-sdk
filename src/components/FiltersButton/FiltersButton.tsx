import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Creation, Category, FilterChangeCallback } from '../../lib/types';
import { Drawer } from '../Drawer/Drawer';
import './FiltersButton.css';

export interface FiltersButtonProps {
  creation: Creation;
  categories?: Category[];
  selectedCategories?: string[];
  onFilterChange?: FilterChangeCallback;
  className?: string;
}

export const FiltersButton: React.FC<FiltersButtonProps> = ({
  creation,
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
  if (!creation.enableFilters) {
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

  const buttonSide = creation.filtersButtonSide || 'left';
  const buttonText = creation.texts?.filters || 'Filters';
  const categoriesTitle = creation.texts?.categories || 'Categories';

  const buttonStyle: React.CSSProperties = {
    backgroundColor: creation.filtersButtonColor || '#007bff',
    bottom: `${creation.filtersButtonPosition ?? 100}px`,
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
        creation={creation}
      >
        <FiltersContent />
      </Drawer>
    </>
  );
};
