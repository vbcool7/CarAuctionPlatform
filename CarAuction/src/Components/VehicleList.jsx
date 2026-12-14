
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, Eye, Clock, ChevronLeft, ChevronRight, X, Gauge, Fuel, MapPin, Zap, Search, Settings2 
} from 'lucide-react';
import { UseCountdown } from './SharedComponents/UseCountdown';
import Loader from './Loader';
import PaginationRange from './Pagination';
import { CompareButton } from './CompareBar';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';

import useAuthStore from '../store/useAuthStore';
import { makeLabel } from '../utils/makeLabels';
import { formatDateTime, formatLabel, formatPrice } from '../utils/formatters';
import { useGetPublicVehicles } from '../hook/useVehicle';
import { useListingFilters } from '../hook/useListingFilters';
import { useGetWatchlistIds, useToggleWatchlist } from '../hook/useWatchlist';


const getStatusStyles = (status) => {
  switch (status?.toLowerCase()) {
    case 'live':
      return 'bg-[#D97706]';

    case 'upcoming':
      return 'bg-blue-600';

    case 'sold':
      return 'bg-green-600';

    case 'unsold':
      return 'bg-red-600';

    case 'reserve-not-met':
      return 'bg-amber-500';

    default:
      return 'bg-slate-400';
  }
};

