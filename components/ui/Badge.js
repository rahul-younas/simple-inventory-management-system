'use client';

/**
 * Reusable Badge Component
 * Used for status indicators and roles
 */
export default function Badge({
    children,
    variant = 'default',
    className = '',
}) {
    const variants = {
        default: 'bg-slate-100 text-slate-800 border-slate-200',
        success: 'bg-emerald-100 text-emerald-800 border-emerald-200', // Available
        warning: 'bg-amber-100 text-amber-800 border-amber-200', // In Repair
        danger: 'bg-red-100 text-red-800 border-red-200', // Retired
        info: 'bg-blue-100 text-blue-800 border-blue-200', // In Use
        primary: 'bg-indigo-100 text-indigo-800 border-indigo-200', // Admin
        secondary: 'bg-purple-100 text-purple-800 border-purple-200', // Manager
    };

    // Map status strings to variants
    const getVariant = (text) => {
        if (variant !== 'default') return variants[variant];

        const lowerText = String(text).toLowerCase();

        if (lowerText === 'available') return variants.success;
        if (lowerText === 'in use') return variants.info;
        if (lowerText === 'in repair') return variants.warning;
        if (lowerText === 'retired') return variants.danger;

        if (lowerText === 'admin') return variants.primary;
        if (lowerText === 'manager') return variants.secondary;
        if (lowerText === 'viewer') return variants.default;

        return variants.default;
    };

    const selectedVariant = variant === 'default' && typeof children === 'string'
        ? getVariant(children)
        : variants[variant] || variants.default;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${selectedVariant} ${className}`}>
            {children}
        </span>
    );
}
