
import { useEffect, useState, useRef } from "react";
import { HiChevronDown } from "react-icons/hi";
import { motion, AnimatePresence } from 'framer-motion';

function CustomDropdown({ label, options = [], value, onChange }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedLabel =
        options.find((o) => o.value === value)?.label ?? options[0]?.label ?? 'Select';

    return (
        <div className="mb-4 min-w-0 sm:mb-5" ref={ref}>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#0F172A] sm:mb-2 sm:text-sm">
                {label}
            </label>

            <div className="relative min-w-0">
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    onClick={() => setOpen((prev) => !prev)}
                    aria-expanded={open}
                    className={`flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${open
                            ? 'border-[#D97706] bg-white ring-2 ring-amber-500/15'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                >
                    <span
                        className={`truncate ${value ? 'font-medium text-slate-800' : 'text-slate-400'
                            }`}
                    >
                        {selectedLabel}
                    </span>

                    <motion.span
                        animate={{ rotate: open ? 180 : 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className="shrink-0 text-slate-400"
                    >
                        <HiChevronDown size={18} />
                    </motion.span>
                </motion.button>

                <AnimatePresence>
                    {open && (
                        <motion.ul
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -4, scale: 0.98 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                            className="absolute z-30 mt-1.5 max-h-56 w-full min-w-0 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10"
                        >
                            {options.map((o) => {
                                const isSelected = value === o.value;
                                return (
                                    <li key={o.value} className="min-w-0">
                                        <motion.button
                                            type="button"
                                            whileHover={{ x: 2 }}
                                            whileTap={{ scale: 0.98 }}
                                            transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                                            onClick={() => {
                                                onChange(o.value);
                                                setOpen(false);
                                            }}
                                            className={`w-full cursor-pointer truncate rounded-lg px-3 py-2 text-left text-sm transition-colors ${isSelected
                                                    ? 'bg-amber-50 font-semibold text-[#D97706]'
                                                    : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1E3D]'
                                                }`}
                                        >
                                            {o.label}
                                        </motion.button>
                                    </li>
                                );
                            })}
                        </motion.ul>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

const emirates = [
    { label: 'All Locations', value: '' },
    { label: 'Dubai', value: 'dubai' },
    { label: 'Abu Dhabi', value: 'abu_dhabi' },
    { label: 'Sharjah', value: 'sharjah' },
    { label: 'Ajman', value: 'ajman' },
    { label: 'Umm Al Quwain', value: 'umm_al_quwain' },
    { label: 'Ras Al Khaimah', value: 'ras_al_khaimah' },
    { label: 'Fujairah', value: 'fujairah' },
];

const fuelTypes = [
    { label: 'All Fuel Types', value: '' },
    { label: 'Petrol', value: 'petrol' },
    { label: 'Diesel', value: 'diesel' },
    { label: 'Electric', value: 'electric' },
    { label: 'Hybrid', value: 'hybrid' },
    { label: 'Plug-in Hybrid', value: 'plug_in_hybrid' },
    { label: 'CNG', value: 'cng' },
    { label: 'LPG', value: 'lpg' },
];

const vehicleTypes = [
    { label: 'All Types', value: '' },
    { label: 'Sedan', value: 'sedan' },
    { label: 'SUV', value: 'suv' },
    { label: 'Hatchback', value: 'hatchback' },
    { label: 'Coupe', value: 'coupe' },
    { label: 'Convertible', value: 'convertible' },
    { label: 'Wagon', value: 'wagon' },
    { label: 'Pickup Truck', value: 'pickup_truck' },
    { label: 'Van', value: 'van' },
    { label: 'Minivan', value: 'minivan' },
    { label: 'Sports Car', value: 'sports_car' },
    { label: 'Luxury Car', value: 'luxury_car' },
    { label: 'Electric Vehicle', value: 'electric_vehicle' },
    { label: 'Motorcycle', value: 'motorcycle' },
];

const makes = [
    { label: 'All Makes', value: '' },
    { label: 'BMW', value: 'BMW' },
    { label: 'Mercedes-Benz', value: 'Mercedes-Benz' },
    { label: 'Porsche', value: 'Porsche' },
    { label: 'Range Rover', value: 'Range Rover' },
    { label: 'Audi', value: 'Audi' },
    { label: 'Toyota', value: 'Toyota' },
    { label: 'Land Rover', value: 'Land Rover' },
];

const DEFAULTS = { emirate: '', vehicleType: '', make: '', fuelType: '', minPrice: '', maxPrice: '', endDate: '' };

function AuctionSideFilter({ variant = 'live', onApply }) {
    const [f, setF] = useState(DEFAULTS);
    const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

    const reset = () => {
        setF(DEFAULTS);
        onApply?.(DEFAULTS);
    };

    const apply = () => onApply?.(f);

    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 290, damping: 24 }}
            className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
        >
            <div className="mb-4 flex items-center justify-between gap-2 sm:mb-5">

                <h3 className="truncate text-base font-bold text-[#0F172A]">
                    Filter Auctions
                </h3>

                <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    onClick={reset}
                    className="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-semibold text-[#D97706] transition-colors hover:bg-amber-50 sm:text-sm"
                >
                    Reset
                </motion.button>
            </div>

            <CustomDropdown
                label="Location"
                options={emirates}
                value={f.emirate}
                onChange={set('emirate')}
            />
            <CustomDropdown
                label="Vehicle Type"
                options={vehicleTypes}
                value={f.vehicleType}
                onChange={set('vehicleType')}
            />
            <CustomDropdown
                label="Make"
                options={makes}
                value={f.make}
                onChange={set('make')}
            />
            <CustomDropdown
                label="Fuel Type"
                options={fuelTypes}
                value={f.fuelType}
                onChange={set('fuelType')}
            />

            <AnimatePresence initial={false}>
                {variant === 'ended' && (
                    <motion.div
                        key="end-date-field"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                        className="mb-4 min-w-0 sm:mb-5"
                    >
                        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#0F172A] sm:mb-2 sm:text-sm">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={f.endDate}
                            onChange={(e) => set('endDate')(e.target.value)}
                            className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 transition-colors focus:border-[#D97706] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="mb-5 min-w-0">
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#0F172A] sm:mb-2 sm:text-sm">
                    Price Range (AED)
                </label>
                <div className="flex min-w-0 items-center gap-2">
                    <input
                        type="number"
                        placeholder="Min"
                        value={f.minPrice}
                        onChange={(e) => set('minPrice')(e.target.value)}
                        className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#D97706] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                    />
                    <span className="shrink-0 font-medium text-slate-400">-</span>
                    <input
                        type="number"
                        placeholder="Max"
                        value={f.maxPrice}
                        onChange={(e) => set('maxPrice')(e.target.value)}
                        className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#D97706] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                    />
                </div>
            </div>

            <motion.button
                type="button"
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                onClick={apply}
                className="w-full cursor-pointer rounded-xl bg-[#D97706] py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#b45f04] hover:shadow-md"
            >
                Apply Filters
            </motion.button>
        </motion.div>
    );
}

export default AuctionSideFilter;