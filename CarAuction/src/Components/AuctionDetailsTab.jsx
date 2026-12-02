
import React from "react";
import { motion } from "framer-motion";
import { Tag, CalendarDays, Info } from "lucide-react";
import { RowData } from "./DetailTabs";
import { formatPrice } from "../utils/formatters";

const formatLabel = (value) => {
    if (!value) return "—";

    return String(value)
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDateTime = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-GB", {
        timeZone: "Asia/Dubai",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
};

function AuctionDetailsTab({ vehicle }) {
    if (!vehicle) {
        return (
            <p className="text-sm text-slate-500 text-center py-8">
                Auction details are not available.
            </p>
        );
    }

    const isFixedPrice = vehicle.priceType === "fixed_price";
    const isReservePrice = vehicle.priceType === "reserve_price";

    const cardVariants = {
        hidden: { opacity: 0, y: 12 },
        visible: (index) => ({
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                stiffness: 290,
                damping: 24,
                delay: index * 0.06,
            },
        }),
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Pricing Information */}
            <motion.div
                custom={0}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                whileHover={{ y: -2 }}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] transition-shadow duration-300"
            >
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                        <Tag size={17} strokeWidth={2} />
                    </div>
                    <h4 className="text-sm font-bold text-[#0B1E3D]">
                        Pricing Information
                    </h4>
                </div>

                <div className="rounded-2xl bg-slate-50/90 px-4 py-2 space-y-1">
                    <RowData
                        label="Pricing Type"
                        value={formatLabel(vehicle.priceType)}
                    />

                    {isFixedPrice && (
                        <RowData
                            label="Buy Now Price"
                            value={
                                vehicle.buyNowPrice != null
                                    ? formatPrice(vehicle.buyNowPrice)
                                    : "—"
                            }
                        />
                    )}

                    {isReservePrice && (
                        <>
                            <RowData
                                label="Starting Bid"
                                value={
                                    vehicle.startingBidPrice != null
                                        ? formatPrice(vehicle.startingBidPrice)
                                        : "—"
                                }
                            />

                            <RowData
                                label="Current Bid"
                                value={
                                    vehicle.currentBid != null &&
                                        Number(vehicle.currentBid) > 0
                                        ? formatPrice(vehicle.currentBid)
                                        : "No bids yet"
                                }
                            />

                            <RowData
                                label="Total Bids"
                                value={
                                    vehicle.totalBids != null
                                        ? Number(vehicle.totalBids).toLocaleString()
                                        : "—"
                                }
                            />
                        </>
                    )}

                    <RowData label="Currency" value="AED" />
                </div>
            </motion.div>

            {/* Auction Schedule */}
            <motion.div
                custom={1}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                whileHover={{ y: -2 }}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] transition-shadow duration-300"
            >
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                        <CalendarDays size={17} strokeWidth={2} />
                    </div>
                    <h4 className="text-sm font-bold text-[#0B1E3D]">
                        Auction Schedule
                    </h4>
                </div>

                <div className="rounded-2xl bg-slate-50/90 px-4 py-2 space-y-1">
                    <RowData
                        label="Auction Type"
                        value={formatLabel(vehicle.auctionType)}
                    />

                    <RowData
                        label="Auction Status"
                        value={formatLabel(vehicle.auctionStatus)}
                    />

                    <RowData
                        label="Start Date"
                        value={formatDateTime(vehicle.auctionStartDateTime)}
                    />

                    <RowData
                        label="End Date"
                        value={formatDateTime(vehicle.auctionEndDateTime)}
                    />

                    <RowData
                        label="Duration"
                        value={formatLabel(vehicle.auctionDuration)}
                    />
                </div>
            </motion.div>

            {/* Information Note */}
            <motion.div
                custom={2}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                className="md:col-span-2 bg-amber-50/80 rounded-2xl p-4 sm:p-5 shadow-2xs"
            >
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-white text-[#D97706] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                        <Info size={16} strokeWidth={2} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#0B1E3D]">
                            {isFixedPrice
                                ? "Purchase Information"
                                : "Auction Information"}
                        </p>

                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                            {isFixedPrice
                                ? "This vehicle is listed for direct purchase at its specified Buy Now price."
                                : "Bidding details and auction schedule are displayed above. The final outcome depends on the auction result and applicable auction rules."}
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default AuctionDetailsTab;