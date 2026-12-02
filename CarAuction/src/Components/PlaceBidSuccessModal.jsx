
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

import { formatLabel } from '../utils/formatters';
import { UseCountdown } from './SharedComponents/UseCountdown';

function PlaceBidSuccessModal({ vehicle, newBid, previousBid, onClose }) {
  const { days, hours, mins } = UseCountdown(vehicle?.auctionEndDateTime);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const end = Date.now() + 1500;
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.5 } });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.5 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  const handleCopyListingId = () => {
    if (!vehicle?.listingId) return;
    navigator.clipboard?.writeText(String(vehicle.listingId));
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-60 flex items-center justify-center bg-[#0B1E3D]/60 p-3 backdrop-blur-xs sm:p-5"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ type: 'spring', stiffness: 330, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-lg min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl"
      >
        {/* Close Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/70 bg-slate-50 text-xs font-bold text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0B1E3D] sm:top-4 sm:right-4"
        >
          ✕
        </motion.button>

        <div className="min-w-0 flex-1 overflow-y-auto">
          {/* Header */}
          <div className="border-b border-slate-100 px-4 pt-6 pb-4 text-center sm:px-6 sm:pt-7 sm:pb-5">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 20, delay: 0.06 }}
              className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-200/70 bg-emerald-50/80 ring-8 ring-emerald-50/50 sm:h-16 sm:w-16"
            >
              <CheckCircle2 size={30} className="text-emerald-600 sm:h-8.5 sm:w-8.5" />
            </motion.div>

            <h2 className="text-lg font-extrabold tracking-tight text-[#0B1E3D] sm:text-xl">
              Bid Placed Successfully!
            </h2>

            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              You&apos;re now the highest bidder.
            </p>
          </div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 25, delay: 0.08 }}
            className="mx-4 mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/65 px-3.5 py-3 sm:mx-6 sm:mt-5 sm:px-4 sm:py-3.5"
          >
            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100/80">
                <CheckCircle2 size={15} className="text-emerald-600" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-emerald-800 sm:text-sm">
                  Congratulations!
                </p>

                <p className="mt-0.5 text-xs leading-5 text-emerald-700 wrap-break-word">
                  Your bid of{' '}
                  <span className="font-bold text-emerald-900">
                    AED {newBid?.amount?.toLocaleString()}
                  </span>{' '}
                  is the current highest bid
                  {previousBid
                    ? ` — higher than the previous AED ${Number(previousBid).toLocaleString()}.`
                    : '.'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Bid Summary */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 310, damping: 25, delay: 0.12 }}
            className="mx-4 mt-3.5 overflow-hidden rounded-2xl border border-slate-200/75 bg-white shadow-2xs sm:mx-6 sm:mt-4"
          >
            {/* Summary Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/75 px-3.5 py-2.5 sm:px-4 sm:py-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-3.5 w-1 shrink-0 rounded-full bg-[#D97706]" />
                <p className="truncate text-xs font-bold tracking-wider text-[#0B1E3D] uppercase sm:text-sm">
                  Your Bid Summary
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700 uppercase ring-1 ring-emerald-200/75">
                Highest Bid
              </span>
            </div>

            <div className="p-3.5 sm:p-4">
              {/* Bid + Countdown */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                <div className="min-w-0 rounded-xl border border-amber-200/75 bg-amber-50/50 p-3">
                  <p className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Your Bid
                  </p>

                  <p className="mt-1 truncate text-base font-extrabold text-[#D97706] sm:text-lg">
                    AED {newBid?.amount?.toLocaleString()}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-slate-200/70 bg-slate-50/65 p-3">
                  <p className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Auction Ends In
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-[#0B1E3D] sm:text-base">
                    {String(days).padStart(2, '0')}d{' '}
                    {String(hours).padStart(2, '0')}h{' '}
                    {String(mins).padStart(2, '0')}m
                  </p>
                </div>
              </div>

              {/* Auction Details */}
              <div className="mt-3.5 border-t border-slate-100 pt-3.5 sm:mt-4 sm:pt-4">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Auction
                </p>

                <p className="mt-1 truncate text-xs font-bold text-[#0B1E3D] sm:text-sm">
                  {vehicle?.year} {formatLabel(vehicle?.make)}{' '}
                  {formatLabel(vehicle?.model)}
                </p>

                <div className="mt-1.5 flex min-w-0 items-center gap-1.5">
                  <p className="truncate text-xs font-medium text-slate-500">
                    Listing ID: {vehicle?.listingId}
                  </p>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={handleCopyListingId}
                    title="Copy Listing ID"
                    className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200/75 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0B1E3D]"
                  >
                    {copiedId ? (
                      <Check size={11} className="text-emerald-600" />
                    ) : (
                      <Copy size={11} />
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Bid Placed */}
              <div className="mt-3.5 border-t border-slate-100 pt-3.5 sm:mt-4 sm:pt-4">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Bid Placed On
                </p>

                <p className="mt-1 truncate text-xs font-semibold text-[#0B1E3D] sm:text-sm">
                  {newBid?.createdAt
                    ? new Date(newBid.createdAt).toLocaleString('en-AE', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                        timeZone: 'Asia/Dubai',
                      })
                    : '—'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <div className="px-4 py-4 sm:px-6 sm:py-5">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              onClick={onClose}
              className="w-full cursor-pointer rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B45309] sm:text-sm"
            >
              Continue Bidding
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default PlaceBidSuccessModal;