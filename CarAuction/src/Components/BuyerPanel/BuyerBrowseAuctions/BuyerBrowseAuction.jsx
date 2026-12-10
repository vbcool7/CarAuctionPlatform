
import React, { useEffect, useState } from 'react';
import { Heart, Bookmark, LayoutGrid, List, Car } from 'lucide-react';
import FilterDropdown from '../BuyerSharedComponents/FilterDropdown';
import { UseCountDown } from '../BuyerSharedComponents/UseCountDown';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

import { getPaginationRange } from '../../utils/getPaginationRange';
import { formatLabel, formatPrice } from '../../../utils/formatters';
import { useGetAllAuctions, useGetDistinctMakes, useGetDistinctModel } from '../../../hook/useAuction';
import { useToggleWatchlist } from '../../../hook/useWatchlist';

const getStatusStyles = (status) => {
    switch (status) {
        case "live":
            return "bg-green-50 text-green-700 border border-green-100 shadow-md";

        case "upcoming":
            return "bg-blue-50 text-blue-700 border border-blue-100 shadow-md";

        case "sold":
            return "bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-md";

        case "unsold":
            return "bg-gray-100 text-gray-700 border border-gray-200 shadow-md";

        case "reserve-not-met":
            return "bg-orange-100 text-orange-700 border border-orange-200 shadow-md";

        case "canceled":
            return "bg-red-50 text-red-700 border border-red-100 shadow-md";

        default:
            return "bg-gray-100 text-gray-700 border border-gray-200 shadow-md";
    }
};

const mapFiltersToParams = (filters) => {
    const params = {};
    if (filters.allMakes && filters.allMakes !== 'all') params.make = filters.allMakes;
    if (filters.allModels && filters.allModels !== 'all') params.model = filters.allModels;
    if (filters.priceRange && filters.priceRange !== 'all') params.priceRange = filters.priceRange;
    if (filters.bodyType && filters.bodyType !== 'all') params.bodyType = filters.bodyType;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    return params;
};

// count down timer
export const AuctionCountdown = ({ item }) => {
    const timeLeft = UseCountDown(
        item.auctionStatus === 'live'
            ? item.auctionEndDateTime
            : item.auctionStatus === 'upcoming'
                ? item.auctionStartDateTime
                : null
    );

    if (item.auctionStatus === 'live') {
        return (
            <>
                <p className="text-[11px] text-slate-400">Time Left</p>
                <p className="font-bold text-red-500 text-sm">
                    {timeLeft.days > 0 && `${timeLeft.days}d `}
                    {timeLeft.hours}h {timeLeft.mins}m {timeLeft.secs}s
                </p>
            </>
        );
    }

    if (item.auctionStatus === 'upcoming') {
        return (
            <>
                <p className="text-[11px] text-slate-400">Starts in</p>
                <p className="font-bold text-[#0B1E3D] text-sm">
                    {timeLeft.days > 0 && `${timeLeft.days}d `}
                    {timeLeft.hours}h {timeLeft.mins}m {timeLeft.secs}s
                </p>
            </>
        );
    }

    return null;
}

