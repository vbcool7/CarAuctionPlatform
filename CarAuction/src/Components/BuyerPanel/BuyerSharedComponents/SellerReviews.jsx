
import React from 'react';
import { Star, ShieldCheck, CornerDownRight, BadgeCheck, CarFront } from 'lucide-react';
import { motion } from 'framer-motion';

import { getPaginationRange } from '../../../utils/getPaginationRange';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' }) : '');
const pretty = (s) => String(s || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function StarRow({ rating = 0, size = 13 }) {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <div
      role="img"
      aria-label={`${safeRating.toFixed(1)} out of 5 stars`}
      className="inline-flex items-center gap-0.5 shrink-0"
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(safeRating);
        return (
          <Star
            key={n}
            size={size}
            strokeWidth={2}
            className={
              filled
                ? "text-[#D97706] fill-[#F59E0B]"
                : "text-slate-200 fill-slate-200"
            }
          />
        );
      })}
    </div>
  );
}

function SellerReviews({ summary, reviews, pagination, page, setPage, isFetching }) {

  const { ratingAverage = 0, ratingCount = 0, distribution = {} } = summary || {};
  const totalPages = pagination?.totalPages || 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-2 pb-2">
      {/* Left: Overall Rating Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        className="lg:col-span-4 space-y-5"
      >
        {/* Rating Score & Distribution Card */}
        <div className="rounded-2xl bg-slate-50/95 p-5 sm:p-6 shadow-2xs">
          <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
            Rating Breakdown
          </p>
          <h3 className="font-extrabold text-base text-[#0B1E3D] mt-0.5 mb-4">
            Overall Rating
          </h3>

          <div className="flex items-center gap-3.5 mb-4">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl sm:text-5xl font-black text-[#0B1E3D] tracking-tight">
                {ratingCount ? Number(ratingAverage).toFixed(1) : "—"}
              </span>
              {ratingCount > 0 && (
                <span className="text-xs font-bold text-slate-400">/ 5.0</span>
              )}
            </div>

            <div className="w-11 h-11 rounded-2xl bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white flex items-center justify-center shadow-md shadow-[#D97706]/25 shrink-0">
              <Star size={20} className="fill-white text-white" />
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 mb-5">
            Based on {ratingCount} {ratingCount === 1 ? "review" : "reviews"}
          </p>

          {/* Animated Star Distribution Bars */}
          <div className="space-y-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = distribution[star] || 0;
              const pct = ratingCount ? (count / ratingCount) * 100 : 0;

              return (
                <div key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-12 font-bold text-[#0B1E3D] shrink-0">
                    {star} {star === 1 ? "Star" : "Stars"}
                  </span>
                  <div className="flex-1 h-2 bg-white rounded-full overflow-hidden shadow-2xs">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
                      className="h-full bg-linear-to-r from-[#D97706] to-[#F59E0B] rounded-full"
                    />
                  </div>
                  <span className="w-6 font-bold text-slate-400 text-right shrink-0">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Trust & Verification Note */}
        <div className="rounded-2xl bg-slate-50/95 p-5 shadow-2xs">
          <h3 className="font-extrabold text-sm text-[#0B1E3D] mb-1.5">
            How Reviews Work
          </h3>
          <p className="text-xs text-slate-600 mb-3.5 leading-relaxed">
            Only buyers who completed a purchase from this seller can leave a review.
          </p>
          <div className="inline-flex items-center gap-2 text-emerald-700 bg-emerald-50/90 px-3 py-2 rounded-xl text-xs font-bold shadow-2xs">
            <ShieldCheck size={15} strokeWidth={2.2} className="text-emerald-600 shrink-0" />
            <span>Verified reviews only</span>
          </div>
        </div>
      </motion.div>

      {/* Right: Customer Review Cards */}
      <div className="lg:col-span-8 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="font-extrabold text-base text-[#0B1E3D]">
            Buyer Reviews
          </h3>
          {ratingCount > 0 && (
            <span className="text-xs font-bold text-slate-400">
              Showing {reviews.length} of {ratingCount}
            </span>
          )}
        </div>

        <div className={`transition-opacity duration-200 ${isFetching ? "opacity-60" : ""}`}>
          {reviews.length > 0 ? (
            <motion.div
              key={page}
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.06 },
                },
              }}
              className="space-y-4"
            >
              {reviews.map((rev) => (
                <motion.div
                  key={rev._id}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { type: "spring", stiffness: 290, damping: 24 },
                    },
                  }}
                  className="rounded-2xl bg-slate-50/90 p-4 sm:p-5 shadow-2xs"
                >
                  {/* Reviewer Top Row */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-linear-to-br from-[#0B1E3D] to-[#1A3668] text-white rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 shadow-2xs">
                      {rev.reviewer?.name?.[0]?.toUpperCase() || "U"}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <p className="font-extrabold text-sm text-[#0B1E3D] truncate">
                            {rev.reviewer?.name}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50/95 text-emerald-700 px-2 py-0.5 rounded-full shrink-0">
                            <BadgeCheck size={11} strokeWidth={2.3} className="text-emerald-600" />
                            <span>Verified Buyer</span>
                          </span>
                        </div>

                        <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                          {fmt(rev.createdAt)}
                          {rev.editedAt && " · Edited"}
                        </span>
                      </div>

                      <div className="mt-1">
                        <StarRow rating={rev.rating} />
                      </div>
                    </div>
                  </div>

                  {/* Comment & Purchased Vehicle Tag */}
                  <div className="mt-3 sm:ml-13 space-y-2.5">
                    {rev.comment && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed wrap-break-word">
                        {rev.comment}
                      </p>
                    )}

                    {rev.vehicle && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-2xs">
                        <CarFront size={12} strokeWidth={2.1} className="text-[#D97706] shrink-0" />
                        <span>{pretty(rev.vehicle)}</span>
                      </span>
                    )}

                    {/* Seller Reply Block */}
                    {rev.reply && (
                      <div className="relative mt-3 rounded-xl bg-white p-3.5 sm:p-4 shadow-2xs overflow-hidden">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-linear-to-b from-[#D97706] to-[#F59E0B]" />
                        <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold text-[#0B1E3D] mb-1">
                          <CornerDownRight size={13} strokeWidth={2.3} className="text-[#D97706] shrink-0" />
                          <span>Seller Reply</span>
                          <span className="font-semibold text-slate-400">
                            · {fmt(rev.reply.at)}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed wrap-break-word">
                          {rev.reply.text}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="rounded-2xl bg-slate-50/90 py-14 px-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-white text-slate-400 flex items-center justify-center shadow-2xs mb-3">
                <Star size={22} strokeWidth={1.9} />
              </div>
              <p className="text-sm font-extrabold text-[#0B1E3D]">
                No reviews yet
              </p>
              <p className="text-xs font-medium text-slate-400 mt-1">
                Verified buyer feedback will appear here once purchases are completed.
              </p>
            </div>
          )}
        </div>

        {/* Borderless Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-1.5 pt-6">
            <motion.button
              type="button"
              whileTap={{ scale: page === 1 ? 1 : 0.96 }}
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="px-3.5 py-2 rounded-xl bg-slate-50/95 hover:bg-amber-50/80 text-xs font-bold text-[#0B1E3D] shadow-2xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Previous
            </motion.button>

            {getPaginationRange(page, totalPages).map((num, idx) =>
              num === "..." ? (
                <span key={`dot-${idx}`} className="px-2 text-xs font-bold text-slate-400">
                  ...
                </span>
              ) : (
                <motion.button
                  type="button"
                  key={num}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setPage(num)}
                  className={`min-w-8.5 h-8.5 px-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${page === num
                      ? "bg-linear-to-r from-[#D97706] to-[#F59E0B] text-white shadow-md shadow-[#D97706]/25"
                      : "bg-slate-50/95 hover:bg-amber-50/80 text-[#0B1E3D] shadow-2xs"
                    }`}
                >
                  {num}
                </motion.button>
              )
            )}

            <motion.button
              type="button"
              whileTap={{ scale: page === totalPages ? 1 : 0.96 }}
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="px-3.5 py-2 rounded-xl bg-slate-50/95 hover:bg-amber-50/80 text-xs font-bold text-[#0B1E3D] shadow-2xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}

export default SellerReviews;