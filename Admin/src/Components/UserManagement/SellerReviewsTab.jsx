
import React, { useState } from "react";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

import { useGetSellerReviews } from "../../hooks/useReview";

const initialsOf = (name) =>
  String(name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

const fmt = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "--";

function Stars({ value, size = 14 }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= value ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
      ))}
    </div>
  );
}

function SellerReviewsTab({ sellerId }) {

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  const { data, isLoading, isError, error, isPlaceholderData } = useGetSellerReviews(sellerId, { page, sortBy });

  if (isLoading) return <p className="p-10 text-center">Loading reviews....</p>;

  if (isError) {
    const forbidden = error?.response?.status === 403;
    return (
      <p className="p-10 text-center text-red-500">
        {forbidden ? "Reviews are visible to admin only." : "Failed to load reviews"}
      </p>
    );
  }

  const reviews = data?.reviews ?? [];
  const summary = data?.summary ?? { average: 0, visible: 0, hidden: 0, breakdown: {} };
  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <div className="space-y-6">

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
          <h2 className="text-base font-bold text-[#0B1E3D] sm:text-lg">
            Reviews &amp; Ratings
          </h2>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="h-8 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition-colors hover:border-slate-300"
          >
            <option value="newest">Most Recent</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>

        <div className="flex flex-col gap-6 p-4 sm:p-6 md:flex-row md:items-center md:gap-8">
          <div className="flex shrink-0 flex-col items-center justify-center border-b border-slate-200 pb-5 md:w-52 md:border-r md:border-b-0 md:pr-8 md:pb-0">
            <h1 className="text-3xl font-bold text-[#0B1E3D] sm:text-4xl">
              {summary.visible ? summary.average : "--"}
            </h1>
            <div className="mt-2">
              <Stars value={Math.round(summary.average || 0)} size={16} />
            </div>
            <p className="mt-2 text-center text-xs font-medium text-slate-500 sm:text-sm">
              Based on {summary.visible} visible review
              {summary.visible === 1 ? "" : "s"}
            </p>
            {summary.hidden > 0 && (
              <p className="mt-1 text-center text-xs text-slate-400">
                {summary.hidden} hidden review{summary.hidden === 1 ? "" : "s"}{" "}
                not counted
              </p>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2.5 sm:space-y-3">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.breakdown?.[star] || 0;
              const percent = summary.visible
                ? Math.round((count / summary.visible) * 100)
                : 0;
              return (
                <div
                  key={star}
                  className="grid grid-cols-[54px_1fr_36px] items-center gap-2.5 sm:grid-cols-[60px_1fr_48px] sm:gap-3"
                >
                  <span className="whitespace-nowrap text-xs font-medium text-slate-700 sm:text-sm">
                    {star} Stars
                  </span>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{
                        type: "spring",
                        stiffness: 240,
                        damping: 26,
                      }}
                      className="h-full rounded-full bg-green-600"
                    />
                  </div>
                  <span className="text-right text-xs font-medium text-slate-500">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* List */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.04 }}
        className={`w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-4 shadow-2xs transition-opacity sm:px-6 ${isPlaceholderData ? "pointer-events-none opacity-50" : ""
          }`}
      >
        {reviews.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-slate-600">
              No Reviews Yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              This seller has no reviews.
            </p>
          </div>
        ) : (
          reviews.map((r, index) => (
            <div
              key={r._id}
              className={`py-4 sm:py-5 ${index !== reviews.length - 1 ? "border-b border-slate-100" : ""
                }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 sm:h-10 sm:w-10 sm:text-sm">
                    {initialsOf(r.reviewer?.name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="wrap-break-word text-sm font-semibold text-[#0B1E3D] sm:text-base">
                        {r.reviewer?.name}
                      </h3>
                      {r.isHidden && (
                        <span className="rounded-md bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          Hidden
                          {r.hiddenReason === "order_canceled"
                            ? " (order canceled)"
                            : r.hiddenReason === "admin"
                              ? " (by admin)"
                              : ""}
                        </span>
                      )}
                      {r.featured && (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                          Featured
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 sm:gap-3">
                      <Stars value={r.rating} />
                      <span className="text-xs text-slate-500">
                        {fmt(r.createdAt)}
                      </span>
                      {r.editedAt && (
                        <span className="text-xs text-slate-400">(edited)</span>
                      )}
                    </div>

                    <p className="mt-2.5 wrap-break-word text-xs leading-5 text-slate-600 sm:mt-3 sm:text-[13px]">
                      {r.comment || (
                        <span className="text-slate-400">No comment</span>
                      )}
                    </p>

                    {r.reply && (
                      <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <p className="mb-1 text-[11px] font-semibold text-slate-500">
                          Seller reply · {fmt(r.reply.at)}
                        </p>
                        <p className="wrap-break-word text-xs text-slate-600 sm:text-[13px]">
                          {r.reply.text}
                        </p>
                      </div>
                    )}

                    <p className="mt-2.5 wrap-break-word text-xs sm:mt-3 sm:text-sm">
                      <span className="font-semibold text-[#0B1E3D]">
                        Vehicle:
                      </span>{" "}
                      <span className="text-slate-600">{r.vehicle || "--"}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-row flex-wrap items-center justify-between gap-2 pl-12 sm:flex-col sm:items-end sm:justify-start sm:pl-0">
                  <span className="whitespace-nowrap rounded-lg bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700 sm:px-3 sm:py-1.5">
                    Listing: {r.listingId || "--"}
                  </span>
                  <span className="whitespace-nowrap text-[11px] text-slate-400">
                    Order: {r.orderNumber || "--"}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="flex w-full min-w-0 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs sm:px-6 sm:py-4"
        >
          <p className="text-xs text-slate-500">
            Page <span className="font-semibold text-[#0B1E3D]">{page}</span> of{" "}
            <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileHover={page === 1 ? undefined : { y: -1.5 }}
              whileTap={page === 1 ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              Previous
            </motion.button>
            <motion.button
              type="button"
              whileHover={page === totalPages ? undefined : { y: -1.5 }}
              whileTap={page === totalPages ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              Next
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default SellerReviewsTab;