// timer
function AuctionTime({ vehicle }) {
  const targetDate =
    vehicle.auctionStatus === "upcoming"
      ? vehicle.auctionStartDateTime
      : vehicle.auctionEndDateTime;

  const timeLeft = UseCountdown(targetDate);

  const countdown = `${String(timeLeft.days).padStart(2, "0")}d : ${String(timeLeft.hours).padStart(2, "0")}h : ${String(timeLeft.mins).padStart(2, "0")}m : ${String(timeLeft.secs).padStart(2, "0")}s`;

  if (vehicle.auctionStatus === "upcoming") {
    return (
      <>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
          Starts In
        </p>

        <div className="flex items-center justify-end gap-1 text-[#D97706]">
          <Clock size={13} className="shrink-0" />
          <span className="text-xs font-semibold tracking-wide tabular-nums whitespace-nowrap">
            {countdown}
          </span>
        </div>
      </>
    );
  }

  if (vehicle.auctionStatus === "live") {
    return (
      <>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
          Time Left
        </p>

        <div className="flex items-center justify-end gap-1 text-[#D97706]">
          <Clock size={13} className="shrink-0" />
          <span className="text-xs font-semibold tracking-wide tabular-nums whitespace-nowrap">
            {countdown}
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
        Ended At
      </p>

      <div className="flex items-center justify-end gap-1 text-[#0B1E3D]">
        <Clock size={13} className="shrink-0 text-slate-400" />
        <span className="text-xs font-medium whitespace-nowrap">
          {formatDateTime(vehicle.auctionEndDateTime)}
        </span>
      </div>
    </>
  );
}

// btn lable
const getAuctionButtonLabel = (vehicle) => {
  if (["sold", "unsold", "reserve-not-met"].includes(vehicle.auctionStatus)) {
    return "View Details";
  }

  if (vehicle.priceType === "fixed_price") {
    return "Buy Now";
  }

  if (vehicle.auctionStatus === "upcoming") {
    return "Register to Bid";
  }

  return "Bid Now";
};

// navigate to detail page
const getAuctionDetailRoute = (vehicle) => {
  const { auctionStatus, _id } = vehicle;

  if (auctionStatus === "live") {
    return `/live-auction-detail/${_id}`;
  }

  if (auctionStatus === "upcoming") {
    return `/upcoming-auction-detail/${_id}`;
  }

  if (["sold", "unsold", "reserve-not-met"].includes(auctionStatus)) {
    return `/ended-auction-detail/${_id}`;
  }

  return `/live-auction-detail/${_id}`;
};

function VehicleList() {

  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);

  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [activeImg, setActiveImg] = useState(0);

  const { params, setPage } = useListingFilters();
  const { data, isLoading, isError, } = useGetPublicVehicles(params);
  const { data: watchlistIds } = useGetWatchlistIds();
  const { mutate: toggleWatchlist, isPending, variables: pendingId } = useToggleWatchlist();

  if (isLoading) {
    return <Loader />
  }
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load vehicles list</p>;

  const vehicles = data?.data || [];
  const page = data?.page || 1;
  const totalPages = data?.pages || 1;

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
  }

  // price label + value
  const getPriceInfo = (v) => {
    const hasBid = Number(v.currentBid) > 0;
    const s = v.auctionStatus;

    if (v.priceType === 'fixed_price') {
      return {
        label: s === 'sold' ? 'Sold For' : 'Buy Now Price',
        value: v.buyNowPrice,
      };
    }

    if (s === 'sold') return { label: 'Sold For', value: hasBid ? v.currentBid : v.startingBidPrice };
    if (s === 'reserve-not-met') {
      return { label: hasBid ? 'Highest Bid' : 'Starting Bid', value: hasBid ? v.currentBid : v.startingBidPrice };
    }
    if (s === 'live' && hasBid) return { label: 'Current Bid', value: v.currentBid };

    return { label: 'Starting Bid', value: v.startingBidPrice };
  };

  return (
    <div>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.08, delayChildren: 0.05 },
          },
        }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
      >
        {vehicles.length > 0 ? (
          vehicles.map((vehicle, index) => {

            const images = vehicle.images?.map((img) => img.url) || [];
            const isWatchlisted = !!watchlistIds?.has(vehicle._id);
            const isToggling = isPending && pendingId === vehicle._id;
            const price = getPriceInfo(vehicle);

            return (
              <motion.article
                key={vehicle._id || index}
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { type: "spring", stiffness: 250, damping: 24 },
                  },
                }}
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className="bg-white rounded-3xl overflow-hidden shadow-[0_16px_42px_-14px_rgba(11,30,61,0.13)] hover:shadow-[0_24px_54px_-14px_rgba(11,30,61,0.2)] transition-shadow duration-300 group flex flex-col"
              >
                {/* Media Stage */}
                <div className="relative h-58 bg-[#0B1E3D]/5 overflow-hidden shrink-0">
                  <Swiper
                    navigation={{
                      nextEl: `.next-${vehicle._id}`,
                      prevEl: `.prev-${vehicle._id}`,
                    }}
                    loop={true}
                    pagination={{ clickable: true }}
                    modules={[Navigation, Pagination]}
                    className="h-full w-full vehicleList"
                  >
                    {images.map((img, idx) => (
                      <SwiperSlide key={idx}>
                        <img
                          src={img}
                          alt={`${vehicle.year} ${makeLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>

                  {/* overlay */}
                  <div className="absolute inset-0 bg-linear-to-t from-[#0B1E3D]/70 via-[#0B1E3D]/10 to-transparent pointer-events-none z-1" />

                  {/* Top Bar: Status Pill + Quick Actions */}
                  <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[9px] font-bold px-3 py-1.5 rounded-full shadow-md uppercase tracking-wider text-white 
                      ${getStatusStyles(vehicle.auctionStatus)}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
                      <span>{formatLabel(vehicle.auctionStatus)}</span>
                    </span>

                    <div className="flex items-center gap-1.5 rounded-full bg-[#0B1E3D]/75 p-1 backdrop-blur-md shadow-[0_10px_25px_-6px_rgba(11,30,61,0.45)] opacity-100 md:opacity-80 md:group-hover:opacity-100 transition-all duration-200">
                      <motion.button
                        type="button"
                        whileHover={{ scale: isToggling ? 1 : 1.06 }}
                        whileTap={{ scale: isToggling ? 1 : 0.94 }}
                        onClick={(e) => handleWatchlistClick(e, vehicle)}
                        disabled={isToggling}
                        aria-label={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
                        className={`h-8 w-8 flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${isWatchlisted
                          ? "bg-linear-to-tr from-[#D97706] to-[#F59E0B] text-white shadow-md shadow-[#D97706]/35"
                          : "text-white/85 hover:bg-white/15 hover:text-[#F59E0B]"
                          }`}
                      >
                        <Heart size={15} strokeWidth={2.2} className={isWatchlisted ? "fill-current" : ""} />
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setSelectedVehicle(vehicle)}
                        aria-label="View vehicle details"
                        className="h-8 w-8 flex items-center justify-center rounded-full text-white/85 hover:bg-linear-to-tr hover:from-[#D97706] hover:to-[#F59E0B] hover:text-white transition-all duration-200 cursor-pointer"
                      >
                        <Eye size={15} strokeWidth={2.2} />
                      </motion.button>
                    </div>
                  </div>

                  {/* Carousel Controls */}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08, x: -2 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label="Previous vehicle photo"
                    className={`prev-${vehicle._id} absolute top-1/2 -translate-y-1/2 left-3 z-10 h-9 w-9 flex items-center justify-center rounded-full bg-[#0B1E3D]/75 backdrop-blur-md text-white/90 shadow-[0_10px_24px_-6px_rgba(11,30,61,0.45)] opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 hover:bg-linear-to-tr hover:from-[#D97706] hover:to-[#F59E0B] hover:text-white cursor-pointer`}
                  >
                    <ChevronLeft size={17} strokeWidth={2.3} />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08, x: 2 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label="Next vehicle photo"
                    className={`next-${vehicle._id} absolute top-1/2 -translate-y-1/2 right-3 z-10 h-9 w-9 flex items-center justify-center rounded-full bg-[#0B1E3D]/75 backdrop-blur-md text-white/90 shadow-[0_10px_24px_-6px_rgba(11,30,61,0.45)] opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 hover:bg-linear-to-tr hover:from-[#D97706] hover:to-[#F59E0B] hover:text-white cursor-pointer`}
                  >
                    <ChevronRight size={17} strokeWidth={2.3} />
                  </motion.button>

                  {/* Bottom Photo Caption: Year + Body Type */}
                  <div className="absolute bottom-3.5 inset-x-4 z-10 flex items-end justify-between gap-2 pointer-events-none">
                    <span className="rounded-full bg-[#0B1E3D]/80 backdrop-blur-xs px-3 py-1 text-[11px] font-bold text-white tracking-wide">
                      {vehicle.year} • {formatLabel(vehicle.bodyType || vehicle.vehicleType)}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    {/* Title */}
                    <h3 className="text-base sm:text-lg font-bold text-[#0B1E3D] truncate">
                      {makeLabel(vehicle.make)} {formatLabel(vehicle.model)}
                    </h3>

                    {/* Specs */}
                    <div className="mt-3.5 grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-slate-50 px-3 py-2">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                          <Settings2 size={13} className="text-[#D97706] shrink-0" />
                          <span className="text-[10px] font-semibold uppercase tracking-wide truncate">
                            Gearbox
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#0B1E3D] truncate">
                          {formatLabel(vehicle.transmission || "N/A")}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 px-3 py-2">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                          <Fuel size={13} className="text-[#D97706] shrink-0" />
                          <span className="text-[10px] font-semibold uppercase tracking-wide truncate">
                            Fuel
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#0B1E3D] truncate">
                          {formatLabel(vehicle.fuelType || "N/A")}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 px-3 py-2">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                          <Gauge size={13} className="text-[#D97706] shrink-0" />
                          <span className="text-[10px] font-semibold uppercase tracking-wide truncate">
                            Mileage
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#0B1E3D] truncate">
                          {vehicle.mileage != null
                            ? `${Number(vehicle.mileage).toLocaleString()} km`
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Price, Timer & Action */}
                  <div className="space-y-3.5">
                    <div className="rounded-xl bg-slate-50 px-3.5 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
                          {price.label}
                        </p>
                        <p className="text-lg sm:text-xl font-extrabold text-[#D97706] leading-tight truncate">
                          {formatPrice(price.value)}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <AuctionTime vehicle={vehicle} />
                      </div>
                    </div>
                    
                    {/* compare button */}
                    <CompareButton
                      id={vehicle._id}
                      name={`${vehicle.year} ${formatLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                      image={vehicle.images?.[0]?.url}
                      type={formatLabel(vehicle.bodyType) || formatLabel(vehicle.vehicleType)}
                    />

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.015, y: -1 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      onClick={() => navigate(getAuctionDetailRoute(vehicle))}
                      className="group/btn relative w-full overflow-hidden flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-linear-to-r from-[#0B1E3D] to-[#16325B] hover:from-[#D97706] hover:to-[#B45309] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#0B1E3D]/20 hover:shadow-lg hover:shadow-[#D97706]/30 transition-all duration-300 cursor-pointer"
                    >
                      <span className="relative z-10 tracking-wide">
                        {getAuctionButtonLabel(vehicle)}
                      </span>
                      <ChevronRight
                        size={16}
                        strokeWidth={2.4}
                        className="relative z-10 transition-transform duration-200 group-hover/btn:translate-x-1"
                      />
                    </motion.button>
                  </div>
                </div>
              </motion.article>
            );
          })
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-full rounded-3xl bg-white py-20 px-6 flex flex-col items-center justify-center text-center shadow-[0_16px_42px_-14px_rgba(11,30,61,0.12)]"
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center mb-4 shadow-2xs">
              <Search size={26} className="text-[#D97706]" strokeWidth={2.2} />
            </div>

            <h3 className="text-lg font-extrabold text-[#0B1E3D] tracking-tight">
              No vehicles found
            </h3>

            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm">
              Try adjusting or clearing your filters.
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <PaginationRange
          page={page}
          totalPages={totalPages}
          setPage={setPage}
        />
      )}

      {/* eye modal */}
      <AnimatePresence>
        {selectedVehicle && (() => {
          const selectedImages = selectedVehicle.images?.map((img) => img.url) || [];
          const price = getPriceInfo(selectedVehicle);

          return (
            <motion.div
              key="vehicle-quick-view-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedVehicle(null)}
              className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0B1E3D]/65 backdrop-blur-md"
            >
              <motion.div
                key="vehicle-quick-view-dialog"
                initial={{ opacity: 0, scale: 0.95, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ type: "spring", stiffness: 290, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl max-h-[88vh] bg-white rounded-2xl sm:rounded-3xl shadow-[0_24px_65px_-15px_rgba(11,30,61,0.38)] overflow-hidden flex flex-col"
              >
                {/* Close Button */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedVehicle(null)}
                  aria-label="Close vehicle preview"
                  className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1E3D]/75 backdrop-blur-md text-white/90 shadow-lg hover:bg-[#D97706] hover:text-white transition-all duration-200 cursor-pointer"
                >
                  <X size={16} strokeWidth={2.3} />
                </motion.button>

                <div className="flex flex-col lg:grid lg:grid-cols-[1.12fr_0.88fr] overflow-hidden h-full">
                  {/* LEFT SIDE: Images */}
                  <div className="bg-slate-100/90 flex flex-col shrink-0 lg:shrink">
                    <div className="relative h-52 sm:h-64 lg:h-full min-h-52.5 overflow-hidden">
                      {selectedImages.length > 0 ? (
                        <img
                          src={selectedImages[activeImg]}
                          alt={`${selectedVehicle.year} ${makeLabel(selectedVehicle.make)} ${formatLabel(selectedVehicle.model)}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs sm:text-sm font-medium text-slate-400">
                          No image available
                        </div>
                      )}

                      {/* Atmospheric Scrim */}
                      <div className="absolute inset-0 bg-linear-to-t from-[#0B1E3D]/55 via-transparent to-[#0B1E3D]/15 pointer-events-none" />

                      {/* Status Badge */}
                      <div className="absolute top-3.5 left-3.5 z-10">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full bg-[#0B1E3D]/85 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md ${getStatusStyles(
                            selectedVehicle.auctionStatus
                          )}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                          <span>{formatLabel(selectedVehicle.auctionStatus)}</span>
                        </span>
                      </div>

                      {/* Image Counter */}
                      {selectedImages.length > 0 && (
                        <div className="absolute bottom-3.5 right-3.5 z-10 rounded-full bg-[#0B1E3D]/80 backdrop-blur-md px-3 py-1 text-[10px] font-bold text-white tracking-wider shadow-md">
                          {activeImg + 1} / {selectedImages.length}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT SIDE: Content */}
                  <div className="p-4 sm:p-6 flex flex-col overflow-y-auto bg-white">
                    <div className="mb-4 pr-8">
                      <p className="text-[#D97706] text-[10px] font-extrabold uppercase tracking-[2px] mb-1">
                        Premium Auction
                      </p>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] leading-snug tracking-tight">
                        {selectedVehicle.year}{" "}
                        {makeLabel(selectedVehicle.make)}{" "}
                        {formatLabel(selectedVehicle.model)}
                      </h2>
                      <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
                        {formatLabel(selectedVehicle.emirate)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 mb-4">
                      {[
                        {
                          icon: Gauge,
                          label: "Mileage",
                          val:
                            selectedVehicle.mileage != null
                              ? `${Number(selectedVehicle.mileage).toLocaleString()} km`
                              : "---",
                        },
                        {
                          icon: Zap,
                          label: "Engine",
                          val: formatLabel(selectedVehicle.engineSize) || "---",
                        },
                        {
                          icon: Fuel,
                          label: "Fuel",
                          val: formatLabel(selectedVehicle.fuelType) || "---",
                        },
                        {
                          icon: MapPin,
                          label: "Location",
                          val: formatLabel(selectedVehicle.emirate) || "---",
                        },
                      ].map((spec, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-2xl bg-slate-50/90 shadow-2xs"
                        >
                          <spec.icon size={15} strokeWidth={2.2} className="text-[#D97706] mb-1.5" />
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {spec.label}
                          </p>
                          <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] truncate mt-0.5">
                            {spec.val}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Price Dock */}
                    <div className="rounded-2xl bg-linear-to-r from-[#0B1E3D] to-[#16325B] p-4 mb-5 shadow-md shadow-[#0B1E3D]/15">
                      <p className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">
                        {price.label}
                      </p>

                      <p className="text-xl sm:text-2xl font-black text-[#F59E0B] mt-1 tracking-tight">
                        {formatPrice(price.value)}
                      </p>
                    </div>

                    {/* Footer Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-auto pt-1">
                      <button
                        type="button"
                        className="py-2.5 px-4 rounded-xl bg-slate-100/90 hover:bg-slate-200/75 text-[#0B1E3D] text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer"
                      >
                        Watchlist
                      </button>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.015, y: -1 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => navigate(getAuctionDetailRoute(selectedVehicle))}
                        className="py-2.5 px-4 rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#D97706]/25 transition-all duration-200 cursor-pointer"
                      >
                        {getAuctionButtonLabel(selectedVehicle)}
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};

export default VehicleList;