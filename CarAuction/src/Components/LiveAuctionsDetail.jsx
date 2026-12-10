
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Share2, Heart, MapPin, Hash, Cog, Flag, Fuel, Download, Send, Gauge } from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import LiveBidsPanel from './SharedComponents/LiveBidsPanel';
import AuctionFeaturesBar from './SharedComponents/AuctionFeatureBar';
import LiveAuctionGallery from './LiveAuctionGallery';
import OverviewTab from './OverviewTab';
import VehiclInfoTab from './VehicleInfoTab';
import InspectionTab from './InspectionTab';
import DetailTabs from './DetailTabs';
import BiddingHistoryTab from './BiddingHistoryTab';
import DocumentsTab from './DocumentsTab';
import ShippingPaymentsTab from './ShippingPaymentsTab';
import AuctionBottomFeaturesBar from './SharedComponents/AuctionBottomFeaturesBar';
import PlaceBidSuccessModal from './PlaceBidSuccessModal';
import SellerInfo from './SellerInfo';
import Loader from './Loader';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { makeLabel } from '../utils/makeLabels';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import {
    ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

import useAuthStore from '../store/useAuthStore';
import { useQueryClient } from '@tanstack/react-query';
import { formatDateTime, formatLabel, formatPrice } from '../utils/formatters';
import { useStatusRedirect } from '../hook/useStatusRedirect';
import { UseCountdown } from './SharedComponents/UseCountdown';
import { useGetLatestLiveAuctions, usePublicAuctionDetail } from '../hook/useAuction';
import { useBidSocket } from '../socket/listeners/useBidSocket';
import { useGetPublicAuctionBids, usePlaceBid, useWithdrawBid } from '../hook/useBid';
import { useGetWatchlistIds, useToggleWatchlist } from '../hook/useWatchlist';
import { useBuyNow, useCheckout } from '../hook/useBuy';

const AVATAR_COLORS = [
    "bg-[#DC2626]",
    "bg-[#2563EB]",
    "bg-[#7C3AED]",
    "bg-[#059669]",
    "bg-[#E11D48]",
];

const InfoRow = ({ label, value }) => (
    <div className="flex justify-between">
        <span className="text-slate-500">{label}</span>
        <span className="font-medium text-slate-900">{value}</span>
    </div>
);

// count-down
const AuctionTimeLeft = ({ auctionEndDateTime, onComplete }) => {
    const timeLeft = UseCountdown(auctionEndDateTime);

    useEffect(() => {
        if (
            timeLeft.days === 0 &&
            timeLeft.hours === 0 &&
            timeLeft.mins === 0 &&
            timeLeft.secs === 0
        ) {
            onComplete?.();
        }
    }, [timeLeft, onComplete]);

    return (
        <div className={`py-3 grid ${timeLeft.days > 0 ? 'grid-cols-4' : 'grid-cols-3'} gap-2`}>
            {timeLeft.days > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg py-2 text-center">
                    <p className="text-sm font-bold text-[#0B1E3D]">
                        {String(timeLeft.days).padStart(2, '0')}
                    </p>
                    <span className="text-[8px] text-slate-800 uppercase tracking-widest">
                        DAYS
                    </span>
                </div>
            )}

            <div className="bg-slate-50 border border-slate-200 rounded-lg py-2 text-center">
                <p className="text-sm font-bold text-[#0B1E3D]">
                    {String(timeLeft.hours).padStart(2, '0')}
                </p>
                <span className="text-[8px] text-slate-800 uppercase tracking-widest">
                    HRS
                </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg py-2 text-center">
                <p className="text-sm font-bold text-[#0B1E3D]">
                    {String(timeLeft.mins).padStart(2, '0')}
                </p>
                <span className="text-[8px] text-slate-800 uppercase tracking-widest">
                    MINS
                </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg py-2 text-center">
                <p className="text-sm font-bold text-[#D97706]">
                    {String(timeLeft.secs).padStart(2, '0')}
                </p>
                <span className="text-[8px] text-slate-800 uppercase tracking-widest">
                    SECS
                </span>
            </div>
        </div>
    );
};

