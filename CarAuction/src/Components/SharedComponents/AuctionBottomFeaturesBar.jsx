
import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, Gavel, Tag, Headphones } from 'lucide-react';

const FeatureItem = ({ icon: Icon, title, description, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 10, scale: 0.985 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, amount: 'some' }}
    transition={{
      type: 'spring',
      stiffness: 320,
      damping: 25,
      delay: index * 0.045,
    }}
    whileHover={{ y: -2 }}
    className="group flex min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors duration-200 hover:border-[#D97706]/45 hover:bg-white/[0.07] sm:p-4"
  >
    <motion.div
      whileHover={{ scale: 1.08, rotate: 4 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18 }}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D97706]/30 bg-[#D97706]/10 text-[#D97706] shadow-2xs"
    >
      <Icon className="h-5 w-5" />
    </motion.div>

    <div className="min-w-0 flex-1">
      <h3 className="truncate text-xs font-bold tracking-tight text-white transition-colors group-hover:text-[#FBBF24] sm:text-sm">
        {title}
      </h3>
      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-300/80 sm:text-xs">
        {description}
      </p>
    </div>
  </motion.div>
);

const AuctionBottomFeaturesBar = () => {
  const features = [
    {
      icon: ShieldCheck,
      title: 'Verified Vehicles',
      description: 'All vehicles are inspected and verified',
    },
    {
      icon: Lock,
      title: 'Secure Payments',
      description: '100% secure payments with escrow protection',
    },
    {
      icon: Gavel,
      title: 'Real-Time Bidding',
      description: 'Live updates and instant notifications',
    },
    {
      icon: Tag,
      title: 'Best Deals',
      description: 'Competitive prices and great savings',
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      description: 'Expert support anytime you need',
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ type: 'spring', stiffness: 290, damping: 24 }}
      className="min-w-0 bg-[#0B1E3D] px-3.5 py-8 sm:px-5 sm:py-10 lg:px-6"
    >
      <div className="mx-auto grid max-w-6xl px-4 md:px-5 lg:px-6 min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {features.map((feature, index) => (
          <FeatureItem key={feature.title} index={index} {...feature} />
        ))}
      </div>
    </motion.section>
  );
};

export default AuctionBottomFeaturesBar;