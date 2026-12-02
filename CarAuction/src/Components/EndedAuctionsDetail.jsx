
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Share2, Heart, MapPin, Hash, Cog, Flag, Fuel, Tag, Calendar, Clock, User, ShieldCheck, MessageCircle, Mail, Link,
    Gavel, Users, AlertCircle, Bell, Gauge, XCircle,
    ArrowRight,
} from 'lucide-react';
import { HiCheckCircle } from 'react-icons/hi';
import { HiReceiptRefund } from 'react-icons/hi2';
import { FaFacebookF, FaXTwitter } from "react-icons/fa6";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine } from 'recharts';
import Breadcrumbs from './Breadcrumbs';
import AuctionFeaturesBar from './SharedComponents/AuctionFeatureBar';
import SellerInfo from './SellerInfo';
import OverviewTab from './OverviewTab';
import VehiclInfoTab from './VehicleInfoTab';
import InspectionTab from './InspectionTab';
import DetailTabs from './DetailTabs';
import BiddingHistoryTab from './BiddingHistoryTab';
import DocumentsTab from './DocumentsTab';
import LocationTab from './LocationTab';
import AuctionBottomFeaturesBar from './SharedComponents/AuctionBottomFeaturesBar';
import EndedSoldGallery from './EndedSoldGallery';
import EndedUnsoldGallery from './EndedUnSoldGallery';
import Loader from './Loader';
import { toast } from 'react-toastify';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { motion, AnimatePresence } from 'framer-motion';

import useAuthStore from '../store/useAuthStore';
import { makeLabel } from '../utils/makeLabels';
import { formatDateTime, formatLabel, formatPrice } from '../utils/formatters';
import { useGetLatestEndedAuctions, usePublicAuctionDetail } from '../hook/useAuction';
import { useStatusRedirect } from '../hook/useStatusRedirect';
import { useGetPublicAuctionBids } from '../hook/useBid';
import { useGetWatchlistIds, useToggleWatchlist } from '../hook/useWatchlist';

// market insights
const chartData = [
    { name: 'Dec', value: 153000 },
    { name: 'Jan', value: 158000 },
    { name: 'Feb', value: 164000 },
    { name: 'Mar', value: 170000 },
    { name: 'Apr', value: 179000 },
    { name: 'May', value: 192000 },
];

const unSoldMarketdata = {
    avgMarketPrice: 92000,
    highestBid: 78000,
    difference: -14000,
    hasBelowMarketWarning: true,
};

// ─── Sold Panel ───────────────────────────────────────────────
function SoldBidPanel({ vehicle }) {
    const isFixedPrice = vehicle.priceType === "fixed_price";
    const primaryPrice = isFixedPrice
        ? vehicle.buyNowPrice != null
            ? formatPrice(vehicle.buyNowPrice)
            : "—"
        : vehicle.currentBid != null
            ? formatPrice(vehicle.currentBid)
            : "—";

    const secondaryPrice = isFixedPrice
        ? vehicle.buyNowPrice != null
            ? formatPrice(vehicle.buyNowPrice)
            : "—"
        : vehicle.startingBidPrice != null
            ? formatPrice(vehicle.startingBidPrice)
            : "—";

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="flex h-full w-full min-w-0 flex-col"
        >
            {/* Auction Completed Bar */}
            <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 340, damping: 24, delay: 0.04 }}
                className="min-w-0 rounded-t-xl border-t border-x border-green-200 bg-green-50 px-3.5 py-3 text-center sm:px-5"
            >
                <div className="flex min-w-0 items-center justify-center gap-2">
                    <motion.span
                        initial={{ scale: 0.7 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 450, damping: 20, delay: 0.1 }}
                        className="shrink-0"
                    >
                        <HiCheckCircle className="text-green-500" size={18} />
                    </motion.span>
                    <span className="truncate text-sm font-semibold text-green-700">
                        Auction Completed
                    </span>
                </div>

                <p className="mt-0.5 truncate text-xs text-green-600">
                    This auction ended on{" "}
                    {vehicle.auctionEndDateTime
                        ? formatDateTime(vehicle.auctionEndDateTime)
                        : "—"}
                </p>
            </motion.div>

            <div className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-b-xl border-x border-b border-gray-200 p-3.5 sm:gap-4 sm:p-4">
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.08 }}
                    className="min-w-0"
                >
                    <p className="mb-1 truncate text-xs text-slate-500 sm:text-sm">
                        {isFixedPrice ? "Buy Now Price" : "Winning Bid"}
                    </p>

                    <p className="truncate text-2xl font-bold text-[#D97706] sm:text-3xl">
                        {primaryPrice}
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.12 }}
                    whileHover={{ y: -1 }}
                    className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-3 sm:px-4"
                >
                    <div className="mb-1 flex min-w-0 items-center justify-between gap-2">
                        <p className="truncate text-xs text-slate-400">Sold To</p>

                        {vehicle.auctionStatus === "sold" && (
                            <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                                Winner
                            </span>
                        )}
                    </div>

                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {vehicle.auctionStatus === "sold"
                            ? (vehicle.recentBids?.[0]?.bidder ?? "—")
                            : "—"}
                    </p>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 sm:grid-cols-2 sm:gap-4">
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 330, damping: 25, delay: 0.15 }}
                        whileHover={{ y: -2 }}
                        className="min-w-0 rounded-xl border border-slate-200 p-3.5 sm:p-4"
                    >
                        <p className="mb-1 truncate text-xs text-slate-400">
                            {isFixedPrice ? "Buy Now Price" : "Starting Bid Price"}
                        </p>

                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {secondaryPrice}
                        </p>
                    </motion.div>

                    {/* Number Of Bids — Reserve Price Only */}
                    {vehicle.priceType === "reserve_price" && (
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 330, damping: 25, delay: 0.18 }}
                            whileHover={{ y: -2 }}
                            className="min-w-0 rounded-xl border border-slate-200 p-3.5 sm:p-4"
                        >
                            <p className="mb-1 truncate text-xs text-slate-400">
                                Number Of Bids
                            </p>

                            <p className="truncate text-sm font-semibold text-[#0F172A]">
                                {vehicle.totalBids ?? "—"}
                            </p>
                        </motion.div>
                    )}

                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 330, damping: 25, delay: 0.21 }}
                        whileHover={{ y: -2 }}
                        className="min-w-0 rounded-xl border border-slate-200 p-3.5 sm:p-4"
                    >
                        <p className="mb-1 truncate text-xs text-slate-400">
                            Auction Type
                        </p>

                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {vehicle.auctionType
                                ? formatLabel(vehicle.auctionType)
                                : "—"}
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 330, damping: 25, delay: 0.24 }}
                        whileHover={{ y: -2 }}
                        className="min-w-0 rounded-xl border border-slate-200 p-3.5 sm:p-4"
                    >
                        <p className="mb-1 truncate text-xs text-slate-400">
                            Price Type
                        </p>

                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {vehicle.priceType
                                ? formatLabel(vehicle.priceType)
                                : "—"}
                        </p>
                    </motion.div>
                </div>

                {/* View Payment Summary */}
                <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                    className="mt-auto flex w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:px-4 sm:text-sm"
                >
                    <HiReceiptRefund size={18} className="shrink-0" />
                    <span className="truncate">View Payment Summary</span>
                </motion.button>
            </div>
        </motion.div>
    );
}

