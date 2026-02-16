import React, { useState } from 'react';
import { Category } from '../../types/category';
import { Drawer } from '../Drawer/Drawer';
import { FiltersUIConfig } from '../../types/FeedUIConfig';
import styles from './FiltersDrawer.module.css';

export interface FiltersDrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback when drawer should be closed */
  onClose: () => void;
  /** Filters UI configuration */
  filtersUIConfig: FiltersUIConfig;
  /** Available categories */
  categories?: Category[];
  /** Currently selected category IDs */
  selectedCategories?: string[];
  /** Callback when filter selection changes */
  onFilterChange?: (selectedCategories: string[]) => void;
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
  filtersUIConfig,
  categories = [],
  selectedCategories: externalSelectedCategories = [],
  onFilterChange,
  scoped = false,
  className = '',
}) => {
  const { drawerCategoriesTitle, drawerCloseButtonText } = filtersUIConfig;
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


  const getPillStyle = (categoryId: string, isActive: boolean): React.CSSProperties => {
    const isHovered = hoveredPillId === categoryId;
    const isAllActive = categoryId === 'all' && selectedCategoriesSet.size === 0;

    return {
      background: isActive || isAllActive ? '#007bff' : isHovered ? '#e9ecef' : '#f5f5f5',
      color: isActive || isAllActive ? 'white' : '#666',
      border: `2px solid ${isActive || isAllActive ? '#0056b3' : 'transparent'}`,
      transform: isHovered ? 'translateY(-1px)' : 'none',
    };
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
      closeButtonText={drawerCloseButtonText}
      scoped={scoped}
    >
      <div className={styles.content}>
        <h3 className={styles.title}>{drawerCategoriesTitle}</h3>
        <div className={styles.categories}>
          {categories.length === 0 ? (
            <div className={styles.noCategories}>No categories available</div>
          ) : (
            <>
              <div
                className={styles.pill}
                style={getPillStyle('all', selectedCategoriesSet.size === 0)}
                onMouseEnter={() => setHoveredPillId('all')}
                onMouseLeave={() => setHoveredPillId(null)}
                onClick={() => toggleCategorySelection('all')}
              >
                All
              </div>
              {categories.map((category) => (
                <div
                  key={category.id}
                  className={styles.pill}
                  style={getPillStyle(category.id, selectedCategoriesSet.has(category.id))}
                  onMouseEnter={() => setHoveredPillId(category.id)}
                  onMouseLeave={() => setHoveredPillId(null)}
                  onClick={() => toggleCategorySelection(category.id)}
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
