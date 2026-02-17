'use client';

/**
 * Reusable Card Component
 * Uses glassmorphism effect
 */
export default function Card({
    children,
    className = '',
    title,
    subtitle,
    action,
    noPadding = false,
}) {
    return (
        <div className={`glass rounded-xl overflow-hidden ${className}`}>
            {(title || action) && (
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white/40">
                    <div>
                        {title && <h3 className="text-lg font-semibold text-slate-800">{title}</h3>}
                        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
                    </div>
                    {action && <div>{action}</div>}
                </div>
            )}
            <div className={`${noPadding ? '' : 'p-6'} text-slate-700`}>
                {children}
            </div>
        </div>
    );
}
