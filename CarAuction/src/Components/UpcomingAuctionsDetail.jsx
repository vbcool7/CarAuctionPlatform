
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Share2, Heart, MapPin, Hash, Cog, Flag, Fuel, User, ShieldCheck, Gavel, Award, Briefcase, Gauge,
    ArrowRight
} from 'lucide-react';
import { HiCalendar, HiOutlineTag, HiOutlineCurrencyDollar, HiLocationMarker, HiOutlineClock } from "react-icons/hi";
import { XAxis, YAxis, CartesianGrid, ResponsiveContainer, Area, AreaChart } from 'recharts';
import Breadcrumbs from './Breadcrumbs';
import VehicleGallery from './VehicleGallery';
import AuctionFeaturesBar from './SharedComponents/AuctionFeatureBar';
import DetailTabs from './DetailTabs';
import OverviewTab from './OverviewTab';
import VehiclInfoTab from './VehicleInfoTab';
import InspectionTab from './InspectionTab';
import DocumentsTab from './DocumentsTab';
import AuctionDetailsTab from './AuctionDetailsTab';
import LocationTab from './LocationTab';
import SellerInfo from './SellerInfo';
import Loader from './Loader';
import { UseCountdown } from './SharedComponents/UseCountdown';
import { motion } from 'framer-motion';
import { makeLabel } from '../utils/makeLabels';

import { toast } from 'react-toastify';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import useAuthStore from '../store/useAuthStore';
import { formatDateTime, formatLabel, formatPrice } from '../utils/formatters';
import { useStatusRedirect } from '../hook/useStatusRedirect';
import { useGetLatestUpcomingAuctions, usePublicAuctionDetail } from '../hook/useAuction';
import { useGetWatchlistIds, useToggleWatchlist } from '../hook/useWatchlist';

const chartData = [
    { month: 'Dec', price: 150 }, { month: '', price: 154 }, { month: 'Jan', price: 156 },
    { month: '', price: 158 }, { month: 'Feb', price: 161 }, { month: '', price: 160 },
    { month: 'Mar', price: 161 }, { month: '', price: 167 }, { month: 'Apr', price: 166 },
    { month: '', price: 170 }, { month: 'May', price: 176 }
];

const steps = [
    { icon: User, title: "Register", desc: "Create an account and register to bid." },
    { icon: ShieldCheck, title: "Get Approved", desc: "Complete KYC verification to bid." },
    { icon: Gavel, title: "Place Bids", desc: "Bid live when the auction starts." },
    { icon: Award, title: "Win", desc: "If you're the highest bidder." },
    { icon: Briefcase, title: "Pay & Pickup", desc: "Complete payment and pick up your vehicle." },
];

