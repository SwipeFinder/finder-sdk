import React from 'react';
import styles from './Logo.module.css';

export interface LogoProps {
    /** Logo image URL */
    logoUrl?: string;
    /** Logo size in pixels */
    logoSize?: number;
    /** Whether the logo is visible */
    visible: boolean;
    /** Additional CSS class name */
    className?: string;
}

/**
 * Logo - Pure component that displays a logo image
 */
export const Logo: React.FC<LogoProps> = ({
    logoUrl,
    logoSize,
    visible,
    className = '',
}) => {
    if (!logoUrl || !visible) {
        return null;
    }

    const logoStyle: React.CSSProperties = {
        ...(logoSize !== undefined && { width: `${logoSize}px` }),
    };

    return (
        <img
            src={logoUrl}
            alt="Logo"
            className={`${styles.logo} ${className}`.trim()}
            style={logoStyle}
        />
    );
};
