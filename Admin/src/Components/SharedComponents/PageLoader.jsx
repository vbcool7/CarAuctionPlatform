import React from 'react';
import { motion } from 'framer-motion';

function PageLoader({
    title = 'Loading data...',
    subtitle = 'Please wait a moment',
    minHeightClass = 'min-h-[60vh]',
    className = '',
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            className={`relative flex w-full flex-col items-center justify-center gap-4 overflow-hidden bg-linear-to-b from-slate-50/90 via-white/85 to-amber-50/35 px-4 py-12 ${minHeightClass} ${className}`}
        >
            {/* Subtle Ambient Glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute h-32 w-32 rounded-full bg-amber-400/10 blur-2xl"
            />

            <div className="relative flex h-12 w-12 items-center justify-center">
                <span className="absolute inset-0 rounded-full border-2 border-slate-200/80" />
                <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                    className="h-12 w-12 rounded-full border-2 border-transparent border-t-[#D97706] border-r-[#0B1E3D]"
                />

            </div>

            <div className="relative text-center">
                <p className="text-sm font-bold text-[#0B1E3D]">{title}</p>
                {subtitle && (
                    <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
                )}
            </div>
        </div>
    );
}

export default PageLoader;