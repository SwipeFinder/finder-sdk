import React from 'react';
import styles from './BottomNav.module.css';
import { VIEWS, ViewKey } from '../views/viewRegistry';

export interface BottomNavProps {
  /** Currently active view */
  active: ViewKey;
  /** Switch to a view by key */
  onSelect: (key: ViewKey) => void;
  /** Number of saved cards, shown as a badge on the Saved item */
  savedCount?: number;
  /** Whether the Map tab is shown - default is true */
  showMapTab?: boolean;
}

/**
 * BottomNav - Main navigation bar pinned to the bottom of the screen.
 * Acts as a view switcher: there is always exactly one active view, and each
 * item selects its corresponding view. Items are driven by the shared view
 * registry so new views appear here automatically.
 */
export const BottomNav: React.FC<BottomNavProps> = ({
  active,
  onSelect,
  savedCount = 0,
  showMapTab = true,
}) => {
  const visibleViews = showMapTab ? VIEWS : VIEWS.filter((v) => v.key !== 'map');

  return (
    <nav className={styles.nav} aria-label="Main navigation">
      <div className={styles.track}>
        {visibleViews.map(({ key, label, Icon, accentFrom, accentTo }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
              style={{ ['--sf-nav-from' as string]: accentFrom, ['--sf-nav-to' as string]: accentTo }}
              onClick={() => onSelect(key)}
              aria-pressed={isActive}
              aria-label={label}
            >
              <span className={styles.iconWrap}>
                <Icon active={isActive} />
                {key === 'saved' && savedCount > 0 && (
                  <span className={styles.badge}>{savedCount > 99 ? '99+' : savedCount}</span>
                )}
              </span>
              <span className={styles.label}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
