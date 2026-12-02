
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowDown } from 'react-icons/io';
import { IoSearch } from 'react-icons/io5';
import { X } from 'lucide-react';
import { CATEGORIES } from './Data';
import { AnimatePresence, motion } from 'framer-motion';
import { formatLabel } from '../utils/formatters';

import { useGetFilterOptions, useGetPublicStats } from '../hook/useVehicle';

const TABS = [
  { label: 'Search Cars', statuses: [] },
  { label: 'Live Auctions', statuses: ['live'] },
  { label: 'Upcoming Auctions', statuses: ['upcoming'] },
  { label: 'Ended Auctions', statuses: ['sold', 'unsold', 'reserve-not-met'] },
];

const MIN_YEAR = 1980;
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR - MIN_YEAR + 1 }, (_, i) => String(CURRENT_YEAR - i));

const EMPTY_FORM = { make: '', model: '', yearMin: '', yearMax: '', category: '' };

// Reusable Custom Dropdown Component
const CustomDropdown = ({
  label,
  placeholder,
  options = [],
  value,
  onSelect,
  openDropdown,
  setOpenDropdown,
  disabled = false,
}) => {
  const isOpen = openDropdown === label;
  const selectedLabel = options.find((o) => o.value === value)?.label;

  return (
    <div className="relative w-full min-w-0">
      {label && (
        <label className="mb-1 block truncate text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}

      <motion.div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={isOpen}
        aria-disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        onClick={() => !disabled && setOpenDropdown(isOpen ? null : label)}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpenDropdown(isOpen ? null : label);
          } else if (e.key === 'Escape' && isOpen) {
            setOpenDropdown(null);
          }
        }}
        className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs transition-colors sm:px-3.5 sm:py-2.5 sm:text-sm ${disabled
            ? 'cursor-not-allowed opacity-50'
            : 'cursor-pointer hover:border-[#D97706] hover:bg-white'
          }`}
      >
        <span
          className={`min-w-0 truncate ${selectedLabel ? 'font-medium text-slate-900' : 'text-slate-400'
            }`}
        >
          {formatLabel(selectedLabel || placeholder)}
        </span>

        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
          className="flex shrink-0 items-center text-slate-400"
        >
          <IoIosArrowDown className="h-4 w-4" />
        </motion.span>
      </motion.div>

      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 340, damping: 24 }}
            className="absolute left-0 right-0 z-50 mt-1.5 max-h-48 w-full min-w-0 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg sm:max-h-56"
          >
           
            <button
              type="button"
              onClick={() => {
                onSelect('');
                setOpenDropdown(null);
              }}
              className="w-full cursor-pointer truncate px-3.5 py-2 text-left text-xs text-slate-400 transition-colors hover:bg-amber-50 hover:text-[#D97706] sm:px-4 sm:text-sm"
            >
              {placeholder}
            </button>

            {options.map((opt) => (
              <button
                type="button"
                key={opt.value}
                disabled={opt.disabled}
                onClick={() => {
                  if (opt.disabled) return;
                  onSelect(opt.value);
                  setOpenDropdown(null);
                }}
                className={`w-full truncate px-3.5 py-2 text-left text-xs transition-colors sm:px-4 sm:text-sm ${opt.disabled
                    ? 'cursor-not-allowed text-slate-300'
                    : value === opt.value
                      ? 'cursor-pointer bg-amber-50/70 font-semibold text-[#D97706]'
                      : 'cursor-pointer text-slate-700 hover:bg-amber-50 hover:text-[#D97706]'
                  }`}
              >
                {formatLabel(opt.label)}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function AuctionSearch() {

  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { data: filterOptions } = useGetFilterOptions();
  const { data } = useGetPublicStats();

  const stats = data?.stats || {
    live: 0,
    upcoming: 0,
    ended: 0,
    total: 0,
  };

  const [openDropdown, setOpenDropdown] = useState(null);
  const [activeTab, setActiveTab] = useState(TABS[0].label);
  const [form, setForm] = useState(EMPTY_FORM);

  // outside click - drop-down close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // ---- options ----
  const makes = filterOptions?.makes || [];
  const makeOptions = makes.map((m) => ({ label: m.make, value: m.make }));
  const modelOptions = (makes.find((m) => m.make === form.make)?.models || [])
    .slice()
    .sort()
    .map((m) => ({ label: m, value: m }));

  const yearFromOptions = YEAR_OPTIONS.map((y) => ({ label: y, value: y }));

  // disabled prev years in "To" when "From" selected
  const yearToOptions = YEAR_OPTIONS.map((y) => ({
    label: y,
    value: y,
    disabled: !!form.yearMin && Number(y) < Number(form.yearMin),
  }));

  // ---- handlers ----
  const onMakeChange = (make) => setForm((f) => ({ ...f, make, model: '' }));
  const onYearMinChange = (yearMin) =>
    setForm((f) => ({
      ...f,
      yearMin,
      yearMax: f.yearMax && Number(f.yearMax) < Number(yearMin) ? '' : f.yearMax,
    }));

  const hasFilters = Object.values(form).some(Boolean);

  const clearFilters = () => {
    setForm(EMPTY_FORM);
    setOpenDropdown(null);
  };

  const handleSearch = () => {
    const statuses = TABS.find((t) => t.label === activeTab)?.statuses || [];
    const p = new URLSearchParams();

    if (statuses.length) p.set('status', statuses.join(','));
    if (form.make) p.set('make', form.make);
    if (form.model) p.set('model', form.model);
    if (form.yearMin) p.set('yearMin', form.yearMin);
    if (form.yearMax) p.set('yearMax', form.yearMax);
    if (form.category) p.set('category', form.category);
    navigate(`/vehicle-list?${p.toString()}`);
  };

  return (
    <div
      ref={dropdownRef}
      className="mx-auto w-full max-w-6xl min-w-0 px-4 sm:px-5 lg:px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:p-6"
      >
        {/* Tabs */}
        <div className="mb-5 flex gap-6 overflow-x-auto border-b border-slate-200 sm:mb-6 sm:gap-8">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.label;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveTab(tab.label)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-3.5 text-xs font-medium transition-colors sm:pb-4 sm:text-sm ${
                  isActive
                    ? 'font-semibold text-[#D97706]'
                    : 'text-slate-500 hover:text-[#D97706]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.span
                    layoutId="auctionFilterActiveTab"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#D97706]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Inputs Grid */}
        <div className="grid w-full min-w-0 grid-cols-1 gap-4 lg:grid-cols-6 lg:items-end">
          <div className="grid w-full min-w-0 grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:col-span-5 lg:grid-cols-5">
            {/* =========== make =========== */}
            <div className="min-w-0">
              <CustomDropdown
                label="Make"
                placeholder="All Makes"
                options={makeOptions}
                value={form.make}
                onSelect={onMakeChange}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
              />
            </div>

            {/* =========== model =========== */}
            <div className="min-w-0">
              <CustomDropdown
                label="Model"
                placeholder={form.make ? 'All Models' : 'Select make first'}
                options={modelOptions}
                value={form.model}
                onSelect={(model) => setForm((f) => ({ ...f, model }))}
                disabled={!form.make}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
              />
            </div>

            {/* =========== year =========== */}
            <div className="min-w-0">
              <CustomDropdown
                label="Year From"
                placeholder="Any"
                options={yearFromOptions}
                value={form.yearMin}
                onSelect={onYearMinChange}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
              />
            </div>

            <div className="min-w-0">
              <CustomDropdown
                label="Year To"
                placeholder="Any"
                options={yearToOptions}
                value={form.yearMax}
                onSelect={(yearMax) => setForm((f) => ({ ...f, yearMax }))}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
              />
            </div>

            {/* =========== category =========== */}
            <div className="min-w-0 sm:col-span-2 md:col-span-1">
              <CustomDropdown
                label="Vehicle Type"
                placeholder="All Types"
                options={CATEGORIES.map((c) => ({
                  label: c.label,
                  value: c.value,
                }))}
                value={form.category}
                onSelect={(category) => setForm((f) => ({ ...f, category }))}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
              />
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1.5, scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            onClick={handleSearch}
            className="flex h-10.5 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#B45309] md:ml-auto md:w-56 lg:w-full"
          >
            <IoSearch className="h-4 w-4 shrink-0" />
            <span>Search</span>
          </motion.button>
        </div>

        {/* Footer Stats + Clear */}
        <div className="mt-5 flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500 sm:mt-6 sm:gap-4">
          {stats && (
            <>
              {stats.live > 0 && (
                <>
                  <span className="flex items-center gap-1 font-medium text-[#D97706]">
                    🔥 {stats.live.toLocaleString()} Live{' '}
                    {stats.live === 1 ? 'Auction' : 'Auctions'}
                  </span>
                  <span className="text-slate-300">•</span>
                </>
              )}
              <span>{stats.upcoming.toLocaleString()} Upcoming</span>
              <span className="text-slate-300">•</span>
              <span>{stats.total.toLocaleString()} Vehicles Listed</span>
            </>
          )}

          {hasFilters && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              onClick={clearFilters}
              className="ml-auto flex shrink-0 cursor-pointer items-center gap-1 font-medium text-red-500 transition-colors hover:text-red-600"
            >
              <X size={12} /> Clear filters
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default AuctionSearch;