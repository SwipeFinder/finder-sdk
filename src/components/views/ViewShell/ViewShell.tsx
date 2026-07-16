import React, { ReactNode } from 'react';
import styles from './ViewShell.module.css';

export interface ViewShellProps {
  /** Accessible label for the view region */
  ariaLabel?: string;
  /** Remove the default content padding (e.g. for full-bleed maps) */
  flush?: boolean;
  children?: ReactNode;
}

/**
 * ViewShell - Common chrome for a top-level view (Map / Search / Saved / …).
 *
 * A static, header-less full-area screen that fills the space above the bottom
 * navigation bar and provides a scrollable content region. Switching between
 * views is handled entirely by the BottomNav.
 */
export const ViewShell: React.FC<ViewShellProps> = ({ ariaLabel, flush = false, children }) => {
  return (
    <section className={styles.view} aria-label={ariaLabel}>
      <div className={`${styles.content} ${flush ? styles.contentFlush : ''}`}>{children}</div>
    </section>
  );
};
