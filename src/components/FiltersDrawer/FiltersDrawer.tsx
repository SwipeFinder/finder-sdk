import React, { useState } from 'react';
import { Category, FilterChangeCallback } from '../../lib/types';
import { Drawer } from '../Drawer/Drawer';

export interface FiltersDrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback when drawer should be closed */
  onClose: () => void;
  /** Categories title text */
  categoriesTitle?: string;
  /** Available categories */
  categories?: Category[];
  /** Currently selected category IDs */
  selectedCategories?: string[];
  /** Callback when filter selection changes */
  onFilterChange?: FilterChangeCallback;
  /** Close button text for drawer */
  closeButtonText?: string;
  /** Whether drawer should be scoped to parent container */
  scoped?: boolean;
  /** Additional CSS class name */
  className?: string;
}

/**
 * FiltersDrawer - Pure component for displaying filter categories in a drawer
 */
export const FiltersDrawer: React.FC<FiltersDrawerProps> = ({
  isOpen,
  onClose,
  categoriesTitle = 'Categories',
  categories = [],
  selectedCategories: externalSelectedCategories = [],
  onFilterChange,
  closeButtonText = 'Close',
  scoped = false,
  className = '',
}) => {
  const selectedCategoriesSet = new Set(externalSelectedCategories);
  const [hoveredPillId, setHoveredPillId] = useState<string | null>(null);

  const toggleCategorySelection = (categoryId: string) => {
    const newSelected = new Set(externalSelectedCategories);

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

    if (onFilterChange) {
      onFilterChange(Array.from(newSelected));
    }
  };

  const contentStyle: React.CSSProperties = {
    padding: '12px 20px',
  };

  const titleStyle: React.CSSProperties = {
    margin: '0 0 12px 0',
    fontSize: '16px',
    fontWeight: 600,
    color: '#333',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    whiteSpace: 'pre-wrap',
  };

  const categoriesStyle: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: 0,
  };

  const getPillStyle = (categoryId: string, isActive: boolean): React.CSSProperties => {
    const isHovered = hoveredPillId === categoryId;
    const isAllActive = categoryId === 'all' && selectedCategoriesSet.size === 0;

    return {
      display: 'inline-flex',
      alignItems: 'center',
      padding: '6px 12px',
      background: isActive || isAllActive ? '#007bff' : isHovered ? '#e9ecef' : '#f5f5f5',
      color: isActive || isAllActive ? 'white' : '#666',
      border: `2px solid ${isActive || isAllActive ? '#0056b3' : 'transparent'}`,
      borderRadius: '20px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: 500,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      transition: 'all 0.2s ease',
      userSelect: 'none',
      WebkitTapHighlightColor: 'transparent',
      transform: isHovered ? 'translateY(-1px)' : 'none',
    };
  };

  const noCategoriesStyle: React.CSSProperties = {
    width: '100%',
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  };

  const drawerStyle: React.CSSProperties = {
    maxHeight: '50vh',
    height: 'auto',
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      height="auto"
      maxHeight="70%"
      className={className}
      showHandle={true}
      showCloseButton={true}
      closeButtonText={closeButtonText}
      scoped={scoped}
    >
      <div style={contentStyle}>
        <h3 style={titleStyle}>{categoriesTitle}</h3>
        <div style={categoriesStyle}>
          {categories.length === 0 ? (
            <div style={noCategoriesStyle}>No categories available</div>
          ) : (
            <>
              <div
                style={getPillStyle('all', selectedCategoriesSet.size === 0)}
                onMouseEnter={() => setHoveredPillId('all')}
                onMouseLeave={() => setHoveredPillId(null)}
                onClick={() => toggleCategorySelection('all')}
              >
                All
              </div>
              {categories.map((category) => (
                <div
                  key={category._id}
                  style={getPillStyle(category._id, selectedCategoriesSet.has(category._id))}
                  onMouseEnter={() => setHoveredPillId(category._id)}
                  onMouseLeave={() => setHoveredPillId(null)}
                  onClick={() => toggleCategorySelection(category._id)}
                >
                  {category.name}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </Drawer>
  );
};