// ─── Unsold + Reserve Not Met Panel ─────────────────────────────────────────────
function UnsoldBidPanel({ vehicle }) {
    const isReserveNotMet = vehicle.auctionStatus === "reserve-not-met";
    const isFixedPrice = vehicle.priceType === "fixed_price";

    const secondaryPrice = isFixedPrice
        ? vehicle.buyNowPrice != null
            ? formatPrice(vehicle.buyNowPrice)
            : "—"
        : vehicle.startingBidPrice != null
            ? formatPrice(vehicle.startingBidPrice)
            : "—";

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="flex h-full w-full min-w-0 flex-col gap-3.5 rounded-xl border border-gray-200 p-3.5 sm:gap-4 sm:p-4"
        >
            {/* Auction Outcome Header */}
            <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 340, damping: 24, delay: 0.04 }}
                className="flex min-w-0 items-center justify-between gap-2"
            >
                <h3 className="truncate text-base font-bold text-[#0F172A]">
                    Auction Outcome
                </h3>
            </motion.div>

            {/* Basic Auction Stats */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.08 }}
                className="grid grid-cols-1 gap-3 xs:grid-cols-2 sm:grid-cols-2"
            >
                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        Highest Bid
                    </p>
                    <p className="truncate text-lg font-bold text-[#0F172A] sm:text-xl">
                        {vehicle.currentBid != null
                            ? formatPrice(vehicle.currentBid)
                            : "No bids"}
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        Total Bids
                    </p>
                    <p className="truncate text-lg font-bold text-[#0F172A] sm:text-xl">
                        {vehicle.totalBids ?? 0}
                    </p>
                </div>
            </motion.div>

            {/* Auction Info */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.12 }}
                className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 sm:gap-4"
            >
                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        Auction Duration
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {vehicle.auctionDuration
                            ? formatLabel(vehicle.auctionDuration)
                            : "—"}
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        Auction Type
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {vehicle.auctionType
                            ? formatLabel(vehicle.auctionType)
                            : "—"}
                    </p>
                </div>
            </motion.div>

            {/* Auction Dates */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.16 }}
                className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 sm:gap-4"
            >
                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        Started
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {vehicle.auctionStartDateTime
                            ? formatDateTime(vehicle.auctionStartDateTime)
                            : "—"}
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        Ended
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {vehicle.auctionEndDateTime
                            ? formatDateTime(vehicle.auctionEndDateTime)
                            : "—"}
                    </p>
                </div>
            </motion.div>

            {/* Pricing Info */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.2 }}
                className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 sm:gap-4"
            >
                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        Price Type
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {vehicle.priceType
                            ? formatLabel(vehicle.priceType)
                            : "—"}
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="mb-1 truncate text-xs text-slate-400">
                        {isFixedPrice ? "Buy Now Price" : "Starting Bid"}
                    </p>

                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {secondaryPrice}
                    </p>
                </div>
            </motion.div>

            {/* Outcome Pill */}
            <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 350, damping: 24, delay: 0.24 }}
                whileHover={{ y: -1 }}
                className={`w-fit max-w-full truncate rounded-full px-3 py-1.5 text-[11px] font-semibold ${isReserveNotMet
                    ? "border border-amber-200 bg-amber-50 text-amber-700"
                    : "border border-red-200 bg-red-50 text-red-600"
                    }`}
            >
                {isReserveNotMet
                    ? "Reserve Price Not Met"
                    : "Auction Ended Without Sale"}
            </motion.div>
        </motion.div>
    );
}

