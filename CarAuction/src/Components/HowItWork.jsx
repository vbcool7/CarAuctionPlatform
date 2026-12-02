
import React from 'react';
import { motion } from 'framer-motion';
import {
  FaUserPlus, FaShieldAlt, FaSearch, FaGavel, FaTrophy, FaCreditCard,
} from 'react-icons/fa';

const steps = [
  {
    id: '1',
    title: 'Register',
    desc: 'Create your free account in minutes',
    icon: <FaUserPlus />,
  },
  {
    id: '2',
    title: 'Verify Account',
    desc: 'Verify your identity for secure bidding',
    icon: <FaShieldAlt />,
  },
  {
    id: '3',
    title: 'Browse Auctions',
    desc: 'Find the perfect car and check details',
    icon: <FaSearch />,
  },
  {
    id: '4',
    title: 'Place Bids',
    desc: 'Bid in real-time and compete to win',
    icon: <FaGavel />,
  },
  {
    id: '5',
    title: 'Win Auction',
    desc: 'Congratulations! You are the highest bidder',
    icon: <FaTrophy />,
  },
  {
    id: '6',
    title: 'Complete Payment',
    desc: 'Secure payment and vehicle delivery',
    icon: <FaCreditCard />,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.08,
      staggerChildren: 0.07,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 280,
      damping: 22,
    },
  },
};

function HowItWorks() {

  return (
    <section className="w-full overflow-hidden bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 sm:py-12 md:py-16 lg:px-6">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="mb-8 flex flex-col items-center text-center sm:mb-10 md:mb-14"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.06 }}
            className="mb-3 h-1 w-16 origin-center rounded-full bg-[#F59E0B] sm:w-20 md:h-1.5"
          />
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1E3D] sm:text-3xl md:text-4xl">
            How It Works
          </h2>
          <p className="mt-2 max-w-md text-xs text-slate-500 sm:text-sm">
            From quick registration to doorstep delivery—bid and win in six simple steps.
          </p>
        </motion.div>

        {/* Steps Wrapper */}
        <div className="relative w-full min-w-0">

          {/* Desktop Flow Connector Line */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.15 }}
            aria-hidden="true"
            className="pointer-events-none absolute top-14 right-14 left-14 hidden h-0.5 origin-left bg-linear-to-r from-amber-200 via-[#D97706]/50 to-amber-200 lg:block"
          />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            className="relative z-10 grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-6 lg:gap-4"
          >
            {steps.map((step) => (
              <motion.div
                key={step.id}
                variants={cardVariants}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="group flex w-full min-w-0 flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-2xs transition-colors duration-200 hover:border-amber-200 hover:bg-amber-50/20 hover:shadow-md lg:px-3.5 lg:py-5"
              >
                {/* Icon Container */}
                <motion.div
                  whileHover={{ scale: 1.07, rotate: -4 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  className="relative mb-4 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-100 bg-amber-50 text-2xl text-[#D97706] shadow-2xs transition-colors duration-200 group-hover:border-[#D97706] group-hover:bg-[#D97706] group-hover:text-white sm:h-18 sm:w-18 sm:text-3xl"
                >
                  {step.icon}

                  <motion.span
                    whileHover={{ scale: 1.15 }}
                    className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#0B1E3D] text-[10px] font-bold text-white shadow-sm transition-colors duration-200 group-hover:bg-[#D97706]"
                  >
                    {step.id}
                  </motion.span>
                </motion.div>

                <h3 className="mb-1.5 w-full truncate text-sm font-bold text-[#0B1E3D] transition-colors group-hover:text-[#D97706] sm:text-base lg:text-sm xl:text-base">
                  {step.title}
                </h3>

                <p className="max-w-xs wrap-break-word text-xs leading-relaxed text-slate-500">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;