function BuyerBrowseAuction({ setCurrentPage, setSelectedVehicleId, setPreviousPage }) {

    const [activeTab, setActiveTab] = useState('all');
    const [filters, setFilters] = useState({
        allMakes: '',
        allModels: '',
        allYears: '',
        priceRange: '',
        bodyType: '',
        sortBy: '',
    });

    const params = mapFiltersToParams(filters);

    const [page, setPage] = useState(1);
    const [view, setView] = useState('grid');

    const { data: makesData } = useGetDistinctMakes();
    const { data: modelData } = useGetDistinctModel(filters.allMakes);
    const { data: allAuctions, isLoading, isError } = useGetAllAuctions({ page, limit: 10, tab: activeTab, ...params });
    const { mutate: toggleWatchlist, isPending } = useToggleWatchlist();

    const auctions = allAuctions?.data || [];
    const totalPages = allAuctions?.pagination?.totalPages || 1;
    const limit = 10;

    // tabs
    const tabs = [
        { key: 'all', label: 'All Auctions', },
        { key: 'live', label: 'Live Now', },
        { key: 'upcoming', label: 'Upcoming', },
        { key: 'ended', label: 'Ended', },
        { key: 'canceled', label: 'Canceled', },
    ];

    const filterConfig = [
        {
            label: 'All Makes',
            key: 'allMakes',
            options: makesData?.data || [],
        },
        {
            label: 'All Models',
            key: 'allModels',
            options: modelData?.data || [],
        },
        {
            label: 'Price Range',
            key: 'priceRange',
            options: [
                { label: 'Under 50K', value: '0-50000' },
                { label: '50K - 100K', value: '50000-100000' },
                { label: '100K+', value: '100000-999999999' },
            ],
        },
        {
            label: 'Body Type',
            key: 'bodyType',
            options: ['sedan', 'suv', 'hatchback', 'coupe', 'convertible', 'wagon', 'pickup_truck', 'van', 'minivan', 'roadster', 'crossover'],
        },
        {
            label: 'Sort By',
            key: 'sortBy',
            options: ['price_low_high', 'price_high_low', 'ending_soon', 'newest',],
        },
    ];

    useEffect(() => {
        setPage(1);
    }, [activeTab, filters.allMakes, filters.allModels, filters.priceRange, filters.bodyType, filters.sortBy]);

    const updateFilter = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    // watchlist handler
    const handleWatchlistClick = (e, item) => {
        e.stopPropagation();
        toggleWatchlist(item._id, {
            onSuccess: (data) => {
                toast.success(data?.message || 'Watchlist updated successfully');
            },
            onError: (error) => {
                toast.error(
                    error?.response?.data?.message || 'Failed to update watchlist'
                );
            },
        });
    }

    if (isLoading) return <p className="p-10 text-center">Loading auctions....</p>;
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load auctions list</p>;

    return (
        <div className="w-full pb-8">
            
            {/* Buyer Heading */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="pb-6"
            >
                <h1 className="text-xl md:text-2xl font-bold text-[#0B1E3D]">
                    Browse Auctions
                </h1>
                <p className="pt-1 text-slate-500 text-xs sm:text-sm font-medium">
                    Explore and bid on vehicles from live, upcoming and ended auctions.
                </p>
            </motion.div>

            {/* Tabs + Filter Card */}
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
                className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] w-full space-y-5"
            >
                {/* Tabs */}
                <div className="flex items-center justify-between pb-3 bg-slate-50/75 rounded-2xl px-3 sm:px-4 pt-2 overflow-x-auto no-scrollbar">
                    <div className="flex gap-5 sm:gap-7 whitespace-nowrap">
                        {tabs.map((tab) => {
                            const isTabActive = activeTab === tab.key;
                            return (
                                <button
                                    type="button"
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`pb-2.5 pt-1 text-xs sm:text-sm font-semibold transition-colors relative whitespace-nowrap cursor-pointer ${isTabActive
                                        ? "text-[#0B1E3D]"
                                        : "text-slate-500 hover:text-[#0B1E3D]"
                                        }`}
                                >
                                    <span className="flex items-center gap-1.5">{tab.label}</span>

                                    {isTabActive && (
                                        <motion.div
                                            layoutId="browse-auctions-tab-indicator"
                                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-linear-to-r from-[#D97706] to-[#F59E0B] rounded-full"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        className="hidden md:flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#D97706] transition-colors pb-1 ml-4 shrink-0 cursor-pointer"
                    >
                        <Bookmark size={17} className="text-[#D97706]" />
                        <span>Saved Searches</span>
                    </button>
                </div>

                {/* Filter Row */}
                <div className="flex flex-wrap items-center gap-3">
                    {filterConfig.map(({ label, key, options }) => (
                        <div key={key} className="w-full sm:w-44">
                            <FilterDropdown
                                label={label}
                                options={options.map((opt) =>
                                    typeof opt === "string" ? { label: opt, value: opt } : opt
                                )}
                                value={filters[key]}
                                onChange={(value) => updateFilter(key, value)}
                            />
                        </div>
                    ))}

                    {/* Clear Filters Button */}
                    <button
                        type="button"
                        onClick={() =>
                            setFilters({
                                allMakes: "all",
                                allModels: "all",
                                allYears: "all",
                                priceRange: "all",
                                bodyType: "all",
                                sortBy: "newest",
                            })
                        }
                        className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-amber-50/85 text-xs font-semibold text-[#D97706] hover:bg-amber-100/80 transition-colors cursor-pointer"
                    >
                        Clear Filters
                    </button>
                </div>
            </motion.div>

            {/* Auction Results */}
            <div className="w-full">
                {/* Top Status Line & Grid/List Switcher */}
                <div className="flex flex-wrap justify-between items-center gap-3 my-6">
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">
                        Showing {(page - 1) * limit + 1} –{" "}
                        {Math.min(page * limit, allAuctions?.pagination?.total || 0)} of{" "}
                        {allAuctions?.pagination?.total || 0} auctions
                    </p>

                    <div className="hidden md:flex items-center gap-1 bg-white rounded-xl p-1 shadow-2xs">
                        {[
                            { mode: "grid", icon: LayoutGrid, label: "Grid view" },
                            { mode: "list", icon: List, label: "List view" },
                        ].map(({ mode, icon: ViewIcon, label }) => {
                            const isSelected = view === mode;
                            return (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setView(mode)}
                                    aria-label={label}
                                    className={`relative p-2 rounded-lg transition-colors cursor-pointer ${isSelected
                                        ? "text-white"
                                        : "text-slate-400 hover:text-[#0B1E3D]"
                                        }`}
                                >
                                    {isSelected && (
                                        <motion.span
                                            layoutId="browse-auctions-view-pill"
                                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                                            className="absolute inset-0 rounded-lg bg-[#0B1E3D]"
                                        />
                                    )}
                                    <ViewIcon size={17} className="relative z-10" />
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Cards Grid / List */}
                <div
                    className={`grid gap-6 ${view === "grid"
                        ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                        : "grid-cols-1"
                        }`}
                >
                    {auctions?.length > 0 ? (
                        auctions.map((item, index) => {
                            const status = item.auctionStatus || "Unknown";
                            const statusStyles = getStatusStyles(status);

                            const priceLabel = {
                                live: "Current Bid",
                                upcoming: "Starting Bid",
                                sold: "Winning Bid",
                                unsold: "Starting Bid",
                                "reserve-not-met": "Highest Bid",
                                canceled: "Starting Bid",
                            };

                            const priceValue = {
                                live: item.currentBid,
                                upcoming: item.startingBidPrice,
                                sold: item.currentBid,
                                unsold: item.startingBidPrice,
                                "reserve-not-met": item.currentBid,
                                canceled: item.startingBidPrice,
                            };

                            return (
                                <motion.div
                                    key={item.id || item._id || index}
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 290,
                                        damping: 24,
                                        delay: Math.min(index * 0.04, 0.24),
                                    }}
                                    whileHover={{ y: -4 }}
                                    className={`bg-white rounded-2xl sm:rounded-3xl shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)] hover:shadow-[0_22px_50px_-14px_rgba(11,30,61,0.2)] transition-shadow duration-300 overflow-hidden group flex ${view === "list" ? "flex-col sm:flex-row" : "flex-col"
                                        }`}
                                >
                                    {/* Vehicle Image */}
                                    <div
                                        className={`relative overflow-hidden bg-slate-100 shrink-0 ${view === "list"
                                            ? "h-52 sm:h-auto sm:w-64 lg:w-72"
                                            : "h-48 w-full"
                                            }`}
                                    >
                                        <img
                                            src={item.images?.[0]?.url || null}
                                            alt={formatLabel(item.model) || "Vehicle"}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                        />

                                        {/* Subtle Bottom Scrim */}
                                        <div className="absolute inset-0 bg-linear-to-t from-[#0B1E3D]/40 via-transparent to-transparent pointer-events-none" />

                                        {/* Status Badge */}
                                        <span
                                            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide flex items-center gap-1.5 shadow-2xs ${statusStyles}`}
                                        >
                                            {item.auctionStatus === "live" && (
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                                </span>
                                            )}
                                            {formatLabel(item.auctionStatus)}
                                        </span>

                                        {/* Watchlist Heart Button */}
                                        <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.08 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={(e) => handleWatchlistClick(e, item)}
                                            disabled={isPending}
                                            aria-label="Toggle watchlist"
                                            className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-colors cursor-pointer disabled:opacity-60 ${item.isWatchlisted
                                                ? "bg-rose-500 text-white"
                                                : "bg-white/90 backdrop-blur-sm text-slate-600 hover:bg-white hover:text-rose-500"
                                                }`}
                                        >
                                            <Heart
                                                size={16}
                                                fill={item.isWatchlisted ? "currentColor" : "none"}
                                                strokeWidth={2.2}
                                            />
                                        </motion.button>
                                    </div>

                                    {/* Card Body & Action */}
                                    <div
                                        className={`p-4 sm:p-5 flex-1 flex ${view === "list"
                                            ? "flex-col lg:flex-row lg:items-center justify-between gap-4"
                                            : "flex-col justify-between"
                                            }`}
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <h3 className="font-bold text-[#0B1E3D] text-base sm:text-lg truncate group-hover:text-[#D97706] transition-colors">
                                                    {`${item.year || ""} ${formatLabel(item.make)} ${formatLabel(item.model)}`}
                                                </h3>
                                            </div>

                                            {item.listingId && (
                                                <span className="inline-block mt-1 rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-500">
                                                    {item.listingId}
                                                </span>
                                            )}

                                            <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-4 truncate">
                                                {item.mileage || "NA"} • {formatLabel(item.transmission)} •{" "}
                                                {formatLabel(item.fuelType)}
                                            </p>

                                            {/* Price & Timing Dock */}
                                            <div className="rounded-2xl bg-slate-50/90 p-3 flex justify-between items-end gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-xs text-slate-400 font-medium">
                                                        {priceLabel[item.auctionStatus] || "Price"}
                                                    </p>
                                                    <p className="text-base sm:text-lg font-bold text-[#0B1E3D] mt-0.5 truncate">
                                                        {formatPrice(priceValue[item.auctionStatus] || 0, "AED")}
                                                    </p>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <AuctionCountdown item={item} />

                                                    {["sold", "unsold", "reserve-not-met", "canceled"].includes(
                                                        item.auctionStatus
                                                    ) && (
                                                            <>
                                                                <p className="text-[11px] text-slate-400 mt-1">
                                                                    {item.auctionStatus === "canceled"
                                                                        ? "Canceled on"
                                                                        : "Ended on"}
                                                                </p>

                                                                <p className="font-semibold text-[#0B1E3D] text-xs mt-0.5">
                                                                    {(item.auctionStatus === "canceled"
                                                                        ? item.canceledAt
                                                                        : item.auctionEndDateTime)
                                                                        ? new Date(
                                                                            item.auctionStatus === "canceled"
                                                                                ? item.canceledAt
                                                                                : item.auctionEndDateTime
                                                                        ).toLocaleDateString("en-AE", {
                                                                            timeZone: "Asia/Dubai",
                                                                            day: "2-digit",
                                                                            month: "short",
                                                                            year: "numeric",
                                                                        })
                                                                        : "N/A"}
                                                                </p>
                                                            </>
                                                        )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* CTA Button */}
                                        <div
                                            className={
                                                view === "list"
                                                    ? "w-full lg:w-44 shrink-0"
                                                    : "pt-4 w-full"
                                            }
                                        >
                                            <motion.button
                                                type="button"
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => {
                                                    setSelectedVehicleId(item._id);
                                                    setPreviousPage("browse-auctions");
                                                    setCurrentPage("browse-auctions-detail");
                                                }}
                                                className={`w-full px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${item.auctionStatus === "live"
                                                        ? "bg-linear-to-r from-[#0B1E3D] to-[#16325B] hover:from-[#132C54] hover:to-[#1E4078] text-white shadow-md shadow-[#0B1E3D]/15"
                                                        : item.auctionStatus === "upcoming"
                                                            ? "bg-[#0B1E3D]/8 text-[#0B1E3D] hover:bg-linear-to-r hover:from-[#0B1E3D] hover:to-[#16325B] hover:text-white"
                                                            : item.auctionStatus === "canceled"
                                                                ? "bg-rose-50/90 text-rose-600 hover:bg-rose-100"
                                                                : "bg-slate-100/90 text-[#0B1E3D] hover:bg-[#0B1E3D] hover:text-white"
                                                    }`}
                                            >
                                                {item.auctionStatus === "live"
                                                    ? item.priceType === "fixed_price"
                                                        ? "Buy Now"
                                                        : "Bid Now"
                                                    : item.auctionStatus === "upcoming"
                                                        ? "View Auction"
                                                        : ["sold", "unsold", "reserve-not-met"].includes(item.auctionStatus)
                                                            ? "View Results"
                                                            : "View Details"}
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })
                    ) : (
                        <div className="col-span-full flex flex-col items-center justify-center py-16 px-6 bg-white rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.1)]">
                            <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mb-4">
                                <Car className="w-7 h-7 text-[#D97706]" />
                            </div>

                            <h3 className="text-base sm:text-lg font-bold text-[#0B1E3D]">
                                No Auctions Found
                            </h3>

                            <p className="text-xs sm:text-sm text-slate-400 mt-1 text-center">
                                There are no auctions available at the moment.
                            </p>
                        </div>
                    )}
                </div>

                {/* Borderless Pagination Bar */}
                {totalPages > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl px-4 sm:px-5 py-3.5 mt-6 shadow-[0_14px_38px_-12px_rgba(11,30,61,0.1)]">
                        {/* Page Info */}
                        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
                            <span>Page</span>

                            <span className="inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-lg bg-slate-50 font-bold text-[#0B1E3D]">
                                {page}
                            </span>

                            <span>of</span>

                            <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
                        </div>

                        {/* Page Controls */}
                        <div className="flex items-center gap-1.5 mx-auto sm:mx-0 sm:ml-auto">
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => setPage((p) => p - 1)}
                                disabled={page === 1}
                                className="h-9 px-3.5 flex items-center justify-center rounded-xl bg-slate-50 text-xs font-semibold text-[#0B1E3D] hover:bg-amber-50 hover:text-[#D97706] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                                Previous
                            </motion.button>

                            <div className="flex items-center gap-1">
                                {getPaginationRange(page, totalPages).map((num, idx) =>
                                    num === "..." ? (
                                        <span
                                            key={`dot-${idx}`}
                                            className="w-8 h-9 flex items-center justify-center text-xs font-semibold text-slate-400"
                                        >
                                            ...
                                        </span>
                                    ) : (
                                        <motion.button
                                            type="button"
                                            key={num}
                                            whileTap={{ scale: 0.94 }}
                                            onClick={() => setPage(num)}
                                            className={`w-9 h-9 flex items-center justify-center rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${page === num
                                                ? "bg-[#0B1E3D] text-white shadow-md shadow-[#0B1E3D]/20"
                                                : "bg-slate-50/80 text-slate-600 hover:bg-amber-50 hover:text-[#D97706]"
                                                }`}
                                        >
                                            {num}
                                        </motion.button>
                                    )
                                )}
                            </div>

                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => setPage((p) => p + 1)}
                                disabled={page === totalPages}
                                className="h-9 px-3.5 flex items-center justify-center rounded-xl bg-slate-50 text-xs font-semibold text-[#0B1E3D] hover:bg-amber-50 hover:text-[#D97706] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                                Next
                            </motion.button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default BuyerBrowseAuction;