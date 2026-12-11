
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, SlidersHorizontal, X } from "lucide-react";

import { CATEGORIES } from './Data'
import { motion, AnimatePresence } from "framer-motion";

import { formatLabel } from "../utils/formatters";
import { makeLabel } from "../utils/makeLabels";
import { useListingFilters } from "../hook/useListingFilters";
import { useGetFilterOptions } from "../hook/useVehicle";

// ---------- static options: value = DB enum, label = UI ----------
const TRANSMISSION = [
  { label: "Automatic", value: "automatic" },
  { label: "Manual", value: "manual" },
  { label: "CVT", value: "cvt" },
  { label: "Semi-auto", value: "semi_automatic" },
];

const FUEL = [
  { label: "Petrol", value: "petrol" },
  { label: "Diesel", value: "diesel" },
  { label: "Electric", value: "electric" },
  { label: "Hybrid", value: "hybrid" },
  { label: "Plug-in Hybrid", value: "plug_in_hybrid" },
  { label: "CNG", value: "cng" },
  { label: "LPG", value: "lpg" },
];

const DRIVETRAIN = [
  { label: "FWD", value: "fwd" },
  { label: "RWD", value: "rwd" },
  { label: "AWD", value: "awd" },
  { label: "4WD", value: "4wd" },
];

const CONDITION = [
  { label: "Excellent", value: "excellent" },
  { label: "Good", value: "good" },
  { label: "Fair", value: "fair" },
  { label: "Poor", value: "poor" },
];

const COLORS = [
  { label: "White", value: "white", hex: "#F1F5F9" },
  { label: "Black", value: "black", hex: "#1E293B" },
  { label: "Silver", value: "silver", hex: "#94A3B8" },
  { label: "Grey", value: "grey", hex: "#64748B" },
  { label: "Red", value: "red", hex: "#EF4444" },
  { label: "Blue", value: "blue", hex: "#3B82F6" },
  { label: "Green", value: "green", hex: "#10B981" },
  { label: "Brown", value: "brown", hex: "#92400E" },
  { label: "Gold", value: "gold", hex: "#CA8A04" },
  { label: "Beige", value: "beige", hex: "#D6C7A1" },
  { label: "Orange", value: "orange", hex: "#F97316" },
  { label: "Yellow", value: "yellow", hex: "#EAB308" },
  { label: "Purple", value: "purple", hex: "#8B5CF6" },
  { label: "Charcoal", value: "charcoal", hex: "#36454F" },
  { label: "Navy", value: "navy", hex: "#1E3A5F" },
  { label: "Maroon", value: "maroon", hex: "#800000" },
  { label: "Burgundy", value: "burgundy", hex: "#800020" },
  { label: "Bronze", value: "bronze", hex: "#CD7F32" },
  { label: "Champagne", value: "champagne", hex: "#F7E7CE" },
  { label: "Cream", value: "cream", hex: "#FFFDD0" },
  { label: "Pearl White", value: "pearl_white", hex: "#F8F6F0" },
  { label: "Metallic Grey", value: "metallic_grey", hex: "#8C8C8C" },
  { label: "Matte Black", value: "matte_black", hex: "#282828" },
  { label: "Other", value: "other", hex: "#CBD5E1" },
];

// 3 status buttons of UI -> backend auctionStatus values
const STATUS_GROUPS = {
  live: ["live"],
  upcoming: ["upcoming"],
  ended: ["sold", "unsold", "reserve-not-met"],
};

const AUCTION_UI = [
  { key: "live", label: "Live auctions", dot: "bg-green-500", badge: "bg-green-100 text-green-700", badgeText: "Live" },
  { key: "upcoming", label: "Upcoming", dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700", badgeText: "Soon" },
  { key: "ended", label: "Ended", dot: "bg-gray-400", badge: "bg-gray-100 text-gray-500", badgeText: "Ended" },
];

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 1980;
const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR - MIN_YEAR + 1 }, (_, i) => CURRENT_YEAR - i);
const MAX_MILEAGE = 200000;

// URL parameter keys included in the active filter count
const FILTER_KEYS = [
  "category", "status", "make", "model", "yearMin", "yearMax", "mileageMax",
  "transmission", "fuelType", "drivetrain", "exteriorColor", "condition",
];

const csv = (v) => (v ? v.split(",") : []);

