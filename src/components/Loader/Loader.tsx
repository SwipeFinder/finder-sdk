import React from 'react';
import styles from './Loader.module.css';

interface LoaderProps {
  visible: boolean;
}

export const Loader: React.FC<LoaderProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.spinner} />
    </div>
  );
};
