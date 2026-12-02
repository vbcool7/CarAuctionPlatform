
import React from 'react';
import { motion } from 'framer-motion';
import { Headset } from 'lucide-react';

function NeedHelp() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 md:p-6"
    >
      <h3 className="mb-1 text-base font-bold text-[#0B1E3D] sm:text-lg">
        Need Help?
      </h3>
      <p className="mb-4 wrap-break-word text-xs leading-relaxed text-slate-500 sm:text-sm">
        If you need help with managing listings.
      </p>

      <motion.button
        type="button"
        whileHover={{ y: -1.5, scale: 1.01 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
        onClick={() => console.log('Contacting support...')}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#B46305] sm:w-auto sm:py-2 sm:text-sm"
      >
        <Headset size={16} className="shrink-0 sm:h-4.5 sm:w-4.5" />
        <span>Contact Support</span>
      </motion.button>
    </motion.div>
  );
}

export default NeedHelp;