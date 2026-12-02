import { motion } from "framer-motion";
import {
  Truck,
  MapPin,
  Clock3,
  CreditCard,
  BadgePercent,
  Receipt,
} from "lucide-react";

const formatDetailValue = (value) => {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(", ") : "—";
  }
  return String(value);
};

const SectionHeading = ({ title, count }) => (
  <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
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

const InfoCard = ({ icon: Icon, label, value, index = 0 }) => {
  const displayValue = formatDetailValue(value);
  const isMissing = displayValue === "—";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        type: "spring",
        stiffness: 320,
        damping: 25,
        delay: index * 0.045,
      }}
      whileHover={{ y: -2 }}
      className="group min-w-0 rounded-2xl border border-slate-200/75 bg-slate-50/60 p-3.5 transition-colors duration-200 hover:border-slate-300/80 hover:bg-white hover:shadow-2xs sm:p-4"
    >
      <div className="mb-2.5 flex min-w-0 items-center gap-2.5 sm:mb-3">
        <motion.div
          whileHover={{ scale: 1.08, rotate: 4 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-white shadow-2xs sm:h-10 sm:w-10"
        >
          <Icon size={17} className="text-[#D97706]" />
        </motion.div>

        <span className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:text-[11px]">
          {label}
        </span>
      </div>

      <p
        className={`text-xs font-bold tracking-tight break-words sm:text-sm ${isMissing ? "font-medium text-slate-400" : "text-[#0B1E3D]"
          }`}
      >
        {displayValue}
      </p>
    </motion.div>
  );
};

function ShippingPaymentsTab({ vehicle }) {
  const shipping = vehicle?.shipping || {};
  const payment = vehicle?.payment || {};

  const shippingItems = [
    {
      icon: MapPin,
      label: "Pickup Location",
      value: shipping.pickupLocation,
    },
    {
      icon: Truck,
      label: "Shipping Available",
      value: shipping.shippingAvailable,
    },
    {
      icon: Clock3,
      label: "Estimated Delivery",
      value: shipping.estimatedDelivery,
    },
  ];

  const paymentItems = [
    {
      icon: CreditCard,
      label: "Accepted Methods",
      value: payment.acceptedMethods,
    },
    {
      icon: BadgePercent,
      label: "Buyer Premium",
      value: payment.buyerPremium,
    },
    {
      icon: Receipt,
      label: "Taxes & Fees",
      value: payment.taxesFees,
    },
  ];

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      {/* Shipping */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ type: "spring", stiffness: 290, damping: 24 }}
        className="min-w-0"
      >
        <SectionHeading
          title="Shipping Information"
          count={shippingItems.length}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {shippingItems.map((item, idx) => (
            <InfoCard key={item.label} {...item} index={idx} />
          ))}
        </div>
      </motion.section>

      {/* Payment */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ type: "spring", stiffness: 290, damping: 24 }}
        className="min-w-0"
      >
        <SectionHeading
          title="Payment Information"
          count={paymentItems.length}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {paymentItems.map((item, idx) => (
            <InfoCard key={item.label} {...item} index={idx} />
          ))}
        </div>
      </motion.section>
    </div>
  );
}

export default ShippingPaymentsTab;