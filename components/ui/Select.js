'use client';

/**
 * Reusable Select Component
 */
export default function Select({
    label,
    error,
    options = [],
    className = '',
    id,
    placeholder = 'Select an option',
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
                <select
                    id={id}
                    className={`
            w-full px-4 py-2 rounded-lg border appearance-none
            bg-white/50 backdrop-blur-sm
            focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all
            disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed
            ${error ? 'border-red-500 focus:ring-red-500' : 'border-slate-300'}
            ${className}
          `}
                    {...props}
                >
                    <option value="" disabled>
                        {placeholder}
                    </option>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
            {error && (
                <p className="mt-1 text-sm text-red-500 animate-pulse">
                    {error}
                </p>
            )}
        </div>
    );
}
