
import React, { useState } from 'react';
import { Navigation } from 'swiper/modules';
import { Gavel, Trophy, Heart, CreditCard, Bookmark, ChevronLeft, ChevronRight, ArrowRight, Plus, ShieldCheck, BadgeCheck, Headset, Award, Car } from 'lucide-react';
import { vehicles } from '../../../Components/Data';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import FilterDropdown from '../BuyerSharedComponents/FilterDropdown';

import useAuthStore from '../../../store/useAuthStore';
import { formatLabel, formatPrice } from '../../../utils/formatters';
import { useGetAllAuctions, useGetDistinctMakes, useGetDistinctModel } from '../../../hook/useAuction';
import { UseCountDown } from '../BuyerSharedComponents/UseCountDown';
import { useGetBuyerBidActivity } from '../../../hook/useBid';
import { useGetMyWatchlist } from '../../../hook/useWatchlist';
import { useGetBuyerDashboardStats } from '../../../hook/useBuyer';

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

// count down
function AuctionCountdown({ item }) {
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

const features = [
  {
    icon: <ShieldCheck size={25} />,
    title: "Secure & Safe",
    desc: "100% secure bidding and payments"
  },
  {
    icon: <BadgeCheck size={25} />,
    title: "Verified Vehicles",
    desc: "All vehicles are inspected and verified"
  },
  {
    icon: <Headset size={25} />,
    title: "24/7 Support",
    desc: "Our team is always here to help you"
  },
  {
    icon: <Award size={25} />,
    title: "Best Deals",
    desc: "Competitive prices on quality vehicles"
  }
];

function BuyerDashboard({ setCurrentPage, openBidModal, setSelectedVehicleId, setPreviousPage }) {

  const { user } = useAuthStore();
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

  const { data: statsData, isLoading: isStatsLoading } = useGetBuyerDashboardStats();
  const { data: makesData } = useGetDistinctMakes();
  const { data: modelData } = useGetDistinctModel(filters.allMakes);
  const { data: allAuctions, isLoading, isError } = useGetAllAuctions({ tab: activeTab, ...params, limit: 20 });
  const { data: bidActivityData, isLoading: isBidActivityLoading } = useGetBuyerBidActivity();
  const { data: watchlistData, isLoading: isWatchlistLoading } = useGetMyWatchlist({ page: 1, limit: 3 });

  const buyerStats = statsData?.data;
  const auctions = allAuctions?.data || [];
  const bidActivities = bidActivityData?.data?.bids || [];
  const watchlistItems = watchlistData?.data?.items || [];

  // stats
  const stats = [
    {
      title: "Bids Placed",
      value: isStatsLoading ? "..." : (buyerStats?.totalBids ?? 0).toLocaleString(),
      icon: Gavel,
      link: "View all bids",
      bgColor: "bg-blue-100/80",
      iconColor: "text-blue-600",
      page: "bids",
    },

    { title: "Won Auctions", value: "3", icon: Trophy, link: "View won", bgColor: "bg-green-100/80", iconColor: "text-green-600", page: 'won-auctions' },

    {
      title: "Watchlisted",
      value: isStatsLoading ? "..." : (buyerStats?.totalWatchlisted ?? 0).toLocaleString(),
      icon: Heart,
      link: "View watchlist",
      bgColor: "bg-orange-100/80",
      iconColor: "text-orange-600",
      page: "watchlist",
    },

    { title: "Total Spent", value: "AED 285,000", icon: CreditCard, link: "View payments", bgColor: "bg-purple-100/80", iconColor: "text-purple-600" },
  ];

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

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  if (isLoading) return <p className="p-10 text-center">Loading all auctions....</p>;
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load all auctions list</p>;

  return (
    <div className="pb-8 space-y-6">
      
      {/* Buyer Heading */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="space-y-1"
      >
        <h1 className="text-xl md:text-2xl font-bold text-[#0B1E3D]">
          Welcome Back, {formatLabel(user.firstName)}! 👋
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm font-medium">
          Here&apos;s what&apos;s happening with your account today.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.07 },
          },
        }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {stats.map((stat, index) => {
          const StatIcon = stat.icon;
          return (
            <motion.div
              key={index}
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { type: "spring", stiffness: 290, damping: 24 },
                },
              }}
              whileHover={{ y: -3 }}
              className="group bg-white px-4 py-4 rounded-2xl sm:rounded-3xl shadow-[0_14px_38px_-12px_rgba(11,30,61,0.1)] hover:shadow-[0_22px_48px_-14px_rgba(11,30,61,0.18)] flex items-center gap-4 transition-shadow duration-300"
            >
              <div
                className={`shrink-0 w-12 h-12 flex items-center justify-center rounded-2xl ${stat.bgColor} ${stat.iconColor} shadow-2xs transition-transform duration-300 group-hover:scale-105`}
              >
                <StatIcon size={22} strokeWidth={2} />
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500 truncate">
                  {stat.title}
                </p>

                <h3 className="text-xl sm:text-2xl font-bold text-[#0B1E3D] leading-tight mt-0.5 truncate">
                  {stat.value}
                </h3>

                <button
                  type="button"
                  onClick={() => setCurrentPage(stat.page)}
                  className="mt-1.5 text-[#D97706] hover:text-[#B45309] text-xs font-semibold flex items-center w-fit gap-1 transition-colors cursor-pointer"
                >
                  <span>{stat.link}</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* =================== AUCTIONS =================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
        className="w-full"
      >
        <div className="space-y-6 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] w-full">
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
                    <span className="flex items-center gap-1.5">
                      {tab.label}
                    </span>

                    {isTabActive && (
                      <motion.div
                        layoutId="buyer-dashboard-tab-indicator"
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

          {/* Filters */}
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

            {/* Clear Button */}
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
              className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-amber-50/80 text-xs font-semibold text-[#D97706] hover:bg-amber-100/80 transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>

          {/* Recommended Auctions Carousel */}
          <div className="relative pt-1">
            <h2 className="text-lg md:text-xl font-bold text-[#0B1E3D] mb-5">
              Recommended For You
            </h2>

            {auctions?.length > 0 ? (
              <>
                <Swiper
                  modules={[Navigation]}
                  navigation={{
                    nextEl: ".custom-next",
                    prevEl: ".custom-prev",
                  }}
                  spaceBetween={16}
                  slidesPerView={1}
                  breakpoints={{
                    640: { slidesPerView: 2 },
                    1280: { slidesPerView: 3 },
                  }}
                  className="pb-2"
                >
                  {auctions.map((item) => {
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
                      <SwiperSlide key={item.id || item._id}>
                        <motion.div
                          whileHover={{ y: -4 }}
                          transition={{ type: "spring", stiffness: 320, damping: 24 }}
                          className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)] hover:shadow-[0_22px_50px_-14px_rgba(11,30,61,0.2)] transition-shadow duration-300 group flex flex-col h-full"
                        >
                          {/* Image */}
                          <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                            <img
                              src={item.images?.[0]?.url || null}
                              alt={formatLabel(item.model) || "Vehicle"}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                            />

                            {/* Image Overlay */}
                            <div className="absolute inset-0 bg-linear-to-t from-[#0B1E3D]/45 via-transparent to-transparent pointer-events-none" />

                            {/* Status */}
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

                            {/* Listing ID */}
                            <span className="absolute bottom-3 left-3 bg-[#0B1E3D]/75 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-lg">
                              {item.listingId || "---"}
                            </span>
                          </div>

                          {/* Details */}
                          <div className="p-4 sm:p-5 flex-1 flex flex-col">
                            <div className="mb-3">
                              <h3 className="font-bold text-[#0B1E3D] text-sm sm:text-base truncate group-hover:text-[#D97706] transition-colors">
                                {`${item.year || ""} ${formatLabel(item.make)} ${formatLabel(item.model)}`}
                              </h3>

                              <p className="text-xs text-slate-500 mt-1 truncate">
                                {item.mileage || "NA"} • {item.transmission} • {item.fuelType}
                              </p>
                            </div>

                            {/* Vehicle Specs */}
                            <div className="flex items-center gap-2 mb-4 flex-wrap">
                              {item.transmission && (
                                <span className="px-2.5 py-1 bg-slate-50 rounded-lg text-xs font-medium text-slate-600">
                                  {item.transmission}
                                </span>
                              )}

                              {item.fuelType && (
                                <span className="px-2.5 py-1 bg-slate-50 rounded-lg text-xs font-medium text-slate-600">
                                  {item.fuelType}
                                </span>
                              )}
                            </div>

                            {/* Price & Time Dock */}
                            <div className="rounded-2xl bg-slate-50/90 p-3 mb-4 mt-auto">
                              <div className="flex items-end justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs text-slate-400 font-medium">
                                    {priceLabel[item.auctionStatus] || "Price"}
                                  </p>

                                  <p className="font-bold text-[#0B1E3D] text-base sm:text-lg mt-0.5 truncate">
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

                            {/* Action Button */}
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setSelectedVehicleId(item._id);
                                setCurrentPage("browse-auctions-detail");
                                setPreviousPage("dashboard");
                              }}
                              className={`w-full px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${item.auctionStatus === "live"
                                  ? "bg-linear-to-r from-[#0B1E3D] to-[#16325B] hover:from-[#D97706] hover:to-[#B45309] text-white shadow-md shadow-[#0B1E3D]/15"
                                  : item.auctionStatus === "upcoming"
                                    ? "bg-amber-50/90 text-[#0B1E3D] hover:bg-linear-to-r hover:from-[#0B1E3D] hover:to-[#16325B] hover:text-white"
                                    : item.auctionStatus === "canceled"
                                      ? "bg-rose-50/90 text-rose-600 hover:bg-rose-100"
                                      : "bg-slate-100/90 text-[#0B1E3D] hover:bg-amber-50 hover:text-[#D97706]"
                                }`}
                            >
                              {item.auctionStatus === "live"
                                ? item.priceType === "fixed_price"
                                  ? "Buy Now"
                                  : "Bid Now"
                                : item.auctionStatus === "upcoming"
                                  ? "View Auction"
                                  : ["sold", "unsold", "reserve-not-met"].includes(
                                    item.auctionStatus
                                  )
                                    ? "View Results"
                                    : "View Details"}
                            </motion.button>
                          </div>
                        </motion.div>
                      </SwiperSlide>
                    );
                  })}
                </Swiper>

                {/* Slider Arrows */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  aria-label="Previous vehicles"
                  className="custom-prev hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-[0_12px_30px_-8px_rgba(11,30,61,0.2)] text-[#0B1E3D] hover:bg-linear-to-r hover:from-[#D97706] hover:to-[#F59E0B] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  aria-label="Next vehicles"
                  className="custom-next hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-[0_12px_30px_-8px_rgba(11,30,61,0.2)] text-[#0B1E3D] hover:bg-linear-to-r hover:from-[#D97706] hover:to-[#F59E0B] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight size={20} />
                </motion.button>
              </>
            ) : (
              /* No Data */
              <div className="bg-slate-50/90 rounded-3xl py-12 px-6 text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white shadow-2xs flex items-center justify-center">
                  <Car className="text-[#D97706]" size={26} />
                </div>

                <h3 className="text-sm font-bold text-[#0B1E3D]">
                  No Vehicles Available
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  There are no recommended vehicles available right now.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* =================== MID SECTION =================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14, ease: "easeOut" }}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {/* Bid Activity */}
        <div className="bg-white px-4 sm:px-5 py-6 rounded-2xl sm:rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] w-full">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-base font-bold text-[#0B1E3D]">Bid Activity</h2>

            <button
              type="button"
              onClick={() => setCurrentPage("bids")}
              className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#D97706] hover:text-[#B45309] transition-colors cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="space-y-3.5">
            {isBidActivityLoading ? (
              <p className="text-sm text-slate-400 py-4">Loading bid activity...</p>
            ) : bidActivities.length > 0 ? (
              bidActivities.slice(0, 3).map((item) => {
                const vehicle = item.vehicleId;
                const image =
                  vehicle?.images?.[0]?.url ||
                  vehicle?.images?.[0] ||
                  "https://placehold.co/100x100?text=Car";

                return (
                  <motion.div
                    key={item._id}
                    whileHover={{ x: 2 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className="flex items-center gap-3 rounded-2xl bg-slate-50/75 hover:bg-amber-50/55 p-2.5 transition-colors"
                  >
                    <img
                      src={image}
                      alt={vehicle?.year || "Vehicle"}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#0B1E3D] text-xs truncate">
                        You placed a bid on
                      </p>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        {vehicle?.year} {formatLabel(vehicle?.make)}{" "}
                        {formatLabel(vehicle?.model)}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-[#0B1E3D] text-xs sm:text-sm">
                        {formatPrice(item.amount)}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString("en", {
                            timeZone: "Asia/Dubai",
                            minute: "2-digit",
                            hour: "2-digit",
                            day: "2-digit",
                            month: "short",
                          })
                          : ""}
                      </p>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <p className="text-sm text-slate-400 text-center py-6">
                No bid activity found.
              </p>
            )}
          </div>
        </div>

        {/* Watchlist */}
        <div className="bg-white px-4 sm:px-5 py-6 rounded-2xl sm:rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] w-full">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-base font-bold text-[#0B1E3D]">
              Watchlist ({watchlistData?.data?.totalItems ?? watchlistItems.length})
            </h2>

            <button
              type="button"
              onClick={() => setCurrentPage("watchlist")}
              className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#D97706] hover:text-[#B45309] transition-colors cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {isWatchlistLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-4 animate-pulse">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-slate-200 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 rounded bg-slate-200" />
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : watchlistItems.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-slate-500">
                Your watchlist is empty
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Save cars you&apos;re interested in to find them here.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {watchlistItems.map((item) => {
                const vehicle = item.vehicleId || item.vehicle || item;
                const vehicleId = vehicle._id || item.vehicleId;

                const image =
                  vehicle.images?.[0]?.url ||
                  vehicle.images?.[0] ||
                  "/placeholder-car.png";
                const status = vehicle.auctionStatus;

                const price =
                  vehicle.priceType === "fixed_price"
                    ? vehicle.buyNowPrice
                    : vehicle.currentBid ?? vehicle.startingBidPrice;

                return (
                  <motion.div
                    key={item._id || vehicleId}
                    whileHover={{ x: 2 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className="flex items-center gap-3 cursor-pointer rounded-2xl bg-slate-50/75 hover:bg-amber-50/55 p-2.5 transition-colors"
                  >
                    <img
                      src={image}
                      alt={vehicle.year || "Vehicle"}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#0B1E3D] text-xs truncate">
                        You watchlisted this vehicle
                      </p>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        {vehicle?.year} {formatLabel(vehicle?.make)}{" "}
                        {formatLabel(vehicle?.model)}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-[#0B1E3D] text-xs sm:text-sm">
                        {formatPrice(price)}
                      </p>

                      <p
                        className={`text-[11px] font-medium capitalize mt-0.5 ${status === "live"
                            ? "text-emerald-600"
                            : status === "upcoming"
                              ? "text-blue-600"
                              : status === "sold"
                                ? "text-emerald-600"
                                : status === "unsold"
                                  ? "text-rose-500"
                                  : status === "reserve-not-met"
                                    ? "text-amber-600"
                                    : "text-slate-500"
                          }`}
                      >
                        {status?.replaceAll("-", " ")}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Account Summary */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] w-full h-full flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0B1E3D] mb-5">
              Account Summary
            </h2>

            {/* Available Balance Box */}
            <div className="bg-slate-50/95 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Available Balance
                </p>
                <p className="text-lg sm:text-xl font-bold text-[#0B1E3D] mt-0.5 truncate">
                  AED 50,000
                </p>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="bg-linear-to-r from-[#D97706] to-[#F59E0B] hover:from-[#0B1E3D] hover:to-[#16325B] flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-md shadow-[#D97706]/20 transition-all cursor-pointer shrink-0"
              >
                <Plus size={16} />
                <span>Add Funds</span>
              </motion.button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 rounded-2xl bg-slate-50/75 p-3">
            <div className="text-center px-1">
              <p className="text-xs text-slate-500">Total Spent</p>
              <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] mt-1">
                AED 285,000
              </p>
            </div>
            <div className="text-center px-1">
              <p className="text-xs text-slate-500">Won Auctions</p>
              <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] mt-1">3</p>
            </div>
            <div className="text-center px-1">
              <p className="text-xs text-slate-500">Bids Placed</p>
              <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] mt-1">28</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* =================== FEATURE BAR =================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2, ease: "easeOut" }}
        className="bg-white px-4 sm:px-6 py-5 rounded-2xl sm:rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6"
      >
        {features.map((feature, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="flex items-start gap-3.5"
          >
            <div className="p-2.5 rounded-2xl bg-amber-50 text-[#D97706] shrink-0 shadow-2xs">
              {feature.icon}
            </div>

            <div className="min-w-0">
              <h3 className="font-bold text-[#0B1E3D] text-sm">
                {feature.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {feature.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

export default BuyerDashboard;