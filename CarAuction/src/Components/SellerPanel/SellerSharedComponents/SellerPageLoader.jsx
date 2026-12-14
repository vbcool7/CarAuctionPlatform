import React from 'react';
import { motion } from 'framer-motion';
import { CarFront } from 'lucide-react';

function SellerPageLoader({
    title = 'Loading seller workspace...',
    subtitle = 'Syncing your vehicles, bids, and payouts',
    minHeightClass = 'min-h-[60vh]',
    className = '',
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-linear-to-b from-slate-50/85 via-white/75 to-orange-50/40 px-4 py-12 ${minHeightClass} ${className}`}
        >
            {/* Subtle Ambient Glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute h-36 w-36 rounded-full bg-[#F97316]/10 blur-3xl"
            />

            <div className="relative flex flex-col items-center justify-center gap-3.5 px-7 py-6">
                {/* Icon + Dual Orbit Ring */}
                <div className="relative flex h-12 w-12 items-center justify-center">
                    <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full border-2 border-slate-200/80"
                    />
                    <motion.span
                        aria-hidden="true"
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.95, ease: 'linear' }}
                        className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#F97316] border-r-[#0B1E3D]"
                    />
                    <motion.div
                        animate={{ scale: [0.96, 1.04, 0.96] }}
                        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-[#F97316]"
                    >
                        <CarFront className="h-4 w-4" />
                    </motion.div>
                </div>

                {/* Title & Subtitle */}
                <div className="text-center">
                    <p className="text-sm font-bold text-[#0B1E3D]">{title}</p>
                    {subtitle && (
                        <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SellerPageLoader;