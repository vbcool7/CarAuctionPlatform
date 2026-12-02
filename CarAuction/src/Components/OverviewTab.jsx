
import { makeLabel } from "../utils/makeLabels";
import { motion } from "framer-motion";
import {
    Gavel, Timer, MapPin, Car, Activity, CircleDollarSign, Eye, Fuel, Gauge, Hash, Palette, FileText
} from "lucide-react";

const formatValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    return value;
};

const formatLabel = (value) => {
    if (!value) return "—";

    return String(value)
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatPrice = (value) => {
    if (value === null || value === undefined) {
        return "—";
    }

    return `AED ${Number(value).toLocaleString()}`;
};

const SectionHeading = ({ title, count }) => (
    <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
        <div className="flex min-w-0 items-center gap-2">
            <span className="h-3.5 w-1 shrink-0 rounded-full bg-[#D97706]" />
            <h3 className="truncate text-xs font-bold tracking-wider text-[#0B1E3D] uppercase sm:text-sm">
                {title}
            </h3>
        </div>

        {count != null && (
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                {count}
            </span>
        )}
    </div>
);

const StatCard = ({ icon: Icon, label, value, highlight = false, index = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.99 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{
            type: "spring",
            stiffness: 330,
            damping: 25,
            delay: Math.min(index * 0.025, 0.2),
        }}
        whileHover={{ y: -1.5 }}
        className={`group min-w-0 rounded-xl border p-2.5 transition-colors duration-200 sm:p-3 ${highlight
            ? "border-amber-200/90 bg-amber-50/55 hover:border-amber-300"
            : "border-slate-200/75 bg-slate-50/60 hover:border-slate-300/80 hover:bg-white"
            }`}
    >
        <div className="mb-1.5 flex min-w-0 items-center gap-2 sm:mb-2">
            <motion.div
                whileHover={{ scale: 1.08, rotate: 4 }}
                transition={{ type: "spring", stiffness: 420, damping: 18 }}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border shadow-2xs sm:h-8 sm:w-8 ${highlight
                    ? "border-amber-200/80 bg-white text-[#D97706]"
                    : "border-slate-200/70 bg-white text-[#0B1E3D]"
                    }`}
            >
                <Icon size={14} className="text-[#D97706] sm:h-[15px] sm:w-[15px]" />
            </motion.div>

            <span className="truncate text-[9.5px] font-bold tracking-wider text-slate-400 uppercase sm:text-[10px]">
                {label}
            </span>
        </div>

        <p
            className={`truncate text-xs font-bold tracking-tight sm:text-sm ${highlight ? "text-[#B45309]" : "text-[#0B1E3D]"
                }`}
        >
            {formatValue(value)}
        </p>
    </motion.div>
);

function OverviewTab({ vehicle }) {

    const isBike = vehicle?.vehicleType === "motorcycle";

    const currentBid =
        vehicle?.currentBid != null
            ? formatPrice(vehicle.currentBid)
            : "No bids yet";

    const vehicleSpecs = [
        { icon: Hash, label: "Listing ID", value: vehicle?.listingId },
        { icon: Car, label: "Make", value: makeLabel(vehicle?.make) },
        { icon: Car, label: "Model", value: formatLabel(vehicle?.model) },
        { icon: Car, label: "Year", value: vehicle?.year },
        { icon: Car, label: "Trim", value: formatLabel(vehicle?.trim) },
        {
            icon: Car,
            label: "Vehicle Type",
            value: formatLabel(vehicle?.vehicleType),
        },
        ...(isBike ? [] : [
            { icon: Car, label: "Body Type", value: formatLabel(vehicle?.bodyType) },
        ]),
        {
            icon: Gauge,
            label: "Mileage",
            value:
                vehicle?.mileage != null
                    ? `${vehicle.mileage.toLocaleString()} km`
                    : "—",
        },
        {
            icon: Car,
            label: "Transmission",
            value: formatLabel(vehicle?.transmission),
        },
        { icon: Fuel, label: "Fuel Type", value: formatLabel(vehicle?.fuelType) },

        ...(isBike ? [] : [
            { icon: Car, label: "Drivetrain", value: formatLabel(vehicle?.drivetrain) },
        ]),
    ];

    const locationHistorySpecs = [
        { icon: MapPin, label: "Country", value: formatLabel(vehicle?.country) },
        { icon: MapPin, label: "Emirate", value: formatLabel(vehicle?.emirate) },
        { icon: MapPin, label: "City", value: formatLabel(vehicle?.city) },
        { icon: MapPin, label: "ZIP Code", value: vehicle?.zipCode },
        {
            icon: FileText,
            label: "Title Status",
            value: formatLabel(vehicle?.titleStatus),
        },
        {
            icon: Activity,
            label: "Accident History",
            value: formatLabel(vehicle?.accidentHistory),
        },
    ];

    const pricingAuctionSpecs = [
        {
            icon: CircleDollarSign,
            label: "Price Type",
            value: formatLabel(vehicle?.priceType),
        },
        {
            icon: Gavel,
            label: "Auction Type",
            value: formatLabel(vehicle?.auctionType),
        },
        ...(vehicle?.priceType === "fixed_price"
            ? [
                {
                    icon: CircleDollarSign,
                    label: "Buy Now Price",
                    value: formatPrice(vehicle?.buyNowPrice),
                    highlight: true,
                },
            ]
            : []),
        ...(vehicle?.priceType === "reserve_price"
            ? [
                {
                    icon: CircleDollarSign,
                    label: "Starting Bid",
                    value: formatPrice(vehicle?.startingBidPrice),
                    highlight: true,
                },
                {
                    icon: Gavel,
                    label: "Current Bid",
                    value: currentBid,
                },
                {
                    icon: Gavel,
                    label: "Total Bids",
                    value: (vehicle?.totalBids ?? 0).toLocaleString(),
                },
            ]
            : []),
        {
            icon: Eye,
            label: "Views",
            value: (vehicle?.views ?? 0).toLocaleString(),
        },
        {
            icon: Timer,
            label: "Auction Duration",
            value: vehicle?.auctionDuration
                ? formatLabel(vehicle.auctionDuration)
                : "—",
        },
        {
            icon: Activity,
            label: "Auction Status",
            value: formatLabel(vehicle?.auctionStatus),
        },
    ];

    const appearanceSpecs = [
        { icon: Palette, label: "Exterior Color", value: formatLabel(vehicle?.exteriorColor) },
        ...(isBike ? [] : [
            { icon: Palette, label: "Interior Color", value: formatLabel(vehicle?.interiorColor) },
        ]),
    ];

    return (
        <div className="min-w-0 space-y-5 sm:space-y-6">
            {/* ================= VEHICLE INFORMATION ================= */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 290, damping: 24 }}
                className="min-w-0"
            >
                <SectionHeading
                    title="Vehicle Information"
                    count={vehicleSpecs.length}
                />

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {vehicleSpecs.map((item, idx) => (
                        <StatCard key={item.label} {...item} index={idx} />
                    ))}
                </div>
            </motion.section>

            {/* ================= LOCATION & HISTORY ================= */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 290, damping: 24 }}
                className="min-w-0"
            >
                <SectionHeading
                    title="Location & History"
                    count={locationHistorySpecs.length}
                />

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {locationHistorySpecs.map((item, idx) => (
                        <StatCard key={item.label} {...item} index={idx} />
                    ))}
                </div>
            </motion.section>

            {/* ================= PRICING & AUCTION ================= */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 290, damping: 24 }}
                className="min-w-0"
            >
                <SectionHeading
                    title="Pricing & Auction"
                    count={pricingAuctionSpecs.length}
                />

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {pricingAuctionSpecs.map((item, idx) => (
                        <StatCard key={item.label} {...item} index={idx} />
                    ))}
                </div>
            </motion.section>

            {/* ================= APPEARANCE ================= */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 290, damping: 24 }}
                className="min-w-0"
            >
                <SectionHeading
                    title="Appearance"
                    count={appearanceSpecs.length}
                />

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                    {appearanceSpecs.map((item, idx) => (
                        <StatCard key={item.label} {...item} index={idx} />
                    ))}
                </div>
            </motion.section>

            {/* ================= DESCRIPTION ================= */}
            {vehicle?.vehicleDescription && (
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 290, damping: 24 }}
                    className="min-w-0"
                >
                    <SectionHeading title="Description" />

                    <div className="rounded-xl border border-slate-200/75 bg-slate-50/60 p-3.5 sm:p-4">
                        <p className="text-xs leading-6 text-slate-600 wrap-break-word sm:text-sm">
                            {vehicle.vehicleDescription}
                        </p>
                    </div>
                </motion.section>
            )}
        </div>
    );
}

export default OverviewTab;