
import React from 'react';
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from "swiper/modules";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/pagination";
import "swiper/css/navigation";

import { formatLabel, formatPrice } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';
import { useGetHomeLiveAuctions } from '../hook/useAuction';
import { UseCountdown } from './SharedComponents/UseCountdown';

const LiveAuctionCard = ({ vehicle, navigate }) => {

    const timeLeft = UseCountdown(vehicle.auctionEndDateTime);
    const hasBids = (vehicle.totalBids ?? 0) > 0 && Number(vehicle.currentBid) > 0;

    return (
        <motion.div
            role="button"
            tabIndex={0}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            onClick={() => navigate(`/live-auction-detail/${vehicle._id}`)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/live-auction-detail/${vehicle._id}`);
                }
            }}
            className="group flex h-full w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow duration-300 hover:border-amber-200 hover:shadow-xl"
        >
            {/* Image & Badges */}
            <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-48 md:h-52">
                <img
                    src={vehicle.image}
                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* LIVE Badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-[#EA580C] px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-white shadow-md">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    <span>LIVE</span>
                </div>

                {/* Timer */}
                <div className="absolute top-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white shadow-md backdrop-blur-md">
                    {timeLeft.days > 0 && `${timeLeft.days}d `}
                    {String(timeLeft.hours).padStart(2, '0')}:
                    {String(timeLeft.mins).padStart(2, '0')}:
                    {String(timeLeft.secs).padStart(2, '0')}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex grow flex-col justify-between p-4 sm:p-5">
                <div className="min-w-0">
                    
                    {/* Title & Model */}
                    <div className="mb-3 min-w-0">
                        <h4 className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-[#EA580C] sm:text-base">
                            {`${vehicle.year} ${formatLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                        </h4>
                        <p className="mt-1 truncate text-xs text-slate-500">
                            {formatLabel(vehicle.fuelType)} • {formatLabel(vehicle.transmission)} •{' '}
                            {formatLabel(vehicle.bodyType)}
                        </p>
                    </div>

                    {/* Price & Bids Info Box */}
                    <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 sm:p-3.5">
                        <div className="min-w-0">
                            <p className="mb-0.5 truncate text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                                {vehicle.priceType === 'fixed_price'
                                    ? 'Buy Now Price'
                                    : hasBids
                                        ? 'Current Bid'
                                        : 'Starting Bid'}
                            </p>

                            <p className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                                {formatPrice(
                                    vehicle.priceType === 'fixed_price'
                                        ? vehicle.buyNowPrice
                                        : hasBids
                                            ? vehicle.currentBid
                                            : vehicle.startingBidPrice
                                )}
                            </p>
                        </div>
                        
                        {/* total bids */}
                        {vehicle.priceType !== 'fixed_price' && (
                            <div className="shrink-0 border-l border-slate-200 pl-3 text-right sm:pl-4">
                                <p className="mb-0.5 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                                    Total Bids
                                </p>
                                <p className="text-sm font-extrabold text-slate-900 sm:text-base">
                                    {vehicle.totalBids ?? 0}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Button */}
                <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D97706]/40 bg-[#0B1E3D] py-2.5 text-xs font-bold text-white shadow-md transition-colors duration-300 group-hover:border-[#D97706] hover:bg-[#132B54] sm:py-3 sm:text-sm"
                >
                    {vehicle.priceType === 'fixed_price' ? 'Buy Now' : 'Place Bid'}
                </motion.button>
            </div>
        </motion.div>
    );
};

function HomeLiveAuctions() {

    const navigate = useNavigate();

    const { data: liveAuctionsResponse, isLoading, isError } = useGetHomeLiveAuctions();
    const liveAuctions = liveAuctionsResponse?.data || [];

    const handleStatusClick = (status) => {
        navigate(`/vehicle-list?status=live`);
    };

    if (isLoading) return <p className="p-10 text-center">Loading live auctions....</p>;
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load live auctions</p>;

    return (
        <section className="w-full overflow-hidden bg-white">
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 sm:py-12 md:py-16 lg:px-6">

                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    className="mb-6 flex items-center justify-between gap-3 border-b border-slate-100 pb-4 sm:mb-8 sm:pb-5"
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <motion.div
                            initial={{ scaleY: 0 }}
                            whileInView={{ scaleY: 1 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.05 }}
                            className="h-7 w-1 shrink-0 origin-center rounded-full bg-[#D97706]"
                        />

                        <div className="min-w-0">
                            <h1 className="truncate text-lg font-bold text-[#0B1E3D] sm:text-xl md:text-2xl">
                                Live Auctions
                            </h1>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                                Auctions currently live
                            </p>
                        </div>
                    </div>

                    <motion.button
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        onClick={() => handleStatusClick('live-auctions')}
                        className="group flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#D97706] transition-colors hover:text-[#B45309] sm:text-sm"
                    >
                        <span className="sm:hidden">View All</span>
                        <span className="hidden sm:inline">View All Live Auctions</span>
                        <span className="text-base transition-transform duration-200 group-hover:translate-x-0.5">
                            →
                        </span>
                    </motion.button>
                </motion.div>

                {/* Slider Wrapper */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24, delay: 0.06 }}
                    className="live-auction-slider relative w-full min-w-0"
                >
                    {/* Left Arrow */}
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.93 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        aria-label="Previous live auction"
                        className="auction-prev absolute top-1/2 -left-5 z-20 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition-colors hover:border-amber-300 hover:bg-slate-50 hover:text-[#D97706] xl:flex"
                    >
                        <ChevronLeft size={20} />
                    </motion.button>

                    {/* Right Arrow */}
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.93 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        aria-label="Next live auction"
                        className="auction-next absolute top-1/2 -right-5 z-20 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition-colors hover:border-amber-300 hover:bg-slate-50 hover:text-[#D97706] xl:flex"
                    >
                        <ChevronRight size={20} />
                    </motion.button>

                    {liveAuctions.length === 0 ? (
                        <p className="py-10 text-center text-sm text-slate-500">No live auctions right now.</p>
                    ) : (
                        <Swiper
                            modules={[Autoplay, Navigation]}
                            navigation={{
                                prevEl: '.auction-prev',
                                nextEl: '.auction-next',
                            }}
                            slidesPerView={1}
                            spaceBetween={16}
                            loop={liveAuctions.length > 4}
                            autoplay={{ delay: 3000, disableOnInteraction: false }}
                            breakpoints={{
                                640: { slidesPerView: 2, spaceBetween: 18 },
                                768: { slidesPerView: 2, spaceBetween: 20 },
                                1024: { slidesPerView: 3, spaceBetween: 20 },
                                1280: { slidesPerView: 4, spaceBetween: 20 },
                            }}
                            className="pb-8 sm:pb-10"
                        >
                            {liveAuctions.map((vehicle) => (
                                <SwiperSlide key={vehicle._id} className="h-auto">
                                    <LiveAuctionCard vehicle={vehicle} navigate={navigate} />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    )}
                </motion.div>
            </div>
        </section>
    )
}

export default HomeLiveAuctions;