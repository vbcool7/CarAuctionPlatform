
import React, { useState } from 'react';
import { Lightbulb, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

import { DISPUTE_ICONS, DEFAULT_ICON_KEY } from '../../utils/disputeIcons';

const APPLIES_TO = [
    { value: 'both', label: 'Buyer & Seller' },
    { value: 'buyer', label: 'Buyer only' },
    { value: 'seller', label: 'Seller only' },
];

const QUICK_TIPS = [
    'Keep the category name clear and readable so users can easily select it.',
    'Choose an icon that clearly represents the purpose of the category.',
    'Use the description to provide helpful context or instructions for buyers and sellers.',
    "Ensure the category is set to 'Active' only when it is ready for production.",
];

const tipsContainerVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.28,
            ease: [0.22, 1, 0.36, 1],
            staggerChildren: 0.06,
            delayChildren: 0.08,
        },
    },
};

const tipItemVariants = {
    hidden: { opacity: 0, x: -6 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.2, ease: 'easeOut' },
    },
};

function CategoryForm({ initial, submitLabel, submitting, onSubmit, onCancel, showActive }) {

    const [name, setName] = useState(initial?.name || '');
    const [description, setDescription] = useState(initial?.description || '');
    const [icon, setIcon] = useState(initial?.icon || DEFAULT_ICON_KEY);
    const [appliesTo, setAppliesTo] = useState(initial?.appliesTo || 'both');
    const [isActive, setIsActive] = useState(initial?.isActive ?? true);

    const handleSubmit = (e) => {
        e.preventDefault();
        const cleanName = name.trim().replace(/\s+/g, ' ');

        if (cleanName.length < 2 || cleanName.length > 60) return toast.error('Category name must be 2 to 60 characters');
        if (description.trim().length > 300) return toast.error('Description is too long (max 300 characters)');

        const body = { name: cleanName, description: description.trim(), icon, appliesTo };
        if (showActive) body.isActive = isActive;
        onSubmit(body);
    };

    const SelectedPreviewIcon = DISPUTE_ICONS[icon];
    const PreviewIconComponent = DISPUTE_ICONS[icon];
    const appliesToLabel =
        APPLIES_TO.find((o) => o.value === appliesTo)?.label || appliesTo;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start max-w-6xl">

            {/* ============================= LEFT ============================= */}
            <div className="w-full lg:col-span-2">
                <motion.form
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-none sm:max-w-2xl rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm space-y-5 sm:space-y-6"
                >
                    {/* Subtle live badge preview */}
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-amber-50 border border-amber-200/70 text-[#D97706] flex items-center justify-center">
                                {SelectedPreviewIcon ? <SelectedPreviewIcon size={18} /> : null}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                    {name.trim() || 'Untitled Dispute Category'}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                    {description.trim() || 'Preview of how this category appears in forms'}
                                </p>
                            </div>
                        </div>
                        <span className="hidden sm:inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                            {APPLIES_TO.find((item) => item.value === appliesTo)?.label ?? appliesTo}
                        </span>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-[13px] font-medium text-slate-700">
                                Category Name <span className="text-red-500">*</span>
                            </label>
                            <span className="text-[11px] text-slate-400 tabular-nums">
                                {name.length}/60
                            </span>
                        </div>
                        <input
                            type="text"
                            value={name}
                            maxLength={60}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Payment issue"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-150 focus:bg-white focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/20"
                        />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-[13px] font-medium text-slate-700">
                                Description
                            </label>
                            <span
                                className={`text-[11px] tabular-nums transition-colors ${description.length >= 270 ? 'text-amber-600 font-medium' : 'text-slate-400'
                                    }`}
                            >
                                {description.length}/300
                            </span>
                        </div>
                        <textarea
                            value={description}
                            maxLength={300}
                            rows={3}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Short help text shown to buyer / seller (optional)"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-150 focus:bg-white focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/20 resize-y min-h-[88px]"
                        />
                    </div>

                    <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-2">
                            Applies To
                        </label>

                        <div
                            role="radiogroup"
                            aria-label="Applies To"
                            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-2xl bg-slate-100/80 p-1.5 border border-slate-200/80"
                        >
                            {APPLIES_TO.map((o) => {
                                const isSelected = appliesTo === o.value;

                                return (
                                    <motion.button
                                        key={o.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        whileHover={{ y: isSelected ? 0 : -1 }}
                                        whileTap={{ scale: 0.97 }}
                                        transition={{ duration: 0.14, ease: 'easeOut' }}
                                        onClick={() => setAppliesTo(o.value)}
                                        className={`group relative flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]/50 ${isSelected
                                                ? 'text-[#B45309]'
                                                : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                    >
                                        {isSelected && (
                                            <motion.span
                                                layoutId="applies-to-active-pill"
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 460,
                                                    damping: 32,
                                                    mass: 0.8,
                                                }}
                                                className="absolute inset-0 rounded-xl bg-gradient-to-b from-white to-amber-50/90 border border-amber-300/80 shadow-xs"
                                            />
                                        )}

                                        <span
                                            className={`relative z-10 h-1.5 w-1.5 rounded-full transition-all duration-200 ${isSelected
                                                    ? 'bg-[#D97706] scale-100 opacity-100'
                                                    : 'bg-slate-400 scale-75 opacity-0 group-hover:opacity-50'
                                                }`}
                                        />

                                        <span className="relative z-10 tracking-tight truncate">
                                            {o.label}
                                        </span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-2">
                            Icon
                        </label>
                        <div className="grid grid-cols-5 sm:grid-cols-8 md:flex md:flex-wrap gap-2">
                            {Object.entries(DISPUTE_ICONS).map(([key, Icon]) => {
                                const isSelected = icon === key;
                                return (
                                    <motion.button
                                        key={key}
                                        type="button"
                                        title={key}
                                        aria-label={key}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.93 }}
                                        transition={{ duration: 0.14 }}
                                        onClick={() => setIcon(key)}
                                        className={`relative h-11 w-full md:w-11 rounded-xl border flex items-center justify-center transition-colors ${isSelected
                                            ? 'border-[#D97706]/60 text-[#D97706]'
                                            : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                                            }`}
                                    >
                                        {isSelected && (
                                            <motion.span
                                                layoutId="dispute-icon-highlight"
                                                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                                                className="absolute inset-0 rounded-xl bg-amber-50/90"
                                            />
                                        )}
                                        <Icon size={18} className="relative z-10" />
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    <AnimatePresence initial={false}>
                        {showActive && (
                            <motion.div
                                key="active-toggle"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2, ease: 'easeOut' }}
                                className="overflow-hidden"
                            >
                                <label className="flex items-start sm:items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-3 text-[13px] text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={isActive}
                                        onChange={(e) => setIsActive(e.target.checked)}
                                        className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#D97706] focus:ring-[#D97706]"
                                    />
                                    <span>
                                        <strong className="font-medium text-slate-900">Active category</strong> — visible to buyers and sellers when raising a dispute.
                                    </span>
                                </label>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-4 border-t border-slate-100">
                        <motion.button
                            type="button"
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.14, ease: 'easeOut' }}
                            onClick={onCancel}
                            disabled={submitting}
                            className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                        >
                            Cancel
                        </motion.button>

                        <motion.button
                            type="submit"
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.14, ease: 'easeOut' }}
                            disabled={submitting}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-b from-[#E5850B] to-[#D97706] px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-amber-900/10 hover:from-[#D97706] hover:to-[#B45309] focus:outline-none focus:ring-2 focus:ring-[#D97706]/40 transition-all disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                {submitting ? (
                                    <motion.span
                                        key="saving"
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        transition={{ duration: 0.15 }}
                                        className="inline-flex items-center gap-2"
                                    >
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Saving...</span>
                                    </motion.span>
                                ) : (
                                    <motion.span
                                        key="label"
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 4 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        {submitLabel}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    </div>
                </motion.form>
            </div>

            {/* ============================= RIGHT ============================= */}
            <div className="space-y-4">

                {/* Live Card Preview */}
                <motion.aside
                    aria-label="Live card preview"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 mb-3.5 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="h-2 w-2 rounded-full bg-[#D97706] shrink-0" />
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                                Live Preview
                            </span>
                        </div>

                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                                key={isActive ? 'active' : 'inactive'}
                                initial={{ opacity: 0, scale: 0.92 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.92 }}
                                transition={{ duration: 0.16 }}
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium shrink-0 ${isActive
                                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15'
                                    : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/15'
                                    }`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'
                                        }`}
                                />
                                {isActive ? 'Active' : 'Inactive'}
                            </motion.span>
                        </AnimatePresence>
                    </div>

                    {/* Preview Card */}
                    <motion.div
                        layout
                        transition={{ layout: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
                        className="group flex flex-col xs:flex-row sm:flex-row items-start gap-3.5 rounded-xl border border-slate-200/75 bg-gradient-to-br from-slate-50/90 via-white to-amber-50/25 p-3.5 sm:p-4 transition-colors hover:border-amber-200/80"
                    >
                        {/* Icon Badge */}
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-amber-50 to-amber-100/70 border border-amber-200/80 flex items-center justify-center text-[#D97706] shrink-0 shadow-2xs">
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                    key={icon || 'fallback'}
                                    initial={{ opacity: 0, scale: 0.78, rotate: -8 }}
                                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                    exit={{ opacity: 0, scale: 0.78, rotate: 8 }}
                                    transition={{ duration: 0.18, ease: 'easeOut' }}
                                    className="flex items-center justify-center"
                                >
                                    {PreviewIconComponent ? (
                                        <PreviewIconComponent size={20} strokeWidth={2} />
                                    ) : (
                                        <span className="text-xs font-bold text-[#D97706]">?</span>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Category Details */}
                        <div className="space-y-1.5 min-w-0 flex-1 w-full">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <motion.h4
                                    key={name || 'placeholder-name'}
                                    initial={{ opacity: 0.65, y: 2 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.15 }}
                                    className={`text-sm font-semibold tracking-tight truncate ${name?.trim() ? 'text-slate-900' : 'text-slate-400 italic'
                                        }`}
                                >
                                    {name?.trim() || 'Category Name'}
                                </motion.h4>
                            </div>

                            <motion.p
                                key={description || 'placeholder-desc'}
                                initial={{ opacity: 0.65 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.15 }}
                                className={`text-xs leading-relaxed line-clamp-2 break-words ${description?.trim() ? 'text-slate-600' : 'text-slate-400'
                                    }`}
                            >
                                {description?.trim() || 'No description provided for this category.'}
                            </motion.p>

                            <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                        key={appliesTo}
                                        initial={{ opacity: 0, y: 3 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -3 }}
                                        transition={{ duration: 0.14 }}
                                        className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-[#B45309] ring-1 ring-inset ring-amber-600/15"
                                    >
                                        Applies to: {appliesToLabel}
                                    </motion.span>
                                </AnimatePresence>
                            </div>
                        </div>
                    </motion.div>
                </motion.aside>

                {/* Helpful Guidelines Card */}
                <motion.section
                    aria-label="Quick tips"
                    variants={tipsContainerVariants}
                    initial="hidden"
                    animate="visible"
                    className="w-full rounded-2xl border border-amber-100/85 bg-amber-50/20 p-4 sm:p-5 shadow-xs"
                >
                    {/* Card Header */}
                    <div className="flex items-center gap-2.5 pb-3 mb-3.5 border-b border-amber-200/60">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-[#D97706] ring-1 ring-inset ring-amber-600/15">
                            <Lightbulb className="h-4 w-4" strokeWidth={2.2} />
                        </span>
                        <h4 className="text-xs sm:text-[13px] font-semibold tracking-wide text-amber-950">
                            Quick Tips
                        </h4>
                    </div>

                    {/* Tips List */}
                    <ul className="space-y-2.5 text-xs sm:text-[13px] text-amber-900/85 leading-relaxed">
                        {QUICK_TIPS.map((tip, index) => (
                            <motion.li
                                key={index}
                                variants={tipItemVariants}
                                whileHover={{ x: 2 }}
                                transition={{ duration: 0.14, ease: 'easeOut' }}
                                className="flex items-start gap-2.5 rounded-lg p-1 -mx-1 transition-colors hover:bg-amber-100/45"
                            >
                                <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-[#D97706] mt-0.5"
                                    strokeWidth={2}
                                />
                                <span className="min-w-0 break-words">{tip}</span>
                            </motion.li>
                        ))}
                    </ul>
                </motion.section>
            </div>
        </div>
    );
}

export default CategoryForm;