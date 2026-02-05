import React from 'react';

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
        display: 'block',
        height: 'auto',
        maxWidth: '100%',
        userSelect: 'none',
        pointerEvents: 'none',
    };

    return (
        <img
            src={logoUrl}
            alt="Logo"
            className={`logo ${className}`.trim()}
            style={logoStyle}
        />
    );
};
