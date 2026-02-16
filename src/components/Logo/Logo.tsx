import React from 'react';
import styles from './Logo.module.css';
import { LogoUIConfig } from '../../types/FeedUIConfig';

export interface LogoProps {
    /** Logo UI configuration */
    logoUIConfig: LogoUIConfig;
    /** Whether the logo is visible (managed by context/state) */
    visible: boolean;
    /** Additional CSS class name */
    className?: string;
}

/**
 * Logo - Pure component that displays a logo image
 */
export const Logo: React.FC<LogoProps> = ({
    logoUIConfig,
    visible,
    className = '',
}) => {
    const { enabled, url, size } = logoUIConfig;
    
    if (!enabled || !url || !visible) {
        return null;
    }

    const logoStyle: React.CSSProperties = {
        ...(size !== undefined && { width: `${size}px` }),
    };

    return (
        <img
            src={url}
            alt="Logo"
            className={`${styles.logo} ${className}`.trim()}
            style={logoStyle}
        />
    );
};
