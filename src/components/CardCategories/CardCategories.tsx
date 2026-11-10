import React, { useMemo } from 'react';
import { Category } from '../../types/category';
import { FiltersUIConfig } from '../../types/FeedUIConfig';
import { useUI } from '../../contexts/UIContext';
import { useData } from '../../contexts/DataContext';
import styles from './CardCategories.module.css';

export interface CardCategoriesProps {
  /** Category IDs assigned to the card */
  categoryIds: string[];
  /** All available categories */
  categories: Category[];
  /** Filters UI configuration – when filters are enabled, its colors and position style the pills and filter button */
  filtersUIConfig?: FiltersUIConfig;
}

/** Default distance (px) of the pills row from the bottom of the card */
const DEFAULT_POSITION_BOTTOM = 12;

export const CardCategories: React.FC<CardCategoriesProps> = ({
  categoryIds,
  categories,
  filtersUIConfig,
}) => {
  const { openFiltersDrawer } = useUI();
  const { hasPresetCategories } = useData();
  const filtersEnabled = Boolean(filtersUIConfig?.enabled);
  const showFilterButton = filtersEnabled && !hasPresetCategories;

  const resolved = useMemo(() => {
    return categoryIds
      .slice(0, 3)
      .map((id) => categories.find((c) => c.id === id))
      .filter((c): c is Category => Boolean(c));
  }, [categoryIds, categories]);

  if (resolved.length === 0) return null;

  // Filters settings (button color / text color / position) apply only when filters are enabled;
  // otherwise the pills keep their default translucent look.
  const containerStyle: React.CSSProperties = {
    bottom: `${filtersEnabled ? filtersUIConfig?.categoriesPositionBottom ?? DEFAULT_POSITION_BOTTOM : DEFAULT_POSITION_BOTTOM}px`,
  };
  const colorStyle: React.CSSProperties | undefined = filtersEnabled
    ? {
        backgroundColor: filtersUIConfig?.buttonColor,
        color: filtersUIConfig?.textColor,
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        textShadow: 'none',
      }
    : undefined;

  return (
    <div className={styles.categories} style={containerStyle}>
      {resolved.map((category) => (
        <span key={category.id} className={styles.categoryBadge} style={colorStyle}>
          {category.name}
        </span>
      ))}
      {showFilterButton && (
        <button
          type="button"
          className={styles.filterButton}
          style={colorStyle}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            openFiltersDrawer();
          }}
          aria-label="Filters"
        >
          <svg
            className={styles.filterIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46" />
          </svg>
        </button>
      )}
    </div>
  );
};