// ---------- small UI pieces ----------
function Checkbox({ checked }) {
  return (
    <motion.div
      animate={{
        scale: checked ? 1.04 : 1,
      }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      className={`h-4 w-4 rounded-md flex items-center justify-center shrink-0 transition-colors duration-200 shadow-2xs ${checked
        ? "bg-linear-to-tr from-[#D97706] to-[#F59E0B] text-white shadow-[#D97706]/25"
        : "bg-slate-100/95 text-transparent"
        }`}
    >
      <motion.svg
        width="9"
        height="7"
        viewBox="0 0 9 7"
        fill="none"
        initial={false}
        animate={{
          opacity: checked ? 1 : 0,
          scale: checked ? 1 : 0.65,
        }}
        transition={{ duration: 0.15 }}
      >
        <path
          d="M1 3.5L3.5 6L8 1"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    </motion.div>
  );
}

function FilterSection({ title, isOpen, onToggle, children }) {
  return (
    <div className="py-1.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-xl text-left transition-colors duration-200 hover:bg-slate-50/90 cursor-pointer group"
      >
        <span className="text-xs sm:text-sm font-bold text-[#0B1E3D] tracking-tight group-hover:text-[#D97706] transition-colors">
          {title}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-slate-400 group-hover:text-[#D97706] shrink-0"
        >
          <ChevronDown size={15} strokeWidth={2.2} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="filter-section-content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pt-1 pb-2.5 px-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Reusable list component: items = [{ label, value, hex? }], selected = [value]
function CheckList({
  items,
  selected,
  onToggle,
  showSearch = false,
  limit = Infinity,
  emptyText = "No options",
}) {
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);

  if (!items.length) {
    return (
      <p className="text-xs font-medium text-slate-400 px-2 py-1">
        {emptyText}
      </p>
    );
  }

  const filtered = items.filter((i) =>
    i.label.toLowerCase().includes(search.toLowerCase())
  );
  const visible = showAll ? filtered : filtered.slice(0, limit);

  return (
    <div className="space-y-2">
      {showSearch && (
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="w-full rounded-xl bg-slate-50/90 border border-slate-200 focus:bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0B1E3D] placeholder:text-slate-400 placeholder:font-normal shadow-2xs outline-none transition-all duration-200 focus:ring-1 focus:ring-[#D97706]"
        />
      )}

      {visible.length > 0 ? (
        <div className="space-y-1">
          {visible.map((item) => {
            const isChecked = selected.includes(item.value);

            return (
              <motion.div
                key={item.value}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.14 }}
                onClick={() => onToggle(item.value)}
                className={`flex items-center gap-2.5 py-2 px-2.5 rounded-xl cursor-pointer transition-colors duration-150 ${isChecked
                  ? "bg-amber-50/85 text-[#0B1E3D]"
                  : "hover:bg-slate-50/90 text-slate-700"
                  }`}
              >
                <Checkbox checked={isChecked} />
                {item.hex && (
                  <span
                    style={{ backgroundColor: item.hex }}
                    className="h-4 w-4 rounded-full shrink-0 shadow-2xs ring-2 ring-white"
                  />
                )}
                <span
                  className={`text-xs sm:text-sm truncate ${isChecked
                    ? "font-bold text-[#0B1E3D]"
                    : "font-medium text-slate-700"
                    }`}
                >
                  {item.label}
                </span>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs font-medium text-slate-400 px-2 py-1">
          {emptyText}
        </p>
      )}

      {filtered.length > limit && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowAll(!showAll)}
          className="mt-1 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold text-[#D97706] hover:bg-amber-50/80 hover:text-[#B45309] transition-colors duration-150 cursor-pointer"
        >
          {showAll ? (
            <>
              <ChevronUp size={14} strokeWidth={2.3} />
              <span>Show less</span>
            </>
          ) : (
            <>
              <ChevronDown size={14} strokeWidth={2.3} />
              <span>Show all {filtered.length}</span>
            </>
          )}
        </motion.button>
      )}
    </div>
  );
}

function PriceInputs({ min, max, onApply }) {
  const [from, setFrom] = useState(min || "");
  const [to, setTo] = useState(max || "");
  const cls = "w-full min-w-0 rounded-xl bg-slate-50/90 px-3 py-2.5 text-xs sm:text-sm text-[#0B1E3D] outline-none focus:ring-1 focus:ring-[#D97706]";

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onApply({ priceMin: from, priceMax: to }); }}
      className="space-y-2"
    >
      <div className="flex gap-2">
        <input type="number" min="0" placeholder="Min AED" value={from} onChange={(e) => setFrom(e.target.value)} className={cls} />
        <input type="number" min="0" placeholder="Max AED" value={to} onChange={(e) => setTo(e.target.value)} className={cls} />
      </div>
      <button type="submit" className="w-full rounded-xl bg-amber-50 py-2 text-xs font-bold text-[#D97706] cursor-pointer">
        Apply price
      </button>
    </form>
  );
}