function LiveAuctionsDetail() {

    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const token = useAuthStore((state) => state.token);
    const queryClient = useQueryClient();

    const [bidAmount, setBidAmount] = useState('');
    const [successBid, setSuccessBid] = useState(null);

    const { data, isLoading, isError } = usePublicAuctionDetail(id);
    const { mutate: placeBid, isPending } = usePlaceBid();
    const { mutate: withdrawBid, isPending: isWithdrawing } = useWithdrawBid();
    const { data: watchlistIds } = useGetWatchlistIds();
    const { mutate: toggleWatchlist, isPending: isTogglingPending, variables: pendingId } = useToggleWatchlist();
    const { mutateAsync: buyNowAsync, isPending: isBuying } = useBuyNow();
    const { mutateAsync: checkoutAsync, isPending: isStartingCheckout } = useCheckout();

    const { data: similarLiveResponse, isLoading: isSimilarLiveLoading, } = useGetLatestLiveAuctions();

    useBidSocket(id);

    const vehicle = data?.data;
    const similarLiveVehicles = (similarLiveResponse?.data || [])
        .filter((item) => String(item._id) !== String(vehicle?._id));

    const { data: auctionBidsResponse } = useGetPublicAuctionBids(vehicle?._id, 1, 20);
    const realBids = auctionBidsResponse?.data || [];

    useStatusRedirect(vehicle, '/live-auction-detail');

    const liveBidSeries = (() => {
        const combined = [...realBids];

        if (
            successBid?.newBid &&
            !combined.some(
                (b) =>
                    (b._id &&
                        successBid.newBid._id &&
                        String(b._id) === String(successBid.newBid._id)) ||
                    Number(b.amount) === Number(successBid.newBid.amount)
            )
        ) {
            combined.unshift(successBid.newBid);
        }

        return combined
            .filter((b) => b && Number(b.amount) > 0)
            .sort((a, b) => {
                if (a.createdAt && b.createdAt) {
                    return new Date(a.createdAt) - new Date(b.createdAt);
                }
                return Number(a.amount) - Number(b.amount);
            })
            .map((b, idx) => ({
                step: b.createdAt
                    ? new Date(b.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                    })
                    : `Bid ${idx + 1}`,
                amount: Number(b.amount),
                bidder: b.label || `Bidder #${idx + 1}`,
            }));
    })();

    if (isLoading) {
        return <Loader />
    }

    if (isError) return <p className="p-10 text-center text-red-500">Failed to load live auctions</p>;
    if (!vehicle) return <div className="p-10 text-center">Vehicle not found!</div>;

    const isWatchlisted = !!watchlistIds?.has(vehicle._id);
    const isToggling = isTogglingPending && pendingId === vehicle._id;

    const hasBids = vehicle.totalBids > 0 && Number(vehicle.currentBid) > 0;
    const isBike = vehicle.vehicleType === 'motorcycle';

    // place bid handler
    const handlePlaceBid = () => {
        if (!token) {
            navigate('/login', { state: { from: location.pathname } });
            toast.error("Please login to continue bidding.");
            return;
        }
        placeBid(
            { vehicleId: vehicle._id, amount: Number(bidAmount) },
            {
                onSuccess: (res) => {
                    setBidAmount('');
                    setSuccessBid({
                        newBid: res.bid,
                        previousBid: hasBids ? vehicle.currentBid : null,
                    });
                },
                onError: (err) => {
                    toast.error(err.response?.data?.message || 'Could not place bid');
                },
            }
        );
    };

    // withdraw bid handler
    const handleWithdraw = () => {
        if (!vehicle.myActiveBid?._id) return;
        if (!window.confirm('Withdraw your bid? All your bids on this vehicle will also be withdrawn.')) return;

        withdrawBid(vehicle.myActiveBid._id, {
            onSuccess: () => {
                queryClient.setQueryData(['publicAuctionDetail', id], (old) =>
                    old?.data ? { ...old, data: { ...old.data, myActiveBid: null } } : old
                );
                toast.success('Bid withdrawn successfully')
            },
            onError: (err) => {
                console.log('withdraw error:', err.response?.status, err.response?.data, err.message);
                toast.error(err.response?.data?.message || 'Could not withdraw bid')
            },
        });
    };

    // handle buy now
    const handleBuyNow = async () => {

        if (!token) {
            navigate('/login', { state: { from: location.pathname } });
            toast.error('Please login to continue.');
            return;
        }

        if (!window.confirm(`Buy this vehicle for ${formatPrice(vehicle.buyNowPrice)}? The vehicle will be reserved for you and you must pay within 48 hours.`))
            return;

        try {
            const res = await buyNowAsync(vehicle._id);
            try {
                const c = await checkoutAsync(res.order._id);
                window.location.href = c.url;
            } catch (err) {
                toast.error(err.response?.data?.message || 'Reserved, but could not open payment. Pay from your Payments page.');
                navigate('/buyer-dashboard');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not complete Buy Now');
        }
    };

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
    }

    const breadcrumbItems = [
        { label: 'Home', path: '/' },
        { label: 'Live Auctions', path: '/live-auctions' },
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

    const infoItems = [
        { label: "Auction Type", value: formatLabel(vehicle.auctionType) },
        { label: "Start Time", value: formatDateTime(vehicle.auctionStartDateTime) },
        { label: "End Time", value: formatDateTime(vehicle.auctionEndDateTime) },
        { label: "Listing ID", value: vehicle.listingId },
        { label: "Seller", value: vehicle.sellerInfo?.name },
        { label: "Location", value: formatLabel(vehicle.emirate) },

        ...(vehicle.priceType === "fixed_price"
            ? [
                {
                    label: "Buy Now Price",
                    value: formatPrice(vehicle.buyNowPrice)
                }
            ]
            : []),

        { label: "Vehicle Condition", value: formatLabel(vehicle.overallCondition) },
    ];

    // tabs
    const liveAuctionTabs = [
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
        ...(vehicle.priceType === "reserve_price"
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
            key: "shipping",
            label: "Shipping & Payments",
            content: <ShippingPaymentsTab vehicle={vehicle} />,
        },
    ];

    if (vehicle.auctionStatus !== 'live') return null;

    return (
        <section className='w-full'>

            {/* ========= breadcrumb ========= */}
            <div className='max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 pt-4'>
                <Breadcrumbs items={breadcrumbItems} />
            </div>

            <div className='max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 space-y-6'>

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
                    
                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.04 }}
                                className="mb-2 flex flex-wrap items-center gap-2"
                            >
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                                    <span>Live Auction</span>
                                </span>

                                {vehicle.featuredListing && (
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B1E3D]">
                                        Featured
                                    </span>
                                )}
                            </motion.div>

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

                {/* ======== top-content grid ======== */}
                <div className={`grid grid-cols-1 gap-5 mt-6 ${vehicle.priceType === 'fixed_price' ? 'lg:grid-cols-9' : 'lg:grid-cols-12'}`}>

                    {/* Gallery */}
                    <div className="h-100 lg:col-span-5 flex flex-col">
                        <LiveAuctionGallery
                            images={vehicle.images?.map(img => img.url) || []}
                            status={vehicle.auctionStatus}
                        />
                    </div>

                    {/* Bidding / Buy Now Controls */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 290, damping: 24 }}
                        className="lg:col-span-4 flex flex-col"
                    >
                        <motion.div
                            whileHover={{ y: -2 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                            className="bg-[#0B1E3D] text-white p-4 rounded-2xl shadow-xl"
                        >
                            {/* Header */}
                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.05 }}
                                className="flex justify-between items-center my-3"
                            >
                                <span className="text-sm font-medium text-slate-300">
                                    Auction Ends In
                                </span>

                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#D97706] bg-[#D97706]/10 px-2 py-0.5 rounded">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse"></span>
                                    LIVE
                                </span>
                            </motion.div>

                            {/* Countdown */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.08 }}
                            >
                                <AuctionTimeLeft
                                    auctionEndDateTime={vehicle.auctionEndDateTime}
                                    onComplete={() => {
                                        queryClient.invalidateQueries({
                                            queryKey: ["publicAuctionDetail", id],
                                        });
                                    }}
                                />
                            </motion.div>

                            {/* Price / Bid Info */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.11 }}
                                className="space-y-2.5 mt-4 border-t border-slate-600 pt-4"
                            >
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-slate-400 text-[9px] uppercase tracking-wide">
                                            {vehicle.priceType === 'fixed_price'
                                                ? 'Buy Now Price'
                                                : hasBids
                                                    ? 'Current Highest Bid'
                                                    : 'Starting Bid'}
                                        </p>

                                        <motion.p
                                            key={
                                                vehicle.priceType === 'fixed_price'
                                                    ? vehicle.buyNowPrice
                                                    : hasBids
                                                        ? vehicle.currentBid
                                                        : vehicle.startingBidPrice
                                            }
                                            initial={{ opacity: 0.6, y: 4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                                            className="text-lg font-bold mt-0.5 text-[#D97706]"
                                        >
                                            {vehicle.priceType === 'fixed_price'
                                                ? formatPrice(vehicle.buyNowPrice)
                                                : hasBids
                                                    ? formatPrice(vehicle.currentBid)
                                                    : vehicle.startingBidPrice != null
                                                        ? formatPrice(vehicle.startingBidPrice)
                                                        : 'N/A'}
                                        </motion.p>
                                    </div>

                                    {vehicle.priceType !== 'fixed_price' && (
                                        <div>
                                            <p className="text-slate-400 text-[9px] uppercase tracking-wide">
                                                Total Bids
                                            </p>

                                            <motion.p
                                                key={vehicle.totalBids ?? 0}
                                                initial={{ scale: 0.9, opacity: 0.7 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                                                className="text-lg font-bold mt-0.5"
                                            >
                                                {vehicle.totalBids ?? 0}
                                            </motion.p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            <AnimatePresence>
                                {vehicle.priceType === 'fixed_price' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.14 }}
                                        className="mt-4 p-3 rounded-lg bg-[#142d55] border border-slate-700"
                                    >
                                        <p className="text-[10px] text-slate-400 uppercase tracking-wide">
                                            Direct Purchase
                                        </p>

                                        <p className="text-sm font-semibold text-white mt-1">
                                            Skip the auction and purchase this vehicle instantly.
                                        </p>

                                        <p className="text-[10px] text-slate-400 mt-1">
                                            No bidding required
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Input & Buttons */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.16 }}
                                className="mt-4 space-y-4"
                            >
                                {vehicle.priceType === 'reserve_price' ? (
                                    vehicle.isOwner ? (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.98 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                                            className="w-full py-4 px-5 rounded-xl bg-slate-50 border border-slate-200 text-center"
                                        >
                                            <p className="text-sm font-semibold text-slate-600">
                                                Own Listing
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                Bidding is unavailable for your own vehicle.
                                            </p>
                                        </motion.div>
                                    ) : (
                                        <>
                                            <AnimatePresence>
                                                {vehicle.myActiveBid && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                                        transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                                                        className="flex items-center justify-between rounded-lg border border-green-500/30 bg-green-500/10 p-2.5"
                                                    >
                                                        <div>
                                                            <p className="text-[10px] uppercase tracking-wide text-green-400">
                                                                You&apos;re leading
                                                            </p>
                                                            <p className="text-sm font-bold">
                                                                {formatPrice(vehicle.myActiveBid.amount)}
                                                            </p>
                                                        </div>
                                                        <motion.button
                                                            whileHover={{ scale: 1.03 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                                            onClick={handleWithdraw}
                                                            disabled={isWithdrawing}
                                                            className="text-xs font-semibold text-red-400 hover:text-red-300 disabled:opacity-50"
                                                        >
                                                            {isWithdrawing ? 'Withdrawing...' : 'Withdraw Bid'}
                                                        </motion.button>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            <motion.div
                                                whileFocus={{ scale: 1.005 }}
                                                className="relative"
                                            >
                                                <span className="absolute left-3 top-2.5 text-xs font-bold text-[#D97706]">
                                                    AED
                                                </span>
                                                <input
                                                    type="number"
                                                    value={bidAmount}
                                                    onChange={(e) => setBidAmount(e.target.value)}
                                                    placeholder="Enter your bid amount"
                                                    className="w-full bg-[#142d55] border border-slate-600 rounded-lg py-2.5 pl-12 pr-3 text-sm text-white placeholder-slate-400 outline-none focus:border-[#D97706]"
                                                />
                                            </motion.div>

                                            <motion.button
                                                whileHover={!isPending && bidAmount ? { y: -1, scale: 1.01 } : {}}
                                                whileTap={!isPending && bidAmount ? { scale: 0.97 } : {}}
                                                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                                onClick={handlePlaceBid}
                                                disabled={isPending || !bidAmount}
                                                className="w-full bg-[#D97706] hover:bg-[#b86405] text-white text-sm font-bold py-2.5 rounded-lg transition-all disabled:opacity-50"
                                            >
                                                {isPending ? 'Placing...' : 'Place Bid Now'}
                                            </motion.button>
                                        </>
                                    )
                                ) : vehicle.isOwner ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                                        className="w-full py-4 px-5 rounded-xl bg-slate-50 border border-slate-200 text-center"
                                    >
                                        <p className="text-sm font-semibold text-slate-600">Own Listing</p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            You cannot buy your own vehicle.
                                        </p>
                                    </motion.div>
                                ) : (
                                    <motion.button
                                        whileHover={!isBuying && !isStartingCheckout ? { y: -1, scale: 1.01 } : {}}
                                        whileTap={!isBuying && !isStartingCheckout ? { scale: 0.97 } : {}}
                                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                        onClick={handleBuyNow}
                                        disabled={isBuying || isStartingCheckout}
                                        className="w-full bg-[#D97706] hover:bg-[#b86405] text-white text-sm font-bold py-2.5 rounded-lg transition-all disabled:opacity-50"
                                    >
                                        {isBuying || isStartingCheckout
                                            ? 'Processing...'
                                            : `Buy Now ${formatPrice(vehicle.buyNowPrice)}`}
                                    </motion.button>
                                )}
                            </motion.div>

                            {/* Bidders — Reserve Price Only */}
                            <AnimatePresence>
                                {vehicle.priceType === 'reserve_price' && vehicle.bidderCount > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.2 }}
                                        className="mt-3 flex items-center gap-2 pt-3 border-t border-slate-700"
                                    >
                                        <div className="flex -space-x-1.5">
                                            {Array.from({ length: Math.min(vehicle.bidderCount, 5) }).map((_, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{ opacity: 0, scale: 0.7 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    whileHover={{ y: -2, scale: 1.1 }}
                                                    transition={{
                                                        type: 'spring',
                                                        stiffness: 400,
                                                        damping: 20,
                                                        delay: 0.22 + i * 0.04,
                                                    }}
                                                    className={`w-6 h-6 rounded-full ${AVATAR_COLORS[i]} flex items-center justify-center text-[9px] font-bold text-white ring-2 ring-[#0B1E3D]`}
                                                >
                                                    {i + 1}
                                                </motion.div>
                                            ))}
                                            {vehicle.bidderCount > 5 && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.7 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{
                                                        type: 'spring',
                                                        stiffness: 400,
                                                        damping: 20,
                                                        delay: 0.42,
                                                    }}
                                                    className="w-6 h-6 rounded-full bg-slate-600 flex items-center justify-center text-[9px] font-bold text-white ring-2 ring-[#0B1E3D]"
                                                >
                                                    +{vehicle.bidderCount - 5}
                                                </motion.div>
                                            )}
                                        </div>
                                        <span className="text-[10px] text-slate-400">
                                            {vehicle.bidderCount} {vehicle.bidderCount === 1 ? 'Bidder' : 'Bidders'}
                                        </span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </motion.div>

                    {/* Bids Activity — Reserve Price Only */}
                    {vehicle.priceType === 'reserve_price' && (
                        <div className="lg:col-span-3">
                            <LiveBidsPanel bids={vehicle.recentBids || []} />
                        </div>
                    )}
                </div>

                {/* ======== feature bar ======== */}
                <AuctionFeaturesBar vehicle={vehicle} />

                {/* ======== middle section ======== */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">

                    {/* auct info */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ type: 'spring', stiffness: 290, damping: 24 }}
                        whileHover={{ y: -2 }}
                        className="min-w-0 rounded-2xl border border-slate-200/75 bg-white p-4 shadow-2xs transition-shadow duration-200 hover:shadow-md sm:p-6"
                    >
                        <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <div className="flex min-w-0 items-center gap-2">
                                <span className="h-4 w-1 shrink-0 rounded-full bg-[#D97706]" />
                                <h3 className="truncate text-sm font-bold tracking-tight text-[#0B1E3D] sm:text-base">
                                    Auction Information
                                </h3>
                            </div>
                            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                Lot Specs
                            </span>
                        </div>

                        <div className="space-y-2.5 text-xs sm:space-y-3 sm:text-sm">
                            {infoItems.map((item, index) => (
                                <motion.div
                                    key={item.label || index}
                                    initial={{ opacity: 0, x: -6 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, amount: 'some' }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 320,
                                        damping: 24,
                                        delay: index * 0.04,
                                    }}
                                    className="min-w-0 rounded-xl border border-slate-200/60 bg-slate-50/55 px-3 py-2 transition-colors hover:border-slate-300/70 hover:bg-slate-50"
                                >
                                    <InfoRow label={item.label} value={item.value} />
                                </motion.div>
                            ))}

                            <motion.button
                                type="button"
                                whileHover={{ y: -1, scale: 1.01 }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B1E3D] px-4 py-3 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#132c56] sm:mt-5 sm:text-sm"
                            >
                                <Download size={17} className="shrink-0 text-amber-400" />
                                <span className="truncate">Download Lot Sheet</span>
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* auc progress card */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ type: 'spring', stiffness: 290, damping: 24, delay: 0.06 }}
                        whileHover={{ y: -2 }}
                        className="min-w-0 rounded-2xl border border-slate-200/75 bg-white p-4 shadow-2xs transition-shadow duration-200 hover:shadow-md sm:p-6"
                    >
                        <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3 sm:mb-5">
                            <div className="flex min-w-0 items-center gap-2">
                                <span className="h-4 w-1 shrink-0 rounded-full bg-[#D97706]" />
                                <h3 className="truncate text-sm font-bold tracking-tight text-[#0B1E3D] sm:text-base">
                                    {vehicle.priceType === 'fixed_price'
                                        ? 'Purchase Overview'
                                        : 'Auction Progress'}
                                </h3>
                            </div>

                            <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-[#B45309] ring-1 ring-amber-200/70">
                                {vehicle.priceType === 'fixed_price' ? 'Instant Buy' : 'Live Trend'}
                            </span>
                        </div>

                        {/* Primary Price & Type */}
                        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200/60 bg-slate-50/60 p-3.5 sm:flex-row sm:items-start sm:gap-4">
                            <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-slate-500">
                                    {vehicle.priceType === 'fixed_price'
                                        ? 'Buy Now Price'
                                        : hasBids
                                            ? 'Current Bid'
                                            : 'Starting Bid'}
                                </p>

                                <motion.p
                                    key={
                                        vehicle.priceType === 'fixed_price'
                                            ? vehicle.buyNowPrice
                                            : hasBids
                                                ? vehicle.currentBid
                                                : vehicle.startingBidPrice
                                    }
                                    initial={{ opacity: 0.65, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                                    className="mt-0.5 truncate text-xl font-extrabold tracking-tight text-[#D97706] sm:text-2xl"
                                >
                                    {vehicle.priceType === 'fixed_price'
                                        ? formatPrice(vehicle.buyNowPrice)
                                        : formatPrice(
                                            hasBids ? vehicle.currentBid : vehicle.startingBidPrice
                                        )}
                                </motion.p>
                            </div>

                            <div className="min-w-0 sm:text-right">
                                <p className="truncate text-xs font-medium text-slate-500">
                                    {vehicle.priceType === 'fixed_price'
                                        ? 'Purchase Type'
                                        : 'Auction Type'}
                                </p>

                                <p className="mt-0.5 truncate text-xs font-bold text-[#0B1E3D] sm:text-sm">
                                    {vehicle.priceType === 'fixed_price'
                                        ? 'Fixed Price'
                                        : 'Reserve Auction'}
                                </p>
                            </div>
                        </div>

                        {/* Recharts Graph */}
                        {/* {vehicle.priceType !== 'fixed_price' && ( */}
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 }}
                            className="mt-4 rounded-xl border border-slate-200/65 bg-slate-50/45 p-3 sm:p-3.5"
                        >
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <span className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                    {vehicle.priceType === 'fixed_price'
                                        ? 'Listing Activity Snapshot'
                                        : 'Bid Progression'}
                                </span>
                                <span className="shrink-0 text-[10px] font-medium text-slate-500">
                                    {vehicle.priceType === 'fixed_price' ? 'Views & Interest' : 'AED Trend'}
                                </span>
                            </div>

                            <div className="h-28 w-full min-w-0 sm:h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    {vehicle.priceType === 'fixed_price' ? (
                                        <BarChart
                                            data={[
                                                { name: 'Views', value: Number(vehicle.views ?? 0) },
                                                {
                                                    name: 'Interest',
                                                    value: Math.max(
                                                        1,
                                                        Math.round(Number(vehicle.views ?? 0) * 0.15)
                                                    ),
                                                },
                                            ]}
                                            margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                            <XAxis dataKey="name" hide />
                                            <YAxis
                                                tick={{ fill: '#94a3b8', fontSize: 9 }}
                                                axisLine={false}
                                                tickLine={false}
                                                allowDecimals={false}
                                            />
                                            <Tooltip
                                                cursor={{ fill: 'rgba(217, 119, 6, 0.06)' }}
                                                contentStyle={{
                                                    backgroundColor: '#0B1E3D',
                                                    border: 'none',
                                                    borderRadius: '10px',
                                                    color: '#fff',
                                                    fontSize: '12px',
                                                }}
                                                itemStyle={{ color: '#fbbf24' }}
                                            />
                                            <Bar
                                                dataKey="value"
                                                fill="#D97706"
                                                radius={[6, 6, 0, 0]}
                                                maxBarSize={32}
                                            />
                                        </BarChart>
                                    ) : liveBidSeries.length > 0 ? (
                                        <AreaChart
                                            data={liveBidSeries}
                                            margin={{ top: 6, right: 6, left: -16, bottom: 0 }}
                                        >
                                            <defs>
                                                <linearGradient id="bidProgressFill" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.28} />
                                                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                            <XAxis dataKey="step" hide />
                                            <YAxis
                                                tick={{ fill: '#94a3b8', fontSize: 9 }}
                                                axisLine={false}
                                                tickLine={false}
                                                width={44}
                                            />
                                            <Tooltip
                                                formatter={(val) => [formatPrice(val), 'Bid']}
                                                labelFormatter={(label, payload) =>
                                                    payload?.[0]?.payload?.bidder
                                                        ? `${payload[0].payload.bidder} (${label})`
                                                        : label
                                                }
                                                contentStyle={{
                                                    backgroundColor: '#0B1E3D',
                                                    border: 'none',
                                                    borderRadius: '10px',
                                                    color: '#fff',
                                                    fontSize: '12px',
                                                }}
                                                itemStyle={{ color: '#fbbf24' }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="amount"
                                                stroke="#D97706"
                                                strokeWidth={2.2}
                                                fill="url(#bidProgressFill)"
                                            />
                                        </AreaChart>
                                    ) : (
                                        <BarChart
                                            data={[
                                                {
                                                    name: 'Starting Bid',
                                                    amount: Number(vehicle.startingBidPrice) || 0,
                                                },
                                                {
                                                    name: 'Current Bid',
                                                    amount: Number(hasBids ? vehicle.currentBid : 0) || 0,
                                                },
                                            ]}
                                            margin={{ top: 6, right: 6, left: -16, bottom: 0 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                            <XAxis dataKey="name" hide />
                                            <YAxis
                                                tick={{ fill: '#94a3b8', fontSize: 9 }}
                                                axisLine={false}
                                                tickLine={false}
                                                width={44}
                                            />
                                            <Tooltip
                                                formatter={(val) => [formatPrice(val), 'AED']}
                                                contentStyle={{
                                                    backgroundColor: '#0B1E3D',
                                                    border: 'none',
                                                    borderRadius: '10px',
                                                    color: '#fff',
                                                    fontSize: '12px',
                                                }}
                                                itemStyle={{ color: '#fbbf24' }}
                                            />
                                            <Bar
                                                dataKey="amount"
                                                fill="#0B1E3D"
                                                radius={[6, 6, 0, 0]}
                                                maxBarSize={32}
                                            />
                                        </BarChart>
                                    )}
                                </ResponsiveContainer>
                            </div>
                        </motion.div>
                        {/* )} */}

                        {/* Bottom Stats / Fixed Price Callout */}
                        {vehicle.priceType === 'fixed_price' ? (
                            <>
                                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 sm:gap-3">
                                    <div className="min-w-0 rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 text-center">
                                        <p className="truncate text-base font-bold text-emerald-600 sm:text-lg">
                                            Available
                                        </p>
                                        <p className="mt-0.5 truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Purchase Status
                                        </p>
                                    </div>

                                    <div className="min-w-0 rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 text-center">
                                        <p className="truncate text-base font-bold text-[#0B1E3D] sm:text-lg">
                                            {(vehicle.views ?? 0).toLocaleString()}
                                        </p>
                                        <p className="mt-0.5 truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Views
                                        </p>
                                    </div>
                                </div>

                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 'some' }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.14 }}
                                    className="mt-3.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 sm:p-4"
                                >
                                    <p className="text-xs font-bold text-[#0B1E3D] sm:text-sm">
                                        Ready to purchase?
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                        Buy this vehicle instantly at the listed price.
                                    </p>
                                </motion.div>
                            </>
                        ) : (
                            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 sm:gap-3">
                                <div className="min-w-0 rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 text-center">
                                    <p className="truncate text-base font-bold text-[#0B1E3D] sm:text-lg">
                                        {(vehicle.totalBids ?? 0).toLocaleString()}
                                    </p>
                                    <p className="mt-0.5 truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                        Total Bids
                                    </p>
                                </div>

                                <div className="min-w-0 rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 text-center">
                                    <p className="truncate text-base font-bold text-[#0B1E3D] sm:text-lg">
                                        {(vehicle.views ?? 0).toLocaleString()}
                                    </p>
                                    <p className="mt-0.5 truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                        Views
                                    </p>
                                </div>
                            </div>
                        )}
                    </motion.div>

                    
                </div>

                {/* ======== tabs ======== */}
                <div className="mt-10">
                    <DetailTabs
                        tabs={liveAuctionTabs}
                        defaultTab="overview"
                    />
                </div>

                {/* ======== seller info  ======== */}
                    <div className="">
                        <SellerInfo vehicle={vehicle} />
                    </div>

            </div>

            {/* ======= Similar Live Auctions ======= */}
            <div className=" mx-auto w-full max-w-6xl px-4 py-8 sm:px-5 lg:px-6">
                {(isSimilarLiveLoading || similarLiveVehicles.length > 0) && (
                    <motion.section
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ type: 'spring', stiffness: 290, damping: 24 }}
                        className="mx-auto mt-6 max-w-6xl min-w-0 sm:mt-10"
                    >
                        {/* Section Header */}
                        <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-slate-100 pb-3 sm:mb-6">
                            <div className="flex min-w-0 items-start gap-2.5">
                                <span className="mt-1 h-5 w-1 shrink-0 rounded-full bg-[#D97706]" />
                                <div className="min-w-0">
                                    <h2 className="truncate text-lg font-extrabold tracking-tight text-[#0B1E3D] sm:text-2xl">
                                        Latest Live Auctions
                                    </h2>
                                    <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">
                                        Explore more vehicles currently available for bidding
                                    </p>
                                </div>
                            </div>

                            {!isSimilarLiveLoading && similarLiveVehicles.length > 0 && (
                                <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#B45309] uppercase ring-1 ring-amber-200/75">
                                    {similarLiveVehicles.length} Live{' '}
                                    {similarLiveVehicles.length === 1 ? 'Lot' : 'Lots'}
                                </span>
                            )}
                        </div>

                        {isSimilarLiveLoading ? (
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                                {[1, 2, 3, 4].map((item) => (
                                    <div
                                        key={item}
                                        className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/75 bg-white p-2.5"
                                    >
                                        <div className="h-40 rounded-xl bg-slate-100 sm:h-44" />
                                        <div className="space-y-2.5 p-3">
                                            <div className="h-4 w-3/4 rounded-lg bg-slate-100" />
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="h-7 rounded-lg bg-slate-50" />
                                                <div className="h-7 rounded-lg bg-slate-50" />
                                            </div>
                                            <div className="h-12 rounded-xl bg-slate-50" />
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
                                loop={similarLiveVehicles.length > 4}
                                speed={700}
                                spaceBetween={16}
                                slidesPerView={1}
                                breakpoints={{
                                    540: { slidesPerView: 2, spaceBetween: 16 },
                                    768: { slidesPerView: 3, spaceBetween: 18 },
                                    1024: { slidesPerView: 4, spaceBetween: 20 },
                                }}
                                className="similar-auctions-swiper py-2!"
                            >
                                {similarLiveVehicles.map((item, idx) => {
                                    const isFixedPrice = item.priceType === 'fixed_price';
                                    const displayPrice = isFixedPrice
                                        ? item.buyNowPrice
                                        : (item.currentBid ?? item.startingBidPrice);

                                    return (
                                        <SwiperSlide key={item._id} className="h-auto!">
                                            <motion.button
                                                type="button"
                                                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                                                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                                viewport={{ once: true, amount: 'some' }}
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 320,
                                                    damping: 25,
                                                    delay: Math.min(idx * 0.04, 0.2),
                                                }}
                                                whileHover={{ y: -3 }}
                                                whileTap={{ scale: 0.985 }}
                                                onClick={() => navigate(`/live-auction-detail/${item._id}`)}
                                                className="group relative flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/75 bg-white text-left shadow-2xs transition-colors duration-200 hover:border-amber-300/90 hover:shadow-md"
                                            >
                                                {/* Top Image Container */}
                                                <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-48">
                                                    {item.image ? (
                                                        <img
                                                            src={item.image}
                                                            alt={`${item.year || ''} ${item.make || ''} ${item.model || ''}`}
                                                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center bg-slate-50 text-xs font-semibold text-slate-400">
                                                            Image not available
                                                        </div>
                                                    )}

                                                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-black/15" />

                                                    {/* Left Live Pill */}
                                                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0B1E3D]/85 px-2.5 py-1 shadow-2xs backdrop-blur-xs">
                                                        <span className="relative flex h-2 w-2 shrink-0">
                                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                                                        </span>
                                                        <span className="text-[10px] font-bold tracking-wider text-white uppercase">
                                                            Live
                                                        </span>
                                                    </div>

                                                    {/* Right Price Type Pill */}
                                                    <span className="absolute top-2.5 right-2.5 max-w-[45%] truncate rounded-full border border-slate-200/70 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0B1E3D] shadow-2xs backdrop-blur-xs">
                                                        {isFixedPrice ? 'Fixed Price' : 'Reserve Price'}
                                                    </span>
                                                </div>

                                                {/* Card Body */}
                                                <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-4">
                                                    <h3 className="line-clamp-1 text-sm font-extrabold tracking-tight text-[#0B1E3D] transition-colors group-hover:text-[#D97706] sm:text-base">
                                                        {[
                                                            item.year,
                                                            makeLabel(item.make),
                                                            formatLabel(item.model),
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' ')}
                                                    </h3>

                                                    {/* Compact Spec Tiles */}
                                                    <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] sm:gap-2">
                                                        {item.mileage != null && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-slate-200/60 bg-slate-50/65 px-2 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-bold text-slate-400 uppercase">
                                                                    KM
                                                                </span>
                                                                <span className="truncate font-semibold text-[#0B1E3D]">
                                                                    {Number(item.mileage).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {item.transmission && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-slate-200/60 bg-slate-50/65 px-2 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-bold text-slate-400 uppercase">
                                                                    Gear
                                                                </span>
                                                                <span className="truncate font-semibold text-[#0B1E3D]">
                                                                    {formatLabel(item.transmission)}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {item.fuelType && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-slate-200/60 bg-slate-50/65 px-2 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-bold text-slate-400 uppercase">
                                                                    Fuel
                                                                </span>
                                                                <span className="truncate font-semibold text-[#0B1E3D]">
                                                                    {formatLabel(item.fuelType)}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {item.emirate && (
                                                            <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-slate-200/60 bg-slate-50/65 px-2 py-1.5">
                                                                <span className="shrink-0 text-[10px] font-bold text-slate-400 uppercase">
                                                                    Loc
                                                                </span>
                                                                <span className="truncate font-semibold text-[#0B1E3D]">
                                                                    {formatLabel(item.emirate)}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Price Box */}
                                                    <div className="mt-3.5 min-w-0 rounded-xl border border-amber-200/70 bg-amber-50/45 p-2.5 sm:p-3">
                                                        <p className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            {isFixedPrice
                                                                ? 'Buy Now Price'
                                                                : item.currentBid != null
                                                                    ? 'Current Highest Bid'
                                                                    : 'Starting Bid'}
                                                        </p>
                                                        <p className="mt-0.5 truncate text-base font-extrabold tracking-tight text-[#D97706] sm:text-lg">
                                                            {displayPrice != null
                                                                ? formatPrice(displayPrice)
                                                                : 'Price unavailable'}
                                                        </p>
                                                    </div>

                                                    {/* Footer Bar */}
                                                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                                                        <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold text-emerald-600">
                                                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                                                            <span className="truncate">Bidding Open</span>
                                                        </span>
                                                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0B1E3D] transition-colors group-hover:text-[#D97706]">
                                                            <span>View Lot</span>
                                                            <span className="text-sm text-[#D97706] transition-transform duration-200 group-hover:translate-x-1">
                                                                →
                                                            </span>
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

            {/* ======= bid success modal ======= */}
            {successBid && (
                <PlaceBidSuccessModal
                    vehicle={vehicle}
                    newBid={successBid.newBid}
                    previousBid={successBid.previousBid}
                    onClose={() => setSuccessBid(null)}
                />
            )}
        </section>
    )
}

export default LiveAuctionsDetail;