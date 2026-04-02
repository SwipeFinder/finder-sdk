import React, { useMemo } from 'react';
import { Category } from '../../types/category';
import { useUI } from '../../contexts/UIContext';
import { useData } from '../../contexts/DataContext';
import filterIcon from '../../assets/icons/filter.svg';
import styles from './CardCategories.module.css';

export interface CardCategoriesProps {
  /** Category IDs assigned to the card */
  categoryIds: string[];
  /** All available categories */
  categories: Category[];
}

export const CardCategories: React.FC<CardCategoriesProps> = ({
  categoryIds,
  categories,
}) => {
  const { openFiltersDrawer } = useUI();
  const { hasPresetCategories } = useData();

  const resolved = useMemo(() => {
    return categoryIds
      .slice(0, 3)
      .map((id) => categories.find((c) => c.id === id))
      .filter((c): c is Category => Boolean(c));
  }, [categoryIds, categories]);

  if (resolved.length === 0) return null;

  return (
    <div className={styles.categories}>
      {resolved.map((category) => (
        <span key={category.id} className={styles.categoryBadge}>
          {category.name}
        </span>
      ))}
      {!hasPresetCategories && (
        <button
          type="button"
          className={styles.filterButton}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            openFiltersDrawer();
          }}
          aria-label="Filters"
        >
          <img src={filterIcon} alt="" className={styles.filterIcon} />
        </button>
      )}
    </div>
  );
};