// ---------- main ----------
function VehicleListFilter() {

  const { params, setFilter, setFilters, clearAll } = useListingFilters();
  const { data: options } = useGetFilterOptions(params.category);

  const [openSections, setOpenSections] = useState({
    category: true, make: true, model: true, year: true, mileage: true,
    transmission: false, fuel: false, drive: false, color: false, condition: false, auction: true,
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // mileage slider: drag ke dauran local state, chhodne pe URL update (har tick pe API call nahi)
  const [mileage, setMileage] = useState(Number(params.mileageMax) || MAX_MILEAGE);
  useEffect(() => {
    setMileage(Number(params.mileageMax) || MAX_MILEAGE);
  }, [params.mileageMax]);

  const commitMileage = () => setFilter("mileageMax", mileage < MAX_MILEAGE ? mileage : null);

  const toggleSection = (key) => setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  // ---- selected values (URL se) ----
  const selected = {
    category: csv(params.category),
    make: csv(params.make),
    model: csv(params.model),
    transmission: csv(params.transmission),
    fuelType: csv(params.fuelType),
    drivetrain: csv(params.drivetrain),
    exteriorColor: csv(params.exteriorColor),
    condition: csv(params.condition),
    status: csv(params.status),
  };

  // generic toggle (category, transmission, fuel, ...)
  const toggle = (key, value) => {
    const current = selected[key];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    setFilters({ [key]: next });
  };

  // category toggle: if bike-only then remoe drivetrain
  const toggleCategory = (value) => {
    const cur = selected.category;
    const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    const onlyBike = next.length > 0 && next.every((c) => c === "motorcycle");
    setFilters({
      category: next,
      make: [],
      model: [],
      ...(onlyBike ? { drivetrain: [] } : {})
    });
  };

  const bikeOnly =
    selected.category.length > 0 && selected.category.every((c) => c === "motorcycle");

  // ---- make / model (DB se) ----
  const makeOptions = options?.makes || [];
  const makeItems = makeOptions
    .map((m) => ({ label: makeLabel(m.make), value: m.make }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const modelItems = [...new Set(
    makeOptions.filter((m) => selected.make.includes(m.make)).flatMap((m) => m.models)
  )].sort().map((m) => ({ label: formatLabel(m), value: m }));

  // make hatane par uske models bhi hatao, warna URL mein stale model reh jata hai
  const toggleMake = (value) => {
    const nextMakes = selected.make.includes(value)
      ? selected.make.filter((v) => v !== value)
      : [...selected.make, value];

    const allowedModels = makeOptions
      .filter((m) => nextMakes.includes(m.make))
      .flatMap((m) => m.models);

    setFilters({
      make: nextMakes,
      model: selected.model.filter((m) => allowedModels.includes(m)),
    });
  };

  // ---- auction status (UI group -> backend statuses) ----
  const isStatusActive = (key) => STATUS_GROUPS[key].every((s) => selected.status.includes(s));

  const toggleStatus = (key) => {
    const group = STATUS_GROUPS[key];
    const next = isStatusActive(key)
      ? selected.status.filter((s) => !group.includes(s))
      : [...new Set([...selected.status, ...group])];
    setFilters({ status: next });
  };

  const activeCount = FILTER_KEYS.filter((k) => params[k]).length;

  const selectClass =
    "flex-1 min-w-0 bg-slate-50/90 focus:bg-white rounded-xl text-xs sm:text-sm font-medium text-[#0B1E3D] px-3 py-2.5 shadow-2xs outline-none transition-all duration-200 focus:ring-4 focus:ring-amber-500/15 cursor-pointer";

  const sidebarContent = (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 w-full shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4 pb-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] shrink-0">
            <SlidersHorizontal size={15} strokeWidth={2.2} />
          </div>
          <span className="text-sm font-extrabold text-[#0B1E3D] tracking-tight truncate">
            Filters
          </span>
          {activeCount > 0 && (
            <span className="text-[11px] bg-linear-to-r from-[#D97706] to-[#F59E0B] text-white font-bold px-2 py-0.5 rounded-full shadow-2xs shrink-0">
              {activeCount}
            </span>
          )}
        </div>

        {activeCount > 0 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={clearAll}
            className="text-xs font-bold text-rose-600 hover:bg-rose-50/90 px-2.5 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <X size={13} strokeWidth={2.3} />
            <span>Clear all</span>
          </motion.button>
        )}
      </div>

      {/* Basic Filters */}
      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2.5 mb-1.5">
        Basic filters
      </p>

      {/* ============= category ============= */}
      <FilterSection
        title="Category"
        isOpen={openSections.category}
        onToggle={() => toggleSection("category")}
      >
        <CheckList
          items={CATEGORIES}
          selected={selected.category}
          onToggle={toggleCategory}
          limit={6}
        />
      </FilterSection>

      {/* ============= make ============= */}
      <FilterSection
        title="Make"
        isOpen={openSections.make}
        onToggle={() => toggleSection("make")}
      >
        <CheckList
          items={makeItems}
          selected={selected.make}
          onToggle={toggleMake}
          showSearch
          limit={5}
          emptyText="No makes available"
        />
      </FilterSection>

      {/* ============= model ============= */}
      <FilterSection
        title="Model"
        isOpen={openSections.model}
        onToggle={() => toggleSection("model")}
      >
        <CheckList
          items={modelItems}
          selected={selected.model}
          onToggle={(v) => toggle("model", v)}
          showSearch
          limit={5}
          emptyText="Select a make first"
        />
      </FilterSection>


      <FilterSection title="Price (AED)" isOpen={openSections.price} onToggle={() => toggleSection("price")}>
        <PriceInputs
          key={`${params.priceMin}-${params.priceMax}`}
          min={params.priceMin}
          max={params.priceMax}
          onApply={setFilters}
        />
      </FilterSection>

      {/* ============= year ============= */}
      <FilterSection
        title="Year"
        isOpen={openSections.year}
        onToggle={() => toggleSection("year")}
      >
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={params.yearMin || ""}
            onChange={(e) => setFilter("yearMin", e.target.value)}
            className={selectClass}
          >
            <option value="">From</option>

            {YEAR_OPTIONS.map((y) => (
              <option
                key={y}
                value={y}
                disabled={params.yearMax && y > Number(params.yearMax)}
              >
                {y}
              </option>
            ))}
          </select>

          <select
            value={params.yearMax || ""}
            onChange={(e) => setFilter("yearMax", e.target.value)}
            className={selectClass}
          >
            <option value="">To</option>

            {YEAR_OPTIONS.map((y) => (
              <option
                key={y}
                value={y}
                disabled={params.yearMin && y < Number(params.yearMin)}
              >
                {y}
              </option>
            ))}
          </select>
        </div>
      </FilterSection>

      {/* ============= mileage ============= */}
      <FilterSection
        title="Mileage"
        isOpen={openSections.mileage}
        onToggle={() => toggleSection("mileage")}
      >
        <div className="space-y-2.5 rounded-2xl bg-slate-50/90 p-3 shadow-2xs">
          <input
            type="range"
            min={0}
            max={MAX_MILEAGE}
            step={5000}
            value={mileage}
            onChange={(e) => setMileage(Number(e.target.value))}
            onMouseUp={commitMileage}
            onTouchEnd={commitMileage}
            onKeyUp={commitMileage}
            className="w-full accent-[#D97706] cursor-pointer"
          />
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
            <span>0 km</span>
            <span className="text-[#0B1E3D] font-bold">
              Up to {mileage.toLocaleString()} km
            </span>
            <span>200,000 km</span>
          </div>
        </div>
      </FilterSection>

      {/* Advanced Filters */}
      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2.5 mt-4 mb-1.5">
        Advanced filters
      </p>

      {/* ============= transmission ============= */}
      <FilterSection
        title="Transmission"
        isOpen={openSections.transmission}
        onToggle={() => toggleSection("transmission")}
      >
        <CheckList
          items={TRANSMISSION}
          selected={selected.transmission}
          onToggle={(v) => toggle("transmission", v)}
        />
      </FilterSection>

      {/* ============= fuel type ============= */}
      <FilterSection
        title="Fuel type"
        isOpen={openSections.fuel}
        onToggle={() => toggleSection("fuel")}
      >
        <CheckList
          items={FUEL}
          selected={selected.fuelType}
          onToggle={(v) => toggle("fuelType", v)}
        />
      </FilterSection>

      {/* ============= drive type ============= */}
      {!bikeOnly && (
        <FilterSection
          title="Drive type"
          isOpen={openSections.drive}
          onToggle={() => toggleSection("drive")}
        >
          <CheckList
            items={DRIVETRAIN}
            selected={selected.drivetrain}
            onToggle={(v) => toggle("drivetrain", v)}
          />
        </FilterSection>
      )}

      {/* ============= color ============= */}
      <FilterSection
        title="Color"
        isOpen={openSections.color}
        onToggle={() => toggleSection("color")}
      >
        <CheckList
          items={COLORS}
          selected={selected.exteriorColor}
          onToggle={(v) => toggle("exteriorColor", v)}
        />
      </FilterSection>

      {/* ============= condition ============= */}
      <FilterSection
        title="Vehicle condition"
        isOpen={openSections.condition}
        onToggle={() => toggleSection("condition")}
      >
        <CheckList
          items={CONDITION}
          selected={selected.condition}
          onToggle={(v) => toggle("condition", v)}
        />
      </FilterSection>

      {/* Auction Filters */}
      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2.5 mt-4 mb-2">
        Auction filters
      </p>

      <div className="space-y-1.5">
        {AUCTION_UI.map(({ key, label, dot, badge, badgeText }) => {

          const active = isStatusActive(key);
          const partial = !active && STATUS_GROUPS[key].some((s) => selected.status.includes(s));
          const shownText = partial
            ? STATUS_GROUPS[key].filter((s) => selected.status.includes(s)).map(formatLabel).join(", ")
            : badgeText;

          return (
            <motion.div
              key={key}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.14 }}
              onClick={() => toggleStatus(key)}
              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${active
                ? "bg-amber-50/90 text-[#0B1E3D] shadow-2xs"
                : "bg-slate-50/70 hover:bg-slate-50 text-slate-700"
                }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-2 h-2 rounded-full shrink-0 ${dot}`} />
                <span
                  className={`text-xs sm:text-sm truncate ${active || partial ? "font-bold text-[#0B1E3D]" : "font-medium text-slate-700"
                    }`}
                >
                  {label}
                </span>
              </div>
              <span
                className={`text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full font-bold shrink-0 ${badge}`}
              >
                {shownText}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <div className="lg:hidden">
        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setMobileOpen(true)}
          aria-label="Open filters"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0B1E3D] shadow-[0_10px_28px_-10px_rgba(11,30,61,0.16)] hover:bg-amber-50/75 transition-all duration-200 cursor-pointer"
        >
          <SlidersHorizontal size={15} strokeWidth={2.2} className="text-[#D97706] shrink-0" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-linear-to-r from-[#D97706] to-[#F59E0B] px-1.5 text-[11px] font-extrabold text-white shadow-2xs">
              {activeCount}
            </span>
          )}
        </motion.button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              key="mobile-filter-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-[#0B1E3D]/60 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />

            <motion.div
              key="mobile-filter-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="relative left-0 top-0 bottom-0 z-10 w-[85vw] max-w-80 h-full overflow-y-auto bg-slate-50/95 p-4 shadow-[0_24px_60px_-15px_rgba(11,30,61,0.35)] hide-scrollbar"
            >
              <div className="flex items-center justify-end mb-4 px-1">
                {/* <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-[#0B1E3D] tracking-tight">
                    Filters
                  </span>
                  {activeCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-linear-to-r from-[#D97706] to-[#F59E0B] px-1.5 text-[11px] font-extrabold text-white">
                      {activeCount}
                    </span>
                  )}
                </div> */}

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close filters"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0B1E3D] shadow-2xs hover:bg-[#D97706] hover:text-white transition-colors duration-200 cursor-pointer"
                >
                  <X size={16} strokeWidth={2.3} />
                </motion.button>
              </div>

              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden lg:block shrink-0 rounded-2xl sm:rounded-3xl">
        {sidebarContent}
      </div>
    </>
  );
}

export default VehicleListFilter;