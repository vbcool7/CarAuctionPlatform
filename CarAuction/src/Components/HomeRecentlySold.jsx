
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/pagination";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from "swiper/modules";

import { useGetHomeSoldAuctions } from '../hook/useAuction';
import { formatDateTime, formatLabel, formatPrice } from '../utils/formatters';

function HomeRecentlySold() {

    const navigate = useNavigate();

    const { data: soldAuctionsResponse, isLoading, isError } = useGetHomeSoldAuctions();
    const soldAuctions = soldAuctionsResponse?.data || [];

    const handleStatusClick = (status) => {
        navigate(`/vehicle-list?status=${status}`);
    };

    if (isLoading) return <p className="p-10 text-center">Loading sold auctions....</p>;
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load sold auctions</p>;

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
                                Recently Sold Vehicles
                            </h1>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                                Recently completed auctions
                            </p>
                        </div>
                    </div>

                    <motion.button
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        onClick={() => handleStatusClick('sold')}
                        className="group flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#D97706] transition-colors hover:text-[#B45309] sm:text-sm"
                    >
                        <span className="sm:hidden">View All</span>
                        <span className="hidden sm:inline">View All Sold Auctions</span>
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
                    className="recently-sold-slider w-full min-w-0"
                >
                    <Swiper
                        modules={[Autoplay]}
                        slidesPerView={1}
                        spaceBetween={16}
                        loop={soldAuctions.length > 1}
                        autoplay={{ delay: 3000, disableOnInteraction: false }}
                        breakpoints={{
                            640: { slidesPerView: 2, spaceBetween: 18 },
                            768: { slidesPerView: 2, spaceBetween: 20 },
                            1024: { slidesPerView: 3, spaceBetween: 20 },
                            1280: { slidesPerView: 4, spaceBetween: 20 },
                        }}
                        className="pb-8 sm:pb-10"
                    >
                        {soldAuctions.map((vehicle, index) => (
                            <SwiperSlide key={vehicle._id || index} className="h-auto">
                                <motion.div
                                    role="button"
                                    tabIndex={0}
                                    whileHover={{ y: -4 }}
                                    whileTap={{ scale: 0.985 }}
                                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                                    onClick={() => navigate(`/ended-auction-detail/${vehicle._id}`)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            navigate(`/ended-auction-detail/${vehicle._id}`);
                                        }
                                    }}
                                    className="group flex h-full w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow duration-300 hover:border-emerald-200 hover:shadow-xl"
                                >
                                    {/* Image & SOLD Badge */}
                                    <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-48 md:h-52">
                                        <img
                                            src={vehicle.image || undefined}
                                            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />

                                        {/* SOLD Badge (Soft Pill Style) */}
                                        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-emerald-600/95 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-white shadow-md backdrop-blur-md">
                                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                            <span>SOLD</span>
                                        </div>
                                    </div>

                                    {/* Content Area */}
                                    <div className="flex grow flex-col justify-between p-4 sm:p-5">
                                        <div className="min-w-0">
                                            {/* Title */}
                                            <div className="mb-3 min-w-0">
                                                <h4 className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-[#EA580C] sm:text-base">
                                                    {`${vehicle.year} ${formatLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                                                </h4>
                                            </div>

                                            {/* Details Box */}
                                            <div className="mb-1 space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs sm:p-3.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="shrink-0 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                        Sold Price
                                                    </span>
                                                    <span className="truncate text-xs font-extrabold text-slate-900 sm:text-sm">
                                                        {formatPrice(vehicle.soldPrice)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 border-t border-slate-200/60 pt-2">
                                                    <span className="shrink-0 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                        Winner
                                                    </span>
                                                    <span className="max-w-32.5 truncate text-right font-semibold text-slate-800 sm:max-w-35">
                                                        {vehicle.winner || 'User'}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 border-t border-slate-200/60 pt-2">
                                                    <span className="shrink-0 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                        Sold On
                                                    </span>
                                                    <span className="truncate font-semibold text-slate-800">
                                                        {formatDateTime(vehicle.soldOn) || 'NA'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </motion.div>
            </div>
        </section>
    )
}

export default HomeRecentlySold;