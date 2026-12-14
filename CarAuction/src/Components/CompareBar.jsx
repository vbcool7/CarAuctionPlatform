
import React, { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GitCompareArrows, X } from 'lucide-react';

const KEY = 'compareVehicles';
const MAX = 3;
const listeners = new Set();

const load = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return Array.isArray(saved) ? saved.slice(0, MAX) : [];
    } catch {
        return [];
    }
};

let items = load();

const setItems = (next) => {
    items = next;
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage band ho to bhi chale */ }
    listeners.forEach((l) => l());
};

const subscribe = (l) => {
    listeners.add(l);
    return () => listeners.delete(l);
};

export const useCompare = () => {
    const list = useSyncExternalStore(subscribe, () => items);
    return {
        list,
        remove: (id) => setItems(items.filter((v) => v.id !== id)),
        clear: () => setItems([]),
    };
};

export function CompareButton({ id, name, image, type }) {

    const { list, remove } = useCompare();
    const selected = list.some((v) => v.id === id);
    const isBike = (t) => /motor|bike/i.test(t || '');
    const mixed = !selected && list.length > 0 && isBike(list[0].type) !== isBike(type);
    const full = !selected && list.length >= MAX;
    const disabled = mixed || full;

    const toggle = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (selected) remove(id);
        else setItems([...items, { id, name, image, type }]);
    };

    return (
        <motion.button
            type="button"
            onClick={toggle}
            disabled={disabled}
            aria-pressed={selected}
            title={mixed ? 'Bikes and cars cannot be compared' : full ? `Maximum ${MAX} vehicles` : 'Compare'}
            whileHover={!disabled ? { scale: 1.03 } : undefined}
            whileTap={!disabled ? { scale: 0.95 } : undefined}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 
                ${selected ? 'border-[#D97706] bg-amber-50 text-[#D97706]' : 'border-slate-200 bg-white text-slate-600'}`}
        >
            <motion.span
                animate={selected ? { rotate: 180 } : { rotate: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="inline-flex"
            >
                <GitCompareArrows size={14} />
            </motion.span>
            {selected ? 'Added' : 'Compare'}
        </motion.button>
    );
}

export function CompareBar() {

    const { list, remove, clear } = useCompare();

    return (
        <AnimatePresence>
            {list.length > 0 && (
                <motion.div
                    key="compare-bar"
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '100%', opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
                >
                    <div className="mx-auto max-w-6xl px-4 sm:px-5 lg:px-6 flex flex-wrap items-center gap-3">
                        <AnimatePresence initial={false}>
                            {list.map((v) => (
                                <motion.div
                                    key={v.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9, y: 8 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.88, y: 6 }}
                                    transition={{ duration: 0.16, ease: 'easeOut' }}
                                    className="flex items-center gap-2 rounded-lg border border-slate-200 p-1.5 pr-2"
                                >
                                    {v.image &&
                                        <img
                                            src={v.image}
                                            alt=""
                                            className="h-9 w-12 rounded object-cover" />
                                    }

                                    <span className="max-w-40 truncate text-xs font-semibold text-slate-700">{v.name}</span>
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.15 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => remove(v.id)}
                                        aria-label={`Remove ${v.name}`}
                                        className="text-slate-400 hover:text-red-500"
                                    >
                                        <X size={14} />
                                    </motion.button>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        <div className="ml-auto flex items-center gap-3">
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.95 }}
                                onClick={clear}
                                className="text-xs font-semibold text-slate-500"
                            >
                                Clear
                            </motion.button>
                            
                            {list.length < 2 ? (
                                <span className="text-xs text-slate-400">Select one more vehicle</span>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ duration: 0.14, ease: 'easeOut' }}
                                >
                                    <Link
                                        to={`/compare?ids=${list.map((v) => v.id).join(',')}`}
                                        className="block rounded-lg bg-[#0B1E3D] px-4 py-2 text-xs font-semibold text-white">
                                        Compare ({list.length})
                                    </Link>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}