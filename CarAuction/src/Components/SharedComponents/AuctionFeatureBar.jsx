
import React from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ShieldAlert,
  FileText,
  Car,
  BadgeCheck,
  MapPin,
} from 'lucide-react';

const formatLabel = (value) => {
  if (!value) return '—';

  return String(value)
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

function AuctionFeaturesBar({ vehicle }) {
  const features = [
    {
      icon: <ShieldCheck className="text-emerald-600" />,
      label: 'Overall Condition',
      value: formatLabel(vehicle?.overallCondition),
      accentTint: 'group-hover:border-emerald-200/80 group-hover:bg-emerald-50/30',
    },
    {
      icon: <ShieldAlert className="text-rose-500" />,
      label: 'Accident History',
      value: formatLabel(vehicle?.accidentHistory),
      accentTint: 'group-hover:border-rose-200/80 group-hover:bg-rose-50/30',
    },
    {
      icon: <FileText className="text-blue-600" />,
      label: 'Title Status',
      value: formatLabel(vehicle?.titleStatus),
      accentTint: 'group-hover:border-blue-200/80 group-hover:bg-blue-50/30',
    },
    {
      icon: <Car className="text-indigo-600" />,
      label: 'Mechanical',
      value: formatLabel(vehicle?.mechanicalCondition),
      accentTint: 'group-hover:border-indigo-200/80 group-hover:bg-indigo-50/30',
    },
    {
      icon: <BadgeCheck className="text-emerald-600" />,
      label: 'Exterior',
      value: formatLabel(vehicle?.exteriorCondition),
      accentTint: 'group-hover:border-emerald-200/80 group-hover:bg-emerald-50/30',
    },
    {
      icon: <MapPin className="text-[#D97706]" />,
      label: 'Location',
      value: vehicle?.city
        ? `${formatLabel(vehicle?.emirate)}, ${vehicle.city}`
        : formatLabel(vehicle?.emirate),
      accentTint: 'group-hover:border-amber-200/90 group-hover:bg-amber-50/40',
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ type: 'spring', stiffness: 290, damping: 24 }}
      aria-label="Vehicle inspection and location highlights"
      className="my-6 w-full min-w-0 rounded-2xl border border-slate-200/75 bg-white p-3.5 shadow-2xs sm:my-8 sm:p-5"
    >
      {/* Subtle Top Bar */}
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 sm:mb-4 sm:pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-3.5 w-1 shrink-0 rounded-full bg-[#D97706]" />
          <span className="truncate text-[11px] font-bold tracking-wider text-[#0B1E3D] uppercase sm:text-xs">
            Inspection &amp; Lot Details
          </span>
        </div>

        <span className="shrink-0 text-[11px] font-medium text-slate-400">
          {features.length} Specs
        </span>
      </div>

      {/* Responsive Feature Grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 xl:grid-cols-6">
        {features.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              type: 'spring',
              stiffness: 320,
              damping: 24,
              delay: idx * 0.045,
            }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.985 }}
            className={`group flex min-w-0 items-center gap-3 rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 transition-colors duration-200 hover:bg-white hover:shadow-xs sm:flex-col sm:items-start sm:gap-2.5 sm:p-3.5 xl:flex-row xl:items-center xl:gap-3 ${item.accentTint}`}
          >
            <motion.div
              whileHover={{ scale: 1.08, rotate: 4 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-white shadow-2xs"
            >
              {React.cloneElement(item.icon, { size: 18, strokeWidth: 2.1 })}
            </motion.div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {item.label}
              </p>
              <p className="mt-0.5 truncate text-xs font-bold tracking-tight text-[#0B1E3D] sm:text-sm">
                {item.value}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

export default AuctionFeaturesBar;