// notify
function UnsoldNotifyBanner({ vehicle }) {
    const [isNotified, setIsNotified] = useState(false);

    const handleNotify = () => {
        setIsNotified((prev) => {
            const nextState = !prev;

            if (nextState) {
                toast.success("Relist alert enabled!");
            } else {
                toast.alert("Relist alert disabled.", {
                    icon: "🔕",
                });
            }

            return nextState;
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ type: "spring", stiffness: 290, damping: 25 }}
            className="mt-8 w-full min-w-0 sm:mt-10"
        >
            <motion.div
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
                className="relative flex w-full min-w-0 flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200/75 bg-slate-50/60 p-4 shadow-2xs transition-colors duration-200 hover:border-amber-300/90 hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:rounded-3xl sm:p-5"
            >
                {/* Left Icon & Message */}
                <div className="flex min-w-0 flex-1 items-start gap-3.5 pl-1 sm:items-center sm:gap-4">
                    <motion.div
                        animate={isNotified ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                        transition={{ type: "spring", stiffness: 420, damping: 18 }}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-2xs transition-colors sm:h-12 sm:w-12 ${isNotified
                            ? "border-emerald-200/80 bg-emerald-50 text-emerald-600"
                            : "border-amber-200/80 bg-amber-50/80 text-[#D97706]"
                            }`}
                    >
                        {isNotified ? (
                            <Check size={21} strokeWidth={2.4} />
                        ) : (
                            <Bell size={21} strokeWidth={2.1} />
                        )}
                    </motion.div>

                    <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-extrabold tracking-tight text-[#0B1E3D] sm:text-base">
                                Interested in this vehicle?
                            </h3>
                            <span className="shrink-0 rounded-full border border-amber-200/80 bg-amber-50/80 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#B45309] uppercase">
                                Relist Alert
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">
                            {isNotified
                                ? `We'll alert you if ${[vehicle?.year, makeLabel(vehicle?.make), formatLabel(vehicle?.model)]
                                    .filter(Boolean)
                                    .join(" ") || "this lot"
                                } returns to auction.`
                                : "Get notified if this vehicle returns to auction."}
                        </p>
                    </div>
                </div>

                {/* Action Button */}
                <motion.button
                    type="button"
                    onClick={() => setIsNotified((prev) => !prev)}
                    aria-pressed={isNotified}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 420, damping: 22 }}
                    className={`flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-2xs transition-colors sm:w-auto sm:px-6 sm:py-3 sm:text-sm ${isNotified
                        ? "border border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100/70"
                        : "bg-[#D97706] text-white hover:bg-[#B45309]"
                        }`}
                >
                    {isNotified ? (
                        <>
                            <Check size={16} strokeWidth={2.4} className="shrink-0" />
                            <span className="truncate">Alert Enabled</span>
                        </>
                    ) : (
                        <>
                            <Bell size={16} strokeWidth={2.2} className="shrink-0" />
                            <span onClick={handleNotify} className="truncate">Notify Me</span>
                        </>
                    )}
                </motion.button>
            </motion.div>
        </motion.div>
    );
}

const getStatusBadge = (auctionStatus) => {
    switch (auctionStatus?.toLowerCase()) {
        case 'sold':
            return {
                bg: 'bg-emerald-600',
                text: 'Sold'
            };
        case 'unsold':
            return {
                bg: 'bg-red-600',
                text: 'Not Sold'
            };
        case 'reserve-not-met':
            return {
                bg: 'bg-amber-500',
                text: 'Reserve Not Met'
            };
        default:
            return {
                bg: 'bg-slate-500',
                text: auctionStatus
            };
    }
};

function EndedAuctionsDetail() {

    const { id } = useParams();
    const navigate = useNavigate();
    const [bidPage] = useState(1);
    const token = useAuthStore((state) => state.token);

    const { data, isLoading, isError } = usePublicAuctionDetail(id);
    const { data: watchlistIds } = useGetWatchlistIds();
    const { mutate: toggleWatchlist, isPending, variables: pendingId } = useToggleWatchlist();
    const { data: similarEndedResponse, isLoading: isSimilarEndedLoading, } = useGetLatestEndedAuctions();

    const vehicle = data?.data;
    const similarEndedVehicles = (similarEndedResponse?.data || [])
        .filter((item) => String(item._id) !== String(vehicle?._id));

    useStatusRedirect(vehicle, '/ended-auction-detail');

    // for bid chart - sold
    const { data: bidsData } = useGetPublicAuctionBids(vehicle?._id, bidPage, 20);

    if (isLoading) {
        return <Loader />
    }
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load ended auctions</p>;
    if (!vehicle) return <div className="p-10 text-center">Vehicle not found!</div>;

    const isWatchlisted = !!watchlistIds?.has(vehicle._id);
    const isToggling = isPending && pendingId === vehicle._id;

    const isSold = vehicle.auctionStatus === "sold";
    const isUnSold = vehicle.auctionStatus === "unsold";
    const isReserveNotMet = vehicle.auctionStatus === "reserve-not-met";
    const isFixedPrice = vehicle.priceType === "fixed_price";
    const bids = bidsData?.data || [];
    const isBike = vehicle.vehicleType === 'motorcycle';

    const statusInfo = getStatusBadge(vehicle.auctionStatus);

    // watchlist handler
    const handleWatchlistClick = (e, vehicle) => {
        e.stopPropagation();

        if (!token) {
            toast.info('Please login to manage your watchlist');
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

    const breadcrumbItems = [
        { label: 'Home', path: '/' },
        { label: 'Ended Auctions', path: '/ended-auctions' },
        {
            label: vehicle
                ? `${vehicle.year} ${makeLabel(vehicle.make)} ${formatLabel(vehicle.model)}`
                : 'Vehicle Detail'
        }
    ];

    const metaItems = [
        { icon: <MapPin size={16} />, label: formatLabel(vehicle.emirate) },
        { icon: <Hash size={16} />, label: vehicle.listingId },
        { icon: <Cog size={16} />, label: `${formatLabel(vehicle.engineSize)}` },
        { icon: <Gauge size={16} />, label: `${vehicle.mileage?.toLocaleString()} km` },
        { icon: <Flag size={16} />, label: isBike ? formatLabel(vehicle.transmission) : formatLabel(vehicle.drivetrain) },
        { icon: <Fuel size={16} />, label: formatLabel(vehicle.fuelType) }
    ];

    // feature bar - unsold, not met
    const stats = [
        {
            icon: Gavel,
            label: isFixedPrice ? "Listed Price" : "Highest Bid",
            value: isFixedPrice
                ? vehicle.buyNowPrice != null
                    ? formatPrice(vehicle.buyNowPrice)
                    : "—"
                : vehicle.currentBid != null
                    ? formatPrice(vehicle.currentBid)
                    : "No Bids",
            colorClass: "bg-amber-50 text-[#D97706]",
        },
        {
            icon: Users,
            label: "Total Bids",
            value: isFixedPrice
                ? "0"
                : vehicle.totalBids ?? 0,
            colorClass: "bg-blue-50 text-blue-600",
        },
        {
            icon: Clock,
            label: "Auction Duration",
            value: vehicle.auctionDuration
                ? formatLabel(vehicle.auctionDuration)
                : "—",
            colorClass: "bg-purple-50 text-purple-600",
        },
        {
            icon: isReserveNotMet ? AlertCircle : XCircle,
            label: "Auction Status",
            value: isReserveNotMet
                ? "Reserve Not Met"
                : "Unsold",
            colorClass: isReserveNotMet
                ? "bg-amber-50 text-amber-600"
                : "bg-red-50 text-red-600",
        },
    ];

    const auctionTabs = [
        {
            key: "overview",
            label: "Overview",
            content: <OverviewTab vehicle={vehicle} />,
        },
        {
            key: "specifications",
            label: "Specifications",
            content: <VehiclInfoTab vehicle={vehicle} />,
        },
        {
            key: "inspection",
            label: "Inspection Report",
            content: <InspectionTab vehicle={vehicle} />,
        },

        ...(vehicle.auctionStatus !== "unsold"
            ? [
                {
                    key: "bidding",
                    label: "Bidding History",
                    content: <BiddingHistoryTab vehicle={vehicle} />,
                },
            ]
            : []),

        {
            key: "documents",
            label: "Documents",
            content: <DocumentsTab vehicle={vehicle} />,
        },
        {
            key: "location",
            label: "Location",
            content: <LocationTab vehicle={vehicle} />,
        },
    ];

    // bid chart
    const bidProgressData = [...bids]
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map((bid, index) => ({
            name: `Bid ${index + 1}`,
            amount: bid.amount,
        }));

    const openingBid =
        vehicle?.startingBidPrice ??
        bidProgressData[0]?.amount ??
        0;

    const finalBid =
        vehicle?.currentBid ??
        bidProgressData[bidProgressData.length - 1]?.amount ??
        0;

    return (
        <section className='w-full'>

            {/* ========= breadcrumb ========= */}
            <div className='max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 pt-4'>
                <Breadcrumbs items={breadcrumbItems} />
            </div>

            <div className='max-w-6xl mx-auto px-4 sm:px-5 lg:px-6'>

                {/* ========= header ========= */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                    className="w-full min-w-0 rounded-2xl border border-slate-200/75 bg-white p-4 sm:p-6"
                >
                    {/* Title & Right Actions (Tablet & Desktop) */}
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center md:gap-6">
                        <div className="min-w-0 flex-1">
                            {/* Soft Status Pills */}
                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.04 }}
                                className="mb-2 flex flex-wrap items-center gap-2"
                            >
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo?.bg
                                        ? `${statusInfo.bg} text-white`
                                        : 'bg-slate-100 text-slate-700'
                                        }`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusInfo?.bg ? 'bg-white' : 'bg-slate-400'
                                            }`}
                                    />
                                    <span>{statusInfo?.text || 'Ended Auction'}</span>
                                </span>

                                {vehicle.featuredListing && (
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B1E3D]">
                                        Featured
                                    </span>
                                )}
                            </motion.div>

                            {/* Soft Heading */}
                            <motion.h1
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.08 }}
                                className="min-w-0 text-xl leading-snug font-bold tracking-tight wrap-break-word text-[#0B1E3D] sm:text-2xl lg:text-3xl"
                            >
                                {`${vehicle.year} ${makeLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                            </motion.h1>
                        </div>

                        {/* Action Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 }}
                            className="flex w-full items-center gap-2.5 md:w-auto md:shrink-0"
                        >
                            <motion.button
                                type="button"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.97 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                className="group flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 text-xs font-medium text-slate-600 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:bg-slate-50/90 hover:text-[#0B1E3D] focus-visible:ring-2 focus-visible:ring-slate-300/60 focus-visible:outline-none sm:h-10.5 sm:px-4 sm:text-sm"
                            >
                                <Share2
                                    size={15}
                                    className="shrink-0 text-slate-400 transition-colors duration-200 group-hover:text-[#0B1E3D]"
                                />
                                <span>Share</span>
                            </motion.button>

                            <motion.button
                                type="button"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.97 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                onClick={(e) => handleWatchlistClick(e, vehicle)}
                                disabled={isToggling}
                                className={`group flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold shadow-2xs transition-all duration-200 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:h-10.5 sm:px-5 sm:text-sm md:flex-initial ${isWatchlisted
                                    ? 'border border-amber-200 bg-amber-50/80 text-[#B45309] hover:border-amber-300/90 hover:bg-amber-100/70 focus-visible:ring-amber-300/50'
                                    : 'border border-slate-200/90 bg-slate-50/70 text-[#0B1E3D] hover:border-amber-200/90 hover:bg-amber-50/50 hover:text-[#B45309] focus-visible:ring-amber-300/50'
                                    }`}
                            >
                                <motion.span
                                    key={isWatchlisted ? 'saved' : 'unsaved'}
                                    initial={{ scale: 0.75 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${isWatchlisted
                                        ? 'bg-amber-100/90 text-[#D97706]'
                                        : 'bg-white text-slate-400 ring-1 ring-slate-200/70 group-hover:bg-amber-100/70 group-hover:text-[#D97706] group-hover:ring-amber-200/80'
                                        }`}
                                >
                                    <Heart
                                        size={13}
                                        className={isWatchlisted ? 'fill-current' : ''}
                                    />
                                </motion.span>
                                <span className="truncate">
                                    {isWatchlisted ? 'Added to Watchlist' : 'Add to Watchlist'}
                                </span>
                            </motion.button>
                        </motion.div>
                    </div>

                    {/* Soft Metadata Row */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500 sm:mt-5 sm:pt-4 sm:text-sm">
                        {metaItems.map((item, idx) => (
                            <motion.div
                                key={item.label || idx}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 300,
                                    damping: 25,
                                    delay: 0.12 + idx * 0.04,
                                }}
                                className="flex min-w-0 items-center gap-1.5 sm:gap-2"
                            >
                                <span className="shrink-0 text-slate-400">{item.icon}</span>
                                <span className="truncate">{item.label}</span>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* ======== Auction Ended Banner ======== */}
                <AnimatePresence initial={false}>
                    {!isSold && (
                        <motion.div
                            key="auction-ended-banner"
                            initial={{ opacity: 0, y: 8, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.99 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                            whileHover={{ y: -1 }}
                            className={`mt-4 flex min-w-0 flex-col gap-2 rounded-2xl border px-3.5 py-3 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4 sm:py-3.5 ${isReserveNotMet
                                ? 'border-amber-200/85 bg-amber-50/75 text-[#B45309]'
                                : 'border-rose-200/85 bg-rose-50/75 text-rose-700'
                                }`}
                        >
                            {/* Left: Ended Timestamp */}
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border ${isReserveNotMet
                                        ? 'border-amber-200/90 bg-amber-100/70 text-[#D97706]'
                                        : 'border-rose-200/90 bg-rose-100/70 text-rose-600'
                                        }`}
                                >
                                    <AlertCircle size={15} strokeWidth={2.2} />
                                </span>

                                <span className="min-w-0 truncate text-xs font-bold tracking-tight sm:text-sm">
                                    Auction Ended on {formatDateTime(vehicle.auctionEndDateTime)}
                                </span>
                            </div>

                            {/* Right: Reason Pill */}
                            <span
                                className={`w-fit max-w-full shrink-0 truncate rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase sm:text-[11px] ${isReserveNotMet
                                    ? 'border-amber-300/75 bg-white/85 text-[#B45309]'
                                    : 'border-rose-300/75 bg-white/85 text-rose-700'
                                    }`}
                            >
                                Reason:{' '}
                                {isUnSold
                                    ? 'No Successful Bids'
                                    : isReserveNotMet
                                        ? 'Reserve Price Not Met'
                                        : 'Auction Ended'}
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className={`grid grid-cols-1 gap-5 mt-6 items-stretch ${isSold ? 'lg:grid-cols-12' : 'lg:grid-cols-9'}`}>

                    {/* Gallery */}
                    <div className={`${isSold ? 'lg:col-span-5' : 'lg:col-span-5'} flex flex-col h-full`}>
                        <div className="relative flex flex-col h-full">
                            {isSold ? (
                                <div className="h-110">
                                    <EndedSoldGallery
                                        images={vehicle.images?.map(img => img.url) || []}
                                        status={vehicle.auctionStatus}
                                    />
                                </div>
                            ) : (
                                <EndedUnsoldGallery
                                    images={vehicle.images?.map(img => img.url) || []}
                                    status={vehicle.auctionStatus}
                                />
                            )}
                        </div>
                    </div>

                    {/* Bid Panel  */}
                    <div className="lg:col-span-4 flex flex-col">
                        {isSold ? (
                            <SoldBidPanel vehicle={vehicle} />
                        ) : (
                            <UnsoldBidPanel vehicle={vehicle} />
                        )}
                    </div>

                    {isSold && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: "some" }}
                            transition={{ type: "spring", stiffness: 290, damping: 25 }}
                            className="flex min-w-0 flex-col lg:col-span-3"
                        >
                            <div className="flex h-full min-w-0 flex-col gap-4">
                                {/* Auction Information Card */}
                                <div className="flex min-w-0 flex-1 flex-col rounded-2xl border border-slate-200/75 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-5">
                                    {/* Header */}
                                    <div className="mb-4 flex min-w-0 items-center gap-2.5 border-b border-slate-100 pb-3">
                                        <h2 className="truncate text-base font-extrabold tracking-tight text-[#0B1E3D]">
                                            Auction Information
                                        </h2>
                                    </div>

                                    {/* Metadata Rows */}
                                    <div className="min-w-0 divide-y divide-slate-100">
                                        {[
                                            {
                                                icon: Tag,
                                                label: "Lot Number",
                                                value: vehicle.listingId ? `${vehicle.listingId}` : "—",
                                            },
                                            {
                                                icon: Calendar,
                                                label: "Start Date",
                                                value: vehicle.auctionStartDateTime
                                                    ? formatDateTime(vehicle.auctionStartDateTime)
                                                    : "—",
                                            },
                                            {
                                                icon: Calendar,
                                                label: "End Date",
                                                value: vehicle.auctionEndDateTime
                                                    ? formatDateTime(vehicle.auctionEndDateTime)
                                                    : "—",
                                            },
                                            {
                                                icon: Clock,
                                                label: "Auction Duration",
                                                value: vehicle.auctionDuration
                                                    ? formatLabel(vehicle.auctionDuration)
                                                    : "—",
                                            },
                                            {
                                                icon: MapPin,
                                                label: "Location",
                                                value:
                                                    [
                                                        vehicle.city,
                                                        vehicle.emirate ? formatLabel(vehicle.emirate) : null,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(", ") || "—",
                                            },
                                            {
                                                icon: User,
                                                label: "Seller Type",
                                                value: vehicle.sellerInfo?.businessType
                                                    ? formatLabel(vehicle.sellerInfo.businessType)
                                                    : "—",
                                            },
                                        ].map((item, idx) => {
                                            const Icon = item.icon;

                                            return (
                                                <motion.div
                                                    key={item.label}
                                                    initial={{ opacity: 0, x: -6 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    viewport={{ once: true, amount: "some" }}
                                                    transition={{
                                                        type: "spring",
                                                        stiffness: 340,
                                                        damping: 26,
                                                        delay: Math.min(idx * 0.04, 0.2),
                                                    }}
                                                    className="flex min-w-0 items-center justify-between gap-3 py-2.5 text-xs first:pt-0 sm:text-sm"
                                                >
                                                    <div className="flex min-w-0 shrink-0 items-center gap-2 text-slate-500">
                                                        <Icon size={14} className="shrink-0 text-[#D97706]" />
                                                        <span className="truncate font-medium">{item.label}</span>
                                                    </div>

                                                    <span className="min-w-0 truncate text-right text-xs font-bold text-[#0B1E3D]">
                                                        {item.value}
                                                    </span>
                                                </motion.div>
                                            );
                                        })}
                                    </div>

                                    {/* Seller Name Footer Block */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 6 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: "some" }}
                                        transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.22 }}
                                        className="mt-auto flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/60 px-3 py-2.5"
                                    >
                                        <span className="shrink-0 text-xs font-medium text-slate-500">
                                            Seller Name
                                        </span>

                                        <div className="flex min-w-0 flex-col items-end gap-1">
                                            <span className="max-w-full truncate text-xs font-extrabold text-[#0B1E3D]">
                                                {vehicle.sellerInfo?.name || "—"}
                                            </span>

                                            {vehicle.sellerInfo?.name && (
                                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50/80 px-2 py-0.5 text-[10px] font-bold text-[#B45309]">
                                                    <ShieldCheck size={11} className="text-[#D97706]" />
                                                    <span>Verified</span>
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                </div>

                                {/* Share Vehicle Card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: "some" }}
                                    transition={{ type: "spring", stiffness: 310, damping: 25, delay: 0.1 }}
                                    className="min-w-0 rounded-2xl border border-slate-200/75 bg-slate-50/60 p-4 shadow-2xs sm:rounded-3xl sm:p-5"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <h3 className="truncate text-sm font-extrabold tracking-tight text-[#0B1E3D]">
                                            Share this vehicle
                                        </h3>
                                    </div>

                                    <p className="mt-1 mb-3.5 truncate text-xs font-medium text-slate-500">
                                        Know someone who might be interested?
                                    </p>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {[
                                            { Icon: FaFacebookF, label: "Share on Facebook" },
                                            { Icon: FaXTwitter, label: "Share on X" },
                                            { Icon: MessageCircle, label: "Share via Message" },
                                            { Icon: Mail, label: "Share via Email" },
                                            { Icon: Link, label: "Copy vehicle link" },
                                        ].map(({ Icon, label }, idx) => (
                                            <motion.button
                                                key={label}
                                                type="button"
                                                aria-label={label}
                                                whileHover={{ y: -2, scale: 1.04 }}
                                                whileTap={{ scale: 0.94 }}
                                                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                                                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:border-amber-300/90 hover:bg-amber-50/60 hover:text-[#D97706]"
                                            >
                                                <Icon size={15} />
                                            </motion.button>
                                        ))}
                                    </div>
                                </motion.div>
                            </div>
                        </motion.div>
                    )}

                </div>

                {/* ======== featurebar ======== */}
                {isSold && (
                    <div>
                        <AuctionFeaturesBar vehicle={vehicle} />
                    </div>
                )}

                {!isSold && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ type: "spring", stiffness: 290, damping: 25 }}
                        className="my-6 min-w-0 rounded-2xl border border-slate-200/75 bg-white p-3 shadow-2xs sm:my-8 sm:rounded-3xl sm:p-5"
                    >
                        <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 md:grid-cols-4 md:gap-0 md:divide-x md:divide-slate-200/75">
                            {stats.map((stat, index) => {
                                const Icon = stat.icon;

                                return (
                                    <motion.div
                                        key={stat.label || index}
                                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                        viewport={{ once: true, amount: "some" }}
                                        transition={{
                                            type: "spring",
                                            stiffness: 330,
                                            damping: 25,
                                            delay: Math.min(index * 0.05, 0.2),
                                        }}
                                        whileHover={{ y: -2 }}
                                        className={`group flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/60 p-3 transition-colors duration-200 hover:border-amber-300/90 hover:bg-white hover:shadow-xs md:rounded-none md:border-0 md:bg-transparent md:px-4 md:py-1.5 md:hover:bg-transparent md:hover:shadow-none ${index === 0
                                            ? "md:pl-1"
                                            : index === stats.length - 1
                                                ? "md:pr-1"
                                                : ""
                                            }`}
                                    >
                                        <motion.div
                                            whileHover={{ scale: 1.07, rotate: 3 }}
                                            transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200/75 bg-amber-50/75 text-[#D97706] shadow-2xs transition-colors group-hover:bg-amber-100/80 sm:h-11 sm:w-11 sm:rounded-2xl ${stat.colorClass || ""}`}
                                        >
                                            <Icon size={20} strokeWidth={2} />
                                        </motion.div>

                                        <div className="flex min-w-0 flex-1 flex-col">
                                            <span className="truncate text-base font-black tracking-tight text-[#0B1E3D] transition-colors group-hover:text-[#D97706] sm:text-lg lg:text-xl">
                                                {stat.value}
                                            </span>
                                            <span className="mt-0.5 truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:text-[11px]">
                                                {stat.label}
                                            </span>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* ======== tabs - sold/unsold ======== */}
                <div className="mt-10">
                    <DetailTabs
                        tabs={auctionTabs}
                        defaultTab="overview"
                    />
                </div>

                {/* ======== sold ======== */}
                {isSold && (
                    <div className={`mt-10 grid grid-cols-1 md:grid-cols-${vehicle.priceType === "reserve_price" ? "3" : "2"} gap-6`}>

                        {/* market insights */}
                        <div className="w-full">
                            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm w-full h-full flex flex-col">
                                <h2 className="text-xl font-bold text-[#0B1E3D] mb-4">Market Insights</h2>

                                {/* Stats Section */}
                                <div className="space-y-4 flex-1">
                                    <div>
                                        <p className="text-sm text-slate-500">Market Value</p>
                                        <p className="text-lg font-bold text-[#0B1E3D]">AED 165,000 – 185,000</p>
                                    </div>

                                    <div className='flex justify-between'>
                                        <div>
                                            <p className="text-sm text-slate-500">Avg. Selling Price</p>
                                            <p className="text-lg font-bold text-[#0B1E3D]">AED 172,000</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-slate-500">This Vehicle Sold For</p>
                                            <p className="text-lg font-bold text-[#10B981]">AED 285,000</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 my-3" />

                                {/* Recharts Trend Chart */}
                                <div className="mt-auto">
                                    <h3 className="font-bold text-[#0B1E3D] mb-2 text-sm">Price Trend (Last 6 Months)</h3>
                                    <div className="h-32 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={chartData}>
                                                <defs>

                                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <XAxis dataKey="name" hide />
                                                <YAxis hide domain={['auto', 'auto']} />
                                                <Tooltip
                                                    cursor={{ stroke: '#3B82F6', strokeWidth: 1 }}
                                                    contentStyle={{ borderRadius: '8px' }}
                                                />

                                                <Area
                                                    type="monotone"
                                                    dataKey="value"
                                                    stroke="#3B82F6"
                                                    strokeWidth={3}
                                                    fillOpacity={1}
                                                    fill="url(#colorValue)"
                                                    dot={{
                                                        r: 4,
                                                        fill: '#ffffff',
                                                        stroke: '#3B82F6',
                                                        strokeWidth: 2
                                                    }}
                                                    activeDot={{
                                                        r: 6,
                                                        fill: '#3B82F6'
                                                    }}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* bid progress */}
                        {vehicle.priceType === "reserve_price" && (
                            <div className="w-full">
                                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm w-full">
                                    <h2 className="text-xl font-bold text-[#0B1E3D] mb-6">
                                        Bid Progress
                                    </h2>

                                    {/* Header Info */}
                                    <div className="flex justify-between mb-6">
                                        <div>
                                            <p className="text-sm text-slate-500">Opening Bid</p>
                                            <p className="text-lg font-bold text-[#0B1E3D]">
                                                {openingBid
                                                    ? formatPrice(openingBid)
                                                    : "—"}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-sm text-slate-500">Final Bid</p>
                                            <p className="text-lg font-bold text-[#0B1E3D]">
                                                {finalBid
                                                    ? formatPrice(finalBid)
                                                    : "—"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Chart */}
                                    <div className="h-48 w-full mb-4">
                                        {bidProgressData.length > 0 ? (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={bidProgressData}>
                                                    <defs>
                                                        <linearGradient
                                                            id="bidGradient"
                                                            x1="0"
                                                            y1="0"
                                                            x2="0"
                                                            y2="1"
                                                        >
                                                            <stop
                                                                offset="5%"
                                                                stopColor="#3B82F6"
                                                                stopOpacity={0.2}
                                                            />
                                                            <stop
                                                                offset="95%"
                                                                stopColor="#3B82F6"
                                                                stopOpacity={0}
                                                            />
                                                        </linearGradient>
                                                    </defs>

                                                    <YAxis
                                                        hide
                                                        domain={["dataMin - 10000", "dataMax + 10000"]}
                                                    />

                                                    <Tooltip
                                                        formatter={(value) => [
                                                            formatPrice(value),
                                                            "Bid",
                                                        ]}
                                                        contentStyle={{
                                                            borderRadius: "8px",
                                                            fontSize: "12px",
                                                            borderColor: "#e2e8f0",
                                                        }}
                                                    />

                                                    <Area
                                                        type="monotone"
                                                        dataKey="amount"
                                                        stroke="#3B82F6"
                                                        strokeWidth={3}
                                                        fill="url(#bidGradient)"
                                                        dot={{
                                                            r: 4,
                                                            fill: "#fff",
                                                            stroke: "#3B82F6",
                                                            strokeWidth: 2,
                                                        }}
                                                        activeDot={{
                                                            r: 6,
                                                            fill: "#3B82F6",
                                                        }}
                                                    />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <div className="h-full flex items-center justify-center text-sm text-slate-400">
                                                No bidding activity available
                                            </div>
                                        )}
                                    </div>

                                    {/* Legend */}
                                    <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
                                        <span className="w-3 h-3 rounded-xs bg-[#3B82F6]"></span>
                                        <span>Bid Amount (AED)</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* seller info */}
                        <div className="w-full">
                            <SellerInfo vehicle={vehicle} />
                        </div>
                    </div>
                )}

                {/* ======== unsold ======== */}
                {!isSold && (
                    <div className={`mt-10 grid grid-cols-1 md:grid-cols-${vehicle.priceType === "reserve_price" ? "3" : "2"} gap-6`}>

                        {/* auc analytics */}
                        {vehicle.priceType === 'reserve_price' && vehicle.totalBids > 0 && (
                            <div className="w-full">
                                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm w-full h-full">
                                    <h2 className="text-xl font-bold text-[#0B1E3D] mb-6">
                                        Auction Analytics
                                    </h2>

                                    {/* Header Info */}
                                    <div className="grid grid-cols-2 gap-4 mb-2">
                                        <div>
                                            <p className="text-sm text-slate-500 mb-0.5">
                                                Opening Bid
                                            </p>
                                            <p className="text-lg font-bold text-[#0B1E3D]">
                                                {vehicle.startingBidPrice != null
                                                    ? formatPrice(vehicle.startingBidPrice)
                                                    : "—"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-slate-500 mb-0.5">
                                                Highest Bid
                                            </p>
                                            <p className="text-lg font-bold text-[#0B1E3D]">
                                                {vehicle.currentBid != null
                                                    ? formatPrice(vehicle.currentBid)
                                                    : "—"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Chart */}
                                    <div className="h-50 w-full mb-4">
                                        {bidProgressData?.length > 0 ? (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={bidProgressData}>
                                                    <defs>
                                                        <linearGradient
                                                            id="analyticsGradient"
                                                            x1="0"
                                                            y1="0"
                                                            x2="0"
                                                            y2="1"
                                                        >
                                                            <stop
                                                                offset="0%"
                                                                stopColor="#3B82F6"
                                                                stopOpacity={0.2}
                                                            />
                                                            <stop
                                                                offset="100%"
                                                                stopColor="#3B82F6"
                                                                stopOpacity={0}
                                                            />
                                                        </linearGradient>
                                                    </defs>

                                                    <YAxis
                                                        hide
                                                        domain={[
                                                            "dataMin - 10000",
                                                            "dataMax + 10000",
                                                        ]}
                                                    />

                                                    <Tooltip
                                                        cursor={{
                                                            stroke: "#CBD5E1",
                                                            strokeDasharray: "4 4",
                                                        }}
                                                        contentStyle={{
                                                            borderRadius: "8px",
                                                            border: "1px solid #E2E8F0",
                                                            fontSize: "11px",
                                                            padding: "6px 8px",
                                                        }}
                                                        formatter={(value) => [
                                                            formatPrice(value),
                                                            "Bid",
                                                        ]}
                                                    />

                                                    {vehicle.reservePrice != null && (
                                                        <ReferenceLine
                                                            y={vehicle.reservePrice}
                                                            stroke="#EF4444"
                                                            strokeDasharray="5 4"
                                                            strokeWidth={1.5}
                                                        />
                                                    )}

                                                    <Area
                                                        type="monotone"
                                                        dataKey="amount"
                                                        stroke="#3B82F6"
                                                        strokeWidth={2.5}
                                                        fill="url(#analyticsGradient)"
                                                        dot={{
                                                            r: 3.5,
                                                            fill: "#fff",
                                                            stroke: "#3B82F6",
                                                            strokeWidth: 2,
                                                        }}
                                                        activeDot={{
                                                            r: 5,
                                                            fill: "#3B82F6",
                                                            stroke: "#fff",
                                                            strokeWidth: 2,
                                                        }}
                                                    />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <div className="h-full flex items-center justify-center rounded-lg bg-slate-50 border border-dashed border-slate-200">
                                                <p className="text-xs text-slate-400">
                                                    No bidding activity
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Legend */}
                                    <div className="flex items-center justify-center gap-5 text-[12px] text-slate-600">
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />
                                            <span>Bid Amount (AED)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* market insights */}
                        <div className="w-full">
                            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                                <h2 className="text-xl font-bold text-[#0B1E3D] mb-6">Market Insights</h2>

                                <div className="mb-6">
                                    <p className="text-sm text-slate-500 mb-1">Average Market Price</p>
                                    <p className="text-2xl font-bold text-[#0B1E3D]">AED {unSoldMarketdata.avgMarketPrice.toLocaleString()}</p>
                                </div>

                                <div className="border-t border-slate-100 my-6" />

                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div>
                                        <p className="text-sm text-slate-500 mb-1">Highest Bid</p>
                                        <p className="text-lg font-bold text-[#0B1E3D]">AED {unSoldMarketdata.highestBid.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500 mb-1">Difference</p>
                                        <p className="text-lg font-bold text-red-600">
                                            {unSoldMarketdata.difference > 0 ? '+' : ''}{unSoldMarketdata.difference.toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                {unSoldMarketdata.hasBelowMarketWarning && (
                                    <div className="bg-red-50 border border-red-100 p-3 rounded-lg flex items-start gap-2">
                                        <AlertCircle className="text-red-500 shrink-0" size={18} />
                                        <p className="text-sm text-red-600 font-medium">
                                            Vehicle received bids below market value.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="w-full">
                            <SellerInfo vehicle={vehicle} />
                        </div>

                    </div>
                )}

                {/* ======== unsold - notify ======== */}
                {!isSold && (
                    <UnsoldNotifyBanner vehicle={vehicle} />
                )}

                {/* ======== similar sold ======== */}
                {(isSimilarEndedLoading || similarEndedVehicles.length > 0) && (
                    <motion.section
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ type: "spring", stiffness: 290, damping: 25 }}
                        className="mx-auto my-10 w-full max-w-6xl min-w-0 px-3.5 sm:my-14 sm:px-5 lg:px-6"
                    >
                        {/* Header with Left Amber Accent Bar, Bottom Divider & Right Count Pill */}
                        <div className="mb-6 flex min-w-0 flex-col gap-2.5 border-b border-slate-200/80 pb-3.5 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span className="h-5 w-1 shrink-0 rounded-full bg-[#D97706]" />
                                    <h2 className="truncate text-lg font-extrabold tracking-tight text-[#0B1E3D] sm:text-2xl">
                                        Latest Ended Auctions
                                    </h2>
                                </div>
                                <p className="mt-1 pl-3.5 text-xs font-medium text-slate-500 sm:text-sm">
                                    Explore past auction outcomes, final winning bids, and closed listings
                                </p>
                            </div>

                            {!isSimilarEndedLoading && similarEndedVehicles.length > 0 && (
                                <span className="hidden w-fit shrink-0 items-center rounded-md border border-slate-200/80 bg-slate-50/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-600 uppercase sm:inline-flex">
                                    {similarEndedVehicles.length}{" "}
                                    {similarEndedVehicles.length === 1 ? "Closed Lot" : "Closed Lots"}
                                </span>
                            )}
                        </div>

                        {isSimilarEndedLoading ? (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
                                {[1, 2, 3, 4].map((skeleton) => (
                                    <div
                                        key={skeleton}
                                        className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/75 bg-white"
                                    >
                                        <div className="h-44 w-full bg-slate-200/70" />
                                        <div className="space-y-3 p-4">
                                            <div className="h-4 w-3/4 rounded bg-slate-200/70" />
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="h-7 rounded-lg bg-slate-200/60" />
                                                <div className="h-7 rounded-lg bg-slate-200/60" />
                                            </div>
                                            <div className="h-16 w-full rounded-xl bg-slate-100" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Swiper
                                modules={[Autoplay]}
                                autoplay={{
                                    delay: 2500,
                                    disableOnInteraction: false,
                                    pauseOnMouseEnter: true,
                                }}
                                loop={similarEndedVehicles.length > 4}
                                speed={700}
                                spaceBetween={16}
                                slidesPerView={1}
                                breakpoints={{
                                    540: { slidesPerView: 2, spaceBetween: 16 },
                                    768: { slidesPerView: 3, spaceBetween: 18 },
                                    1024: { slidesPerView: 4, spaceBetween: 20 },
                                }}
                                className="similar-auctions-swiper !py-2 sm:!py-3"
                            >
                                {similarEndedVehicles.map((item, idx) => {
                                    const isFixedPrice = item.priceType === "fixed_price";
                                    const status = item.auctionStatus || item.status;

                                    let badgeStyle = "border-slate-200/80 bg-white/95 text-slate-700";
                                    let dotStyle = "bg-slate-400";
                                    let label = "Ended";

                                    if (status === "sold") {
                                        badgeStyle = "border-emerald-200/90 bg-emerald-50/95 text-emerald-700";
                                        dotStyle = "bg-emerald-500";
                                        label = "Sold";
                                    } else if (status === "reserve-not-met") {
                                        badgeStyle = "border-amber-200/90 bg-amber-50/95 text-[#B45309]";
                                        dotStyle = "bg-[#D97706]";
                                        label = "Reserve Not Met";
                                    } else if (status === "unsold") {
                                        badgeStyle = "border-rose-200/90 bg-rose-50/95 text-rose-700";
                                        dotStyle = "bg-rose-500";
                                        label = "Unsold";
                                    }

                                    const showOutcomePrice = ["sold", "unsold", "reserve-not-met"].includes(status);
                                    const outcomeLabel = isFixedPrice
                                        ? "Buy Now Price"
                                        : status === "sold"
                                            ? "Sold Price"
                                            : status === "unsold"
                                                ? "Starting Bid Price"
                                                : "Current Bid Price";

                                    const outcomeRawPrice = isFixedPrice
                                        ? item.buyNowPrice
                                        : status === "unsold"
                                            ? item.startingBidPrice
                                            : item.currentBid;

                                    return (
                                        <SwiperSlide key={item._id} className="!h-auto min-w-0">
                                            <motion.button
                                                type="button"
                                                initial={{ opacity: 0, y: 10 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true, amount: "some" }}
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 320,
                                                    damping: 25,
                                                    delay: Math.min(idx * 0.04, 0.2),
                                                }}
                                                whileHover={{ y: -3 }}
                                                whileTap={{ scale: 0.99 }}
                                                onClick={() => navigate(`/ended-auction-detail/${item._id}`)}
                                                className="group relative flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/75 bg-white text-left shadow-2xs transition-colors duration-200 hover:border-amber-300/90 hover:shadow-md"
                                            >
                                                {/* Top Image Container */}
                                                <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-48">
                                                    {item.image ? (
                                                        <img
                                                            src={item.image}
                                                            alt={`${item.year || ""} ${makeLabel(item.make || "")} ${formatLabel(item.model || "")}`}
                                                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center bg-slate-50/80 text-xs font-semibold text-slate-400">
                                                            Image not available
                                                        </div>
                                                    )}

                                                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#0B1E3D]/35 via-transparent to-transparent" />

                                                    {/* Top-Left Status Badge */}
                                                    <span
                                                        className={`absolute top-3 left-3 inline-flex max-w-[55%] items-center gap-1.5 truncate rounded-full border px-2 py-1 text-[9px] font-bold tracking-wider uppercase shadow-2xs backdrop-blur-xs ${badgeStyle}`}
                                                    >
                                                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotStyle}`} />
                                                        <span className="truncate">{label}</span>
                                                    </span>

                                                    {/* Top-Right Price Type Badge */}
                                                    <span className="absolute top-3 right-3 rounded-full border border-slate-200/80 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0B1E3D] shadow-2xs backdrop-blur-xs">
                                                        {isFixedPrice ? "Fixed Price" : "Reserve Price"}
                                                    </span>
                                                </div>

                                                {/* Card Body */}
                                                <div className="flex min-w-0 flex-1 flex-col p-4">
                                                    <h3 className="truncate text-base font-extrabold tracking-tight text-[#0B1E3D] transition-colors group-hover:text-[#D97706]">
                                                        {[item.year, makeLabel(item.make), formatLabel(item.model)]
                                                            .filter(Boolean)
                                                            .join(" ")}
                                                    </h3>

                                                    {/* 2x2 Spec Pills */}
                                                    <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                                                        {item.mileage != null && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200/75 bg-slate-50/60 px-2.5 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-semibold text-slate-400 uppercase">
                                                                    KM
                                                                </span>
                                                                <span className="min-w-0 truncate font-bold text-[#0B1E3D]">
                                                                    {Number(item.mileage).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {item.transmission && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200/75 bg-slate-50/60 px-2.5 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-semibold text-slate-400 uppercase">
                                                                    Gear
                                                                </span>
                                                                <span className="min-w-0 truncate font-bold text-[#0B1E3D]">
                                                                    {formatLabel(item.transmission)}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {item.fuelType && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200/75 bg-slate-50/60 px-2.5 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-semibold text-slate-400 uppercase">
                                                                    Fuel
                                                                </span>
                                                                <span className="min-w-0 truncate font-bold text-[#0B1E3D]">
                                                                    {formatLabel(item.fuelType)}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {item.emirate && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200/75 bg-slate-50/60 px-2.5 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-semibold text-slate-400 uppercase">
                                                                    Loc
                                                                </span>
                                                                <span className="min-w-0 truncate font-bold text-[#0B1E3D]">
                                                                    {formatLabel(item.emirate)}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Outcome Price Box */}
                                                    {showOutcomePrice && (
                                                        <div
                                                            className={`mt-3.5 min-w-0 rounded-xl border px-3.5 py-2.5 ${status === "reserve-not-met"
                                                                    ? "border-amber-200/80 bg-amber-50/55"
                                                                    : "border-slate-200/75 bg-slate-50/60"
                                                                }`}
                                                        >
                                                            <p className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                                {outcomeLabel}
                                                            </p>
                                                            <p
                                                                className={`mt-0.5 truncate text-base font-black tracking-tight sm:text-lg ${status === "reserve-not-met"
                                                                        ? "text-[#D97706]"
                                                                        : "text-[#0B1E3D]"
                                                                    }`}
                                                            >
                                                                {outcomeRawPrice != null
                                                                    ? formatPrice(outcomeRawPrice)
                                                                    : "Price N/A"}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Footer Row */}
                                                    <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
                                                        <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold text-slate-500">
                                                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                                                            <span className="truncate">Auction Closed</span>
                                                        </span>
                                                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0B1E3D] transition-colors group-hover:text-[#D97706]">
                                                            <span>View Results</span>
                                                            <ArrowRight
                                                                size={13}
                                                                className="text-[#D97706] transition-transform duration-200 group-hover:translate-x-1"
                                                            />
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.button>
                                        </SwiperSlide>
                                    );
                                })}
                            </Swiper>
                        )}
                    </motion.section>
                )}
            </div>

            {/* ======= bottom - features ======= */}
            <AuctionBottomFeaturesBar />
        </section>
    )
}

export default EndedAuctionsDetail;