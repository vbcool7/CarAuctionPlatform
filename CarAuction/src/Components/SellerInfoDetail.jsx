
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Star, BadgeCheck, MapPin, Briefcase, CalendarDays, CarFront, Building2, Globe, ShieldCheck, Trophy, Users,
    ArrowUpRight,
    MessageSquareQuote,
} from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import SellerReviews from './BuyerPanel/BuyerSharedComponents/SellerReviews';
import { motion } from 'framer-motion';

import { useGetSellerPublicReviews } from '../hook/useReview';
import { useGetPublicSellerAuctions } from '../hook/useAuction';
import { formatLabel } from '../utils/formatters';

const pretty = (s) =>
    String(s || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const BUSINESS_TYPES = {
    car_dealership: 'Car Dealership',
    individual_seller: 'Individual Seller',
    vehicle_importer: 'Vehicle Importer',
    fleet_company: 'Fleet Company',
    rental_company: 'Rental Company',
    auction_house: 'Auction House',
    other: 'Other',
};

const COUNTRIES = {
    united_arab_emirates: 'United Arab Emirates',
};

const YEARS = {
    less_than_1: 'Less than 1 year',
    '1_plus': '1+ years',
    '2_plus': '2+ years',
    '3_plus': '3+ years',
    '5_plus': '5+ years',
    '10_plus': '10+ years',
    '15_plus': '15+ years',
    '20_plus': '20+ years',
};

const initialsOf = (name) =>
    String(name || 'S')
        .split(/\s+/)
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

function SellerInfoDetail() {

    const { sellerId } = useParams();
    const navigate = useNavigate();
    const [page, setPage] = useState(1);

    const { data, isLoading, isError, isFetching } = useGetSellerPublicReviews(sellerId, page, 10);

    const [vehiclePage, setVehiclePage] = useState(1);
    const [sellerVehicles, setSellerVehicles] = useState([]);

    const {
        data: vehiclesResponse,
        isLoading: vehiclesLoading,
        isFetching: vehiclesFetching,
        isError: vehiclesError,
    } = useGetPublicSellerAuctions(sellerId, vehiclePage, 4);

    useEffect(() => {
        setVehiclePage(1);
        setSellerVehicles([]);
    }, [sellerId]);

    useEffect(() => {
        if (vehiclesResponse?.pagination?.currentPage !== vehiclePage) return;

        const newVehicles = vehiclesResponse?.data || [];

        setSellerVehicles((prev) => {
            const existingIds = new Set(prev.map((vehicle) => vehicle._id));
            const uniqueVehicles = newVehicles.filter(
                (vehicle) => !existingIds.has(vehicle._id)
            );

            return vehiclePage === 1
                ? newVehicles
                : [...prev, ...uniqueVehicles];
        });
    }, [vehiclesResponse, vehiclePage]);

    const vehiclePagination = vehiclesResponse?.pagination;

    const formatAED = (amount) =>
        amount != null
            ? `AED ${Number(amount).toLocaleString('en-US')}`
            : 'Price unavailable';

    const getVehiclePrice = (vehicle) => {
        if (vehicle.priceType === 'fixed_price') {
            return {
                label: 'Buy Now Price',
                value: vehicle.buyNowPrice,
            };
        }

        if (vehicle.auctionStatus === 'live' && vehicle.currentBid != null) {
            return {
                label: 'Current Bid',
                value: vehicle.currentBid,
            };
        }

        return {
            label: 'Starting Bid',
            value: vehicle.startingBidPrice,
        };
    };

    const back = (
        <button
            onClick={() => navigate(-1)}
            className="text-sm text-slate-500 hover:text-[#0B1E3D] mb-3"
        >
            ← Back
        </button>
    );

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

    if (isLoading) {
        return <p className="p-10 text-center">Loading seller....</p>;
    }

    if (isError || !data) {
        return (
            <div className="max-w-6xl mx-auto px-4 py-10">
                {back}
                <p className="text-center text-red-500">Seller not found</p>
            </div>
        );
    }

    const { seller, summary, reviews, pagination } = data;

    const location = [
        pretty(seller?.area),
        pretty(seller?.city),
        pretty(seller?.emirate),
        pretty(seller?.country)
    ].filter(Boolean).join(', ');

    const memberSince = seller?.createdAt
        ? new Date(seller.createdAt).toLocaleDateString('en-GB', {
            month: 'short',
            year: 'numeric'
        })
        : null;

    const breadcrumbItems = [
        { label: 'Home', path: '/' },
        { label: 'Seller Profile' },
    ];

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 py-8">

            <Breadcrumbs items={breadcrumbItems} />

            {/* SELLER PROFILE HEADER */}
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="relative bg-white rounded-2xl sm:rounded-3xl shadow-[0_18px_50px_-15px_rgba(11,30,61,0.14)] overflow-hidden"
            >
                {/* Cover Banner */}
                <div className="relative h-24 sm:h-28 w-full bg-linear-to-r from-[#0B1E3D] via-[#132C54] to-[#0B1E3D] overflow-hidden">
                    <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#D97706]/25 blur-2xl pointer-events-none" />
                    <div className="absolute left-1/3 -bottom-16 h-36 w-56 rounded-full bg-[#F59E0B]/15 blur-2xl pointer-events-none" />
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-[#D97706] via-[#F59E0B] to-transparent" />
                </div>

                {/* Profile Content */}
                <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 min-w-0">
                            <motion.div
                                initial={{ scale: 0.92, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 280, damping: 22, delay: 0.06 }}
                                className="relative shrink-0 self-start -mt-10 sm:-mt-12 z-10"
                            >
                                {seller?.profileImage ? (
                                    <img
                                        src={seller.profileImage}
                                        alt={seller?.fullName || seller?.name}
                                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-white ring-4 ring-white shadow-[0_12px_30px_-8px_rgba(11,30,61,0.28)]"
                                    />
                                ) : (
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-linear-to-br from-[#0B1E3D] to-[#1A3668] text-white flex items-center justify-center rounded-2xl font-black text-2xl sm:text-3xl tracking-tight ring-4 ring-white shadow-[0_12px_30px_-8px_rgba(11,30,61,0.28)]">
                                        {initialsOf(seller?.fullName || seller?.name)}
                                    </div>
                                )}

                                {seller?.status === "approved" && (
                                    <span
                                        title="Verified Seller"
                                        className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-600 text-white ring-3 ring-white shadow-md"
                                    >
                                        <BadgeCheck size={15} strokeWidth={2.4} />
                                    </span>
                                )}
                            </motion.div>

                            {/* Seller Name, Badge & Metadata sit cleanly on the white surface */}
                            <div className="min-w-0 flex-1 pt-1 sm:pt-4 space-y-3">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#0B1E3D] leading-snug tracking-tight">
                                        {seller?.fullName || seller?.name}
                                    </h1>

                                    {seller?.status === "approved" && (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs bg-emerald-50/90 text-emerald-700 px-3 py-1 rounded-full font-bold shadow-2xs shrink-0">
                                            <BadgeCheck size={14} strokeWidth={2.3} className="text-emerald-600 shrink-0" />
                                            <span>Verified Dealer</span>
                                        </span>
                                    )}
                                </div>

                                {/* Location & Business Info Pills */}
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                                    {location && (
                                        <span className="inline-flex items-center gap-1.5 bg-slate-50/95 text-[#0B1E3D] px-3 py-1.5 rounded-xl font-semibold shadow-2xs">
                                            <MapPin size={14} strokeWidth={2.2} className="text-[#D97706] shrink-0" />
                                            <span>{location}</span>
                                        </span>
                                    )}

                                    {seller?.businessYear && (
                                        <span className="inline-flex items-center gap-1.5 bg-slate-50/95 text-[#0B1E3D] px-3 py-1.5 rounded-xl font-semibold shadow-2xs">
                                            <Briefcase size={14} strokeWidth={2.2} className="text-[#D97706] shrink-0" />
                                            <span>
                                                {YEARS[seller.businessYear] || pretty(seller.businessYear)} in business
                                            </span>
                                        </span>
                                    )}

                                    {memberSince && (
                                        <span className="inline-flex items-center gap-1.5 bg-slate-50/95 text-[#0B1E3D] px-3 py-1.5 rounded-xl font-semibold shadow-2xs">
                                            <CalendarDays size={14} strokeWidth={2.2} className="text-[#D97706] shrink-0" />
                                            <span>Joined {memberSince}</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Highlighted Rating Card */}
                        <motion.div
                            whileHover={{ y: -2 }}
                            transition={{ type: "spring", stiffness: 320, damping: 24 }}
                            className="flex sm:inline-flex items-center justify-between sm:justify-start gap-4 bg-slate-50/95 rounded-2xl px-5 py-4 shadow-2xs shrink-0 lg:self-center"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white flex items-center justify-center shadow-md shadow-[#D97706]/25 shrink-0">
                                    <Star size={21} className="fill-white text-white" />
                                </div>
                                <div>
                                    <div className="flex items-baseline gap-1.5">
                                        <span className="text-2xl font-black text-[#0B1E3D] tracking-tight">
                                            {summary?.ratingCount
                                                ? Number(summary.ratingAverage).toFixed(1)
                                                : "New"}
                                        </span>
                                        {summary?.ratingCount > 0 && (
                                            <span className="text-xs font-bold text-slate-400">/ 5.0</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500 font-semibold mt-0.5">
                                        {summary?.ratingCount
                                            ? `Based on ${summary.ratingCount} ${summary.ratingCount === 1 ? "review" : "reviews"}`
                                            : "No reviews yet"}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            {/* SELLER STATISTICS */}
            <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: { opacity: 0 },
                    visible: {
                        opacity: 1,
                        transition: { staggerChildren: 0.08, delayChildren: 0.08 },
                    },
                }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-6"
            >
                {[
                    {
                        label: "Listed Vehicles",
                        value: vehiclePagination?.total ?? "—",
                        icon: CarFront,
                        description: "Live and upcoming vehicles",
                    },
                    {
                        label: "Customer Rating",
                        value: summary?.ratingCount
                            ? `${Number(summary.ratingAverage).toFixed(1)}/5`
                            : "—",
                        icon: Star,
                        description: `${summary?.ratingCount || 0} customer reviews`,
                    },
                    {
                        label: "Years of Experience",
                        value: YEARS[seller?.businessYear] || pretty(seller?.businessYear) || "—",
                        icon: Trophy,
                        description: "Automotive industry experience",
                    },
                ].map((item) => (
                    <motion.div
                        key={item.label}
                        variants={{
                            hidden: { opacity: 0, y: 14 },
                            visible: {
                                opacity: 1,
                                y: 0,
                                transition: { type: "spring", stiffness: 290, damping: 24 },
                            },
                        }}
                        whileHover={{ y: -4 }}
                        transition={{ type: "spring", stiffness: 320, damping: 22 }}
                        className="group relative bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)] hover:shadow-[0_22px_48px_-14px_rgba(11,30,61,0.2)] transition-shadow duration-300 overflow-hidden"
                    >
                        {/* Subtle Top Hover Accent */}
                        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#F59E0B] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-400">
                                    {item.label}
                                </p>

                                <h3 className="text-2xl sm:text-3xl font-black text-[#0B1E3D] mt-2 tracking-tight truncate">
                                    {item.value}
                                </h3>
                            </div>

                            <div className="w-12 h-12 rounded-2xl bg-amber-50/95 text-[#D97706] flex items-center justify-center shrink-0 shadow-2xs transition-all duration-300 group-hover:bg-linear-to-br group-hover:from-[#D97706] group-hover:to-[#F59E0B] group-hover:text-white group-hover:shadow-md group-hover:shadow-[#D97706]/25">
                                <item.icon size={21} strokeWidth={2.1} />
                            </div>
                        </div>

                        <div className="flex items-center gap-2 mt-4 rounded-xl bg-slate-50/90 px-3 py-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" />
                            <p className="text-xs font-semibold text-slate-600 truncate">
                                {item.description}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            {/* ABOUT SELLER */}
            <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut", delay: 0.08 }}
                className="mt-6 sm:mt-8 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)]"
            >
                {/* Section Header */}
                <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-amber-50/95 text-[#D97706] flex items-center justify-center shadow-2xs shrink-0">
                            <Building2 size={21} strokeWidth={2.1} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                                Dealership Overview
                            </p>
                            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight truncate">
                                About the Seller
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Business Title & Description Block */}
                <div className="rounded-2xl bg-slate-50/85 p-4 sm:p-5">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] mb-2 tracking-tight">
                        {seller?.businessName || seller?.fullName || "Seller"}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed sm:leading-7">
                        {seller?.businessDescription ||
                            "No business description has been added yet."}
                    </p>
                </div>

                {/* Business Metadata Tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-4 sm:mt-5">
                    <motion.div
                        whileHover={{ y: -2 }}
                        transition={{ type: "spring", stiffness: 320, damping: 24 }}
                        className="flex items-center gap-3.5 rounded-2xl bg-slate-50/95 p-4 shadow-2xs"
                    >
                        <div className="w-10 h-10 rounded-xl bg-white text-[#D97706] flex items-center justify-center shadow-2xs shrink-0">
                            <Briefcase size={18} strokeWidth={2.1} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Experience
                            </p>
                            <p className="text-sm font-bold text-[#0B1E3D] mt-0.5 truncate">
                                {YEARS[seller?.businessYear] || "—"}
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -2 }}
                        transition={{ type: "spring", stiffness: 320, damping: 24 }}
                        className="flex items-center gap-3.5 rounded-2xl bg-slate-50/95 p-4 shadow-2xs"
                    >
                        <div className="w-10 h-10 rounded-xl bg-white text-[#D97706] flex items-center justify-center shadow-2xs shrink-0">
                            <Users size={18} strokeWidth={2.1} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Team Size
                            </p>
                            <p className="text-sm font-bold text-[#0B1E3D] mt-0.5 truncate">
                                {seller?.employees || "—"}
                            </p>
                        </div>
                    </motion.div>

                    {seller?.website && (
                        <motion.a
                            whileHover={{ y: -2 }}
                            transition={{ type: "spring", stiffness: 320, damping: 24 }}
                            href={
                                /^https?:\/\//i.test(seller.website)
                                    ? seller.website
                                    : `https://${seller.website}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-3 rounded-2xl bg-amber-50/75 hover:bg-amber-50 p-4 shadow-2xs transition-colors duration-200 sm:col-span-2 lg:col-span-1"
                        >
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-white text-[#D97706] group-hover:bg-[#D97706] group-hover:text-white flex items-center justify-center shadow-2xs transition-colors duration-200 shrink-0">
                                    <Globe size={18} strokeWidth={2.1} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Website
                                    </p>
                                    <p className="text-sm font-bold text-[#D97706] group-hover:text-[#B45309] mt-0.5 truncate">
                                        {seller.website}
                                    </p>
                                </div>
                            </div>

                            <ArrowUpRight
                                size={16}
                                strokeWidth={2.2}
                                className="text-[#D97706] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </motion.a>
                    )}
                </div>
            </motion.section>

            {/* SELLER VEHICLES */}
            <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut", delay: 0.12 }}
                className="mt-8 sm:mt-10"
            >
                {/* Section Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-amber-50/95 text-[#D97706] flex items-center justify-center shadow-2xs shrink-0">
                            <CarFront size={21} strokeWidth={2.1} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                                Showroom Inventory
                            </p>
                            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight truncate">
                                Seller's Vehicles
                            </h2>
                        </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white text-[#0B1E3D] px-3.5 py-2 rounded-full shadow-[0_8px_24px_-8px_rgba(11,30,61,0.14)] shrink-0">
                        <span className="h-2 w-2 rounded-full bg-[#D97706]" />
                        <span>{vehiclePagination?.total ?? 0} Vehicles</span>
                    </span>
                </div>

                {vehiclesLoading && vehiclePage === 1 ? (
                    <div className="bg-white rounded-2xl sm:rounded-3xl p-10 flex flex-col items-center justify-center gap-3 shadow-[0_14px_38px_-12px_rgba(11,30,61,0.1)]">
                        <div className="h-8 w-8 rounded-full border-3 border-slate-200 border-t-[#D97706] animate-spin" />
                        <p className="text-xs sm:text-sm font-semibold text-slate-500">
                            Loading seller vehicles...
                        </p>
                    </div>
                ) : vehiclesError ? (
                    <div className="bg-white rounded-2xl sm:rounded-3xl p-8 text-center text-xs sm:text-sm font-semibold text-rose-600 shadow-[0_14px_38px_-12px_rgba(11,30,61,0.1)]">
                        Unable to load seller vehicles.
                    </div>
                ) : sellerVehicles.length === 0 ? (
                    <div className="bg-white rounded-2xl sm:rounded-3xl p-10 text-center shadow-[0_14px_38px_-12px_rgba(11,30,61,0.1)]">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mb-3">
                            <CarFront size={28} strokeWidth={1.9} />
                        </div>
                        <p className="text-sm font-extrabold text-[#0B1E3D]">
                            No vehicles available
                        </p>
                        <p className="text-xs font-medium text-slate-400 mt-1">
                            This seller has no live or upcoming listings right now.
                        </p>
                    </div>
                ) : (
                    <>
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
                                },
                            }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
                        >
                            {sellerVehicles.map((vehicle) => {
                                const price = getVehiclePrice(vehicle);
                                const image =
                                    vehicle.image || vehicle.images?.[0]?.url || null;
                                const isLive = vehicle.auctionStatus === "live";

                                return (
                                    <motion.div
                                        key={vehicle._id}
                                        variants={{
                                            hidden: { opacity: 0, y: 14 },
                                            visible: {
                                                opacity: 1,
                                                y: 0,
                                                transition: { type: "spring", stiffness: 290, damping: 24 },
                                            },
                                        }}
                                        whileHover={{ y: -5 }}
                                        transition={{ type: "spring", stiffness: 320, damping: 22 }}
                                        onClick={() => navigate(getAuctionDetailRoute(vehicle))}
                                        className="group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)] hover:shadow-[0_24px_50px_-14px_rgba(11,30,61,0.22)] transition-shadow duration-300 cursor-pointer flex flex-col"
                                    >
                                        {/* Image Header */}
                                        <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-100">
                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                                                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <CarFront size={40} className="text-slate-300" />
                                                </div>
                                            )}

                                            {/* Subtle Bottom Scrim */}
                                            <div className="absolute inset-0 bg-linear-to-t from-[#0B1E3D]/45 via-transparent to-transparent pointer-events-none" />

                                            {/* Status Pill */}
                                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#0B1E3D]/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-emerald-400 animate-pulse" : "bg-[#F59E0B]"
                                                        }`}
                                                />
                                                <span>{isLive ? "Live Auction" : "Upcoming"}</span>
                                            </span>
                                        </div>

                                        {/* Card Body */}
                                        <div className="p-4 sm:p-5 flex-1 flex flex-col">
                                            <h3 className="font-extrabold text-sm sm:text-base text-[#0B1E3D] line-clamp-1 tracking-tight group-hover:text-[#D97706] transition-colors">
                                                {vehicle.year} {formatLabel(vehicle.make)}{" "}
                                                {formatLabel(vehicle.model)}
                                            </h3>

                                            {/* Spec Chips */}
                                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-600 mt-3">
                                                {vehicle.mileage != null && (
                                                    <span className="rounded-lg bg-slate-50/95 px-2.5 py-1">
                                                        {Number(vehicle.mileage).toLocaleString("en-US")} km
                                                    </span>
                                                )}

                                                {vehicle.transmission && (
                                                    <span className="rounded-lg bg-slate-50/95 px-2.5 py-1">
                                                        {pretty(vehicle.transmission)}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Location */}
                                            <p className="text-xs font-medium text-slate-500 mt-2.5 flex items-center gap-1.5 min-w-0">
                                                <MapPin
                                                    size={13}
                                                    strokeWidth={2.2}
                                                    className="text-[#D97706] shrink-0"
                                                />
                                                <span className="truncate">
                                                    {[pretty(vehicle.city), pretty(vehicle.emirate)]
                                                        .filter(Boolean)
                                                        .join(", ")}
                                                </span>
                                            </p>

                                            {/* Price Footer Dock */}
                                            <div className="mt-auto pt-4">
                                                <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50/95 px-3.5 py-2.5 group-hover:bg-amber-50/80 transition-colors duration-200">
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                                                            {price.label}
                                                        </p>
                                                        <p className="font-black text-[#0B1E3D] text-sm sm:text-base truncate mt-0.5">
                                                            {formatAED(price.value)}
                                                        </p>
                                                    </div>

                                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#0B1E3D] group-hover:bg-[#D97706] group-hover:text-white shadow-2xs transition-colors duration-200 shrink-0">
                                                        <ArrowUpRight size={15} strokeWidth={2.3} />
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>

                        {vehiclePagination?.hasNextPage && (
                            <div className="flex justify-center mt-7">
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: vehiclesFetching ? 1 : 1.02 }}
                                    whileTap={{ scale: vehiclesFetching ? 1 : 0.98 }}
                                    disabled={vehiclesFetching}
                                    onClick={() => setVehiclePage((prev) => prev + 1)}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-[#0B1E3D] to-[#16325B] hover:from-[#D97706] hover:to-[#B45309] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#0B1E3D]/15 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {vehiclesFetching ? "Loading..." : "Load More Vehicles"}
                                </motion.button>
                            </div>
                        )}
                    </>
                )}
            </motion.section>

            {/* BUSINESS INFORMATION */}
            <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut", delay: 0.14 }}
                className="mt-8 sm:mt-10 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)]"
            >
                {/* Section Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-amber-50/95 text-[#D97706] flex items-center justify-center shadow-2xs shrink-0">
                            <ShieldCheck size={21} strokeWidth={2.1} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                                Credentials & Location
                            </p>
                            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight truncate">
                                Business Information
                            </h2>
                        </div>
                    </div>

                    {seller?.status === "approved" && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-50/90 text-emerald-700 px-3 py-1.5 rounded-full shadow-2xs shrink-0">
                            <ShieldCheck size={14} strokeWidth={2.2} className="text-emerald-600 shrink-0" />
                            <span>Verified Entity</span>
                        </span>
                    )}
                </div>

                {/* Info Tiles Grid */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: { opacity: 0 },
                        visible: {
                            opacity: 1,
                            transition: { staggerChildren: 0.06, delayChildren: 0.06 },
                        },
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4"
                >
                    {[
                        {
                            label: "Business Name",
                            value: seller?.businessName || "—",
                            icon: Building2,
                        },
                        {
                            label: "Business Type",
                            value:
                                BUSINESS_TYPES[seller?.businessType] ||
                                pretty(seller?.businessType) ||
                                "—",
                            icon: Briefcase,
                        },
                        {
                            label: "Business Address",
                            value:
                                [
                                    seller?.streetAddress,
                                    seller?.building,
                                    pretty(seller?.area),
                                    pretty(seller?.city),
                                    pretty(seller?.emirate),
                                    COUNTRIES[seller?.country] || pretty(seller?.country),
                                ]
                                    .filter(Boolean)
                                    .join(", ") || "—",
                            icon: MapPin,
                        },
                        {
                            label: "Operating Market",
                            value: COUNTRIES[seller?.country] || "—",
                            icon: Globe,
                        },
                    ].map((item) => (
                        <motion.div
                            key={item.label}
                            variants={{
                                hidden: { opacity: 0, y: 10 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: { type: "spring", stiffness: 290, damping: 24 },
                                },
                            }}
                            whileHover={{ y: -2 }}
                            transition={{ type: "spring", stiffness: 320, damping: 24 }}
                            className="flex items-start gap-3.5 rounded-2xl bg-slate-50/95 p-4 sm:p-5 shadow-2xs"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white text-[#D97706] flex items-center justify-center shadow-2xs shrink-0 mt-0.5">
                                <item.icon size={18} strokeWidth={2.1} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    {item.label}
                                </p>
                                <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] mt-1 leading-relaxed break-words">
                                    {item.value}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </motion.section>

            {/* CUSTOMER REVIEWS */}
            <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut", delay: 0.16 }}
                className="mt-8 sm:mt-10 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)]"
            >
                {/* Section Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-amber-50/95 text-[#D97706] flex items-center justify-center shadow-2xs shrink-0">
                            <MessageSquareQuote size={21} strokeWidth={2.1} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                                Buyer Feedback
                            </p>
                            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight truncate">
                                Customer Reviews
                            </h2>
                        </div>
                    </div>

                    {/* Dynamic Rating Summary Pill */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-slate-50/95 px-3.5 py-2 shadow-2xs shrink-0">
                        <Star size={14} className="fill-[#D97706] text-[#D97706] shrink-0" />
                        <span className="text-xs font-extrabold text-[#0B1E3D]">
                            {summary?.ratingCount
                                ? `${Number(summary.ratingAverage).toFixed(1)} / 5.0`
                                : "New Seller"}
                        </span>
                        {summary?.ratingCount > 0 && (
                            <span className="text-xs font-semibold text-slate-400">
                                ({summary.ratingCount})
                            </span>
                        )}
                    </div>
                </div>

                {/* Existing Dynamic Reviews Component */}
                <div className="min-w-0">
                    <SellerReviews
                        summary={summary}
                        reviews={reviews}
                        pagination={pagination}
                        page={page}
                        setPage={setPage}
                        isFetching={isFetching}
                    />
                </div>
            </motion.section>

        </div>
    );
}

export default SellerInfoDetail;