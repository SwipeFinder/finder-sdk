import React, { useState, useEffect } from 'react';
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
 * FiltersDrawer - Pure component for displaying filter categories in a drawer.
 * Selections are local until the user confirms them with the submit button.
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

  // Local selection state – synced from external when drawer opens
  const [localSelected, setLocalSelected] = useState<string[]>(externalSelectedCategories);
  const [hoveredPillId, setHoveredPillId] = useState<string | null>(null);

  // Reset local state every time the drawer opens
  useEffect(() => {
    if (isOpen) {
      setLocalSelected(externalSelectedCategories);
    }
  }, [isOpen]);

  const localSelectedSet = new Set(localSelected);

  const toggleCategorySelection = (categoryId: string) => {
    setLocalSelected((prev) => {
      if (categoryId === 'all') {
        return [];
      }

      const set = new Set(prev);
      if (set.has(categoryId)) {
        set.delete(categoryId);
      } else {
        set.add(categoryId);
      }
      return Array.from(set);
    });
  };

  const handleConfirm = () => {
    if (onFilterChange) {
      onFilterChange(localSelected);
    }
    onClose();
  };

  const getPillStyle = (categoryId: string, isActive: boolean): React.CSSProperties => {
    const isHovered = hoveredPillId === categoryId;
    const isAllActive = categoryId === 'all' && localSelectedSet.size === 0;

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
      showCloseButton={false}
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
                style={getPillStyle('all', localSelectedSet.size === 0)}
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
                  style={getPillStyle(category.id, localSelectedSet.has(category.id))}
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

        <button
          type="button"
          className={styles.confirmButton}
          onClick={handleConfirm}
        >
          {drawerCloseButtonText}
        </button>
      </div>
    </Drawer>
  );
};
