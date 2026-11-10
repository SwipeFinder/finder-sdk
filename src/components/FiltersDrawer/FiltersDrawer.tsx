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

const CheckIcon: React.FC = () => (
  <svg className={styles.checkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/**
 * FiltersDrawer - Pure component for displaying filter categories in a drawer.
 * Selections are local until the user confirms them with the submit button.
 * Styled to match the BottomNav (soft track, gradient active state).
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
  const { drawerCategoriesTitle } = filtersUIConfig;

  // Local selection state – synced from external when drawer opens
  const [localSelected, setLocalSelected] = useState<string[]>(externalSelectedCategories);

  // Reset local state every time the drawer opens
  useEffect(() => {
    if (isOpen) {
      setLocalSelected(externalSelectedCategories);
    }
  }, [isOpen]);

  const localSelectedSet = new Set(localSelected);
  const isAllActive = localSelectedSet.size === 0;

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
    onFilterChange?.(localSelected);
    onClose();
  };

  const renderPill = (id: string, label: string, isActive: boolean) => (
    <button
      key={id}
      type="button"
      className={`${styles.pill} ${isActive ? styles.pillActive : ''}`}
      aria-pressed={isActive}
      onClick={() => toggleCategorySelection(id)}
    >
      {isActive && <CheckIcon />}
      <span>{label}</span>
    </button>
  );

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
        <div className={styles.header}>
          <h3 className={styles.title}>{drawerCategoriesTitle}</h3>
          {!isAllActive && (
            <button type="button" className={styles.clearButton} onClick={() => toggleCategorySelection('all')}>
              Clear ({localSelectedSet.size})
            </button>
          )}
        </div>

        <div className={styles.track}>
          {categories.length === 0 ? (
            <div className={styles.noCategories}>No categories available</div>
          ) : (
            <>
              {renderPill('all', 'All', isAllActive)}
              {categories.map((category) => renderPill(category.id, category.name, localSelectedSet.has(category.id)))}
            </>
          )}
        </div>

        <button
          type="button"
          className={styles.confirmButton}
          onClick={handleConfirm}
        >
          Set and Close
        </button>
      </div>
    </Drawer>
  );
};
