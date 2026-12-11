
import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useSmartSearch } from '../hook/useAi';
import { useListingFilters } from '../hook/useListingFilters';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Info } from 'lucide-react';

const KEYS = [
    'category', 'status', 'make', 'model', 'yearMin', 'yearMax', 'mileageMin', 'mileageMax',
    'priceMin', 'priceMax', 'transmission', 'fuelType', 'drivetrain', 'exteriorColor', 'condition',
];

function SmartSearch() {
    const [q, setQ] = useState('');
    const [note, setNote] = useState('');
    const { setFilters } = useListingFilters();
    const { mutate, isPending } = useSmartSearch();

    const onSubmit = (e) => {
        e.preventDefault();
        if (q.trim().length < 3 || isPending) return;
        setNote('');

        mutate(q.trim(), {
            onSuccess: ({ data }) => {
                const { filters, unavailable, notApplied } = data;
                const parts = [];
                if (unavailable.length) parts.push(`Not available: ${unavailable.join(', ')}`);
                if (notApplied.length) parts.push(`Not applied: ${notApplied.join(', ')}`);

                const missingStock = unavailable.length && !filters.make;
                if (!missingStock && Object.keys(filters).length) {
                    // purane filters hata kar naye lagao, ek hi call me
                    setFilters({
                        ...Object.fromEntries(KEYS.map((k) => [k, null])),
                        status: ['live', 'upcoming'],   // user ne status bola ho to neeche wala ise badal dega
                        ...filters,
                    });
                } else if (!parts.length) {
                    parts.push('Could not understand. Try something like "Toyota SUV under 80k".');
                }
                setNote(parts.join(' · '));
            },
            onError: (err) => toast.error(err?.response?.data?.message || 'Search failed'),
        });
    };

    return (
        <div className="mt-4 w-full">
            <form
                onSubmit={onSubmit}
                className="group relative flex items-center gap-2 rounded-2xl border border-slate-200/85 bg-white p-1.5 sm:p-2 shadow-[0_12px_32px_-12px_rgba(11,30,61,0.16)] transition-all duration-200 focus-within:border-[#D97706]/70 focus-within:shadow-[0_14px_34px_-10px_rgba(217,119,6,0.22)] focus-within:ring-2 focus-within:ring-[#D97706]/15"
            >
                {/* Left Search / AI Icon */}
                <span className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50/90 text-[#D97706] ring-1 ring-inset ring-amber-200/70 ml-0.5">
                    <Search size={16} />
                </span>

                {/* Input */}
                <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    maxLength={200}
                    disabled={isPending}
                    placeholder="Try: automatic Toyota SUV under 80k"
                    className="min-w-0 flex-1 bg-transparent px-2.5 sm:px-2 py-2 text-xs sm:text-sm font-medium text-[#0B1E3D] placeholder:text-slate-400 outline-none disabled:opacity-60"
                />

                {/* Clear Button (appears when query has text) */}
                <AnimatePresence>
                    {q.length > 0 && !isPending && (
                        <motion.button
                            type="button"
                            initial={{ opacity: 0, scale: 0.75 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.75 }}
                            transition={{ duration: 0.15 }}
                            onClick={() => setQ('')}
                            aria-label="Clear search"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                        >
                            <X size={14} />
                        </motion.button>
                    )}
                </AnimatePresence>

                {/* Submit Button */}
                <motion.button
                    type="submit"
                    disabled={isPending || q.trim().length < 3}
                    whileHover={isPending || q.trim().length < 3 ? {} : { scale: 1.02, y: -1 }}
                    whileTap={isPending || q.trim().length < 3 ? {} : { scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                    className="group/btn relative overflow-hidden flex shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#0B1E3D] via-[#15315E] to-[#0B1E3D] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-[#0B1E3D]/20 hover:shadow-lg hover:shadow-[#D97706]/25 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer transition-shadow duration-300"
                >
                    {/* Subtle Amber Shimmer */}
                    {!isPending && q.trim().length >= 3 && (
                        <motion.span
                            aria-hidden="true"
                            initial={{ x: '-120%' }}
                            animate={{ x: '220%' }}
                            transition={{
                                repeat: Infinity,
                                repeatDelay: 3,
                                duration: 1.4,
                                ease: 'easeInOut',
                            }}
                            className="pointer-events-none absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-[#F59E0B]/30 to-transparent skew-x-12"
                        />
                    )}

                    <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-md bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white shadow-2xs">
                        {isPending ? (
                            <Loader2 size={12} className="animate-spin" />
                        ) : (
                            <Sparkles
                                size={12}
                                className="transition-transform duration-300 group-hover/btn:rotate-12 group-hover/btn:scale-110"
                            />
                        )}
                    </span>

                    <span className="relative z-10">
                        {isPending ? 'Searching...' : 'Search'}
                    </span>
                </motion.button>
            </form>

            {/* Animated Helper / AI Note */}
            <AnimatePresence>
                {note && (
                    <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50/90 px-3 py-1 text-[11px] font-medium text-slate-600"
                    >
                        <Info size={12} className="shrink-0 text-[#D97706]" />
                        <span>{note}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default SmartSearch;