const AuctionStartsIn = ({ auctionStartDateTime }) => {
    const { days, hours, mins, secs } = UseCountdown(auctionStartDateTime);

    const timeItems = [
        { value: days, label: "Days" },
        { value: hours, label: "Hrs" },
        { value: mins, label: "Mins" },
        { value: secs, label: "Secs" },
    ];

    return (
        <div className="text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">
                Auction Starts In
            </p>

            <div className="flex justify-center gap-4 text-[#0F172A]">
                {timeItems.map((item) => (
                    <div key={item.label} className="flex flex-col items-center">
                        <span className="text-3xl font-black">
                            {String(item.value).padStart(2, "0")}
                        </span>

                        <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">
                            {item.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function UpcomingAuctionsDetail() {

    const { id } = useParams();
    const navigate = useNavigate();
    const token = useAuthStore((state) => state.token);

    const { data, isLoading, isError } = usePublicAuctionDetail(id);
    const { data: watchlistIds } = useGetWatchlistIds();
    const { mutate: toggleWatchlist, isPending, variables: pendingId } = useToggleWatchlist();
    const { data: similarUpcomingResponse, isLoading: isSimilarUpcomingLoading, } = useGetLatestUpcomingAuctions();

    const vehicle = data?.data;
    const similarUpcomingVehicles = (similarUpcomingResponse?.data || [])
        .filter((item) => String(item._id) !== String(vehicle?._id));

    useStatusRedirect(vehicle, '/upcoming-auction-detail');

    if (isLoading) {
        return <Loader />
    }
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load upcominf auctions</p>;
    if (!vehicle) return <div className="p-10 text-center">Vehicle not found!</div>;

    const isWatchlisted = !!watchlistIds?.has(vehicle._id);
    const isToggling = isPending && pendingId === vehicle._id;
    const isBike = vehicle.vehicleType === 'motorcycle';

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
        { label: 'Upcoming Auctions', path: '/upcoming-auctions' },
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

    const bidDetails = [
        {
            label: 'Start Date',
            val: vehicle.auctionStartDateTime
                ? formatDateTime(vehicle.auctionStartDateTime)
                : '—',
            icon: HiCalendar
        },
        {
            label: 'End Date',
            val: vehicle.auctionEndDateTime
                ? formatDateTime(vehicle.auctionEndDateTime)
                : '—',
            icon: HiCalendar
        },

        ...(vehicle.priceType === 'reserve_price'
            ? [
                {
                    label: 'Starting Bid',
                    val: vehicle.startingBidPrice != null
                        ? formatPrice(vehicle.startingBidPrice)
                        : '—',
                    icon: HiOutlineTag
                }
            ]
            : [
                {
                    label: 'Buy Now Price',
                    val: vehicle.buyNowPrice != null
                        ? formatPrice(vehicle.buyNowPrice)
                        : '—',
                    icon: HiOutlineTag
                }
            ]),
        {
            label: 'Auction Type',
            val: formatLabel(vehicle.auctionType),
            icon: null
        },
        {
            label: 'Price Type',
            val: formatLabel(vehicle.priceType),
            icon: HiOutlineCurrencyDollar
        },
        {
            label: 'Vehicle Type',
            val: formatLabel(vehicle.vehicleType),
            icon: null
        },
        {
            label: 'Auction Duration',
            val: formatLabel(vehicle.auctionDuration),
            icon: HiOutlineClock
        },
        {
            label: 'Location',
            val: vehicle.city
                ? `${formatLabel(vehicle.city)}, ${formatLabel(vehicle.emirate)}`
                : formatLabel(vehicle.emirate),
            icon: HiLocationMarker
        }
    ];

    const upcomingAuctionTabs = [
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
        {
            key: "bidding",
            label: vehicle.priceType === "fixed_price"
                ? "Purchase Details"
                : "Auction Details",
            content: <AuctionDetailsTab vehicle={vehicle} />,
        },
        {
            key: "documents",
            label: "Documents",
            content: <DocumentsTab vehicle={vehicle} />,
        },
        {
            key: "shipping",
            label: "Location",
            content: <LocationTab vehicle={vehicle} />,
        },
    ];

    // add to calendar helper
    const handleAddToCalendar = () => {
        if (!vehicle?.auctionStartDateTime) return;

        const start = new Date(vehicle.auctionStartDateTime);
        const end = vehicle.auctionEndDateTime
            ? new Date(vehicle.auctionEndDateTime)
            : new Date(start.getTime() + 60 * 60 * 1000);

        const formatGoogleDate = (date) =>
            date.toISOString()
                .replace(/[-:]/g, '')
                .replace(/\.\d{3}Z$/, 'Z');

        const title = `${vehicle.year} ${makeLabel(vehicle.make)} ${vehicle.model} Auction`;

        const params = new URLSearchParams({
            action: 'TEMPLATE',
            text: title,
            dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`,
            details: 'Upcoming vehicle auction on BidDrive',
            location: `${vehicle.city || ''}, ${formatLabel(vehicle.emirate) || ''}`,
            ctz: 'Asia/Dubai',
        });

        window.open(`https://calendar.google.com/calendar/render?${params.toString()}`,
            '_blank'
        );
    };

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
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                                    <span>Upcoming Auction</span>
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
                                className="min-w-0 text-xl leading-snug font-bold tracking-tight break-words text-[#0B1E3D] sm:text-2xl lg:text-3xl"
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
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">

                    {/* gallery */}
                    <div className="lg:col-span-7 flex flex-col">
                        <VehicleGallery
                            images={vehicle.images?.map(img => img.url) || []}
                            status={vehicle.auctionStatus}
                        />
                    </div>

                    <div className="lg:col-span-5 flex flex-col lg:sticky lg:top-6 self-start">
                        <div className="w-full h-full bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">

                            <AuctionStartsIn
                                auctionStartDateTime={vehicle.auctionStartDateTime}
                            />

                            {/* Details Grid - Optimized spacing */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                className="grid grid-cols-2 gap-x-4 gap-y-4 border-y border-slate-100 py-5 my-4"
                            >
                                {bidDetails.map((item, i) => (
                                    <motion.div
                                        key={item.label || i}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            type: 'spring',
                                            stiffness: 340,
                                            damping: 26,
                                            delay: Math.min(i * 0.04, 0.2),
                                        }}
                                        className={`${i % 2 !== 0 ? 'pl-3 border-l border-slate-100' : ''}`}
                                    >
                                        <p className="text-[8px] text-slate-400 uppercase font-bold tracking-widest">
                                            {item.label}
                                        </p>

                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            {item.icon && (
                                                <item.icon size={13} className="text-[#D97706]" />
                                            )}

                                            <span className="text-[11px] font-bold text-[#0F172A] truncate">
                                                {item.val}
                                            </span>

                                            {item.tag && (
                                                <span className="text-[8px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                                    {item.tag}
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* Action Buttons */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                className="flex flex-col gap-2"
                            >
                                {vehicle.priceType === 'fixed_price' ? (
                                    <motion.button
                                        whileHover={{ y: -1.5 }}
                                        whileTap={{ scale: 0.98 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                        className="w-full bg-[#0B1E3D] hover:bg-[#1a3a6e] text-white py-3.5 rounded-xl text-sm font-bold transition-all shadow-md active:scale-[0.98]"
                                    >
                                        Set Reminder
                                    </motion.button>
                                ) : (
                                    <motion.button
                                        whileHover={{ y: -1.5 }}
                                        whileTap={{ scale: 0.98 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                        className="w-full bg-[#0B1E3D] hover:bg-[#1a3a6e] text-white py-3.5 rounded-xl text-sm font-bold transition-all shadow-md active:scale-[0.98]"
                                    >
                                        Register to Bid
                                    </motion.button>
                                )}

                                <motion.button
                                    whileHover={{ y: -1.5 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                    onClick={handleAddToCalendar}
                                    className="w-full border border-slate-200 text-slate-600 py-3.5 rounded-xl text-sm font-semibold hover:border-[#D97706] hover:text-[#D97706] transition-all flex items-center justify-center gap-2"
                                >
                                    <HiCalendar size={15} /> Add to Calendar
                                </motion.button>
                            </motion.div>
                        </div>
                    </div>

                </div>

                {/* ======== feature bar ======== */}
                <AuctionFeaturesBar vehicle={vehicle} />

                {/* ======== tabs ======== */}
                <div className="mt-10">
                    <DetailTabs
                        tabs={upcomingAuctionTabs}
                        defaultTab="overview"
                    />
                </div>

                {/* ======== market insights / SellerInfo ======== */}
                <div className="flex flex-col md:flex-row gap-8 mt-10">

                    <div className="w-full md:w-2/3">
                        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
                            <h3 className="text-lg font-bold text-[#0F172A] mb-4">Market Insights</h3>

                            <div className="mb-4">
                                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Market Value</p>
                                <p className="text-xl font-black text-[#0F172A] mt-1">AED 165,000 – 185,000</p>

                                <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-100">
                                    <div>
                                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Avg. Selling Price</p>
                                        <p className="font-bold text-[#0F172A] mt-1">AED 172,000</p>
                                    </div>
                                    <div className="pl-4 border-l border-slate-100">
                                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Potential Saving</p>
                                        <p className="font-bold text-[#D97706] mt-1">Up to AED 32,000</p>
                                    </div>
                                </div>
                            </div>

                            {/* Price Trend Graph */}
                            <div className="mt-4">
                                <p className="text-sm font-bold text-[#0F172A] mb-4">
                                    Price Trend <span className="text-slate-400 font-normal">(Last 6 Months)</span>
                                </p>

                                <div className="h-42 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={chartData}>
                                            <defs>
                                                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} domain={[140, 180]} />
                                            <Area type="monotone" dataKey="price" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-full md:w-1/3">
                        <SellerInfo vehicle={vehicle} />
                    </div>
                </div>

                {/* ======== auction process ======== */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 290, damping: 25 }}
                    className="mt-6 min-w-0 sm:mt-8"
                >
                    <div className="min-w-0 rounded-2xl border border-slate-200/75 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-6">
                        {/* Header */}
                        <div className="mb-10 flex min-w-0 flex-col gap-2.5 border-b border-slate-100 pb-3 xs:flex-row xs:items-center xs:justify-between sm:mb-12 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pb-3.5">
                            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-amber-200/80 bg-amber-50/80 sm:h-6 sm:w-6">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#D97706] sm:h-2 sm:w-2" />
                                </span>

                                <h3 className="min-w-0 truncate text-sm font-extrabold tracking-tight text-[#0B1E3D] sm:text-base md:text-lg">
                                    Auction Process
                                </h3>
                            </div>

                            <span className="hidden w-fit shrink-0 rounded-full border border-amber-200/75 bg-amber-50/70 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#B45309] uppercase sm:inline-flex">
                                {steps?.length || 0} Simple Steps
                            </span>
                        </div>

                        {/* Steps Grid */}
                        <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
                            {steps.map((step, i) => (
                                <motion.div
                                    key={step.title || i}
                                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                    viewport={{ once: true, amount: 'some' }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 320,
                                        damping: 25,
                                        delay: Math.min(i * 0.05, 0.25),
                                    }}
                                    whileHover={{ y: -3 }}
                                    className="group relative flex min-w-0 flex-col items-center rounded-2xl border border-slate-200/75 bg-slate-50/55 px-4 pt-11 pb-5 text-center shadow-2xs transition-colors duration-200 hover:border-amber-300/90 hover:bg-white hover:shadow-md"
                                >
                                    {/* Floating Overlapping Icon Badge */}
                                    <motion.div
                                        whileHover={{ scale: 1.08, rotate: 4 }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                                        className="absolute -top-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200/80 bg-amber-50/90 text-[#D97706] shadow-xs ring-4 ring-white transition-colors group-hover:bg-amber-100/80"
                                    >
                                        <step.icon className="text-[#D97706]" size={22} strokeWidth={1.75} />

                                        {/* Step Number Pill */}
                                        <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0B1E3D] text-[10px] font-extrabold text-white shadow-2xs">
                                            {i + 1}
                                        </span>
                                    </motion.div>

                                    {/* Text Content */}
                                    <h4 className="mt-1 line-clamp-1 text-xs font-extrabold tracking-tight text-[#0B1E3D] transition-colors group-hover:text-[#D97706] sm:text-sm">
                                        {step.title}
                                    </h4>
                                    <p className="mt-1.5 max-w-44 text-xs leading-relaxed text-slate-500">
                                        {step.desc}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* ======== similar auctions ======== */}
                <div className='my-14'>
                    {(isSimilarUpcomingLoading || similarUpcomingVehicles.length > 0) && (
                        <motion.section
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{ type: 'spring', stiffness: 290, damping: 25 }}
                            className="mx-auto my-10 w-full max-w-6xl min-w-0 "
                        >
                            <div className="mb-6 flex min-w-0 flex-col gap-2.5 border-b border-slate-200/80 pb-3.5 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span className="h-5 w-1 shrink-0 rounded-full bg-[#D97706]" />
                                        <h2 className="truncate text-lg font-extrabold tracking-tight text-[#0B1E3D] sm:text-2xl">
                                            Latest Upcoming Auctions
                                        </h2>
                                    </div>
                                    <p className="mt-1 pl-3.5 text-xs font-medium text-slate-500 sm:text-sm">
                                        Preview upcoming vehicles and get ready to place your bids soon
                                    </p>
                                </div>

                                {!isSimilarUpcomingLoading && similarUpcomingVehicles.length > 0 && (
                                    <span className="hidden w-fit shrink-0 items-center rounded-md border border-amber-200/80 bg-amber-50/60 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#B45309] uppercase sm:inline-flex">
                                        {similarUpcomingVehicles.length}{' '}
                                        {similarUpcomingVehicles.length === 1 ? 'Upcoming Lot' : 'Upcoming Lots'}
                                    </span>
                                )}
                            </div>

                            {isSimilarUpcomingLoading ? (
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
                                                <div className="h-16 w-full rounded-xl bg-amber-50/70" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <Swiper
                                    modules={[Autoplay]}
                                    autoplay={{
                                        delay: 2600,
                                        disableOnInteraction: false,
                                        pauseOnMouseEnter: true,
                                    }}
                                    loop={similarUpcomingVehicles.length > 4}
                                    speed={700}
                                    spaceBetween={16}
                                    slidesPerView={1}
                                    breakpoints={{
                                        540: { slidesPerView: 2, spaceBetween: 16 },
                                        768: { slidesPerView: 3, spaceBetween: 18 },
                                        1024: { slidesPerView: 4, spaceBetween: 20 },
                                    }}
                                    className="similar-auctions-swiper py-2! sm:py-3!"
                                >
                                    {similarUpcomingVehicles.map((item, idx) => {
                                        const isFixedPrice = item.priceType === 'fixed_price';
                                        const displayPrice = isFixedPrice
                                            ? item.buyNowPrice
                                            : (item.currentBid ?? item.startingBidPrice);

                                        return (
                                            <SwiperSlide key={item._id} className="h-auto! min-w-0">
                                                <motion.button
                                                    type="button"
                                                    initial={{ opacity: 0, y: 10 }}
                                                    whileInView={{ opacity: 1, y: 0 }}
                                                    viewport={{ once: true, amount: 'some' }}
                                                    transition={{
                                                        type: 'spring',
                                                        stiffness: 320,
                                                        damping: 25,
                                                        delay: Math.min(idx * 0.04, 0.2),
                                                    }}
                                                    whileHover={{ y: -3 }}
                                                    whileTap={{ scale: 0.99 }}
                                                    onClick={() => navigate(`/upcoming-auction-detail/${item._id}`)}
                                                    className="group relative flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-2xs transition-all duration-200 hover:border-amber-300/90 hover:shadow-md"
                                                >
                                                    {/* Top Image Container */}
                                                    <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-48">
                                                        {item.image ? (
                                                            <img
                                                                src={item.image}
                                                                alt={`${item.year || ''} ${item.make || ''} ${item.model || ''}`}
                                                                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full items-center justify-center bg-slate-50/80 text-xs font-semibold text-slate-400">
                                                                Image not available
                                                            </div>
                                                        )}

                                                        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#0B1E3D]/40 via-transparent to-transparent" />

                                                        {/* Top-Left Status Badge */}
                                                        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-[#0B1E3D]/90 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-2xs backdrop-blur-xs">
                                                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                                                            <span>Upcoming</span>
                                                        </span>

                                                        {/* Top-Right Listing Type Badge */}
                                                        <span className="absolute top-3 right-3 rounded-full border border-slate-200/80 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0B1E3D] shadow-2xs backdrop-blur-xs">
                                                            {isFixedPrice ? 'Fixed Price' : 'Reserve Price'}
                                                        </span>
                                                    </div>

                                                    {/* Card Body */}
                                                    <div className="flex min-w-0 flex-1 flex-col p-4">
                                                        {/* Title & Emirate Meta */}
                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-base font-extrabold tracking-tight text-[#0B1E3D] transition-colors group-hover:text-[#D97706]">
                                                                {[item.year, makeLabel(item.make), formatLabel(item.model)]
                                                                    .filter(Boolean)
                                                                    .join(' ')}
                                                            </h3>
                                                            <div className="mt-1 flex min-w-0 items-center justify-between gap-2 text-[11px] font-medium text-slate-400">
                                                                <span className="truncate">
                                                                    {item.emirate ? `${formatLabel(item.emirate)}, UAE` : 'UAE Listing'}
                                                                </span>
                                                                {item.lotNumber && (
                                                                    <span className="shrink-0 font-semibold text-slate-500">
                                                                        Lot #{item.lotNumber}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Compact 2-Column Spec Strip */}
                                                        <div className="mt-3.5 grid grid-cols-3 divide-x divide-slate-200/70 rounded-xl border border-slate-200/75 bg-slate-50/60 py-2 text-center">
                                                            <div className="min-w-0 px-1.5">
                                                                <p className="truncate text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Mileage
                                                                </p>
                                                                <p className="mt-0.5 truncate text-[11px] font-bold text-[#0B1E3D]">
                                                                    {item.mileage != null ? `${Number(item.mileage).toLocaleString()} km` : '—'}
                                                                </p>
                                                            </div>

                                                            <div className="min-w-0 px-1.5">
                                                                <p className="truncate text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Gearbox
                                                                </p>
                                                                <p className="mt-0.5 truncate text-[11px] font-bold text-[#0B1E3D]">
                                                                    {item.transmission ? formatLabel(item.transmission) : '—'}
                                                                </p>
                                                            </div>

                                                            <div className="min-w-0 px-1.5">
                                                                <p className="truncate text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Fuel
                                                                </p>
                                                                <p className="mt-0.5 truncate text-[11px] font-bold text-[#0B1E3D]">
                                                                    {item.fuelType ? formatLabel(item.fuelType) : '—'}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {/* Valuation & Action Footer */}
                                                        <div className="mt-auto pt-3.5">
                                                            <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200/75 bg-white px-3 py-2.5 shadow-2xs transition-colors duration-200 group-hover:border-amber-200/90 group-hover:bg-amber-50/35">
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                                        {isFixedPrice ? 'Buy Now Price' : 'Starting Bid'}
                                                                    </p>
                                                                    <p className="mt-0.5 truncate text-base font-black tracking-tight text-[#0B1E3D] sm:text-[17px]">
                                                                        {displayPrice != null ? formatPrice(displayPrice) : 'Price TBA'}
                                                                    </p>
                                                                </div>

                                                                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0B1E3D] px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors duration-200 group-hover:bg-[#D97706]">
                                                                    <span>Inspect</span>
                                                                    <ArrowRight
                                                                        size={12}
                                                                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                                                                    />
                                                                </span>
                                                            </div>

                                                            <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5 text-[11px]">
                                                                <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-semibold text-[#B45309]">
                                                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                                                                    <span className="truncate">Opening Shortly</span>
                                                                </span>
                                                                <span className="shrink-0 font-medium text-slate-400">
                                                                    Pre-auction view
                                                                </span>
                                                            </div>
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
            </div>
        </section>
    )
}

export default UpcomingAuctionsDetail;