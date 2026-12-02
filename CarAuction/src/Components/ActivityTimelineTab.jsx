
import React, { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import {
    Trophy,
    CreditCard,
    CheckCircle2,
    CarFront,
    Clock,
    XCircle,
} from "lucide-react";

const formatDateTime = (value) => {
    if (!value) return null;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return null;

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

function ActivityTimelineTab({ order }) {
    const timelineRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: timelineRef,
        offset: ["start 80%", "end 65%"],
    });

    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 220,
        damping: 28,
        restDelta: 0.001,
    });

    if (!order) {
        return (
            <p className="text-sm text-slate-500 text-center py-10">
                Activity information is not available.
            </p>
        );
    }

    const isPaid = order.status === "paid";
    const isPending = order.status === "pending_payment";
    const status = String(order.status || "").toLowerCase();
    const isClosed = ["expired", "cancelled", "canceled"].includes(status);
    const isRefunded = !!order.refund;

    const handoverStatus = order.handover?.status;
    const isHandedOver = handoverStatus === "confirmed";

    const paymentDate =
        order.paidAt || order.payment?.paidAt || order.paymentCompletedAt;

    const handoverDate =
        order.handover?.confirmedAt || order.handover?.completedAt;

    const events = [
        {
            id: "won",
            title: "Auction Won",
            description: "You successfully won this vehicle.",
            date: order.wonAt || order.createdAt,
            completed: true,
            icon: Trophy,
        },
        {
            id: "payment",
            title: isPaid
                ? "Payment Completed"
                : isRefunded
                    ? "Payment Refunded"
                    : isClosed
                        ? "Payment Not Completed"
                        : "Payment Pending",
            description: isPaid
                ? "Your payment has been confirmed."
                : isRefunded
                    ? "Your payment for this order has been refunded."
                    : isClosed
                        ? "Payment was not completed for this order."
                        : "Complete your payment to proceed with the purchase.",
            date: isPaid ? paymentDate : null,
            completed: isPaid || isRefunded,
            pending: isPending,
            icon: isPaid ? CheckCircle2 : CreditCard,
        },
        {
            id: "handover",
            title: isHandedOver ? "Vehicle Handed Over" : "Vehicle Handover",
            description: isHandedOver
                ? "The vehicle handover has been confirmed."
                : isPaid
                    ? "Your payment is complete. Vehicle handover is awaiting confirmation."
                    : "Handover will proceed after payment is completed.",
            date: isHandedOver ? handoverDate : null,
            completed: isHandedOver,
            pending: isPaid && !isHandedOver,
            icon: CarFront,
        },
    ];

    if (isClosed) {
        events.push({
            id: "closed",
            title: status === "expired" ? "Order Expired" : "Order Cancelled",
            description: order.reason || "This order is no longer active.",
            date: order.updatedAt,
            completed: true,
            failed: true,
            icon: XCircle,
        });
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)]"
        >
            {/* Header */}
            <div className="mb-7">
                <p className="text-xs font-medium text-[#D97706]">Activity Timeline</p>
                <h3 className="text-lg font-bold text-[#0B1E3D] mt-0.5">
                    Order Progress
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                    Track the progress of your vehicle purchase.
                </p>
            </div>

            {/* Motion-Driven Timeline */}
            <div ref={timelineRef} className="relative">
                {/* Base Track */}
                <div
                    aria-hidden="true"
                    className="absolute left-5 top-5 bottom-5 w-0.5 bg-slate-100 rounded-full"
                />

                {/* Scroll-Linked Progress Line */}
                <motion.div
                    aria-hidden="true"
                    style={{ scaleY: smoothProgress, transformOrigin: "top" }}
                    className="absolute left-5 top-5 bottom-5 w-0.5 bg-linear-to-b from-[#D97706] via-[#F59E0B] to-[#0B1E3D] rounded-full"
                />

                <div className="space-y-7">
                    {events.map((event, index) => {
                        const Icon = event.icon;
                        const formattedDate = formatDateTime(event.date);

                        const nodeClasses = event.failed
                            ? "bg-rose-50 text-rose-600"
                            : event.completed
                                ? "bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white shadow-md shadow-[#D97706]/25"
                                : event.pending
                                    ? "bg-[#0B1E3D] text-white shadow-md shadow-[#0B1E3D]/20"
                                    : "bg-slate-100 text-slate-400";

                        const badgeClasses = event.failed
                            ? "bg-rose-50 text-rose-600"
                            : event.completed
                                ? "bg-emerald-50 text-emerald-700"
                                : event.pending
                                    ? "bg-amber-50 text-[#D97706]"
                                    : "bg-slate-100 text-slate-500";

                        const badgeText = event.failed
                            ? "Closed"
                            : event.completed
                                ? "Completed"
                                : event.pending
                                    ? "Active"
                                    : "Pending";

                        return (
                            <motion.div
                                key={event.id}
                                initial={{ opacity: 0, x: -12 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 0.45 }}
                                transition={{
                                    type: "spring",
                                    stiffness: 280,
                                    damping: 24,
                                    delay: index * 0.06,
                                }}
                                className="relative flex items-start gap-4 sm:gap-5"
                            >
                                {/* Node with Subtle Pulse Ring When Active */}
                                <div className="relative z-10 shrink-0">
                                    {event.pending && (
                                        <motion.span
                                            animate={{ scale: [1, 1.38, 1], opacity: [0.45, 0, 0.45] }}
                                            transition={{
                                                duration: 2,
                                                repeat: Infinity,
                                                ease: "easeInOut",
                                            }}
                                            className="absolute inset-0 rounded-2xl bg-[#D97706]"
                                        />
                                    )}

                                    <motion.div
                                        whileHover={{ scale: 1.07 }}
                                        transition={{ type: "spring", stiffness: 360, damping: 20 }}
                                        className={`relative w-10 h-10 rounded-2xl flex items-center justify-center ${nodeClasses}`}
                                    >
                                        <Icon size={18} strokeWidth={2} />
                                    </motion.div>
                                </div>

                                {/* Step Content */}
                                <div className="flex-1 min-w-0 pt-0.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="text-sm font-semibold text-[#0B1E3D]">
                                            {event.title}
                                        </h4>

                                        <span
                                            className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${badgeClasses}`}
                                        >
                                            {badgeText}
                                        </span>
                                    </div>

                                    <p className="text-sm text-slate-500 leading-relaxed mt-1">
                                        {event.description}
                                    </p>

                                    {formattedDate && (
                                        <p className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
                                            <Clock size={13} className="text-[#D97706] shrink-0" />
                                            <span>{formattedDate}</span>
                                            <span>· Dubai time</span>
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
}

export default ActivityTimelineTab;