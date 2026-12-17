
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiViewGrid, HiViewList, HiCheckCircle } from 'react-icons/hi';
import {
  HiCamera, HiOutlineHeart, HiOutlineCog, HiOutlineTruck, HiOutlineBeaker, HiOutlineViewGrid,
  HiOutlineAdjustments, HiX,
} from 'react-icons/hi';
import { IoCalendarNumberOutline, IoHammerOutline, IoPeopleOutline, IoTimeOutline } from 'react-icons/io5';
import AuctionSideFilter from './SharedComponents/AuctionSideFilter';
import AuctionBottomFeaturesBar from './SharedComponents/AuctionBottomFeaturesBar';
import SearchBar from './SharedComponents/SearchBar';
import FilterDropdown from './SharedComponents/FilterDropdown';
import Loader from './Loader';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

import useAuthStore from '../store/useAuthStore';
import { useGetPublicAuctions, useGetPublicAuctionStats } from '../hook/useAuction';
import { formatLabel, formatPrice } from '../utils/formatters';
import { UseCountdown } from './SharedComponents/UseCountdown';
import { useGetWatchlistIds, useToggleWatchlist } from '../hook/useWatchlist';
import Pagination from './Pagination';

const points = [
  {
    title: 'Bid in real time',
    description: 'Place live bids and see updates instantly as the auction progresses.',
  },
  {
    title: 'Never miss a deadline',
    description: 'Track the countdown timer so you never lose out in the final moments.',
  },
  {
    title: 'Transparent bidding',
    description: 'View current bids and bidder activity before you commit.',
  },
  {
    title: 'Free to register and participate',
    description: 'Join any live auction at no cost and start bidding right away.',
  },
];

const filterConfig = [
  {
    label: 'Sort By',
    key: 'sort',
    options: [
      { label: 'Ending Soon', value: 'ending_soon' },
      { label: 'Newest Listed', value: 'newest' },
      { label: 'Price: Low to High', value: 'price_low' },
      { label: 'Price: High to Low', value: 'price_high' },
    ]
  },
];

const mapFiltersToParams = (filters, search) => {
  const params = {};

  if (filters.sort) params.sort = filters.sort;
  if (search) params.search = search;

  return params;
};

const AuctionTimeLeft = ({ auctionEndDateTime }) => {
  const timeLeft = UseCountdown(auctionEndDateTime);

  return (
    <p className="flex items-center gap-1 text-[13px] font-bold text-[#D97706] mt-0.5">
      {timeLeft.days > 0
        ? `${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.mins}m ${timeLeft.secs}s`
        : `${timeLeft.hours}h ${timeLeft.mins}m ${timeLeft.secs}s`}
    </p>
  );
};

const fmt = (v) => (v == null ? '--' : Number(v).toLocaleString());

