'use client';

/**
 * Reusable Input Component
 * Supports label, error message, and icons
 */
export default function Input({
    label,
    error,
    className = '',
    id,
    type = 'text',
    ...props
}) {
    return (
        <div className="w-full">
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">
                    {label}
                </label>
            )}
            <div className="relative">
                <input
                    id={id}
                    type={type}
                    className={`
            w-full px-4 py-2 rounded-lg border 
            bg-white/50 backdrop-blur-sm text-slate-900
            focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all
            disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed
            ${error ? 'border-red-500 focus:ring-red-500' : 'border-slate-300'}
            ${className}
          `}
                    {...props}
                />
            </div>
            {error && (
                <p className="mt-1 text-sm text-red-500 animate-pulse">
                    {error}
                </p>
            )}
        </div>
    );
}