function LiveAuctions() {

  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);

  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({ sortBy: 'ending_soon' });
  const [sidebarFilters, setSidebarFilters] = useState({});
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const params = mapFiltersToParams(filters, debouncedSearch);

  const { data, isLoading, isError } = useGetPublicAuctions({
    status: 'live', page, limit: 10, ...params,
    category: sidebarFilters.vehicleType,
    make: sidebarFilters.make,
    fuelType: sidebarFilters.fuelType,
    emirate: sidebarFilters.emirate,
    minPrice: sidebarFilters.minPrice,
    maxPrice: sidebarFilters.maxPrice,
  });

  const { data: watchlistIds } = useGetWatchlistIds();
  const { mutate: toggleWatchlist, isPending, variables: pendingId } = useToggleWatchlist();
  const { data: s } = useGetPublicAuctionStats('live');

  const liveVehicles = data?.data ?? [];
  const totalPages = data?.pagination?.totalPages || 1;

  // debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [filters, debouncedSearch, sidebarFilters]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  if (isLoading) return <Loader />
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load live auctions</p>;

  const stats = [
    { label: 'Live Auctions', value: fmt(s?.auctions), icon: <IoCalendarNumberOutline className="text-blue-600" />, bgColor: 'bg-blue-50' },
    { label: 'Total Bids', value: fmt(s?.totalBids), icon: <IoHammerOutline className="text-emerald-600" />, bgColor: 'bg-emerald-50' },
    { label: 'Active Bidders', value: fmt(s?.activeBidders), icon: <IoPeopleOutline className="text-purple-600" />, bgColor: 'bg-purple-50' },
    { label: 'Ending Today', value: fmt(s?.endingToday), icon: <IoTimeOutline className="text-orange-600" />, bgColor: 'bg-orange-50' },
  ];

  // watchlist handler
  const handleWatchlistClick = (e, vehicle) => {
    e.stopPropagation();

    if (!token) {
      toast.info('Please login to add vehicles to your watchlist');
      navigate('/login');
      return;
    }

    toggleWatchlist(vehicle._id, {
      onSuccess: (data) => {
        toast.success(data?.message || 'Watchlist updated successfully');
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message || 'Failed to update watchlist'
        );
      },
    });
  };

  return (
    <section className="w-full overflow-x-clip bg-slate-50/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-5 lg:px-6">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 290, damping: 24 }}
          className="mb-6 w-full min-w-0 sm:mb-8"
        >
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.05 }}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#B45309] uppercase shadow-2xs sm:gap-2 sm:px-3 sm:text-[11px]"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D97706] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D97706]" />
            </span>
            <span className="truncate">Live Bidding Floor</span>
          </motion.div>

          <div className="mt-2 flex items-center gap-2.5 sm:mt-2.5 sm:gap-3">
            <motion.span
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22, delay: 0.08 }}
              className="h-6 w-1 shrink-0 origin-top rounded-full bg-[#D97706] sm:h-8"
            />

            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 }}
              className="min-w-0 truncate text-xl font-extrabold tracking-tight text-[#0B1E3D] sm:text-3xl"
            >
              Live Auctions
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26, delay: 0.15 }}
            className="mt-1 pl-3.5 text-xs leading-relaxed text-slate-500 sm:mt-1.5 sm:pl-4 sm:text-sm md:text-[15px]"
          >
            Explore and bid on vehicles in live auctions.
          </motion.p>
        </motion.div>

        {/* Stats Grid — Navy Header + Crisp White Card Style */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const isLiveOrUrgent = index === 0 || index === 3;

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 22,
                  mass: 0.9,
                  delay: index * 0.07,
                }}
                whileHover="hovered"
                whileTap={{ scale: 0.975 }}
                className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_30px_-18px_rgba(11,30,61,0.18)] transition-colors duration-200 hover:border-[#D97706] hover:shadow-[0_20px_42px_-18px_rgba(11,30,61,0.26)]"
              >
                {/* Top Navy Header Strip */}
                <div className="relative flex items-center justify-between gap-2 bg-[#0B1E3D] px-4 py-2.5 text-white">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-200 uppercase">
                    {isLiveOrUrgent && (
                      <span className="relative flex h-2 w-2 shrink-0">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                      </span>
                    )}
                    <span className="truncate">{stat.label}</span>
                  </span>

                  <motion.div
                    variants={{
                      hovered: { scale: 1.15, rotate: -10 },
                    }}
                    transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm shadow-2xs ${stat.bgColor}`}
                  >
                    {stat.icon}
                  </motion.div>

                  {/* Amber Sweep Bar Under Navy Header */}
                  <motion.span
                    variants={{
                      hovered: { scaleX: 1, opacity: 1 },
                    }}
                    initial={{ scaleX: 0, opacity: 0 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-linear-to-r from-[#D97706] via-amber-400 to-amber-300"
                  />
                </div>

                {/* Body: Primary Value + Footer Status */}
                <motion.div
                  variants={{
                    hovered: { y: -2 },
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="flex flex-1 flex-col justify-between p-4 sm:p-5"
                >
                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.35,
                      ease: [0.22, 1, 0.36, 1],
                      delay: index * 0.07 + 0.1,
                    }}
                    className="truncate text-2xl font-extrabold tracking-tight text-[#0B1E3D] tabular-nums sm:text-3xl"
                  >
                    {stat.value}
                  </motion.p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                    <span className="truncate font-medium text-slate-500">
                      {index === 3 ? 'Closing soon' : 'Real-time count'}
                    </span>

                    <motion.span
                      variants={{
                        hovered: { x: 3 },
                      }}
                      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                      className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-[#B45309] ring-1 ring-inset ring-amber-200/80 transition-colors group-hover:bg-[#D97706] group-hover:text-white group-hover:ring-[#D97706]"
                    >
                      Active
                    </motion.span>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* ----------------- MAIN LAYOUT ----------------- */}
        <div className="mt-10 flex flex-col gap-6 md:mt-14 lg:flex-row lg:items-start">

          {/* =========================== Left =========================== */}
          <div className="w-full min-w-0 space-y-4 lg:w-[70%]">

            {/* Tab */}
            <div className="mb-4 border-b border-slate-200">
              <button
                type="button"
                className="cursor-pointer border-b-2 border-[#D97706] px-1 pb-3 text-sm font-semibold text-[#D97706]"
              >
                All Lives
              </button>
            </div>

            {/* Search Bar + Dropdowns + Mobile Filter Btn + Desktop View Toggle */}
            <div className="mt-4 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="relative w-full min-w-0 sm:flex-1">
                {SearchBar && (
                  <SearchBar
                    placeholder="Search by make, model, year or listing ID..."
                    value={search}
                    onChange={(value) => setSearch(value)}
                  />
                )}
              </div>

              <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
                {filterConfig.map(({ label, key, options }) => (
                  <div key={key} className="min-w-0 flex-1 sm:flex-initial">
                    {FilterDropdown && (
                      <FilterDropdown
                        label={label}
                        options={options}
                        value={filters[key]}
                        onChange={(value) => updateFilter(key, value)}
                      />
                    )}
                  </div>
                ))}

                {/* Mobile & Tablet Filter Button (hidden on lg desktop where sidebar is visible) */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  onClick={() => setMobileFilterOpen(true)}
                  className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-[#0B1E3D] shadow-2xs transition-colors hover:border-[#D97706] hover:bg-amber-50/60 hover:text-[#D97706] lg:hidden"
                >
                  <HiOutlineAdjustments size={18} className="text-[#D97706]" />
                  <span>Filters</span>
                </motion.button>

                {/* View Toggle — hidden on mobile, visible from md up */}
                <div className="hidden h-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs md:flex">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setView('grid')}
                    aria-label="Grid view"
                    className={`cursor-pointer px-3 py-2 transition-colors ${view === 'grid'
                      ? 'bg-amber-50 text-[#D97706]'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                      }`}
                  >
                    <HiViewGrid size={20} />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setView('list')}
                    aria-label="List view"
                    className={`cursor-pointer border-l border-slate-200 px-3 py-2 transition-colors ${view === 'list'
                      ? 'bg-amber-50 text-[#D97706]'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                      }`}
                  >
                    <HiViewList size={20} />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* ====== List / Grid ====== */}
            <div className="space-y-4 pt-1">
              {liveVehicles.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-2xs"
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
                    <HiOutlineTruck className="text-[#D97706]" size={28} />
                  </div>

                  <h3 className="text-base font-bold text-[#0F172A]">
                    No Live Auctions Found
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    There are currently no live auctions available.
                  </p>
                </motion.div>
              ) : (
                <div
                  className={
                    view === 'grid'
                      ? 'grid grid-cols-1 gap-4 md:grid-cols-2'
                      : 'space-y-4'
                  }
                >
                  {liveVehicles.map((vehicle, index) => {
                    const isWatchlisted = !!watchlistIds?.has(vehicle._id);
                    const isToggling = isPending && pendingId === vehicle._id;
                    const isGrid = view === 'grid';

                    return (
                      <motion.div
                        key={vehicle._id || index}
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                          type: 'spring',
                          stiffness: 290,
                          damping: 24,
                          delay: Math.min(index * 0.04, 0.2),
                        }}
                        whileHover={{ y: -3 }}
                        className={`flex w-full min-w-0 gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-all duration-300 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-200/60 ${isGrid ? 'flex-col md:flex-col' : 'flex-col md:flex-row'
                          }`}
                      >
                        {/* 1. Image Section */}
                        <div
                          className={`group relative shrink-0 overflow-hidden rounded-xl bg-slate-100 ${isGrid
                            ? 'h-48 w-full'
                            : 'h-52 w-full sm:h-56 md:h-48 md:w-64 lg:h-52 lg:w-72'
                            }`}
                        >
                          <img
                            src={vehicle.image}
                            alt={`${vehicle.year} ${formatLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />

                          {/* Live Badge */}
                          <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-[#D97706] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase shadow-lg backdrop-blur-md">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                            </span>
                            Live
                          </div>

                          {/* Photo Count */}
                          <div className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                            <HiCamera size={14} /> {vehicle.imageCount ?? 0} Photos
                          </div>
                        </div>

                        {/* 2. Details Section */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[10px] font-extrabold tracking-[0.2em] text-[#D97706] uppercase">
                                Live Auction
                              </span>
                              <span className="shrink-0 rounded border border-slate-100 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-400">
                                {vehicle.listingId || 'NA'}
                              </span>
                            </div>

                            <h3 className="mt-1 truncate text-base font-bold leading-tight text-[#0F172A] sm:text-lg">
                              {`${vehicle.year} ${formatLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                            </h3>

                            {/* Quick Specs */}
                            <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12px] text-slate-600">
                              {[
                                { icon: HiOutlineCog, val: formatLabel(vehicle.transmission) },
                                { icon: HiOutlineTruck, val: formatLabel(vehicle.bodyType) },
                                { icon: HiOutlineBeaker, val: formatLabel(vehicle.fuelType) },
                                { icon: HiOutlineViewGrid, val: formatLabel(vehicle.drivetrain) },
                              ].map((spec, i) => {
                                const SpecIcon = spec.icon;
                                return (
                                  <div
                                    key={i}
                                    className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5"
                                  >
                                    <SpecIcon className="shrink-0 text-[#D97706]" size={14} />
                                    <span className="truncate">{spec.val}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Footer: Metadata + Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3">
                            <div className="flex flex-wrap gap-5 sm:gap-7">
                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                  {vehicle.priceType === 'fixed_price'
                                    ? 'Buy Now Price'
                                    : (vehicle.totalBids ?? 0) > 0
                                      ? 'Current Bid'
                                      : 'Starting Bid'}
                                </p>

                                <p className="mt-0.5 truncate text-sm font-bold text-[#0F172A] sm:text-base">
                                  {formatPrice(
                                    vehicle.priceType === 'fixed_price'
                                      ? vehicle.buyNowPrice
                                      : (vehicle.totalBids ?? 0) > 0
                                        ? vehicle.currentBid
                                        : vehicle.startingBidPrice
                                  )}
                                </p>
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                  Location
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 truncate text-[13px] font-semibold text-[#0F172A]">
                                  {formatLabel(vehicle.emirate)}
                                </p>
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                  Time Left
                                </p>
                                <div className="mt-0.5">
                                  {AuctionTimeLeft && (
                                    <AuctionTimeLeft
                                      auctionEndDateTime={vehicle.auctionEndDateTime}
                                    />
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                              <motion.button
                                type="button"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                                onClick={() => navigate(`/live-auction-detail/${vehicle._id}`)}
                                className="flex-1 cursor-pointer rounded-xl bg-[#0B1E3D] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-md transition-colors hover:bg-[#1e3a6a] hover:shadow-lg sm:flex-initial"
                              >
                                View Details
                              </motion.button>

                              <motion.button
                                type="button"
                                whileHover={{ scale: 1.06 }}
                                whileTap={{ scale: 0.92 }}
                                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                onClick={(e) => handleWatchlistClick(e, vehicle)}
                                disabled={isToggling}
                                aria-label="Toggle watchlist"
                                className={`cursor-pointer rounded-xl border p-2.5 transition-colors disabled:opacity-50 ${isWatchlisted
                                  ? 'border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100'
                                  : 'border-slate-200 bg-white text-slate-400 hover:border-rose-300 hover:text-rose-500'
                                  }`}
                              >
                                <HiOutlineHeart
                                  size={18}
                                  className={isWatchlisted ? 'fill-current' : ''}
                                />
                              </motion.button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  setPage={setPage}
                />
              )}
            </div>
          </div>

          {/* =========================== Right (Desktop Sidebar) =========================== */}
          <div className="hidden w-full min-w-0 space-y-4 lg:block lg:w-[30%]">

            {/* Auction Filter */}
            {AuctionSideFilter && (
              <AuctionSideFilter variant="live" onApply={setSidebarFilters} />
            )}

            {/* Live Auction FAQs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ type: 'spring', stiffness: 290, damping: 24 }}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
            >
              <div className="mb-4 flex items-center gap-2">
                <h3 className="truncate text-sm font-bold tracking-tight text-[#0F172A] sm:text-base">
                  Why Bid in Live Auctions?
                </h3>
              </div>

              <div className="space-y-3">
                {points.map((point, index) => (
                  <motion.div
                    key={point.title || index}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      type: 'spring',
                      stiffness: 310,
                      damping: 24,
                      delay: index * 0.06,
                    }}
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.99 }}
                    className="group flex min-w-0 items-start gap-2.5 rounded-xl border border-transparent p-2 transition-colors duration-200 hover:border-amber-200/70 hover:bg-amber-50/40"
                  >
                    <motion.span
                      whileHover={{ scale: 1.15, rotate: 6 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-[#D97706] transition-colors group-hover:bg-amber-100"
                    >
                      <HiCheckCircle size={16} />
                    </motion.span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#0B1E3D]">
                        {point.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                        {point.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* =========================== Mobile / Tablet Filter Drawer =========================== */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex justify-end lg:hidden">

            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 30 }}
              className="relative z-10 flex h-full w-full max-w-sm flex-col bg-slate-50 shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
                <div className="flex items-center gap-2">
                  <HiOutlineAdjustments size={20} className="text-[#D97706]" />
                  <h2 className="text-base font-bold text-[#0B1E3D]">
                    Filter Live Auctions
                  </h2>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  <HiX size={18} />
                </motion.button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-4">
                {AuctionSideFilter && (
                  <AuctionSideFilter
                    variant="live"
                    onApply={(appliedFilters) => {
                      setSidebarFilters(appliedFilters);
                      setMobileFilterOpen(false);
                    }}
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ====== Auction Footer ======= */}
      {AuctionBottomFeaturesBar && <AuctionBottomFeaturesBar />}
    </section>
  )
}

export default LiveAuctions;